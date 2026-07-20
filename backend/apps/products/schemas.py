from __future__ import annotations

from ninja import Schema


class CategoryOut(Schema):
    id: str
    slug: str
    title: str
    icon: str


class ProductOptionOut(Schema):
    id: str
    label: str
    base_price: int
    final_price: int | None = None
    sort_order: int
    is_active: bool


class ProductOut(Schema):
    id: str
    slug: str
    title: str
    description: str
    price: int
    cover_image: str | None = None
    category: CategoryOut
    options: list[ProductOptionOut] = []


class ProductListItemOut(ProductOut):
    pass
