from __future__ import annotations

from dataclasses import replace

from bot.config import BotRuntimeConfig, load_env_config


def load_runtime_config() -> BotRuntimeConfig:
    config = load_env_config()

    try:
        from apps.bot_manager.models import BotManagerSettings
    except Exception:
        return config

    try:
        manager = BotManagerSettings.get_solo()
    except Exception:
        return config

    proxy = replace(
        config.proxy,
        proxy_type=(manager.proxy_type or config.proxy.proxy_type or "none").strip().lower(),
        proxy_url=(manager.proxy_url or config.proxy.proxy_url).strip(),
        host=(manager.proxy_host or config.proxy.host).strip(),
        port=manager.proxy_port or config.proxy.port,
        username=(manager.proxy_username or config.proxy.username).strip(),
        password=(manager.proxy_password or config.proxy.password).strip(),
    )

    return replace(
        config,
        bot_token=manager.bot_token or config.bot_token,
        api_id=int(manager.api_id) if str(manager.api_id).strip().isdigit() else config.api_id,
        api_hash=manager.api_hash or config.api_hash,
        proxy=proxy,
        group_id=manager.group_id if manager.group_id is not None else config.group_id,
        topic_orders_id=manager.topic_orders_id if manager.topic_orders_id is not None else config.topic_orders_id,
        topic_payments_id=manager.topic_payments_id if manager.topic_payments_id is not None else config.topic_payments_id,
        topic_users_id=manager.topic_users_id if manager.topic_users_id is not None else config.topic_users_id,
        topic_backup_id=manager.topic_backup_id if manager.topic_backup_id is not None else config.topic_backup_id,
        backup_interval_minutes=manager.backup_interval_minutes or config.backup_interval_minutes,
        event_poll_seconds=manager.event_poll_seconds or config.event_poll_seconds,
        reports_enabled=manager.reports_enabled,
        auto_backup_enabled=manager.auto_backup_enabled,
        restore_enabled=manager.restore_enabled,
        admin_only_mode=manager.admin_only_mode,
        support_message=manager.support_message or config.support_message,
    )

