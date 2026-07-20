from __future__ import annotations

from django.core.management.base import BaseCommand

from apps.orders.services import OrderService


class Command(BaseCommand):
    help = "Expire pending orders that have not been paid within the configured timeout."

    def add_arguments(self, parser):
        parser.add_argument(
            "--timeout-minutes",
            type=int,
            default=60,
            help="Timeout in minutes before a pending order is cancelled.",
        )

    def handle(self, *args, **options):
        timeout_minutes = options["timeout_minutes"]
        expired = OrderService().expire_pending_orders(timeout_minutes=timeout_minutes)
        self.stdout.write(self.style.SUCCESS(f"Expired {expired} pending order(s)."))
