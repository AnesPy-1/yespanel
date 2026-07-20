from __future__ import annotations

from django.db import models
from django.utils import timezone

from apps.common.models import TimeStampedUUIDModel


class OTPChallenge(TimeStampedUUIDModel):
    phone = models.CharField(max_length=11, db_index=True)
    code_hash = models.CharField(max_length=255)
    expires_at = models.DateTimeField()
    resend_count = models.PositiveSmallIntegerField(default=0)
    attempt_count = models.PositiveSmallIntegerField(default=0)
    is_used = models.BooleanField(default=False)
    meta = models.JSONField(default=dict, blank=True)

    class Meta:
        indexes = [models.Index(fields=["phone", "is_used", "expires_at"])]

    @property
    def is_expired(self) -> bool:
        return timezone.now() >= self.expires_at

