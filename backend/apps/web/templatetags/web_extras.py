from __future__ import annotations

from django import template
from django.utils.safestring import mark_safe

register = template.Library()

PERSIAN_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")


@register.filter
def fa_digits(value):
    return str(value).translate(PERSIAN_DIGITS)


@register.filter
def toman(value):
    try:
        amount = int(value)
    except (TypeError, ValueError):
        return value
    return f"{amount:,}".replace(",", "٬").translate(PERSIAN_DIGITS)


@register.filter
def lookup(mapping, key):
    if isinstance(mapping, dict):
        return mapping.get(key)
    return None


@register.simple_tag
def render_stars(value, max_stars: int = 5):
    try:
        rating = int(round(float(value)))
    except (TypeError, ValueError):
        rating = 0
    rating = max(0, min(rating, max_stars))
    stars = "".join(
        '<span class="rating__star is-filled">★</span>' if index < rating else '<span class="rating__star">★</span>'
        for index in range(max_stars)
    )
    return mark_safe(f'<span class="rating" aria-label="{rating} از {max_stars} ستاره">{stars}</span>')
