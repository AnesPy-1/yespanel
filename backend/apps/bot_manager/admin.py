from __future__ import annotations

from django.contrib import admin
from django.db import DatabaseError, OperationalError

from apps.bot_manager.models import BotAdmin, BotEvent, BotManagerSettings


@admin.register(BotManagerSettings)
class BotManagerSettingsAdmin(admin.ModelAdmin):
    list_display = ("group_id", "backup_interval_minutes", "reports_enabled", "auto_backup_enabled", "restore_enabled", "admin_only_mode")
    readonly_fields = ("created_at", "updated_at")

    def has_add_permission(self, request):
        try:
            return not BotManagerSettings.objects.exists()
        except (OperationalError, DatabaseError):
            return False


@admin.register(BotAdmin)
class BotAdminAdmin(admin.ModelAdmin):
    list_display = ("telegram_user_id", "user", "is_active", "can_manage_orders", "can_manage_reports", "can_manage_backups", "can_manage_restore")
    search_fields = ("telegram_user_id", "user__phone", "notes")
    list_filter = ("is_active", "can_manage_orders", "can_manage_reports", "can_manage_backups", "can_manage_restore")


@admin.register(BotEvent)
class BotEventAdmin(admin.ModelAdmin):
    list_display = ("event_type", "title", "order", "user", "processed_at", "created_at")
    search_fields = ("title", "message", "order__order_number", "user__phone")
    list_filter = ("event_type", "processed_at", "created_at")
    readonly_fields = ("created_at", "updated_at", "processed_at", "process_attempts", "last_error", "payload")
