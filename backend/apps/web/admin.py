from __future__ import annotations

from django.contrib import admin

from apps.web.models import AnnouncementBar, Banner, FAQ, HeroSlider, HomeSection, Offer, Review, SiteStatistic, TrustFeature


@admin.register(AnnouncementBar)
class AnnouncementBarAdmin(admin.ModelAdmin):
    list_display = ("text", "is_active", "display_order", "start_date", "end_date")
    list_filter = ("is_active",)
    search_fields = ("text", "link_text")


@admin.register(HomeSection)
class HomeSectionAdmin(admin.ModelAdmin):
    list_display = ("key", "title", "is_active", "display_order")
    list_filter = ("is_active",)
    search_fields = ("key", "title")


@admin.register(HeroSlider)
class HeroSliderAdmin(admin.ModelAdmin):
    list_display = ("title", "is_active", "display_order", "start_date", "end_date")
    list_filter = ("is_active",)
    search_fields = ("title", "subtitle", "description")


@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ("title", "is_active", "display_order", "start_date", "end_date")
    list_filter = ("is_active",)
    search_fields = ("title", "subtitle")


@admin.register(TrustFeature)
class TrustFeatureAdmin(admin.ModelAdmin):
    list_display = ("title", "is_active", "display_order")
    list_filter = ("is_active",)
    search_fields = ("title", "description")


@admin.register(SiteStatistic)
class SiteStatisticAdmin(admin.ModelAdmin):
    list_display = ("label", "value", "suffix", "is_active", "display_order")
    list_filter = ("is_active",)
    search_fields = ("label", "value")


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ("question", "is_active", "display_order")
    list_filter = ("is_active",)
    search_fields = ("question", "answer")


@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ("title", "section_key", "is_active", "display_order", "start_date", "end_date")
    list_filter = ("is_active", "section_key")
    search_fields = ("title", "subtitle")


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("author_name", "role", "rating", "is_active", "display_order")
    list_filter = ("is_active", "rating")
    search_fields = ("author_name", "role", "content")
