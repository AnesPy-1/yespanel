from __future__ import annotations

from rest_framework_simplejwt.tokens import RefreshToken
from django.test import TestCase

from apps.users.models import User


class UserApiTests(TestCase):
    def test_me_patch_uses_refresh_cookie_and_updates_profile(self):
        user = User.objects.create_user(phone='09123456789')
        token = RefreshToken.for_user(user)

        self.client.cookies['nova_refresh_token'] = str(token)

        response = self.client.patch(
            '/api/v1/users/me',
            data='{"phone":"09111111111","first_name":"Ali","last_name":"Rezaei","email":"ali@example.com"}',
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 200)
        user.refresh_from_db()
        self.assertEqual(user.phone, '09111111111')
        self.assertEqual(user.first_name, 'Ali')
        self.assertEqual(user.last_name, 'Rezaei')
        self.assertEqual(user.email, 'ali@example.com')
