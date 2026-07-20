from __future__ import annotations

from telegram import Update
from telegram.constants import ParseMode
from telegram.ext import ContextTypes

from bot.handlers.common import require_admin
from bot.services.orders import get_order_by_public_number
from bot.services.reporting import format_order_summary
from bot.utils.text import chunk_text, escape_html, normalize_order_number


async def order_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not await require_admin(update, context):
        return

    if not context.args:
        await update.effective_message.reply_text("شماره سفارش را بفرستید. مثال: `YP-123456789012`", parse_mode=ParseMode.MARKDOWN)
        return

    order_number = normalize_order_number(" ".join(context.args))
    order = get_order_by_public_number(order_number)
    if not order:
        await update.effective_message.reply_text("سفارش پیدا نشد.")
        return

    summary = f"<pre>{escape_html(format_order_summary(order))}</pre>"
    for part in chunk_text(summary, 3500):
        await update.effective_message.reply_text(part, parse_mode=ParseMode.HTML)
