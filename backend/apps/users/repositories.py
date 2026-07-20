from __future__ import annotations

from apps.users.models import User


class UserRepository:
    def get_or_create_by_phone(self, phone: str) -> User:
        user, _ = User.objects.get_or_create(phone=phone, defaults={"role": User.Role.CUSTOMER})
        return user

    def get_by_phone(self, phone: str) -> User | None:
        return User.objects.filter(phone=phone).first()

    def set_display_name(self, user: User, name: str) -> User:
        cleaned = " ".join(name.split())
        first_name, *rest = cleaned.split(" ", 1)
        user.first_name = first_name
        user.last_name = rest[0] if rest else ""
        user.save(update_fields=["first_name", "last_name", "updated_at"])
        return user

    def update_profile(
        self,
        user: User,
        *,
        phone: str | None = None,
        first_name: str | None = None,
        last_name: str | None = None,
        email: str | None = None,
    ) -> User:
        updates: list[str] = []
        if phone is not None and phone != user.phone:
            user.phone = phone
            updates.append("phone")
        if first_name is not None:
            user.first_name = first_name.strip()
            updates.append("first_name")
        if last_name is not None:
            user.last_name = last_name.strip()
            updates.append("last_name")
        if email is not None:
            user.email = email.strip() or None
            updates.append("email")
        if updates:
            updates.append("updated_at")
            user.save(update_fields=updates)
        return user
