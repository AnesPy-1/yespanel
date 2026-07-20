from __future__ import annotations

from ninja import Router
from ninja.errors import HttpError

from apps.coupons.schemas import CouponValidateIn, CouponValidateOut
from apps.coupons.services import CouponService

router = Router(tags=["Coupons"])
service = CouponService()


@router.post("/validate", response=CouponValidateOut)
def validate_coupon(request, payload: CouponValidateIn):
    try:
        discount = service.validate(payload.code, payload.subtotal)
    except Exception as exc:
        raise HttpError(400, str(exc)) from exc
    return {
        "code": payload.code.strip().upper(),
        "discount": discount,
        "subtotal": payload.subtotal,
        "total": max(0, payload.subtotal - discount),
    }

