from __future__ import annotations

from ninja import Schema


class NotificationOut(Schema):
    id: str
    title: str
    body: str
    channel: str
    is_read: bool

