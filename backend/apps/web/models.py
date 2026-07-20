from __future__ import annotations

from django.db import models

from apps.common.models import TimeStampedUUIDModel


class AnnouncementBar(TimeStampedUUIDModel):
    text = models.CharField(max_length=220)
    link_text = models.CharField(max_length=80, blank=True, default="")
    link_url = models.URLField(blank=True, default="")
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "Announcement bar"
        verbose_name_plural = "Announcement bars"

    def __str__(self) -> str:
        return self.text


class HomeSection(TimeStampedUUIDModel):
    key = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=160)
    subtitle = models.CharField(max_length=220, blank=True, default="")
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "title"]
        verbose_name = "Home section"
        verbose_name_plural = "Home sections"

    def __str__(self) -> str:
        return self.title


class HeroSlider(TimeStampedUUIDModel):
    title = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=220, blank=True, default="")
    description = models.TextField(blank=True, default="")
    button_text = models.CharField(max_length=80, blank=True, default="")
    button_url = models.CharField(max_length=255, blank=True, default="")
    secondary_button_text = models.CharField(max_length=80, blank=True, default="")
    secondary_button_url = models.CharField(max_length=255, blank=True, default="")
    background_image = models.ImageField(upload_to="home/hero/backgrounds/", null=True, blank=True)
    foreground_image = models.ImageField(upload_to="home/hero/foregrounds/", null=True, blank=True)
    badge_text = models.CharField(max_length=80, blank=True, default="")
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "Hero slider"
        verbose_name_plural = "Hero sliders"

    def __str__(self) -> str:
        return self.title


class Offer(TimeStampedUUIDModel):
    title = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=220, blank=True, default="")
    banner_image = models.ImageField(upload_to="home/offers/", null=True, blank=True)
    button_text = models.CharField(max_length=80, blank=True, default="")
    button_url = models.CharField(max_length=255, blank=True, default="")
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    background_color = models.CharField(max_length=32, blank=True, default="#ffb224")
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "Offer"
        verbose_name_plural = "Offers"

    def __str__(self) -> str:
        return self.title


class TrustFeature(TimeStampedUUIDModel):
    icon = models.CharField(max_length=64, blank=True, default="")
    title = models.CharField(max_length=120)
    description = models.CharField(max_length=255)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "title"]
        verbose_name = "Trust feature"
        verbose_name_plural = "Trust features"

    def __str__(self) -> str:
        return self.title


class SiteStatistic(TimeStampedUUIDModel):
    label = models.CharField(max_length=120)
    value = models.CharField(max_length=32)
    suffix = models.CharField(max_length=32, blank=True, default="")
    icon = models.CharField(max_length=64, blank=True, default="")
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "label"]
        verbose_name = "Site statistic"
        verbose_name_plural = "Site statistics"

    def __str__(self) -> str:
        return self.label


class FAQ(TimeStampedUUIDModel):
    question = models.CharField(max_length=220)
    answer = models.TextField()
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"

    def __str__(self) -> str:
        return self.question


class Banner(TimeStampedUUIDModel):
    section_key = models.SlugField(max_length=80, blank=True, default="")
    title = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=220, blank=True, default="")
    image = models.ImageField(upload_to="home/banners/", null=True, blank=True)
    button_text = models.CharField(max_length=80, blank=True, default="")
    button_url = models.CharField(max_length=255, blank=True, default="")
    background_color = models.CharField(max_length=32, blank=True, default="#ffffff")
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "Banner"
        verbose_name_plural = "Banners"

    def __str__(self) -> str:
        return self.title


class Review(TimeStampedUUIDModel):
    author_name = models.CharField(max_length=120)
    role = models.CharField(max_length=120, blank=True, default="")
    content = models.TextField()
    avatar = models.ImageField(upload_to="home/reviews/", null=True, blank=True)
    rating = models.PositiveSmallIntegerField(default=5)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "Review"
        verbose_name_plural = "Reviews"

    def __str__(self) -> str:
        return self.author_name
