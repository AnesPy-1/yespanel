from __future__ import annotations

from ninja import Router

from apps.site_settings.models import SiteSetting
from apps.site_settings.schemas import SiteSettingOut

router = Router(tags=["Site Settings"])


@router.get("/public", response=SiteSettingOut, auth=None)
def public_settings(request):
    settings = SiteSetting.get_solo()
    return {
        "site_name": settings.site_name,
        "site_tagline": settings.site_tagline,
        "footer_text": settings.footer_text,
        "footer_description": settings.footer_description,
        "email": settings.email,
        "phone": settings.phone,
        "address": settings.address,
        "working_hours": settings.working_hours,
        "telegram_url": settings.telegram_url,
        "instagram_url": settings.instagram_url,
        "whatsapp_url": settings.whatsapp_url,
        "linkedin_url": settings.linkedin_url,
        "youtube_url": settings.youtube_url,
        "x_url": settings.x_url,
        "support_telegram_id": settings.support_telegram_id,
        "support_bot_url": settings.support_bot_url,
    }
