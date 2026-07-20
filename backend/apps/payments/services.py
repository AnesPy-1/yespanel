from __future__ import annotations

from django.db import transaction
from django.utils import timezone

from apps.orders.models import Order, OrderStatus, PaymentMethod, PaymentStatus
from apps.payments.gateways import GatewayError, PaymentSession, get_payment_gateway
from apps.payments.models import Payment


class PaymentService:
    def __init__(self, gateway=None):
        self.gateway = gateway or get_payment_gateway()

    def _finalize_success(self, *, payment: Payment, reference_id: str) -> Payment:
        order = payment.order
        now = timezone.now()
        order.payment_status = PaymentStatus.PAID
        order.status = OrderStatus.PAID
        order.paid_at = now
        order.payment_reference = reference_id
        order.ensure_receipt_token()
        order.payment_method = PaymentMethod.ZARINPAL if order.payment_method == PaymentMethod.ZARINPAL else order.payment_method
        order.save(
            update_fields=[
                "payment_status",
                "status",
                "paid_at",
                "payment_reference",
                "receipt_token",
                "payment_method",
                "updated_at",
            ]
        )

        payment.status = Payment.Status.PAID
        payment.reference_id = reference_id
        payment.paid_at = now
        payment.raw_payload = {
            **(payment.raw_payload or {}),
            "payment_completed_at": now.isoformat(),
        }
        payment.save(update_fields=["status", "reference_id", "paid_at", "raw_payload", "updated_at"])
        return payment

    def _finalize_failure(self, *, payment: Payment, status: str | None = None, detail: str | None = None) -> Payment:
        order = payment.order
        order.payment_status = PaymentStatus.FAILED
        order.status = OrderStatus.CANCELLED
        order.save(update_fields=["payment_status", "status", "updated_at"])

        payment.status = Payment.Status.FAILED
        payment.raw_payload = {
            **(payment.raw_payload or {}),
            "gateway_status": status,
            "failure_reason": detail or "Payment was not completed",
        }
        payment.save(update_fields=["status", "raw_payload", "updated_at"])
        return payment

    @transaction.atomic
    def initiate(self, order: Order) -> PaymentSession:
        if order.payment_status == PaymentStatus.PAID:
            raise ValueError("Order has already been paid")

        existing_payment = order.payments.order_by("-created_at").first()
        if existing_payment and existing_payment.status == Payment.Status.PENDING:
            raw_payload = existing_payment.raw_payload or {}
            payment_url = raw_payload.get("payment_url") if isinstance(raw_payload, dict) else None
            if existing_payment.authority and payment_url:
                return PaymentSession(authority=existing_payment.authority, payment_url=str(payment_url))

        session = self.gateway.create_payment(amount=order.total_amount, order_number=order.order_number)
        payment, _ = Payment.objects.update_or_create(
            order=order,
            defaults={
                "gateway": getattr(self.gateway, "gateway_name", "gateway"),
                "amount": order.total_amount,
                "status": Payment.Status.PENDING,
                "authority": session.authority,
                "reference_id": "",
                "raw_payload": {
                    "payment_url": session.payment_url,
                    "gateway": getattr(self.gateway, "gateway_name", "gateway"),
                    "initiated_at": timezone.now().isoformat(),
                },
                "paid_at": None,
            },
        )
        order.payment_status = PaymentStatus.PENDING
        order.status = OrderStatus.PENDING_PAYMENT
        order.payment_method = PaymentMethod.ZARINPAL
        order.save(update_fields=["payment_status", "status", "payment_method", "updated_at"])
        return session

    @transaction.atomic
    def verify(self, *, authority: str, gateway_status: str | None = None) -> Payment:
        payment = Payment.objects.select_related("order").filter(authority=authority).first()
        if not payment:
            raise ValueError("Payment not found")

        if payment.status == Payment.Status.PAID:
            return payment

        normalized_status = (gateway_status or "").strip().upper()
        if normalized_status and normalized_status not in {"OK", "SUCCESS", "SUCCEEDED"}:
            return self._finalize_failure(payment=payment, status=normalized_status, detail="Gateway callback reported a non-success status")

        try:
            reference_id = self.gateway.verify_payment(authority=authority, amount=payment.amount)
        except GatewayError as exc:
            return self._finalize_failure(payment=payment, status=normalized_status or None, detail=str(exc))

        return self._finalize_success(payment=payment, reference_id=reference_id)

    @transaction.atomic
    def confirm(self, *, order: Order, payment_reference: str | None = None) -> Payment:
        payment, _ = Payment.objects.update_or_create(
            order=order,
            defaults={
                "gateway": "manual",
                "amount": order.total_amount,
                "status": Payment.Status.PAID,
                "authority": order.payment_reference or "",
                "reference_id": payment_reference or "",
                "raw_payload": {
                    "confirmed_by": "manual",
                    "confirmed_at": timezone.now().isoformat(),
                },
                "paid_at": timezone.now(),
            },
        )
        return self._finalize_success(payment=payment, reference_id=payment_reference or order.payment_reference or "")
