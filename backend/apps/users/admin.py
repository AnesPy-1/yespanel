from django.contrib import admin

from apps.users.models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("phone", "role", "status", "is_verified", "is_active", "created_at")
    search_fields = ("phone", "first_name", "last_name", "email", "telegram_username")
    list_filter = ("role", "status", "is_verified", "is_active")

