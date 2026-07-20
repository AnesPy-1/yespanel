from __future__ import annotations

from ninja import Router
from ninja.errors import HttpError

from apps.products.schemas import CategoryOut, ProductListItemOut, ProductOptionOut, ProductOut
from apps.products.selectors import active_products, get_product_by_slug

router = Router(tags=["Products"])


def _serialize_category(category) -> dict[str, str]:
    return {
        "id": str(category.id),
        "slug": category.slug,
        "title": category.title,
        "icon": category.icon,
    }


def _serialize_product(product) -> dict[str, object]:
    return {
        "id": str(product.id),
        "slug": product.slug,
        "title": product.title,
        "description": product.description,
        "price": product.price,
        "cover_image": product.cover_image.url if product.cover_image else None,
        "category": _serialize_category(product.category),
        "options": [
            {
                "id": str(option.id),
                "label": option.label,
                "base_price": option.base_price,
                "final_price": option.final_price,
                "sort_order": option.sort_order,
                "is_active": option.is_active,
            }
            for option in product.options.all()
            if option.is_active
        ],
    }


@router.get("/", response=list[ProductListItemOut])
def list_products(request):
    return [_serialize_product(product) for product in active_products()]


@router.get("/{slug}", response=ProductOut)
def get_product(request, slug: str):
    product = get_product_by_slug(slug)
    if not product:
        raise HttpError(404, "Product not found")
    return _serialize_product(product)
