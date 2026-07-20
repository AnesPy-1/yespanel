from django.contrib import admin

from apps.categories.models import Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "status", "sorting", "is_featured", "show_on_homepage", "created_at")
    search_fields = ("title", "slug")
    list_filter = ("status", "is_featured", "show_on_homepage")
