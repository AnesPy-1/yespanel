from __future__ import annotations

from django.db import models

from apps.common.models import TimeStampedUUIDModel


class SiteSetting(TimeStampedUUIDModel):
    site_name = models.CharField(max_length=120, blank=True, default="Yespanel")
    site_tagline = models.CharField(max_length=220, blank=True, default="")
    logo = models.ImageField(upload_to="site/", null=True, blank=True)
    favicon = models.ImageField(upload_to="site/", null=True, blank=True)
    default_seo_image = models.ImageField(upload_to="site/", null=True, blank=True)
    seo_title = models.CharField(max_length=160, blank=True, default="")
    seo_description = models.CharField(max_length=320, blank=True, default="")
    footer_text = models.CharField(max_length=255, blank=True, default="")
    footer_description = models.TextField(blank=True, default="")
    email = models.EmailField(blank=True, default="")
    phone = models.CharField(max_length=32, blank=True, default="")
    address = models.CharField(max_length=255, blank=True, default="")
    working_hours = models.CharField(max_length=120, blank=True, default="")
    telegram_url = models.URLField(blank=True, default="")
    instagram_url = models.URLField(blank=True, default="")
    whatsapp_url = models.URLField(blank=True, default="")
    linkedin_url = models.URLField(blank=True, default="")
    github_url = models.URLField(blank=True, default="")
    youtube_url = models.URLField(blank=True, default="")
    aparat_url = models.URLField(blank=True, default="")
    x_url = models.URLField(blank=True, default="")
    support_telegram_id = models.CharField(max_length=64, blank=True, default="")
    support_bot_url = models.URLField(blank=True, default="")

    class Meta:
        verbose_name = "Site setting"
        verbose_name_plural = "Site settings"

    def __str__(self) -> str:
        return "Site settings"

    @classmethod
    def get_solo(cls) -> "SiteSetting":
        settings = cls.objects.first()
        if settings:
            return settings
        return cls.objects.create()
