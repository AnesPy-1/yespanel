from __future__ import annotations

from typing import Literal

from ninja import Schema


class OTPRequestIn(Schema):
    phone: str
    flow: Literal["login", "register"]


class OTPRequestOut(Schema):
    phone: str
    cooldown_seconds: int


class OTPVerifyIn(Schema):
    phone: str
    code: str
    flow: Literal["login", "register"]
    name: str | None = None


class TokenPairOut(Schema):
    access: str
    refresh: str
    user_id: str
