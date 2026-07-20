from __future__ import annotations

from ninja import Schema


class UserOut(Schema):
    id: str
    phone: str
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    telegram_username: str | None = None
    role: str
    status: str
    is_verified: bool


class UserUpdateIn(Schema):
    phone: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
