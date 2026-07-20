from __future__ import annotations

from ninja import Schema


class SiteSettingOut(Schema):
    site_name: str
    site_tagline: str
    footer_text: str
    footer_description: str
    email: str
    phone: str
    address: str
    working_hours: str
    telegram_url: str
    instagram_url: str
    whatsapp_url: str
    linkedin_url: str
    youtube_url: str
    x_url: str
    support_telegram_id: str
    support_bot_url: str
