from __future__ import annotations

from django.utils import timezone

from apps.categories.models import Category
from apps.site_settings.models import SiteSetting
from apps.web.models import AnnouncementBar, HomeSection


def _is_active_window(obj) -> bool:
    now = timezone.now()
    start_date = getattr(obj, "start_date", None)
    end_date = getattr(obj, "end_date", None)
    if start_date and start_date > now:
        return False
    if end_date and end_date < now:
        return False
    return True


def site_context(request):
    site_settings = SiteSetting.get_solo()
    announcements = [
        item
        for item in AnnouncementBar.objects.filter(is_active=True).order_by("display_order", "-created_at")
        if _is_active_window(item)
    ]
    home_sections = {
        item.key: item
        for item in HomeSection.objects.filter(is_active=True).order_by("display_order", "title")
    }
    categories = Category.objects.filter(status=Category.Status.ACTIVE).order_by("sorting", "title")
    return {
        "site_settings": site_settings,
        "announcement_bars": announcements,
        "home_sections": home_sections,
        "categories": categories,
    }
