from __future__ import annotations

from ninja import Schema


class OrderItemIn(Schema):
    product_slug: str
    product_option_id: str | None = None
    quantity: int = 1
    fields: dict[str, str] = {}


class OrderCreateIn(Schema):
    telegram_id: str
    product_slug: str | None = None
    product_option_id: str | None = None
    quantity: int = 1
    items: list[OrderItemIn] = []
    notes: str | None = None
    payment_method: str | None = None
    coupon_code: str | None = None


class OrderItemOut(Schema):
    id: str
    product_slug: str
    product_title: str
    product_option_id: str | None = None
    option_label_snapshot: str
    unit_price: int
    quantity: int
    line_total: int
    image: str | None = None


class OrderOut(Schema):
    id: str
    order_number: str
    telegram_id: str
    product: dict | None = None
    items: list[OrderItemOut] = []
    discount_amount: int = 0
    coupon_code: str | None = None
    total_amount: int
    status: str
    payment_method: str
    payment_status: str
    receipt_token: str | None = None
    payment_url: str | None = None
    payment_authority: str | None = None
    created_at: str


class ReceiptOut(Schema):
    receipt_token: str
    order_number: str
    user_name: str
    telegram_id: str
    product: dict | None = None
    items: list[OrderItemOut] = []
    discount_amount: int = 0
    coupon_code: str | None = None
    total_amount: int
    status: str
    payment_method: str
    payment_status: str
    created_at: str
    support_telegram_id: str
    support_bot_url: str
    instruction_text: str
    fallback_text: str
