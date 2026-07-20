from __future__ import annotations

import os

from celery import Celery
from django.conf import settings

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")

app = Celery("persian_subscription_backend")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

app.conf.beat_schedule = {
    "expire-pending-orders-every-10-minutes": {
        "task": "orders.expire_pending_orders",
        "schedule": 600.0,
        "args": (settings.PAYMENT_TIMEOUT_MINUTES,),
    }
}
