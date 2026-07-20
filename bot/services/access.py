from __future__ import annotations

from apps.bot_manager.models import BotAdmin
from bot.models.runtime import BotIdentity


def is_admin(telegram_user_id: int) -> bool:
    return BotAdmin.objects.filter(telegram_user_id=telegram_user_id, is_active=True).exists()


def get_admin(telegram_user_id: int) -> BotAdmin | None:
    return BotAdmin.objects.select_related("user").filter(telegram_user_id=telegram_user_id, is_active=True).first()


def get_identity(update) -> BotIdentity:
    user = update.effective_user
    return BotIdentity(
        telegram_user_id=int(user.id),
        username=user.username,
        full_name=" ".join(part for part in [user.first_name, user.last_name] if part) or None,
    )

