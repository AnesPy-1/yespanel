from __future__ import annotations

import logging
from pathlib import Path

from telegram import Update
from telegram.constants import ParseMode
from telegram.ext import (
    Application,
    ApplicationBuilder,
    CallbackQueryHandler,
    CommandHandler,
    ConversationHandler,
    MessageHandler,
    filters,
)
from telegram.request import HTTPXRequest

from bot.config import BotRuntimeConfig
from bot.database.django import bootstrap_django
from bot.handlers.admin import admin_command, backup_now_command
from bot.handlers.orders import order_command
from bot.handlers.restore import RESTORE_WAIT_DOCUMENT, restore_command, restore_receive_document
from bot.handlers.start import help_command, start_command
from bot.jobs.backup_job import run_backup_job
from bot.jobs.events import dispatch_pending_events
from bot.logger import configure_logging, get_logger
from bot.settings import load_runtime_config


LOGGER = get_logger(__name__)


def build_application(config: BotRuntimeConfig) -> Application:
    request = HTTPXRequest(proxy_url=config.proxy.as_proxy_url()) if config.proxy.as_proxy_url() else HTTPXRequest()
    application = ApplicationBuilder().token(config.bot_token).request(request).build()
    application.bot_data["bot_config"] = config

    application.add_handler(CommandHandler("start", start_command))
    application.add_handler(CommandHandler("help", help_command))
    application.add_handler(CommandHandler("admin", admin_command))
    application.add_handler(CommandHandler("order", order_command))
    application.add_handler(CommandHandler("backup", backup_now_command))

    restore_conversation = ConversationHandler(
        entry_points=[CommandHandler("restore", restore_command)],
        states={
            RESTORE_WAIT_DOCUMENT: [MessageHandler(filters.Document.ALL, restore_receive_document)],
        },
        fallbacks=[CommandHandler("cancel", lambda update, context: ConversationHandler.END)],
        name="restore_conversation",
        persistent=False,
    )
    application.add_handler(restore_conversation)

    application.add_handler(CallbackQueryHandler(_handle_callback, pattern=r"^bot:"))
    application.add_error_handler(_handle_error)

    if config.reports_enabled:
        application.job_queue.run_repeating(dispatch_pending_events, interval=max(10, config.event_poll_seconds), first=5)
    if config.auto_backup_enabled:
        application.job_queue.run_repeating(run_backup_job, interval=max(60, config.backup_interval_minutes * 60), first=30)

    return application


async def _handle_callback(update: Update, context) -> None:
    query = update.callback_query
    if not query:
        return
    await query.answer()
    data = query.data or ""
    if data == "bot:backup_now":
        await backup_now_command(update, context)
    elif data == "bot:help":
        await help_command(update, context)
    elif data == "bot:admin":
        await admin_command(update, context)
    elif data == "bot:order":
        await update.effective_message.reply_text("شماره سفارش را با دستور /order ارسال کنید.")
    elif data == "bot:restore":
        await update.effective_message.reply_text("برای restore از دستور /restore استفاده کنید.")


async def _handle_error(update: object, context) -> None:  # pragma: no cover - PTB callback
    LOGGER.exception("Unhandled bot error", exc_info=context.error)


def main() -> None:
    bootstrap_django()
    config = load_runtime_config()
    if not config.bot_token:
        raise RuntimeError("BOT_TOKEN is not configured")
    configure_logging(config.log_level)
    application = build_application(config)
    LOGGER.info("Starting bot polling")
    application.run_polling(allowed_updates=Update.ALL_TYPES, drop_pending_updates=True)


if __name__ == "__main__":
    main()

