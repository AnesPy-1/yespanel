from __future__ import annotations

from ninja import Router

from apps.categories.schemas import CategoryOut
from apps.categories.selectors import active_categories

router = Router(tags=["Categories"])


@router.get("/", response=list[CategoryOut])
def list_categories(request):
    return [
        {
            "id": str(category.id),
            "slug": category.slug,
            "title": category.title,
            "description": category.description,
            "icon": category.icon,
            "cover_image": category.cover_image.url if category.cover_image else None,
            "sorting": category.sorting,
        }
        for category in active_categories()
    ]

