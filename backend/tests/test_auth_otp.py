from __future__ import annotations

from unittest.mock import patch

from django.test import TestCase

from apps.authentication.services import OTPService
from apps.users.models import User


class OTPServiceTests(TestCase):
    def test_otp_service_creates_challenge_and_user(self):
        service = OTPService()

        with patch('apps.authentication.services.send_otp', lambda phone, code: None), patch(
            'apps.authentication.services.generate_numeric_code', lambda length=6: '123456'
        ):
            challenge = service.request_otp('09123456789', flow='register')
            self.assertEqual(challenge.phone, '09123456789')

            user, access, refresh = service.verify_otp('09123456789', '123456', flow='register', name='Test User')
            self.assertIsInstance(user, User)
            self.assertTrue(access)
            self.assertTrue(refresh)
