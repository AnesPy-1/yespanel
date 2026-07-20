from __future__ import annotations

from telegram import Update
from telegram.constants import ParseMode
from telegram.ext import ContextTypes

from bot.backups.service import create_backup_archive
from bot.handlers.common import require_admin
from bot.keyboards.inline import admin_dashboard_keyboard
from bot.services.reporting import format_order_summary
from bot.settings import load_runtime_config


async def admin_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not await require_admin(update, context):
        return

    settings = load_runtime_config()
    message = "\n".join(
        [
            "<b>Bot Manager</b>",
            f"Group ID: {settings.group_id or '-'}",
            f"Backup interval: {settings.backup_interval_minutes} min",
            f"Reports: {'on' if settings.reports_enabled else 'off'}",
            f"Auto backup: {'on' if settings.auto_backup_enabled else 'off'}",
            f"Restore: {'on' if settings.restore_enabled else 'off'}",
        ]
    )
    await update.effective_message.reply_text(message, parse_mode=ParseMode.HTML, reply_markup=admin_dashboard_keyboard())


async def backup_now_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not await require_admin(update, context):
        return

    result = create_backup_archive()
    await update.effective_message.reply_document(
        document=result.archive_path.open("rb"),
        filename=result.archive_path.name,
        caption=f"Backup completed in {result.elapsed_seconds:.2f}s ({result.size_bytes} bytes)",
    )

