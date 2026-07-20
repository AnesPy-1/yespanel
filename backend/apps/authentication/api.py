from __future__ import annotations

from django.http import JsonResponse
from django.conf import settings
from ninja import Router
from ninja.errors import HttpError

from apps.authentication.schemas import OTPRequestIn, OTPRequestOut, OTPVerifyIn, TokenPairOut
from apps.authentication.services import OTPService
from apps.users.schemas import UserOut

router = Router(tags=["Authentication"])
service = OTPService()


def _translate_auth_error(message: str) -> str:
    translations = {
        "Phone number is not registered": "این شماره موبایل هنوز ثبت نشده است.",
        "Phone number is already registered": "این شماره موبایل قبلاً ثبت شده است.",
        "OTP cooldown active": "برای ارسال دوباره کد کمی صبر کنید.",
        "OTP resend limit exceeded": "تعداد درخواست‌های ارسال کد به حد مجاز رسیده است.",
        "OTP expired or missing": "کد تأیید منقضی شده یا یافت نشد.",
        "OTP attempt limit exceeded": "تعداد تلاش‌های مجاز برای وارد کردن کد به پایان رسیده است.",
        "Invalid OTP": "کد وارد شده صحیح نیست.",
        "OTP flow does not match": "مرحله تأیید با نوع درخواست مطابقت ندارد.",
        "Name is required": "وارد کردن نام برای ثبت‌نام الزامی است.",
    }
    return translations.get(message, "درخواست با خطا مواجه شد.")


def _auth_response(payload: dict, request) -> JsonResponse:
    response = JsonResponse(payload)
    access_max_age = settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds()
    refresh_max_age = settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds()
    secure = not settings.DEBUG
    response.set_cookie(
        "nova_access_token",
        payload["access"],
        max_age=int(access_max_age),
        httponly=True,
        secure=secure,
        samesite="Lax",
        path="/",
    )
    response.set_cookie(
        "nova_refresh_token",
        payload["refresh"],
        max_age=int(refresh_max_age),
        httponly=True,
        secure=secure,
        samesite="Lax",
        path="/",
    )
    return response


@router.post("/otp/request", response=OTPRequestOut)
def request_otp(request, payload: OTPRequestIn):
    try:
        challenge = service.request_otp(
            payload.phone,
            flow=payload.flow,
            ip_address=request.META.get("REMOTE_ADDR"),
        )
    except ValueError as exc:
        raise HttpError(400, _translate_auth_error(str(exc))) from exc
    return {"phone": challenge.phone, "cooldown_seconds": settings.OTP_COOLDOWN_SECONDS}


@router.post("/otp/verify", response=TokenPairOut)
def verify_otp(request, payload: OTPVerifyIn):
    try:
        user, access, refresh = service.verify_otp(
            payload.phone,
            payload.code,
            flow=payload.flow,
            name=payload.name,
        )
    except ValueError as exc:
        raise HttpError(400, _translate_auth_error(str(exc))) from exc
    return _auth_response({"access": access, "refresh": refresh, "user_id": str(user.id)}, request)


@router.post("/logout")
def logout(request):
    response = JsonResponse({"ok": True})
    response.delete_cookie("nova_access_token", path="/")
    response.delete_cookie("nova_refresh_token", path="/")
    return response
