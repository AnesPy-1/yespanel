from __future__ import annotations

from django.test import TestCase

from apps.categories.models import Category


class CategoriesApiTests(TestCase):
    def test_categories_list_returns_string_ids(self):
        Category.objects.create(
            slug="telegram",
            title="تلگرام",
            description="توضیح",
            icon="Send",
            status=Category.Status.ACTIVE,
        )

        response = self.client.get('/api/v1/categories/')

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload)
        self.assertIsInstance(payload[0]['id'], str)
