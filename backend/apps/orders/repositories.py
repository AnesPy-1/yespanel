from __future__ import annotations

from apps.orders.models import Order


class OrderRepository:
    def create_order(self, **kwargs) -> Order:
        return Order.objects.create(**kwargs)
