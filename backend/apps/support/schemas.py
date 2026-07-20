from __future__ import annotations

from ninja import Schema


class TicketCreateIn(Schema):
    subject: str
    description: str
    priority: str = "medium"


class TicketOut(Schema):
    id: str
    subject: str
    description: str
    status: str
    priority: str

