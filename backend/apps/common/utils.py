from __future__ import annotations

import random
import re
from dataclasses import dataclass


PHONE_RE = re.compile(r"^09\d{9}$")
TELEGRAM_ID_RE = re.compile(r"^(@?[A-Za-z0-9_.-]{3,64}|\d{5,20})$")


def normalize_phone(phone: str) -> str:
    digits = re.sub(r"\D", "", phone or "")
    if digits.startswith("98") and len(digits) == 12:
        digits = "0" + digits[2:]
    if len(digits) == 11 and digits.startswith("0"):
        return digits
    return digits


def validate_phone(phone: str) -> str:
    normalized = normalize_phone(phone)
    if not PHONE_RE.match(normalized):
        raise ValueError("Invalid Iranian mobile number")
    return normalized


def validate_telegram_id(telegram_id: str) -> str:
    cleaned = (telegram_id or "").strip()
    if not TELEGRAM_ID_RE.match(cleaned):
        raise ValueError("Invalid Telegram ID")
    return cleaned


def generate_numeric_code(length: int = 6) -> str:
    start = 10 ** (length - 1)
    end = (10**length) - 1
    return str(random.randint(start, end))


def send_otp(phone: str, code: str) -> None:
    print("=" * 20)
    print("PHONE:")
    print(phone)
    print("OTP:")
    print(code)
    print("=" * 20)
