from __future__ import annotations

from django.db import models

from apps.common.models import TimeStampedUUIDModel
from apps.orders.models import Order, PaymentStatus
from apps.products.models import Product
from apps.users.models import User


class ProxyType(models.TextChoices):
    NONE = "none", "None"
    HTTP = "http", "HTTP"
    SOCKS5 = "socks5", "SOCKS5"
    MTPROTO = "mtproto", "MTProto"


class BotManagerSettings(TimeStampedUUIDModel):
    bot_token = models.CharField(max_length=255, blank=True, default="")
    api_id = models.CharField(max_length=64, blank=True, default="")
    api_hash = models.CharField(max_length=128, blank=True, default="")
    proxy_type = models.CharField(max_length=20, choices=ProxyType.choices, default=ProxyType.NONE)
    proxy_url = models.URLField(blank=True, default="")
    proxy_host = models.CharField(max_length=255, blank=True, default="")
    proxy_port = models.PositiveIntegerField(null=True, blank=True)
    proxy_username = models.CharField(max_length=128, blank=True, default="")
    proxy_password = models.CharField(max_length=128, blank=True, default="")
    backup_interval_minutes = models.PositiveIntegerField(default=10)
    group_id = models.BigIntegerField(null=True, blank=True)
    topic_orders_id = models.BigIntegerField(null=True, blank=True)
    topic_payments_id = models.BigIntegerField(null=True, blank=True)
    topic_users_id = models.BigIntegerField(null=True, blank=True)
    topic_backup_id = models.BigIntegerField(null=True, blank=True)
    reports_enabled = models.BooleanField(default=True)
    auto_backup_enabled = models.BooleanField(default=True)
    restore_enabled = models.BooleanField(default=True)
    admin_only_mode = models.BooleanField(default=True)
    support_message = models.TextField(blank=True, default="")
    event_poll_seconds = models.PositiveIntegerField(default=15)

    class Meta:
        verbose_name = "Bot Manager"
        verbose_name_plural = "Bot Manager"

    def __str__(self) -> str:
        return "Bot Manager"

    @classmethod
    def get_solo(cls) -> "BotManagerSettings":
        instance = cls.objects.order_by("created_at").first()
        if instance:
            return instance
        return cls.objects.create()


class BotAdmin(TimeStampedUUIDModel):
    telegram_user_id = models.BigIntegerField(unique=True, db_index=True)
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name="bot_admin_links")
    is_active = models.BooleanField(default=True)
    can_manage_orders = models.BooleanField(default=True)
    can_manage_users = models.BooleanField(default=True)
    can_manage_reports = models.BooleanField(default=True)
    can_manage_backups = models.BooleanField(default=True)
    can_manage_restore = models.BooleanField(default=True)
    notes = models.CharField(max_length=255, blank=True, default="")

    class Meta:
        verbose_name = "Bot Admin"
        verbose_name_plural = "Bot Admins"

    def __str__(self) -> str:
        if self.user_id:
            return f"{self.telegram_user_id} - {self.user.phone}"
        return str(self.telegram_user_id)


class BotEvent(TimeStampedUUIDModel):
    class EventType(models.TextChoices):
        ORDER_CREATED = "order_created", "Order Created"
        ORDER_PAID = "order_paid", "Order Paid"
        PAYMENT_CREATED = "payment_created", "Payment Created"
        PAYMENT_PAID = "payment_paid", "Payment Paid"
        USER_CREATED = "user_created", "User Created"
        USER_UPDATED = "user_updated", "User Updated"
        BACKUP_CREATED = "backup_created", "Backup Created"
        BACKUP_FAILED = "backup_failed", "Backup Failed"
        RESTORE_CREATED = "restore_created", "Restore Created"
        RESTORE_FAILED = "restore_failed", "Restore Failed"
        SYSTEM = "system", "System"

    event_type = models.CharField(max_length=32, choices=EventType.choices)
    title = models.CharField(max_length=180)
    message = models.TextField()
    payload = models.JSONField(default=dict, blank=True)
    order = models.ForeignKey(Order, null=True, blank=True, on_delete=models.SET_NULL, related_name="bot_events")
    product = models.ForeignKey(Product, null=True, blank=True, on_delete=models.SET_NULL, related_name="bot_events")
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name="bot_events")
    payment_status = models.CharField(max_length=20, choices=PaymentStatus.choices, blank=True, default="")
    processed_at = models.DateTimeField(null=True, blank=True)
    process_attempts = models.PositiveIntegerField(default=0)
    last_error = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Bot Event"
        verbose_name_plural = "Bot Events"

    def __str__(self) -> str:
        return f"{self.event_type}: {self.title}"
