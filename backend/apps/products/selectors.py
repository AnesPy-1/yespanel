from __future__ import annotations

from django.db.models import Prefetch

from apps.products.models import Product
from apps.products.models import ProductOption


def active_products():
    return Product.objects.select_related("category").filter(is_active=True, category__status="active")


def get_product_by_slug(slug: str):
    return Product.objects.select_related("category").filter(slug=slug, is_active=True).first()


def get_product_detail_by_slug(slug: str):
    return (
        Product.objects.select_related("category", "category__parent")
        .prefetch_related(Prefetch("options", queryset=ProductOption.objects.filter(is_active=True)))
        .filter(slug=slug, is_active=True, category__status="active")
        .first()
    )


def get_related_products(product: Product, limit: int = 8):
    base_queryset = (
        Product.objects.select_related("category")
        .prefetch_related(Prefetch("options", queryset=ProductOption.objects.filter(is_active=True)))
        .filter(is_active=True, category__status="active")
        .exclude(pk=product.pk)
    )

    same_category = list(
        base_queryset.filter(category=product.category).order_by("-is_featured", "-sales_count", "-rating", "sort_order", "title")[:limit]
    )
    if same_category:
        return same_category

    if product.brand_name:
        same_brand = list(
            base_queryset.filter(brand_name__iexact=product.brand_name).order_by("-is_featured", "-sales_count", "-rating", "sort_order", "title")[:limit]
        )
        if same_brand:
            return same_brand

    return list(base_queryset.order_by("-is_featured", "-sales_count", "-rating", "sort_order", "title")[:limit])
