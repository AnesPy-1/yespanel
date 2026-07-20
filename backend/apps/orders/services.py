from __future__ import annotations

import secrets
from datetime import timedelta

from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.common.utils import validate_telegram_id
from apps.coupons.services import CouponService
from apps.orders.models import Order, OrderItem, OrderStatus, PaymentMethod, PaymentStatus
from apps.orders.repositories import OrderRepository
from apps.products.models import ProductOption
from apps.products.selectors import get_product_by_slug
from apps.payments.models import Payment
from apps.users.models import User


class OrderService:
    def __init__(self, repository: OrderRepository | None = None):
        self.repository = repository or OrderRepository()
        self.coupon_service = CouponService()

    def _generate_order_number(self) -> str:
        return f"{secrets.randbelow(10**12):012d}"

    def _generate_unique_order_number(self) -> str:
        for _ in range(20):
            candidate = self._generate_order_number()
            if not Order.objects.filter(order_number=candidate).exists():
                return candidate
        raise ValidationError("Failed to generate a unique order number")

    def _resolve_items(self, items: list[dict]) -> list[dict]:
        if not items:
            raise ValidationError("At least one order item is required")

        resolved: list[dict] = []
        for raw_item in items:
            product = get_product_by_slug(raw_item["product_slug"])
            if not product:
                raise ValidationError("Product not found")

            option = None
            if raw_item.get("product_option_id"):
                option = ProductOption.objects.select_related("product").filter(
                    id=raw_item["product_option_id"],
                    product=product,
                    is_active=True,
                ).first()
                if not option:
                    raise ValidationError("Product option not found")

            quantity = max(1, int(raw_item.get("quantity") or 1))
            unit_price = option.payable_price if option else product.price
            label_snapshot = option.label if option else ""
            plan_title = label_snapshot
            dynamic_fields = dict(raw_item.get("fields") or {})

            resolved.append(
                {
                    "product": product,
                    "option": option,
                    "product_title": product.title,
                    "plan_title": plan_title,
                    "option_label_snapshot": label_snapshot,
                    "unit_price": unit_price,
                    "quantity": quantity,
                    "line_total": unit_price * quantity,
                    "dynamic_fields": dynamic_fields,
                }
            )

        return resolved

    def create_order(
        self,
        *,
        user: User,
        telegram_id: str,
        items: list[dict] | None = None,
        product_slug: str | None = None,
        product_option_id: str | None = None,
        quantity: int = 1,
        payment_method: str | None = None,
        coupon_code: str | None = None,
    ) -> Order:
        telegram_id = validate_telegram_id(telegram_id)
        normalized_items = items or []
        if not normalized_items:
            if not product_slug:
                raise ValidationError("Product not found")
            normalized_items = [
                {
                    "product_slug": product_slug,
                    "product_option_id": product_option_id,
                    "quantity": quantity,
                }
            ]

        resolved_items = self._resolve_items(normalized_items)
        subtotal = sum(item["line_total"] for item in resolved_items)
        discount_amount = 0
        normalized_coupon_code = (coupon_code or "").strip().upper()
        if normalized_coupon_code:
            try:
                discount_amount = self.coupon_service.validate(normalized_coupon_code, subtotal, user=user)
            except ValidationError:
                discount_amount = 0
                normalized_coupon_code = ""

        total_amount = max(0, subtotal - discount_amount)
        primary_product = resolved_items[0]["product"] if resolved_items else None
        current_payment_method = payment_method or PaymentMethod.TELEGRAM_MANUAL

        last_error: Exception | None = None
        for _ in range(5):
            try:
                with transaction.atomic():
                    order = self.repository.create_order(
                        order_number=self._generate_unique_order_number(),
                        user=user,
                        telegram_id=telegram_id,
                        product=primary_product,
                        discount_amount=discount_amount,
                        coupon_code=normalized_coupon_code,
                        total_amount=total_amount,
                        status=OrderStatus.PENDING_PAYMENT,
                        payment_method=current_payment_method,
                        payment_status=PaymentStatus.PENDING,
                    )
                    order_items = [
                        OrderItem(
                            order=order,
                            product=item["product"],
                            product_option=item["option"],
                            product_title=item["product_title"],
                            plan_title=item["plan_title"],
                            option_label_snapshot=item["option_label_snapshot"],
                            unit_price=item["unit_price"],
                            quantity=item["quantity"],
                            line_total=item["line_total"],
                            dynamic_fields=item["dynamic_fields"],
                        )
                        for item in resolved_items
                    ]
                    OrderItem.objects.bulk_create(order_items)
                    if current_payment_method == PaymentMethod.ZARINPAL:
                        from apps.payments.services import PaymentService

                        payment_session = PaymentService().initiate(order)
                        order._payment_session = payment_session  # type: ignore[attr-defined]
                    return order
            except IntegrityError as exc:
                last_error = exc
                continue

        raise ValidationError("Failed to create order") from last_error

    def confirm_payment(self, order: Order, *, payment_reference: str | None = None) -> Order:
        if order.payment_status == PaymentStatus.PAID:
            return order

        order.payment_status = PaymentStatus.PAID
        order.status = OrderStatus.PAID
        order.paid_at = timezone.now()
        order.payment_reference = payment_reference or ""
        order.ensure_receipt_token()
        order.save(update_fields=["payment_status", "status", "paid_at", "payment_reference", "receipt_token", "updated_at"])
        return order

    @transaction.atomic
    def expire_pending_orders(self, *, timeout_minutes: int) -> int:
        cutoff = timezone.now() - timedelta(minutes=timeout_minutes)
        pending_orders = (
            Order.objects.select_for_update()
            .filter(status=OrderStatus.PENDING_PAYMENT, payment_status=PaymentStatus.PENDING, created_at__lt=cutoff)
        )
        expired_count = 0
        for order in pending_orders:
            order.status = OrderStatus.CANCELLED
            order.payment_status = PaymentStatus.FAILED
            order.save(update_fields=["status", "payment_status", "updated_at"])
            order.payments.filter(status=Payment.Status.PENDING).update(status=Payment.Status.FAILED, updated_at=timezone.now())
            expired_count += 1
        return expired_count
