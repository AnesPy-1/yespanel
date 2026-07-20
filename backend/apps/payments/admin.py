from django.contrib import admin

from apps.payments.models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("order", "gateway", "amount", "status", "authority", "created_at")
    search_fields = ("authority", "reference_id", "order__order_number")
    list_filter = ("status", "gateway")

