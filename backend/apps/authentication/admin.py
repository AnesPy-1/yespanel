from django.contrib import admin

from apps.authentication.models import OTPChallenge


@admin.register(OTPChallenge)
class OTPChallengeAdmin(admin.ModelAdmin):
    list_display = ("phone", "is_used", "attempt_count", "resend_count", "expires_at", "created_at")
    search_fields = ("phone",)
    list_filter = ("is_used",)

