from __future__ import annotations

import uuid

from django.db import models

from apps.common.models import TimeStampedUUIDModel
from apps.products.models import Product, ProductOption
from apps.users.models import User


class PaymentStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    PAID = "paid", "Paid"
    FAILED = "failed", "Failed"


class OrderStatus(models.TextChoices):
    PENDING_PAYMENT = "pending_payment", "Pending Payment"
    PAID = "paid", "Paid"
    FAILED = "failed", "Failed"
    CANCELLED = "cancelled", "Cancelled"


class PaymentMethod(models.TextChoices):
    TELEGRAM_MANUAL = "telegram_manual", "Telegram Manual"
    ZARINPAL = "zarinpal", "Zarinpal"


class Order(TimeStampedUUIDModel):
    order_number = models.CharField(max_length=24, unique=True, db_index=True)
    user = models.ForeignKey(User, on_delete=models.PROTECT, related_name="orders")
    telegram_id = models.CharField(max_length=64)
    product = models.ForeignKey(Product, null=True, blank=True, on_delete=models.SET_NULL, related_name="orders")
    discount_amount = models.PositiveIntegerField(default=0)
    coupon_code = models.CharField(max_length=40, blank=True, default="")
    total_amount = models.PositiveIntegerField()
    status = models.CharField(max_length=32, choices=OrderStatus.choices, default=OrderStatus.PENDING_PAYMENT)
    payment_method = models.CharField(max_length=32, choices=PaymentMethod.choices, default=PaymentMethod.TELEGRAM_MANUAL)
    payment_status = models.CharField(max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.PENDING)
    receipt_token = models.UUIDField(null=True, blank=True, unique=True, db_index=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    payment_reference = models.CharField(max_length=120, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.order_number

    def ensure_receipt_token(self) -> uuid.UUID:
        if self.receipt_token is None:
            self.receipt_token = uuid.uuid4()
        return self.receipt_token

    @property
    def amount(self) -> int:
        return self.total_amount


class OrderItem(TimeStampedUUIDModel):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="order_items")
    product_option = models.ForeignKey(ProductOption, null=True, blank=True, on_delete=models.SET_NULL, related_name="order_items")
    product_title = models.CharField(max_length=180)
    plan_title = models.CharField(max_length=120, blank=True, default="")
    option_label_snapshot = models.CharField(max_length=255, blank=True)
    unit_price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField(default=1)
    line_total = models.PositiveIntegerField()
    dynamic_fields = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self) -> str:
        return f"{self.order.order_number} - {self.product.title}"
