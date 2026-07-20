from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(slots=True, frozen=True)
class ProxyConfig:
    proxy_type: str = "none"
    proxy_url: str = ""
    host: str = ""
    port: int | None = None
    username: str = ""
    password: str = ""

    def as_proxy_url(self) -> str | None:
        if self.proxy_url:
            return self.proxy_url
        if self.proxy_type not in {"http", "socks5"}:
            return None
        if not self.host or not self.port:
            return None
        auth = ""
        if self.username:
            auth = self.username
            if self.password:
                auth = f"{auth}:{self.password}"
            auth = f"{auth}@"
        scheme = "socks5h" if self.proxy_type == "socks5" else "http"
        return f"{scheme}://{auth}{self.host}:{self.port}"


@dataclass(slots=True, frozen=True)
class BotRuntimeConfig:
    bot_token: str
    api_id: int | None
    api_hash: str
    proxy: ProxyConfig
    group_id: int | None
    topic_orders_id: int | None
    topic_payments_id: int | None
    topic_users_id: int | None
    topic_backup_id: int | None
    backup_interval_minutes: int
    event_poll_seconds: int
    reports_enabled: bool
    auto_backup_enabled: bool
    restore_enabled: bool
    admin_only_mode: bool
    support_message: str
    log_level: str


def _env_int(name: str, default: int | None = None) -> int | None:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        return int(raw.strip())
    except ValueError:
        return default


def _env_bool(name: str, default: bool = False) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def load_env_config() -> BotRuntimeConfig:
    proxy = ProxyConfig(
        proxy_type=os.getenv("BOT_PROXY_TYPE", "none").strip().lower() or "none",
        proxy_url=os.getenv("BOT_PROXY_URL", "").strip(),
        host=os.getenv("BOT_PROXY_HOST", "").strip(),
        port=_env_int("BOT_PROXY_PORT"),
        username=os.getenv("BOT_PROXY_USERNAME", "").strip(),
        password=os.getenv("BOT_PROXY_PASSWORD", "").strip(),
    )
    return BotRuntimeConfig(
        bot_token=os.getenv("BOT_TOKEN", "").strip(),
        api_id=_env_int("BOT_API_ID"),
        api_hash=os.getenv("BOT_API_HASH", "").strip(),
        proxy=proxy,
        group_id=_env_int("BOT_GROUP_ID"),
        topic_orders_id=_env_int("BOT_TOPIC_ORDERS_ID"),
        topic_payments_id=_env_int("BOT_TOPIC_PAYMENTS_ID"),
        topic_users_id=_env_int("BOT_TOPIC_USERS_ID"),
        topic_backup_id=_env_int("BOT_TOPIC_BACKUP_ID"),
        backup_interval_minutes=_env_int("BOT_BACKUP_INTERVAL_MINUTES", 10) or 10,
        event_poll_seconds=_env_int("BOT_EVENT_POLL_SECONDS", 15) or 15,
        reports_enabled=_env_bool("BOT_REPORTS_ENABLED", True),
        auto_backup_enabled=_env_bool("BOT_AUTO_BACKUP_ENABLED", True),
        restore_enabled=_env_bool("BOT_RESTORE_ENABLED", True),
        admin_only_mode=_env_bool("BOT_ADMIN_ONLY_MODE", True),
        support_message=os.getenv("BOT_SUPPORT_MESSAGE", "").strip(),
        log_level=os.getenv("BOT_LOG_LEVEL", "INFO").strip().upper() or "INFO",
    )


def bot_project_root() -> Path:
    return Path(__file__).resolve().parents[1]

