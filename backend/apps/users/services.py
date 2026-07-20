from __future__ import annotations

from apps.users.models import User
from apps.users.repositories import UserRepository


class UserService:
    def __init__(self, repository: UserRepository | None = None):
        self.repository = repository or UserRepository()

    def get_or_create_customer(self, phone: str) -> User:
        return self.repository.get_or_create_by_phone(phone)

    def get_customer(self, phone: str) -> User | None:
        return self.repository.get_by_phone(phone)

    def register_customer(self, phone: str, name: str) -> User:
        user = self.repository.get_or_create_by_phone(phone)
        user = self.repository.set_display_name(user, name)
        user.is_verified = True
        user.save(update_fields=["is_verified", "updated_at"])
        return user

    def update_customer_profile(
        self,
        user: User,
        *,
        phone: str | None = None,
        first_name: str | None = None,
        last_name: str | None = None,
        email: str | None = None,
    ) -> User:
        return self.repository.update_profile(
            user,
            phone=phone,
            first_name=first_name,
            last_name=last_name,
            email=email,
        )
