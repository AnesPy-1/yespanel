from __future__ import annotations

from ninja import Router
from ninja.errors import HttpError

from apps.authentication.auth import JWTAuth
from apps.common.throttle import rate_limit
from apps.orders.models import Order
from apps.orders.selectors import get_order_by_id, get_order_by_receipt_token
from apps.orders.schemas import OrderCreateIn, OrderItemOut, OrderOut, ReceiptOut
from apps.orders.services import OrderService
from apps.site_settings.models import SiteSetting

router = Router(tags=["Orders"])
service = OrderService()


def _serialize_product(product) -> dict[str, object] | None:
    if not product:
        return None
    return {
        "id": str(product.id),
        "slug": product.slug,
        "title": product.title,
        "description": product.description,
        "price": product.price,
        "cover_image": product.cover_image.url if product.cover_image else None,
        "category": {
            "id": str(product.category.id),
            "slug": product.category.slug,
            "title": product.category.title,
            "icon": product.category.icon,
        },
    }


def _serialize_order_item(item) -> dict[str, object]:
    return {
        "id": str(item.id),
        "product_slug": item.product.slug,
        "product_title": item.product.title,
        "product_option_id": str(item.product_option.id) if item.product_option else None,
        "option_label_snapshot": item.option_label_snapshot,
        "unit_price": item.unit_price,
        "quantity": item.quantity,
        "line_total": item.line_total,
        "image": item.product.cover_image.url if item.product.cover_image else None,
    }


def _resolve_payment_session(order: Order):
    payment_session = getattr(order, "_payment_session", None)
    if payment_session:
        return payment_session

    latest_payment = order.payments.order_by("-created_at").first()
    if not latest_payment:
        return None
    raw_payload = latest_payment.raw_payload or {}
    payment_url = raw_payload.get("payment_url") if isinstance(raw_payload, dict) else None
    if not payment_url:
        return None

    class _PaymentSessionProxy:
        def __init__(self, authority: str, payment_url: str):
            self.authority = authority
            self.payment_url = payment_url

    return _PaymentSessionProxy(latest_payment.authority, payment_url)


def _serialize_order(order: Order) -> dict[str, object]:
    payment_session = _resolve_payment_session(order)
    return {
        "id": str(order.id),
        "order_number": order.order_number,
        "telegram_id": order.telegram_id,
        "product": _serialize_product(order.product),
        "items": [_serialize_order_item(item) for item in order.items.all()],
        "discount_amount": order.discount_amount,
        "coupon_code": order.coupon_code or None,
        "total_amount": order.total_amount,
        "status": order.status,
        "payment_method": order.payment_method,
        "payment_status": order.payment_status,
        "receipt_token": str(order.receipt_token) if order.receipt_token else None,
        "payment_url": payment_session.payment_url if payment_session else None,
        "payment_authority": payment_session.authority if payment_session else None,
        "created_at": order.created_at.isoformat(),
    }


def _serialize_receipt(order: Order) -> dict[str, object]:
    settings = SiteSetting.get_solo()
    return {
        "receipt_token": str(order.receipt_token) if order.receipt_token else "",
        "order_number": order.order_number,
        "user_name": order.user.full_name or order.user.phone,
        "telegram_id": order.telegram_id,
        "product": _serialize_product(order.product),
        "items": [_serialize_order_item(item) for item in order.items.all()],
        "discount_amount": order.discount_amount,
        "coupon_code": order.coupon_code or None,
        "total_amount": order.total_amount,
        "status": order.status,
        "payment_method": order.payment_method,
        "payment_status": order.payment_status,
        "created_at": order.created_at.isoformat(),
        "support_telegram_id": settings.support_telegram_id,
        "support_bot_url": settings.support_bot_url,
        "instruction_text": "برای تکمیل سفارش خود لطفاً تصویر این رسید را در تلگرام برای پشتیبانی ارسال کنید.",
        "fallback_text": "چنانچه در ارسال پیام مشکل داشتید، می‌توانید ربات زیر را استارت کنید و درخواست تماس ثبت کنید تا تیم ما در اولین فرصت با شما تماس بگیرد.",
    }


@router.post("/", response=OrderOut, auth=JWTAuth())
def create_order(request, payload: OrderCreateIn):
    rate_limit(request, scope="create_order", limit=8, window_seconds=60)
    try:
        order = service.create_order(
            user=request.auth,
            telegram_id=payload.telegram_id,
            product_slug=payload.product_slug,
            product_option_id=payload.product_option_id,
            quantity=payload.quantity,
            items=[item.model_dump() for item in payload.items] if payload.items else None,
            payment_method=payload.payment_method,
            coupon_code=payload.coupon_code,
        )
    except Exception as exc:
        raise HttpError(400, str(exc)) from exc
    return _serialize_order(order)


@router.get("/", response=list[OrderOut], auth=JWTAuth())
def list_orders(request):
    rate_limit(request, scope="list_orders", limit=20, window_seconds=60)
    orders = (
        Order.objects.select_related("user", "product", "product__category")
        .prefetch_related("items", "items__product", "items__product_option")
        .filter(user=request.auth)
        .order_by("-created_at")
    )
    return [_serialize_order(order) for order in orders]


@router.get("/{order_id}", response=OrderOut, auth=JWTAuth())
def get_order(request, order_id: str):
    rate_limit(request, scope="view_order", limit=20, window_seconds=60)
    order = get_order_by_id(order_id)
    if not order:
        raise HttpError(404, "Order not found")
    if order.user_id != request.auth.id:
        raise HttpError(403, "Access denied")
    return _serialize_order(order)


@router.get("/receipts/{receipt_token}", response=ReceiptOut, auth=JWTAuth())
def get_receipt(request, receipt_token: str):
    rate_limit(request, scope="view_receipt", limit=20, window_seconds=60)
    order = get_order_by_receipt_token(receipt_token)
    if not order:
        raise HttpError(404, "Receipt not found")
    if order.user_id != request.auth.id:
        raise HttpError(403, "Access denied")
    return _serialize_receipt(order)
