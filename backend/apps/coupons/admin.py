from django.contrib import admin

from apps.coupons.models import Coupon, CouponUsage


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ("code", "discount_type", "amount", "is_active", "usage_count", "ends_at")
    search_fields = ("code",)
    list_filter = ("discount_type", "is_active")


@admin.register(CouponUsage)
class CouponUsageAdmin(admin.ModelAdmin):
    list_display = ("coupon", "user", "order_number", "discount", "created_at")
    search_fields = ("coupon__code", "order_number", "user__phone")
