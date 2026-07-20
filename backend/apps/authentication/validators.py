from __future__ import annotations

from django.core.exceptions import ValidationError

from apps.common.utils import validate_phone


def clean_phone(phone: str) -> str:
    try:
        return validate_phone(phone)
    except ValueError as exc:
        raise ValidationError(str(exc)) from exc

