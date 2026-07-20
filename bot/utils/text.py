from __future__ import annotations

import html
import re
from typing import Iterable


FA_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
ORDER_RE = re.compile(r"^(?:YP-)?([0-9A-Za-z-]+)$")


def to_persian_digits(value: int | str) -> str:
    return str(value).translate(FA_DIGITS)


def escape_html(value: str) -> str:
    return html.escape(value, quote=False)


def normalize_order_number(value: str) -> str:
    cleaned = (value or "").strip()
    match = ORDER_RE.match(cleaned)
    if match:
        return match.group(1)
    return cleaned


def chunk_text(text: str, max_length: int = 3500) -> list[str]:
    if len(text) <= max_length:
        return [text]
    chunks: list[str] = []
    remaining = text
    while len(remaining) > max_length:
        split_at = remaining.rfind("\n", 0, max_length)
        if split_at <= 0:
            split_at = max_length
        chunks.append(remaining[:split_at])
        remaining = remaining[split_at:].lstrip("\n")
    if remaining:
        chunks.append(remaining)
    return chunks


def join_lines(lines: Iterable[str]) -> str:
    return "\n".join(lines)

