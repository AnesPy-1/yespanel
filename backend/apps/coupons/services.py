from __future__ import annotations

from django.core.exceptions import ValidationError

from apps.coupons.selectors import get_active_coupon


class CouponService:
    def validate(self, code: str, subtotal: int, user=None) -> int:
        coupon = get_active_coupon(code)
        if not coupon or not coupon.is_valid():
            raise ValidationError("Invalid coupon")
        if user and coupon.per_user_limit is not None:
            if coupon.usages.filter(user=user).count() >= coupon.per_user_limit:
                raise ValidationError("Coupon usage limit exceeded for this user")
        return coupon.calculate_discount(subtotal)
