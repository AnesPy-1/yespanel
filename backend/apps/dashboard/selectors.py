from __future__ import annotations

from django.db.models import Sum

from apps.orders.models import Order, PaymentStatus
from apps.products.models import Product
from apps.users.models import User


def dashboard_stats() -> dict[str, int]:
    paid_orders = Order.objects.filter(payment_status=PaymentStatus.PAID)
    return {
        "users": User.objects.count(),
        "products": Product.objects.count(),
        "orders": Order.objects.count(),
        "revenue": paid_orders.aggregate(total=Sum("total_amount"))["total"] or 0,
    }
