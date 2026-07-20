from __future__ import annotations

from apps.notifications.models import Notification


class NotificationService:
    def create(self, **kwargs) -> Notification:
        return Notification.objects.create(**kwargs)

