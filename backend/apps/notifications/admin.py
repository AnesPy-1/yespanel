from django.contrib import admin

from apps.notifications.models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("user", "title", "channel", "is_read", "created_at")
    search_fields = ("title", "body")
    list_filter = ("channel", "is_read")

