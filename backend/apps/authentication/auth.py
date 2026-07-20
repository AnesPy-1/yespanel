from __future__ import annotations

from ninja.security import HttpBearer
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from apps.users.models import User


class JWTAuth(HttpBearer):
    cookie_names = ("nova_access_token", "nova_refresh_token")

    def __call__(self, request):
        headers = request.headers
        auth_value = headers.get(self.header)
        if auth_value:
            return super().__call__(request)
        for cookie_name in self.cookie_names:
            token = request.COOKIES.get(cookie_name)
            if not token:
                continue
            user = self.authenticate(request, token)
            if user:
                return user
        return None

    def authenticate(self, request, token: str):
        try:
            for token_cls in (AccessToken, RefreshToken):
                try:
                    decoded = token_cls(token)
                    user_id = decoded.get("user_id")
                    if not user_id:
                        continue
                    user = User.objects.filter(id=user_id).first()
                    if user:
                        return user
                except (InvalidToken, TokenError):
                    continue
        except (InvalidToken, TokenError, User.DoesNotExist):
            return None
        return None
