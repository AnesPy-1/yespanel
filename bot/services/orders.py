from __future__ import annotations

from apps.orders.models import Order
from bot.utils.text import normalize_order_number


def get_order_by_public_number(order_number: str) -> Order | None:
    normalized = normalize_order_number(order_number)
    if not normalized:
        return None
    return (
        Order.objects.select_related("user", "product", "product__category")
        .prefetch_related("items", "items__product", "items__product_option")
        .filter(order_number=normalized)
        .first()
    )

