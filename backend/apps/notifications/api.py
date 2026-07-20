from __future__ import annotations

from ninja import Router

from apps.authentication.auth import JWTAuth
from apps.notifications.schemas import NotificationOut

router = Router(tags=["Notifications"])


@router.get("/", response=list[NotificationOut], auth=JWTAuth())
def list_notifications(request):
    return request.auth.notifications.all().order_by("-created_at")

