from django.contrib import admin

from apps.products.models import Product, ProductOption


class ProductOptionInline(admin.TabularInline):
    model = ProductOption
    extra = 1
    fields = ("label", "base_price", "final_price", "sort_order", "is_active")
    ordering = ("sort_order", "base_price")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    inlines = [ProductOptionInline]
    list_display = (
        "title",
        "slug",
        "category",
        "brand_name",
        "price",
        "is_featured",
        "show_on_homepage",
        "is_active",
        "sort_order",
        "option_count",
        "created_at",
    )
    search_fields = ("title", "slug")
    list_filter = ("is_active", "is_featured", "show_on_homepage", "category")

    def option_count(self, obj):
        return obj.options.count()

    option_count.short_description = "Options"
