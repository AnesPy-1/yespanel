from __future__ import annotations

from typing import Iterable


def has_role(user, roles: Iterable[str]) -> bool:
    return bool(user and user.is_authenticated and getattr(user, "role", None) in set(roles))

