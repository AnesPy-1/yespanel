from __future__ import annotations

from pathlib import Path

from telegram import Update
from telegram.constants import ParseMode
from telegram.ext import ConversationHandler, ContextTypes

from bot.handlers.common import require_admin
from bot.restore.service import restore_backup_archive


RESTORE_WAIT_DOCUMENT = 1


async def restore_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    if not await require_admin(update, context):
        return ConversationHandler.END
    await update.effective_message.reply_text("فایل zip بکاپ را ارسال کنید.")
    return RESTORE_WAIT_DOCUMENT


async def restore_receive_document(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    if not await require_admin(update, context):
        return ConversationHandler.END

    document = update.effective_message.document
    if not document:
        await update.effective_message.reply_text("فایل معتبری دریافت نشد.")
        return RESTORE_WAIT_DOCUMENT

    file = await context.bot.get_file(document.file_id)
    target_dir = Path.cwd() / "bot" / "temp"
    target_dir.mkdir(parents=True, exist_ok=True)
    target_path = target_dir / document.file_name
    await file.download_to_drive(custom_path=str(target_path))

    try:
        result = restore_backup_archive(target_path)
        await update.effective_message.reply_text(
            f"Restore completed.\nDatabase: {'yes' if result.restored_database else 'no'}\nMedia: {'yes' if result.restored_media else 'no'}\nFiles: {result.extracted_files}",
            parse_mode=ParseMode.HTML,
        )
    finally:
        if target_path.exists():
            target_path.unlink()

    return ConversationHandler.END
