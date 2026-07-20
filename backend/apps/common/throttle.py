from __future__ import annotations

import math
import time

from django.core.cache import cache
from ninja.errors import HttpError


def _client_key(request, scope: str) -> str:
    user = getattr(request, "auth", None)
    user_key = f"user:{getattr(user, 'id', 'anon')}" if getattr(user, "is_authenticated", False) else "anon"
    forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR", "")
    ip = (forwarded_for.split(",")[0].strip() if forwarded_for else request.META.get("REMOTE_ADDR", "unknown")) or "unknown"
    return f"rl:{scope}:{user_key}:{ip}"


def rate_limit(request, *, scope: str, limit: int, window_seconds: int = 60) -> None:
    bucket = math.floor(time.time() / window_seconds)
    key = f"{_client_key(request, scope)}:{bucket}"
    current = int(cache.get(key, 0))
    if current >= limit:
        raise HttpError(429, "Too many requests")
    cache.set(key, current + 1, timeout=window_seconds)
