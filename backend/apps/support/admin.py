from django.contrib import admin

from apps.support.models import Ticket, TicketAttachment, TicketMessage


class TicketMessageInline(admin.TabularInline):
    model = TicketMessage
    extra = 0


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ("subject", "user", "status", "priority", "operator", "created_at")
    list_filter = ("status", "priority")
    search_fields = ("subject", "description", "user__phone")
    inlines = [TicketMessageInline]

