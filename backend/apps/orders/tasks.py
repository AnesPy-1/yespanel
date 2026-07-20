from __future__ import annotations

from celery import shared_task

from apps.orders.services import OrderService


@shared_task(name="orders.expire_pending_orders")
def expire_pending_orders(timeout_minutes: int = 60) -> int:
    return OrderService().expire_pending_orders(timeout_minutes=timeout_minutes)
