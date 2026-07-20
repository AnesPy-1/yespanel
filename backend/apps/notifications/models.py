from __future__ import annotations

from django.db import models

from apps.common.models import TimeStampedUUIDModel
from apps.users.models import User


class Notification(TimeStampedUUIDModel):
    class Channel(models.TextChoices):
        DATABASE = "database", "Database"
        SMS = "sms", "SMS"
        TELEGRAM = "telegram", "Telegram"
        EMAIL = "email", "Email"
        PUSH = "push", "Push"

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    title = models.CharField(max_length=180)
    body = models.TextField()
    channel = models.CharField(max_length=20, choices=Channel.choices, default=Channel.DATABASE)
    payload = models.JSONField(default=dict, blank=True)
    is_read = models.BooleanField(default=False)

