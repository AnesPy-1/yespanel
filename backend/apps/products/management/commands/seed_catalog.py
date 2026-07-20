from __future__ import annotations

from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction
from PIL import Image, ImageDraw, ImageFont

from apps.categories.models import Category
from apps.products.models import Product, ProductOption
from apps.site_settings.models import SiteSetting
from apps.web.models import AnnouncementBar, FAQ, HeroSlider, HomeSection, Offer, Review, SiteStatistic, TrustFeature


def _paint_placeholder(relative_path: str, size: tuple[int, int], title: str, subtitle: str = "", base_color: str = "#6d5efc") -> str:
    media_root = Path(settings.MEDIA_ROOT)
    target = media_root / relative_path
    target.parent.mkdir(parents=True, exist_ok=True)

    if not target.exists():
        image = Image.new("RGB", size, base_color)
        draw = ImageDraw.Draw(image)
        width, height = size

        accent = "#ffffff"
        overlay = "#111827"
        draw.rectangle((0, 0, width, max(70, height // 7)), fill=overlay)
        draw.rectangle((0, height - max(90, height // 6), width, height), fill=overlay)

        font_large = ImageFont.load_default()
        font_small = ImageFont.load_default()
        title_bbox = draw.multiline_textbbox((0, 0), title, font=font_large, spacing=8)
        title_x = max(48, (width - (title_bbox[2] - title_bbox[0])) // 2)
        title_y = max(120, height // 3)
        draw.multiline_text((title_x, title_y), title, fill=accent, font=font_large, spacing=8, align="left")

        if subtitle:
            subtitle_bbox = draw.multiline_textbbox((0, 0), subtitle, font=font_small, spacing=6)
            subtitle_x = max(48, (width - (subtitle_bbox[2] - subtitle_bbox[0])) // 2)
            subtitle_y = title_y + (title_bbox[3] - title_bbox[1]) + 20
            draw.multiline_text((subtitle_x, subtitle_y), subtitle, fill="#e5e7eb", font=font_small, spacing=6, align="left")

        image.save(target)

    return relative_path.replace("\\", "/")


class Command(BaseCommand):
    help = "Seed test catalog, homepage content, and placeholder images."

    @transaction.atomic
    def handle(self, *args, **options):
        categories = [
            {
                "slug": "telegram",
                "title": "تلگرام",
                "description": "اشتراک‌ها و خدمات مرتبط با تلگرام",
                "icon": "Send",
                "short_description": "محصولات سریع برای تلگرام",
                "color": "#2AABEE",
                "sorting": 1,
                "is_featured": True,
                "seo_title": "خرید تلگرام",
                "seo_description": "خرید سریع سرویس‌های تلگرام با تحویل فوری.",
                "png_icon": _paint_placeholder("seed/categories/telegram-icon.png", (640, 640), "TG", "Telegram", "#2AABEE"),
                "cover_image": _paint_placeholder("seed/categories/telegram-cover.png", (1400, 900), "Telegram", "Premium services and stars", "#2AABEE"),
            },
            {
                "slug": "ai",
                "title": "هوش مصنوعی",
                "description": "اشتراک‌های ChatGPT، Claude و Gemini",
                "icon": "Sparkles",
                "short_description": "ابزارهای هوش مصنوعی",
                "color": "#7c3aed",
                "sorting": 2,
                "is_featured": True,
                "seo_title": "خرید اشتراک هوش مصنوعی",
                "seo_description": "دسترسی به سرویس‌های هوش مصنوعی با قیمت مناسب.",
                "png_icon": _paint_placeholder("seed/categories/ai-icon.png", (640, 640), "AI", "Models", "#7c3aed"),
                "cover_image": _paint_placeholder("seed/categories/ai-cover.png", (1400, 900), "AI", "ChatGPT, Claude, Gemini", "#7c3aed"),
            },
            {
                "slug": "music",
                "title": "موسیقی",
                "description": "اشتراک سرویس‌های موسیقی",
                "icon": "Music",
                "short_description": "سرگرمی و موزیک",
                "color": "#ef4444",
                "sorting": 3,
                "is_featured": True,
                "seo_title": "خرید اشتراک موسیقی",
                "seo_description": "اشتراک سرویس‌های موسیقی با تحویل تستی برای بررسی سایت.",
                "png_icon": _paint_placeholder("seed/categories/music-icon.png", (640, 640), "MU", "Music", "#ef4444"),
                "cover_image": _paint_placeholder("seed/categories/music-cover.png", (1400, 900), "Music", "Streaming subscriptions", "#ef4444"),
            },
            {
                "slug": "streaming",
                "title": "استریم",
                "description": "نتفلیکس، یوتیوب پرمیوم و سرویس‌های ویدیویی",
                "icon": "Play",
                "short_description": "تماشا و سرگرمی",
                "color": "#f59e0b",
                "sorting": 4,
                "is_featured": False,
                "seo_title": "اشتراک استریم",
                "seo_description": "نمونه داده برای سرویس‌های استریم و ویدیو.",
                "png_icon": _paint_placeholder("seed/categories/streaming-icon.png", (640, 640), "ST", "Video", "#f59e0b"),
                "cover_image": _paint_placeholder("seed/categories/streaming-cover.png", (1400, 900), "Streaming", "Video subscriptions", "#f59e0b"),
            },
        ]

        category_map: dict[str, Category] = {}
        for item in categories:
            category_map[item["slug"]], _ = Category.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "title": item["title"],
                    "description": item["description"],
                    "icon": item["icon"],
                    "short_description": item["short_description"],
                    "color": item["color"],
                    "sorting": item["sorting"],
                    "is_featured": item["is_featured"],
                    "show_on_homepage": True,
                    "seo_title": item["seo_title"],
                    "seo_description": item["seo_description"],
                    "status": Category.Status.ACTIVE,
                    "png_icon": item["png_icon"],
                    "cover_image": item["cover_image"],
                },
            )

        products = [
            {
                "slug": "telegram-premium",
                "category": "telegram",
                "title": "تلگرام پرمیوم",
                "description": "اشتراک پرمیوم تلگرام با تحویل سریع و مناسب تست.",
                "price": 320000,
                "icon": "Send",
                "cover_image": _paint_placeholder("seed/products/telegram-premium.png", (1400, 900), "Telegram Premium", "Fast delivery for testing", "#2AABEE"),
                "brand_name": "Telegram",
                "short_description": "اشتراک پرمیوم با فعال‌سازی سریع",
                "is_featured": True,
                "show_on_homepage": True,
                "rating": "4.9",
                "sales_count": 1280,
                "discount_percent": 10,
                "stock_status": Product.StockStatus.IN_STOCK,
                "badge_text": "پرفروش",
                "sort_order": 1,
                "options": [
                    {"label": "۱ ماهه", "base_price": 320000, "final_price": 289000, "sort_order": 1},
                    {"label": "۳ ماهه", "base_price": 860000, "final_price": 790000, "sort_order": 2},
                    {"label": "۱۲ ماهه", "base_price": 3200000, "final_price": 2950000, "sort_order": 3},
                ],
            },
            {
                "slug": "telegram-stars",
                "category": "telegram",
                "title": "تلگرام استارز",
                "description": "بسته‌های استارز برای تست خرید و نمایش قیمت.",
                "price": 95000,
                "icon": "Star",
                "cover_image": _paint_placeholder("seed/products/telegram-stars.png", (1400, 900), "Telegram Stars", "Digital credits", "#0ea5e9"),
                "brand_name": "Telegram",
                "short_description": "بسته‌های استارز فوری",
                "is_featured": False,
                "show_on_homepage": True,
                "rating": "4.7",
                "sales_count": 860,
                "discount_percent": 0,
                "stock_status": Product.StockStatus.LIMITED,
                "badge_text": "فوری",
                "sort_order": 2,
                "options": [
                    {"label": "۱۰۰ استارز", "base_price": 95000, "final_price": None, "sort_order": 1},
                    {"label": "۵۰۰ استارز", "base_price": 430000, "final_price": 399000, "sort_order": 2},
                ],
            },
            {
                "slug": "chatgpt-plus",
                "category": "ai",
                "title": "ChatGPT Plus",
                "description": "اشتراک ChatGPT Plus با داده نمونه برای تست UI و API.",
                "price": 1250000,
                "icon": "Bot",
                "cover_image": _paint_placeholder("seed/products/chatgpt-plus.png", (1400, 900), "ChatGPT Plus", "AI subscription", "#7c3aed"),
                "brand_name": "OpenAI",
                "short_description": "دسترسی سریع به مدل‌های پیشرفته",
                "is_featured": True,
                "show_on_homepage": True,
                "rating": "5.0",
                "sales_count": 2140,
                "discount_percent": 15,
                "stock_status": Product.StockStatus.IN_STOCK,
                "badge_text": "ویژه",
                "sort_order": 3,
                "options": [
                    {"label": "ماهانه", "base_price": 1250000, "final_price": 1150000, "sort_order": 1},
                    {"label": "سه ماهه", "base_price": 3400000, "final_price": 3150000, "sort_order": 2},
                ],
            },
            {
                "slug": "claude-pro",
                "category": "ai",
                "title": "Claude Pro",
                "description": "نمونه محصول Claude Pro برای تست جریان سفارش.",
                "price": 1300000,
                "icon": "Cpu",
                "cover_image": _paint_placeholder("seed/products/claude-pro.png", (1400, 900), "Claude Pro", "Anthropic plan", "#8b5cf6"),
                "brand_name": "Anthropic",
                "short_description": "یک پلن تستی برای Claude",
                "is_featured": True,
                "show_on_homepage": True,
                "rating": "4.8",
                "sales_count": 980,
                "discount_percent": 8,
                "stock_status": Product.StockStatus.IN_STOCK,
                "badge_text": "جدید",
                "sort_order": 4,
                "options": [
                    {"label": "ماهانه", "base_price": 1300000, "final_price": 1210000, "sort_order": 1},
                    {"label": "سه ماهه", "base_price": 3600000, "final_price": 3320000, "sort_order": 2},
                ],
            },
            {
                "slug": "gemini-advanced",
                "category": "ai",
                "title": "Gemini Advanced",
                "description": "محصول تستی Gemini Advanced با فیلدهای کامل.",
                "price": 1150000,
                "icon": "Brain",
                "cover_image": _paint_placeholder("seed/products/gemini-advanced.png", (1400, 900), "Gemini Advanced", "Google AI plan", "#2563eb"),
                "brand_name": "Google",
                "short_description": "گزینه‌ای برای تست مدل هوش مصنوعی",
                "is_featured": False,
                "show_on_homepage": True,
                "rating": "4.6",
                "sales_count": 730,
                "discount_percent": 12,
                "stock_status": Product.StockStatus.LIMITED,
                "badge_text": "محبوب",
                "sort_order": 5,
                "options": [
                    {"label": "ماهانه", "base_price": 1150000, "final_price": 1020000, "sort_order": 1},
                ],
            },
            {
                "slug": "spotify-premium",
                "category": "music",
                "title": "Spotify Premium",
                "description": "اشتراک اسپاتیفای برای تست کارت محصول و صفحه خرید.",
                "price": 890000,
                "icon": "Music",
                "cover_image": _paint_placeholder("seed/products/spotify-premium.png", (1400, 900), "Spotify Premium", "Music streaming", "#10b981"),
                "brand_name": "Spotify",
                "short_description": "بدون تبلیغ و با دانلود آفلاین",
                "is_featured": True,
                "show_on_homepage": True,
                "rating": "4.8",
                "sales_count": 1550,
                "discount_percent": 5,
                "stock_status": Product.StockStatus.IN_STOCK,
                "badge_text": "پیشنهاد",
                "sort_order": 6,
                "options": [
                    {"label": "۱ ماهه", "base_price": 890000, "final_price": 845000, "sort_order": 1},
                    {"label": "۶ ماهه", "base_price": 4800000, "final_price": 4450000, "sort_order": 2},
                ],
            },
            {
                "slug": "youtube-premium",
                "category": "streaming",
                "title": "YouTube Premium",
                "description": "نمونه اشتراک یوتیوب پرمیوم برای تکمیل لیست تست.",
                "price": 780000,
                "icon": "Play",
                "cover_image": _paint_placeholder("seed/products/youtube-premium.png", (1400, 900), "YouTube Premium", "Video streaming", "#ef4444"),
                "brand_name": "YouTube",
                "short_description": "پخش بدون تبلیغ و دانلود آفلاین",
                "is_featured": False,
                "show_on_homepage": True,
                "rating": "4.7",
                "sales_count": 640,
                "discount_percent": 9,
                "stock_status": Product.StockStatus.IN_STOCK,
                "badge_text": "",
                "sort_order": 7,
                "options": [
                    {"label": "ماهانه", "base_price": 780000, "final_price": 710000, "sort_order": 1},
                ],
            },
            {
                "slug": "netflix-account",
                "category": "streaming",
                "title": "Netflix Account",
                "description": "حساب تستی نتفلیکس برای بررسی کارت محصول و قیمت.",
                "price": 980000,
                "icon": "Tv",
                "cover_image": _paint_placeholder("seed/products/netflix-account.png", (1400, 900), "Netflix", "Streaming account", "#dc2626"),
                "brand_name": "Netflix",
                "short_description": "نمونه محصول برای سرویس‌های ویدیویی",
                "is_featured": False,
                "show_on_homepage": True,
                "rating": "4.5",
                "sales_count": 410,
                "discount_percent": 0,
                "stock_status": Product.StockStatus.OUT_OF_STOCK,
                "badge_text": "ناموجود",
                "sort_order": 8,
                "options": [
                    {"label": "استاندارد", "base_price": 980000, "final_price": None, "sort_order": 1},
                ],
            },
        ]

        for item in products:
            product, _ = Product.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "category": category_map[item["category"]],
                    "title": item["title"],
                    "description": item["description"],
                    "price": item["price"],
                    "icon": item["icon"],
                    "cover_image": item["cover_image"],
                    "is_active": True,
                    "sort_order": item["sort_order"],
                    "brand_name": item["brand_name"],
                    "short_description": item["short_description"],
                    "is_featured": item["is_featured"],
                    "show_on_homepage": item["show_on_homepage"],
                    "rating": item["rating"],
                    "sales_count": item["sales_count"],
                    "discount_percent": item["discount_percent"],
                    "stock_status": item["stock_status"],
                    "badge_text": item["badge_text"],
                },
            )

            for option_data in item["options"]:
                ProductOption.objects.update_or_create(
                    product=product,
                    label=option_data["label"],
                    defaults={
                        "base_price": option_data["base_price"],
                        "final_price": option_data["final_price"],
                        "sort_order": option_data["sort_order"],
                        "is_active": True,
                    },
                )

        home_sections = [
            ("categories", "دسته‌بندی‌ها", "انتخاب سریع", "دسته‌بندی‌های اصلی برای دسترسی سریع به محصولات.", 1),
            ("popular_products", "محصولات پرطرفدار", "محصولات", "محصولاتی که برای تست صفحه اصلی و API باید دیده شوند.", 2),
            ("featured_products", "محصولات ویژه", "ویژه", "محصولات منتخب با نمایش برجسته در صفحه اصلی.", 3),
            ("faq", "سوالات متداول", "FAQ", "پاسخ‌های نمونه برای بررسی بخش سوالات متداول.", 4),
            ("reviews", "نظرات مشتریان", "بازخورد", "دیدگاه‌های نمونه برای تست نمایش نظرات.", 5),
        ]
        for key, title, subtitle, description, order in home_sections:
            HomeSection.objects.update_or_create(
                key=key,
                defaults={
                    "title": title,
                    "subtitle": subtitle,
                    "description": description,
                    "is_active": True,
                    "display_order": order,
                },
            )

        AnnouncementBar.objects.update_or_create(
            pk=1,
            defaults={
                "text": "نسخه تستی سایت آماده است - با داده‌های نمونه برای بررسی سریع UI و API",
                "link_text": "مشاهده محصولات",
                "link_url": "#featured-products",
                "is_active": True,
                "display_order": 1,
            },
        )

        HeroSlider.objects.update_or_create(
            pk=1,
            defaults={
                "title": "فروشگاه اشتراک با داده تستی",
                "subtitle": "آماده برای بررسی سریع صفحات",
                "description": "چند محصول نمونه، عکس‌های placeholder، و گزینه‌های خرید برای تست کامل سایت.",
                "button_text": "مشاهده محصولات",
                "button_url": "#featured-products",
                "secondary_button_text": "دسته‌بندی‌ها",
                "secondary_button_url": "#categories",
                "badge_text": "نسخه تست",
                "is_active": True,
                "display_order": 1,
                "background_image": _paint_placeholder("seed/home/hero-background.png", (1600, 900), "Test Store", "Subscription catalog", "#111827"),
                "foreground_image": _paint_placeholder("seed/home/hero-foreground.png", (900, 900), "Products", "Ready for testing", "#374151"),
            },
        )

        Offer.objects.update_or_create(
            pk=1,
            defaults={
                "title": "تخفیف تستی روی محصولات منتخب",
                "subtitle": "برای بررسی بنر و لینک‌های CTA",
                "button_text": "مشاهده تخفیف‌ها",
                "button_url": "#featured-products",
                "background_color": "#f59e0b",
                "is_active": True,
                "display_order": 1,
                "banner_image": _paint_placeholder("seed/home/offer.png", (1600, 500), "Special Offer", "Test banner", "#f59e0b"),
            },
        )

        trust_features = [
            ("ShieldCheck", "پرداخت امن", "فرآیند خرید برای تست با داده‌های امن و شفاف"),
            ("Clock", "تحویل سریع", "محتوا و عکس‌ها بلافاصله بعد از seed در سایت دیده می‌شوند"),
            ("Headset", "پشتیبانی", "داده‌های تماس و لینک پشتیبانی برای بررسی کامل UI"),
        ]
        for order, (icon, title, description) in enumerate(trust_features, start=1):
            TrustFeature.objects.update_or_create(
                title=title,
                defaults={
                    "icon": icon,
                    "description": description,
                    "display_order": order,
                    "is_active": True,
                },
            )

        statistics = [
            ("محصول نمونه", "8", "+", "Package"),
            ("دسته‌بندی", "4", "+", "Grid2X2"),
            ("کاربر تستی", "1200", "+", "Users"),
            ("سفارش آزمایشی", "5400", "+", "ShoppingCart"),
        ]
        for order, (label, value, suffix, icon) in enumerate(statistics, start=1):
            SiteStatistic.objects.update_or_create(
                label=label,
                defaults={
                    "value": value,
                    "suffix": suffix,
                    "icon": icon,
                    "display_order": order,
                    "is_active": True,
                },
            )

        faqs = [
            ("این داده‌ها واقعی هستند؟", "خیر. این‌ها داده‌های تستی برای بررسی ظاهر سایت، API و تصاویر محصول هستند."),
            ("چطور دوباره seed بزنم؟", "کافی است دوباره همین command را اجرا کنید. رکوردها با همان slug/key به‌روزرسانی می‌شوند."),
            ("عکس‌ها از کجا می‌آیند؟", "عکس‌های placeholder به‌صورت خودکار داخل media/seed ساخته می‌شوند."),
        ]
        for order, (question, answer) in enumerate(faqs, start=1):
            FAQ.objects.update_or_create(
                question=question,
                defaults={
                    "answer": answer,
                    "display_order": order,
                    "is_active": True,
                },
            )

        reviews = [
            ("علی رضایی", "تست‌کننده", "صفحه محصول و دسته‌بندی‌ها با این داده‌ها خیلی سریع قابل بررسی شد.", 5, 1),
            ("مریم حسینی", "QA", "عکس‌ها و کارت‌های محصول خوب در UI نمایش داده می‌شوند.", 5, 2),
            ("سارا محمدی", "Product", "برای تست API و صفحه اصلی، این seed کامل و کاربردی است.", 4, 3),
        ]
        for author_name, role, content, rating, order in reviews:
            Review.objects.update_or_create(
                author_name=author_name,
                defaults={
                    "role": role,
                    "content": content,
                    "rating": rating,
                    "display_order": order,
                    "is_active": True,
                    "avatar": _paint_placeholder(f"seed/home/reviews/review-{order}.png", (800, 800), author_name, role, "#334155"),
                },
            )

        SiteSetting.objects.update_or_create(
            pk=1,
            defaults={
                "site_name": "Yespanel",
                "site_tagline": "Seed data for quick testing",
                "seo_title": "Yespanel - تست سریع سایت",
                "seo_description": "داده‌های تستی برای بررسی UI، API و تصاویر محصولات.",
                "footer_text": "Yespanel",
                "footer_description": "نسخه دمو با داده‌های نمونه برای تست سریع.",
                "email": "test@example.com",
                "phone": "02100000000",
                "address": "Tehran, Iran",
                "working_hours": "Sat-Thu 09:00-18:00",
                "support_telegram_id": "@yespanel_support",
                "support_bot_url": "https://t.me/yespanel_support_bot",
                "logo": _paint_placeholder("seed/site/logo.png", (900, 360), "Yespanel", "Demo store", "#111827"),
                "favicon": _paint_placeholder("seed/site/favicon.png", (256, 256), "Y", "Demo", "#111827"),
                "default_seo_image": _paint_placeholder("seed/site/seo-image.png", (1200, 630), "Yespanel", "Test catalog", "#111827"),
            },
        )

        self.stdout.write(self.style.SUCCESS("Demo catalog seed completed"))
