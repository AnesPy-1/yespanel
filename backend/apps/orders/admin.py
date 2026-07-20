from django.contrib import admin

from apps.orders.models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = ("product", "option_label_snapshot", "unit_price", "quantity", "line_total")
    readonly_fields = fields
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    inlines = [OrderItemInline]
    list_display = ("order_number", "user", "telegram_id", "product", "total_amount", "status", "payment_status", "created_at")
    search_fields = ("order_number", "telegram_id", "user__phone", "product__title")
    list_filter = ("status", "payment_status", "payment_method", "created_at")
    readonly_fields = ("order_number", "receipt_token", "paid_at", "payment_reference", "created_at", "updated_at", "total_amount", "status", "payment_method", "product", "telegram_id", "user")
