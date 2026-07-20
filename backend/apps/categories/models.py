from __future__ import annotations

from django.db import models

from apps.common.models import TimeStampedUUIDModel


class Category(TimeStampedUUIDModel):
    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        HIDDEN = "hidden", "Hidden"

    slug = models.SlugField(max_length=80, unique=True, allow_unicode=True)
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=64, default="Sparkles")
    svg_icon = models.FileField(upload_to="categories/icons/svg/", null=True, blank=True)
    png_icon = models.ImageField(upload_to="categories/icons/png/", null=True, blank=True)
    cover_image = models.ImageField(upload_to="categories/", null=True, blank=True)
    color = models.CharField(max_length=32, blank=True, default="#6d5efc")
    short_description = models.CharField(max_length=255, blank=True, default="")
    sorting = models.PositiveIntegerField(default=0)
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL, related_name="children")
    is_featured = models.BooleanField(default=False)
    show_on_homepage = models.BooleanField(default=True)
    seo_title = models.CharField(max_length=160, blank=True)
    seo_description = models.CharField(max_length=320, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["sorting", "title"]

    def __str__(self) -> str:
        return self.title
