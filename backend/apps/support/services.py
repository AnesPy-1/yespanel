from __future__ import annotations

from apps.support.models import Ticket


class SupportService:
    def create_ticket(self, *, user, subject: str, description: str, priority: str) -> Ticket:
        return Ticket.objects.create(user=user, subject=subject, description=description, priority=priority)

