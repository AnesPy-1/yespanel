from __future__ import annotations

import json

from django.db.models import Prefetch
from django.conf import settings
from django.http import Http404
from django.shortcuts import render
from django.templatetags.static import static
from django.urls import reverse
from django.utils.html import strip_tags
from django.utils import timezone

from apps.categories.models import Category
from apps.products.models import ProductOption
from apps.products.selectors import active_products, get_product_detail_by_slug, get_related_products
from apps.site_settings.models import SiteSetting
from apps.web.models import FAQ, HeroSlider, Offer, Review, SiteStatistic, TrustFeature


def _active_window_queryset(queryset):
    now = timezone.now()
    return [
        item
        for item in queryset
        if (not getattr(item, "start_date", None) or item.start_date <= now)
        and (not getattr(item, "end_date", None) or item.end_date >= now)
    ]


def home(request):
    categories = (
        Category.objects.filter(status=Category.Status.ACTIVE, show_on_homepage=True)
        .select_related("parent")
        .prefetch_related("children")
        .order_by("sorting", "title")
    )
    hero_slides = _active_window_queryset(HeroSlider.objects.filter(is_active=True).order_by("display_order", "-created_at"))
    trust_features = TrustFeature.objects.filter(is_active=True).order_by("display_order", "title")
    stats = SiteStatistic.objects.filter(is_active=True).order_by("display_order", "label")
    offers = _active_window_queryset(Offer.objects.filter(is_active=True).order_by("display_order", "-created_at"))
    faqs = FAQ.objects.filter(is_active=True).order_by("display_order", "-created_at")
    reviews = Review.objects.filter(is_active=True).order_by("display_order", "-created_at")
    products = (
        active_products()
        .filter(is_featured=True, show_on_homepage=True)
        .prefetch_related(Prefetch("options", queryset=ProductOption.objects.filter(is_active=True)))
        .order_by("-sales_count", "-rating", "sort_order", "title")
    )
    popular_products = products[:8]
    featured_products = products[:6]

    context = {
        "categories": categories,
        "hero_slides": hero_slides,
        "trust_features": trust_features,
        "site_statistics": stats,
        "offers": offers,
        "faqs": faqs,
        "reviews": reviews,
        "popular_products": popular_products,
        "featured_products": featured_products,
    }
    return render(request, "home.html", context)


def _product_price(option: ProductOption | None, product) -> tuple[int, int, int, int]:
    if option:
        current_price = option.payable_price
        old_price = option.base_price
        final_price = option.payable_price
    else:
        current_price = product.price
        old_price = product.price
        final_price = product.price
    if old_price <= 0:
        discount_percent = 0
    else:
        discount_percent = max(0, round((old_price - final_price) / old_price * 100))
    savings = max(0, old_price - final_price)
    return current_price, old_price, discount_percent, savings


def _build_product_gallery(request, product, related_products):
    images: list[dict[str, str]] = []
    seen: set[str] = set()

    def add_image(url: str | None, label: str):
        if not url or url in seen:
            return
        seen.add(url)
        images.append(
            {
                "url": request.build_absolute_uri(url),
                "label": label,
            }
        )

    add_image(product.cover_image.url if product.cover_image else static("images/product-placeholder.svg"), product.title)
    add_image(product.category.cover_image.url if product.category.cover_image else None, product.category.title)
    add_image(product.category.png_icon.url if product.category.png_icon else None, f"{product.category.title} icon")
    for related in related_products[:3]:
        add_image(related.cover_image.url if related.cover_image else None, related.title)

    return images


def _build_specifications(product, selected_option, options_count):
    current_price, old_price, discount_percent, savings = _product_price(selected_option, product)
    return [
        {"label": "دسته‌بندی", "value": product.category.title},
        {"label": "برند", "value": product.brand_name or product.category.title},
        {"label": "وضعیت موجودی", "value": product.get_stock_status_display()},
        {"label": "امتیاز", "value": f"{product.rating} از 5"},
        {"label": "تعداد فروش", "value": str(product.sales_count)},
        {"label": "تعداد گزینه‌ها", "value": str(options_count)},
        {"label": "قیمت فعلی", "value": f"{current_price:,} تومان"},
        {"label": "قیمت قبلی", "value": f"{old_price:,} تومان"},
        {"label": "تخفیف", "value": f"{discount_percent}%"},
        {"label": "صرفه‌جویی", "value": f"{savings:,} تومان"},
    ]


def product_detail(request, slug: str):
    product = get_product_detail_by_slug(slug)
    if not product:
        raise Http404("Product not found")
    options = list(product.options.all())
    selected_option = options[0] if options else None
    current_price, old_price, discount_percent, savings = _product_price(selected_option, product)
    related_products = get_related_products(product, limit=8)
    faqs = FAQ.objects.filter(is_active=True).order_by("display_order", "-created_at")[:6]
    gallery_images = _build_product_gallery(request, product, related_products)
    specifications = _build_specifications(product, selected_option, len(options))
    site_settings = SiteSetting.get_solo()

    delivery_text = "تحویل فوری" if product.stock_status != product.StockStatus.OUT_OF_STOCK else "ناموجود"
    guarantee_text = "تضمین اصالت و پشتیبانی"
    selected_option_label = selected_option.label if selected_option else "بدون گزینه"
    buy_url = site_settings.support_bot_url or site_settings.telegram_url or reverse("web:login")
    buy_target = "_blank" if buy_url.startswith("http") else "_self"

    meta_description_source = product.short_description or product.description or f"خرید {product.title} با تحویل سریع و پشتیبانی مطمئن."
    meta_description = strip_tags(meta_description_source).strip()
    canonical_url = request.build_absolute_uri(reverse("web:product_detail", kwargs={"slug": product.slug}))
    product_image = gallery_images[0]["url"] if gallery_images else request.build_absolute_uri(static("images/product-placeholder.svg"))

    structured_data = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.title,
        "description": meta_description,
        "image": [item["url"] for item in gallery_images] or [product_image],
        "brand": {
            "@type": "Brand",
            "name": product.brand_name or product.category.title,
        },
        "category": product.category.title,
        "sku": str(product.id),
        "offers": {
            "@type": "Offer",
            "url": canonical_url,
            "priceCurrency": "IRR",
            "price": str(current_price),
            "availability": "https://schema.org/InStock" if product.stock_status != product.StockStatus.OUT_OF_STOCK else "https://schema.org/OutOfStock",
            "itemCondition": "https://schema.org/NewCondition",
        },
    }

    breadcrumbs = [
        {"label": "خانه", "url": reverse("web:home")},
        {"label": product.category.title, "url": f"{reverse('web:home')}#categories"},
        {"label": product.title},
    ]

    product_page_data = {
        "slug": product.slug,
        "title": product.title,
        "url": canonical_url,
        "image": product_image,
        "category": product.category.title,
        "brand": product.brand_name or "",
        "badge_text": product.badge_text or "",
        "price": current_price,
        "old_price": old_price,
        "discount_percent": discount_percent,
        "savings": savings,
        "selected_option_id": str(selected_option.id) if selected_option else "",
        "selected_option_label": selected_option_label,
        "buy_url": buy_url,
        "stock_status": product.stock_status,
    }

    context = {
        "product": product,
        "options": options,
        "selected_option": selected_option,
        "current_price": current_price,
        "old_price": old_price,
        "discount_percent": discount_percent,
        "savings": savings,
        "delivery_text": delivery_text,
        "guarantee_text": guarantee_text,
        "related_products": related_products,
        "faqs": faqs,
        "gallery_images": gallery_images,
        "specifications": specifications,
        "breadcrumbs": breadcrumbs,
        "meta_title": f"{product.title} | {site_settings.site_name or 'Yespanel'}",
        "meta_description": meta_description,
        "canonical_url": canonical_url,
        "structured_data_json": json.dumps(structured_data, ensure_ascii=False),
        "product_page_data": product_page_data,
        "buy_url": buy_url,
        "buy_target": buy_target,
    }
    return render(request, "product-detail.html", context)


def login_page(request):
    site_settings = SiteSetting.get_solo()
    context = {
        "auth_page": "login",
        "phone": request.GET.get("phone", ""),
        "support_link": site_settings.support_bot_url or site_settings.telegram_url or "/",
        "terms_link": f"{request.build_absolute_uri('/')}#footer",
    }
    return render(request, "login.html", context)


def otp_page(request):
    site_settings = SiteSetting.get_solo()
    context = {
        "auth_page": "otp",
        "phone": request.GET.get("phone", ""),
        "flow": request.GET.get("flow", "login"),
        "otp_length": settings.OTP_LENGTH,
        "countdown_seconds": settings.OTP_COOLDOWN_SECONDS,
        "support_link": site_settings.support_bot_url or site_settings.telegram_url or "/",
        "terms_link": f"{request.build_absolute_uri('/')}#footer",
    }
    return render(request, "otp.html", context)
