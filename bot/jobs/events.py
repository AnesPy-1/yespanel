from __future__ import annotations

from django.utils import timezone
from telegram.constants import ParseMode

from apps.bot_manager.models import BotEvent, BotManagerSettings
from bot.logger import get_logger
from bot.services.reporting import event_topic_id, render_event_message


LOGGER = get_logger(__name__)


async def dispatch_pending_events(context) -> None:
    settings = BotManagerSettings.get_solo()
    if not settings.reports_enabled or not settings.group_id:
        return

    events = BotEvent.objects.select_related("order", "product", "user").filter(processed_at__isnull=True).order_by("created_at")[:25]
    for event in events:
        try:
            topic_id = event_topic_id(settings, event)
            await context.bot.send_message(
                chat_id=settings.group_id,
                message_thread_id=topic_id or None,
                text=render_event_message(event),
                parse_mode=ParseMode.HTML,
                disable_web_page_preview=True,
            )
            event.processed_at = timezone.now()
            event.process_attempts += 1
            event.save(update_fields=["processed_at", "process_attempts", "updated_at"])
        except Exception as exc:  # pragma: no cover - defensive logging
            LOGGER.exception("Failed to dispatch event %s", event.id)
            event.process_attempts += 1
            event.last_error = str(exc)
            event.save(update_fields=["process_attempts", "last_error", "updated_at"])
