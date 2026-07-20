from __future__ import annotations

from ninja import Schema


class CouponValidateIn(Schema):
    code: str
    subtotal: int


class CouponValidateOut(Schema):
    code: str
    discount: int
    subtotal: int
    total: int

