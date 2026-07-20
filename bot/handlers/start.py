from __future__ import annotations

from telegram import Update
from telegram.constants import ParseMode
from telegram.ext import ContextTypes

from bot.handlers.common import require_admin
from bot.keyboards.inline import main_menu_keyboard
from bot.settings import load_runtime_config


async def start_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not await require_admin(update, context):
        return

    settings = load_runtime_config()
    text = [
        "<b>ربات مدیریت فروش</b>",
        "به پنل ربات خوش آمدید.",
        "",
        f"وضعیت گزارش‌ها: {'فعال' if settings.reports_enabled else 'غیرفعال'}",
        f"بکاپ خودکار: {'فعال' if settings.auto_backup_enabled else 'غیرفعال'}",
    ]
    if settings.support_message:
        text.extend(["", settings.support_message])

    await update.effective_message.reply_text(
        "\n".join(text),
        parse_mode=ParseMode.HTML,
        reply_markup=main_menu_keyboard(),
    )


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not await require_admin(update, context):
        return

    message = "\n".join(
        [
            "<b>دستورات اصلی</b>",
            "/start - شروع",
            "/order - استعلام سفارش",
            "/admin - پنل مدیریتی",
            "/backup - بکاپ فوری",
            "/restore - بازگردانی بکاپ",
        ]
    )
    await update.effective_message.reply_text(message, parse_mode=ParseMode.HTML)

