from __future__ import annotations

from ninja import Schema


class InitiatePaymentIn(Schema):
    order_id: str


class InitiatePaymentOut(Schema):
    gateway: str
    authority: str
    payment_url: str


class VerifyPaymentIn(Schema):
    authority: str
    status: str | None = None


class VerifyPaymentOut(Schema):
    order_id: str
    order_number: str
    gateway: str
    authority: str
    reference_id: str
    payment_status: str
    receipt_token: str
    receipt_url: str
    amount: int
    paid_at: str | None = None


class ConfirmPaymentIn(Schema):
    order_id: str
    payment_reference: str | None = None
