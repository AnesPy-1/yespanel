from __future__ import annotations

from django.db import models
from django.utils import timezone

from apps.common.models import TimeStampedUUIDModel
from apps.users.models import User


class Coupon(TimeStampedUUIDModel):
    class DiscountType(models.TextChoices):
        PERCENTAGE = "percentage", "Percentage"
        FIXED = "fixed", "Fixed"

    code = models.CharField(max_length=40, unique=True)
    discount_type = models.CharField(max_length=20, choices=DiscountType.choices)
    amount = models.PositiveIntegerField()
    starts_at = models.DateTimeField(null=True, blank=True)
    ends_at = models.DateTimeField(null=True, blank=True)
    max_usage = models.PositiveIntegerField(null=True, blank=True)
    per_user_limit = models.PositiveIntegerField(null=True, blank=True)
    usage_count = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    def is_valid(self) -> bool:
        now = timezone.now()
        if not self.is_active:
            return False
        if self.starts_at and now < self.starts_at:
            return False
        if self.ends_at and now > self.ends_at:
            return False
        if self.max_usage is not None and self.usage_count >= self.max_usage:
            return False
        return True

    def calculate_discount(self, subtotal: int) -> int:
        if self.discount_type == self.DiscountType.PERCENTAGE:
            return round(subtotal * (self.amount / 100))
        return min(subtotal, self.amount)


class CouponUsage(TimeStampedUUIDModel):
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name="usages")
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name="coupon_usages")
    order_number = models.CharField(max_length=24, blank=True)
    discount = models.PositiveIntegerField(default=0)

