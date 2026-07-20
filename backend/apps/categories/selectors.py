from __future__ import annotations

from apps.categories.models import Category


def active_categories():
    return Category.objects.filter(status=Category.Status.ACTIVE)

