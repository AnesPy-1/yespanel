from __future__ import annotations

from django.apps import AppConfig


class BotManagerConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.bot_manager"
    verbose_name = "Bot Manager"

    def ready(self) -> None:
        from . import signals  # noqa: F401
