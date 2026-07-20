from __future__ import annotations

from apps.coupons.models import Coupon


def get_active_coupon(code: str) -> Coupon | None:
    return Coupon.objects.filter(code__iexact=code.strip(), is_active=True).first()

