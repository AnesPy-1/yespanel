from django.contrib import admin
from django.db import OperationalError, ProgrammingError

from apps.site_settings.models import SiteSetting


@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ("site_name", "support_telegram_id", "support_bot_url", "updated_at")
    search_fields = ("site_name", "footer_text", "email", "phone")
    fieldsets = (
        (
            "Branding",
            {
                "fields": (
                    "site_name",
                    "site_tagline",
                    "logo",
                    "favicon",
                    "default_seo_image",
                )
            },
        ),
        (
            "SEO",
            {
                "fields": ("seo_title", "seo_description"),
            },
        ),
        (
            "Footer",
            {
                "fields": (
                    "footer_text",
                    "footer_description",
                    "email",
                    "phone",
                    "address",
                    "working_hours",
                )
            },
        ),
        (
            "Social",
            {
                "fields": (
                    "telegram_url",
                    "instagram_url",
                    "whatsapp_url",
                    "linkedin_url",
                    "github_url",
                    "youtube_url",
                    "aparat_url",
                    "x_url",
                )
            },
        ),
        (
            "Support",
            {
                "fields": ("support_telegram_id", "support_bot_url"),
            },
        ),
    )

    def has_add_permission(self, request):
        try:
            return not SiteSetting.objects.exists()
        except (OperationalError, ProgrammingError):
            return False
