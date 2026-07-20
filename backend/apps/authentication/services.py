from __future__ import annotations

from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.core.cache import cache
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from apps.authentication.models import OTPChallenge
from apps.common.utils import generate_numeric_code, send_otp, validate_phone
from apps.users.models import User
from apps.users.services import UserService


class OTPService:
    def __init__(self, user_service: UserService | None = None):
        self.user_service = user_service or UserService()

    def _cooldown_key(self, phone: str) -> str:
        return f"otp:cooldown:{phone}"

    def _attempt_key(self, phone: str) -> str:
        return f"otp:attempts:{phone}"

    def _resend_key(self, phone: str) -> str:
        return f"otp:resends:{phone}"

    def request_otp(
        self,
        phone: str,
        *,
        flow: str,
        name: str | None = None,
        ip_address: str | None = None,
    ) -> OTPChallenge:
        phone = validate_phone(phone)
        existing_user = self.user_service.get_customer(phone)
        if flow == "login" and not existing_user:
            raise ValueError("Phone number is not registered")
        if flow == "register" and existing_user:
            raise ValueError("Phone number is already registered")

        if cache.get(self._cooldown_key(phone)):
            raise ValueError("OTP cooldown active")

        resend_count = int(cache.get(self._resend_key(phone), 0))
        if resend_count >= settings.OTP_MAX_RESENDS:
            raise ValueError("OTP resend limit exceeded")

        code = generate_numeric_code(settings.OTP_LENGTH)
        challenge = OTPChallenge.objects.create(
            phone=phone,
            code_hash=make_password(code),
            expires_at=timezone.now() + timedelta(seconds=settings.OTP_TTL_SECONDS),
            resend_count=resend_count + 1,
            attempt_count=0,
            meta={"ip_address": ip_address or "", "flow": flow, "name": name or ""},
        )
        cache.set(self._cooldown_key(phone), True, timeout=settings.OTP_COOLDOWN_SECONDS)
        cache.set(self._resend_key(phone), resend_count + 1, timeout=settings.OTP_TTL_SECONDS)
        cache.set(self._attempt_key(phone), 0, timeout=settings.OTP_TTL_SECONDS)
        send_otp(phone, code)
        return challenge

    def verify_otp(self, phone: str, code: str, *, flow: str, name: str | None = None) -> tuple[User, str, str]:
        phone = validate_phone(phone)
        challenge = (
            OTPChallenge.objects.filter(phone=phone, is_used=False, expires_at__gt=timezone.now())
            .order_by("-created_at")
            .first()
        )
        if not challenge:
            raise ValueError("OTP expired or missing")
        if (challenge.meta or {}).get("flow") != flow:
            raise ValueError("OTP flow does not match")

        attempts = int(cache.get(self._attempt_key(phone), challenge.attempt_count))
        if attempts >= settings.OTP_MAX_ATTEMPTS:
            raise ValueError("OTP attempt limit exceeded")

        if not check_password(code, challenge.code_hash):
            attempts += 1
            challenge.attempt_count = attempts
            challenge.save(update_fields=["attempt_count", "updated_at"])
            cache.set(self._attempt_key(phone), attempts, timeout=settings.OTP_TTL_SECONDS)
            raise ValueError("Invalid OTP")

        challenge.is_used = True
        challenge.save(update_fields=["is_used", "updated_at"])
        if flow == "register":
            register_name = (name or (challenge.meta or {}).get("name", "")).strip()
            if not register_name:
                raise ValueError("Name is required")
            user = self.user_service.register_customer(phone, register_name)
        else:
            user = self.user_service.get_customer(phone)
            if not user:
                raise ValueError("Phone number is not registered")
            user.is_verified = True
            user.last_login_at = timezone.now()
            user.save(update_fields=["is_verified", "last_login_at", "updated_at"])

        refresh = RefreshToken.for_user(user)
        return user, str(refresh.access_token), str(refresh)
