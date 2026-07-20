from __future__ import annotations

from telegram import Update
from telegram.ext import ContextTypes

from bot.services.access import is_admin


async def require_admin(update: Update, context: ContextTypes.DEFAULT_TYPE) -> bool:
    user = update.effective_user
    if not user or not is_admin(int(user.id)):
        if update.effective_message:
            await update.effective_message.reply_text("دسترسی شما برای این بخش مجاز نیست.")
        return False
    return True

