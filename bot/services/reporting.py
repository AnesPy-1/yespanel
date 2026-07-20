from __future__ import annotations

from apps.bot_manager.models import BotEvent
from bot.services.access import get_admin
from bot.utils.text import escape_html, join_lines


def event_topic_id(settings, event: BotEvent) -> int | None:
    if event.event_type in {BotEvent.EventType.ORDER_CREATED, BotEvent.EventType.ORDER_PAID}:
        return settings.topic_orders_id or settings.group_id
    if event.event_type in {BotEvent.EventType.PAYMENT_CREATED, BotEvent.EventType.PAYMENT_PAID}:
        return settings.topic_payments_id or settings.group_id
    if event.event_type in {BotEvent.EventType.USER_CREATED, BotEvent.EventType.USER_UPDATED}:
        return settings.topic_users_id or settings.group_id
    if event.event_type in {BotEvent.EventType.BACKUP_CREATED, BotEvent.EventType.BACKUP_FAILED, BotEvent.EventType.RESTORE_CREATED, BotEvent.EventType.RESTORE_FAILED}:
        return settings.topic_backup_id or settings.group_id
    return settings.group_id


def render_event_message(event: BotEvent) -> str:
    lines = [
        f"<b>{escape_html(event.title)}</b>",
        escape_html(event.message),
    ]
    if event.order_id:
        lines.append(f"Order: <code>{escape_html(event.order.order_number)}</code>")
    if event.user_id and event.user:
        lines.append(f"User: <code>{escape_html(event.user.phone)}</code>")
    if event.payload:
        lines.append(f"Payload: <code>{escape_html(str(event.payload))}</code>")
    return join_lines(lines)

