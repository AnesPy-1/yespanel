from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
from typing import Any

from django.db import DatabaseError
from django.db.models import QuerySet
from django.utils import timezone

from apps.bot_manager.models import BotAdmin, BotEvent, BotManagerSettings
from apps.orders.models import Order, OrderItem, PaymentMethod, PaymentStatus
from apps.users.models import User


@dataclass(slots=True)
class BotAccessResult:
    allowed: bool
    reason: str = ""
    admin: BotAdmin | None = None


def get_manager_settings() -> BotManagerSettings:
    return BotManagerSettings.get_solo()


def resolve_bot_admin(telegram_user_id: int) -> BotAdmin | None:
    return BotAdmin.objects.select_related("user").filter(telegram_user_id=telegram_user_id, is_active=True).first()


def is_authorized_telegram_user(telegram_user_id: int) -> BotAccessResult:
    admin = resolve_bot_admin(telegram_user_id)
    if admin:
        return BotAccessResult(allowed=True, admin=admin)
    if not get_manager_settings().admin_only_mode:
        return BotAccessResult(allowed=True, reason="Admin-only mode is disabled")
    return BotAccessResult(allowed=False, reason="Access denied")


def create_event(
    *,
    event_type: str,
    title: str,
    message: str,
    payload: dict[str, Any] | None = None,
    order: Order | None = None,
    user: User | None = None,
) -> BotEvent | None:
    try:
        return BotEvent.objects.create(
            event_type=event_type,
            title=title,
            message=message,
            payload=payload or {},
            order=order,
            product=order.product if order and order.product_id else None,
            user=user or (order.user if order else None),
            payment_status=order.payment_status if order else "",
        )
    except DatabaseError:
        return None


def format_currency(amount: int | Decimal) -> str:
    value = int(amount)
    return f"{value:,} تومان"


def format_order_summary(order: Order) -> str:
    lines = [
        f"Order: {order.order_number}",
        f"User: {order.user.full_name or order.user.phone}",
        f"Telegram: {order.telegram_id}",
        f"Status: {order.status}",
        f"Payment: {order.payment_status}",
        f"Total: {format_currency(order.total_amount)}",
        f"Method: {order.payment_method}",
    ]
    if order.coupon_code:
        lines.append(f"Coupon: {order.coupon_code}")
    if order.paid_at:
        lines.append(f"Paid at: {order.paid_at.isoformat()}")
    for item in order.items.select_related("product", "product_option").all():
        lines.append(
            f"- {item.product_title} | {item.plan_title or item.option_label_snapshot or '-'} | "
            f"{item.quantity} x {format_currency(item.unit_price)}"
        )
    return "\n".join(lines)


def format_payment_summary(order: Order) -> str:
    lines = [
        f"Payment for order {order.order_number}",
        f"Amount: {format_currency(order.total_amount)}",
        f"Status: {order.payment_status}",
        f"Gateway: {order.payment_method}",
    ]
    if order.payment_reference:
        lines.append(f"Reference: {order.payment_reference}")
    return "\n".join(lines)


def format_user_summary(user: User) -> str:
    lines = [
        f"User: {user.full_name or user.phone}",
        f"Phone: {user.phone}",
        f"Role: {user.role}",
        f"Status: {user.status}",
        f"Verified: {'yes' if user.is_verified else 'no'}",
    ]
    if user.telegram_username:
        lines.append(f"Telegram username: {user.telegram_username}")
    return "\n".join(lines)


def pending_events() -> QuerySet[BotEvent]:
    return BotEvent.objects.filter(processed_at__isnull=True).order_by("created_at")


def mark_event_processed(event: BotEvent, *, error: str | None = None) -> None:
    event.process_attempts += 1
    event.processed_at = timezone.now()
    event.last_error = error or ""
    event.save(update_fields=["process_attempts", "processed_at", "last_error", "updated_at"])
