from __future__ import annotations

from ninja import Router
from ninja.errors import HttpError

from apps.authentication.auth import JWTAuth
from apps.common.throttle import rate_limit
from apps.orders.models import Order
from apps.orders.selectors import get_order_by_id
from apps.payments.schemas import ConfirmPaymentIn, InitiatePaymentIn, InitiatePaymentOut, VerifyPaymentIn, VerifyPaymentOut
from apps.payments.services import PaymentService

router = Router(tags=["Payments"])
service = PaymentService()


def _serialize_payment_result(payment) -> dict[str, object]:
    order = payment.order
    receipt_token = order.receipt_token
    return {
        "order_id": str(order.id),
        "order_number": order.order_number,
        "gateway": payment.gateway,
        "authority": payment.authority,
        "reference_id": payment.reference_id,
        "payment_status": payment.status,
        "receipt_token": str(receipt_token) if receipt_token else "",
        "receipt_url": f"/receipt/{receipt_token}" if receipt_token else "",
        "amount": payment.amount,
        "paid_at": payment.paid_at.isoformat() if payment.paid_at else None,
    }


@router.post("/initiate", response=InitiatePaymentOut, auth=JWTAuth())
def initiate_payment(request, payload: InitiatePaymentIn):
    rate_limit(request, scope="initiate_payment", limit=10, window_seconds=60)
    order = get_order_by_id(payload.order_id)
    if not order:
        raise HttpError(404, "Order not found")
    if order.user_id != request.auth.id:
        raise HttpError(403, "Access denied")

    try:
        session = service.initiate(order)
    except Exception as exc:
        raise HttpError(400, str(exc)) from exc

    return {
        "gateway": getattr(service.gateway, "gateway_name", "gateway"),
        "authority": session.authority,
        "payment_url": session.payment_url,
    }


@router.post("/verify", response=VerifyPaymentOut)
def verify_payment(request, payload: VerifyPaymentIn):
    rate_limit(request, scope="verify_payment", limit=12, window_seconds=60)
    try:
        payment = service.verify(authority=payload.authority, gateway_status=payload.status)
    except Exception as exc:
        raise HttpError(400, str(exc)) from exc
    return _serialize_payment_result(payment)


@router.post("/confirm", response=VerifyPaymentOut, auth=JWTAuth())
def confirm_payment(request, payload: ConfirmPaymentIn):
    rate_limit(request, scope="confirm_payment", limit=10, window_seconds=60)
    order = (
        Order.objects.select_related("user", "product")
        .filter(id=payload.order_id, user=request.auth)
        .first()
    )
    if not order:
        raise HttpError(404, "Order not found")

    payment = service.confirm(order=order, payment_reference=payload.payment_reference)
    return _serialize_payment_result(payment)
