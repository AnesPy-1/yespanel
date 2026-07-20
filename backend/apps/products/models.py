from __future__ import annotations

from django.core.exceptions import ValidationError
from django.db import models

from apps.categories.models import Category
from apps.common.models import TimeStampedUUIDModel


class Product(TimeStampedUUIDModel):
    class StockStatus(models.TextChoices):
        IN_STOCK = "in_stock", "In stock"
        LIMITED = "limited", "Limited"
        OUT_OF_STOCK = "out_of_stock", "Out of stock"

    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    slug = models.SlugField(max_length=120, unique=True, allow_unicode=True)
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    price = models.PositiveIntegerField(default=0)
    icon = models.CharField(max_length=64, default="Sparkles")
    cover_image = models.ImageField(upload_to="products/", null=True, blank=True)
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    brand_name = models.CharField(max_length=120, blank=True, default="")
    short_description = models.CharField(max_length=255, blank=True, default="")
    is_featured = models.BooleanField(default=False)
    show_on_homepage = models.BooleanField(default=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=5.0)
    sales_count = models.PositiveIntegerField(default=0)
    discount_percent = models.PositiveSmallIntegerField(default=0)
    stock_status = models.CharField(max_length=20, choices=StockStatus.choices, default=StockStatus.IN_STOCK)
    badge_text = models.CharField(max_length=60, blank=True, default="")

    class Meta:
        ordering = ["sort_order", "title"]

    def __str__(self) -> str:
        return self.title


class ProductOption(TimeStampedUUIDModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="options")
    label = models.CharField(max_length=255)
    base_price = models.PositiveIntegerField()
    final_price = models.PositiveIntegerField(null=True, blank=True)
    sort_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["sort_order", "base_price", "label"]
        unique_together = ("product", "label")

    def __str__(self) -> str:
        return f"{self.product.title} - {self.label}"

    @property
    def payable_price(self) -> int:
        return self.final_price if self.final_price is not None else self.base_price

    def clean(self):
        super().clean()
        if self.final_price is not None and self.final_price > self.base_price:
            raise ValidationError({"final_price": "Final price cannot be greater than base price."})
