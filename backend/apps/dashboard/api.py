from __future__ import annotations

from ninja import Router
from ninja.errors import HttpError

from apps.authentication.auth import JWTAuth
from apps.common.permissions import has_role
from apps.dashboard.schemas import DashboardStatsOut
from apps.dashboard.selectors import dashboard_stats
from apps.users.models import User

router = Router(tags=["Dashboard"])


@router.get("/stats", response=DashboardStatsOut, auth=JWTAuth())
def stats(request):
    if not has_role(request.auth, [User.Role.ADMIN, User.Role.SUPER_ADMIN, User.Role.OPERATOR]):
        raise HttpError(403, "Forbidden")
    return dashboard_stats()
