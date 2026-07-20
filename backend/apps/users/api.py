from __future__ import annotations

from ninja import Router
from ninja.errors import HttpError

from apps.authentication.auth import JWTAuth
from apps.common.utils import validate_phone
from apps.users.schemas import UserOut, UserUpdateIn
from apps.users.services import UserService

router = Router(tags=["Users"])
service = UserService()


def _serialize_user(user):
    return {
        "id": str(user.id),
        "phone": user.phone,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email,
        "telegram_username": user.telegram_username,
        "role": user.role,
        "status": user.status,
        "is_verified": user.is_verified,
    }


@router.get("/me", response=UserOut, auth=JWTAuth())
def me(request):
    return _serialize_user(request.auth)


@router.patch("/me", response=UserOut, auth=JWTAuth())
def update_me(request, payload: UserUpdateIn):
    user = request.auth
    if not getattr(user, "is_authenticated", False):
        raise HttpError(401, "Authentication required")

    phone = None
    if payload.phone is not None:
        try:
            phone = validate_phone(payload.phone)
        except ValueError as exc:
            raise HttpError(400, str(exc)) from exc

    try:
        updated = service.update_customer_profile(
            user,
            phone=phone,
            first_name=payload.first_name,
            last_name=payload.last_name,
            email=payload.email,
        )
        return _serialize_user(updated)
    except Exception as exc:
        raise HttpError(400, str(exc)) from exc
