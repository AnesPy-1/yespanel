from __future__ import annotations

from ninja import Schema


class CategoryOut(Schema):
    id: str
    slug: str
    title: str
    description: str
    icon: str
    cover_image: str | None = None
    sorting: int

