from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings


@dataclass(slots=True)
class PaymentSession:
    authority: str
    payment_url: str


class GatewayError(RuntimeError):
    pass


class GatewayInterface:
    gateway_name = "gateway"

    def create_payment(self, *, amount: int, order_number: str) -> PaymentSession:  # pragma: no cover
        raise NotImplementedError

    def verify_payment(self, *, authority: str, amount: int) -> str:  # pragma: no cover
        raise NotImplementedError


class DummyGateway(GatewayInterface):
    gateway_name = "dummy"

    def create_payment(self, *, amount: int, order_number: str) -> PaymentSession:
        return PaymentSession(authority=f"DUMMY-{order_number}", payment_url="https://example.com/pay")

    def verify_payment(self, *, authority: str, amount: int) -> str:
        return f"REF-{authority}"


class ZarinpalGateway(GatewayInterface):
    gateway_name = "zarinpal"

    def __init__(
        self,
        *,
        merchant_id: str | None = None,
        api_url: str | None = None,
        gateway_url: str | None = None,
        callback_url: str | None = None,
        sandbox: bool | None = None,
    ) -> None:
        self.merchant_id = (merchant_id or settings.ZARINPAL_MERCHANT_ID or "").strip()
        self.api_url = (api_url or settings.ZARINPAL_API_URL).rstrip("/")
        self.gateway_url = (gateway_url or settings.ZARINPAL_GATEWAY_URL).rstrip("/")
        self.callback_url = (callback_url or settings.ZARINPAL_CALLBACK_URL).strip()
        self.sandbox = settings.ZARINPAL_SANDBOX if sandbox is None else sandbox

    def _ensure_configured(self) -> None:
        if not self.merchant_id:
            raise GatewayError("Zarinpal merchant id is not configured")

    def _request_json(self, endpoint: str, payload: dict[str, Any]) -> dict[str, Any]:
        url = f"{self.api_url}/{endpoint.lstrip('/')}"
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        request = Request(
            url,
            data=body,
            headers={
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            method="POST",
        )

        try:
            with urlopen(request, timeout=15) as response:
                raw = response.read().decode("utf-8")
        except HTTPError as exc:
            detail = exc.read().decode("utf-8", errors="ignore")
            raise GatewayError(f"Zarinpal request failed with HTTP {exc.code}: {detail or exc.reason}") from exc
        except URLError as exc:
            raise GatewayError(f"Zarinpal request failed: {exc.reason}") from exc

        try:
            return json.loads(raw)
        except json.JSONDecodeError as exc:
            raise GatewayError("Zarinpal returned invalid JSON") from exc

    @staticmethod
    def _extract_code(payload: dict[str, Any]) -> int | None:
        data = payload.get("data")
        if isinstance(data, dict):
            code = data.get("code")
            if isinstance(code, int):
                return code
        meta = payload.get("meta")
        if isinstance(meta, dict):
            code = meta.get("code")
            if isinstance(code, int):
                return code
        return None

    @staticmethod
    def _extract_detail(payload: dict[str, Any]) -> str:
        data = payload.get("data")
        if isinstance(data, dict):
            for key in ("message", "error_message", "description"):
                value = data.get(key)
                if isinstance(value, str) and value.strip():
                    return value
        meta = payload.get("meta")
        if isinstance(meta, dict):
            for key in ("message", "error_message"):
                value = meta.get(key)
                if isinstance(value, str) and value.strip():
                    return value
        return "Unknown Zarinpal response"

    def create_payment(self, *, amount: int, order_number: str) -> PaymentSession:
        self._ensure_configured()
        payload = {
            "merchant_id": self.merchant_id,
            "amount": amount,
            "callback_url": self.callback_url,
            "description": f"Order {order_number}",
        }
        response = self._request_json("payment/request.json", payload)
        code = self._extract_code(response)
        data = response.get("data") if isinstance(response.get("data"), dict) else {}
        authority = str(data.get("authority") or "").strip()

        if code not in {100, 101} or not authority:
            raise GatewayError(self._extract_detail(response))

        payment_url = f"{self.gateway_url}/pg/StartPay/{authority}"
        return PaymentSession(authority=authority, payment_url=payment_url)

    def verify_payment(self, *, authority: str, amount: int) -> str:
        self._ensure_configured()
        payload = {
            "merchant_id": self.merchant_id,
            "amount": amount,
            "authority": authority,
        }
        response = self._request_json("payment/verify.json", payload)
        code = self._extract_code(response)
        data = response.get("data") if isinstance(response.get("data"), dict) else {}
        reference_id = str(data.get("ref_id") or data.get("reference_id") or "").strip()

        if code not in {100, 101} or not reference_id:
            raise GatewayError(self._extract_detail(response))

        return reference_id


def get_payment_gateway() -> GatewayInterface:
    gateway = (settings.PAYMENT_GATEWAY or "dummy").strip().lower()
    if gateway == "zarinpal" and settings.ZARINPAL_MERCHANT_ID.strip():
        return ZarinpalGateway()
    return DummyGateway()
