from __future__ import annotations

from telegram.constants import ParseMode

from apps.bot_manager.models import BotEvent, BotManagerSettings
from bot.backups.service import create_backup_archive
from bot.logger import get_logger
from bot.services.reporting import event_topic_id


LOGGER = get_logger(__name__)


async def run_backup_job(context) -> None:
    settings = BotManagerSettings.get_solo()
    if not settings.auto_backup_enabled or not settings.group_id:
        return

    try:
        result = create_backup_archive()
        event = BotEvent.objects.create(
            event_type=BotEvent.EventType.BACKUP_CREATED,
            title="Automatic backup created",
            message=f"Backup completed in {result.elapsed_seconds:.2f}s",
            payload={
                "archive_path": str(result.archive_path),
                "size_bytes": result.size_bytes,
                "file_count": result.file_count,
                "elapsed_seconds": result.elapsed_seconds,
            },
        )
        with result.archive_path.open("rb") as handle:
            await context.bot.send_document(
                chat_id=settings.group_id,
                message_thread_id=settings.topic_backup_id or settings.group_id,
                document=handle,
                caption=f"Backup created: {result.archive_path.name}\nSize: {result.size_bytes} bytes",
                parse_mode=ParseMode.HTML,
            )
        event.processed_at = event.created_at
        event.save(update_fields=["processed_at", "updated_at"])
    except Exception as exc:  # pragma: no cover - defensive logging
        LOGGER.exception("Automatic backup failed")
        BotEvent.objects.create(
            event_type=BotEvent.EventType.BACKUP_FAILED,
            title="Automatic backup failed",
            message=str(exc),
            payload={"error": str(exc)},
        )
