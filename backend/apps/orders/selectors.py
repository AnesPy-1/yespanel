from __future__ import annotations

from apps.orders.models import Order


def get_order_by_id(order_id: str) -> Order | None:
    return Order.objects.select_related("user", "product", "product__category").prefetch_related("items", "items__product", "items__product_option").filter(id=order_id).first()


def get_order_by_receipt_token(receipt_token: str) -> Order | None:
    return Order.objects.select_related("user", "product", "product__category").prefetch_related("items", "items__product", "items__product_option").filter(receipt_token=receipt_token).first()
