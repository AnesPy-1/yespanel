from __future__ import annotations

from django.test import TestCase

from apps.categories.models import Category
from apps.orders.services import OrderService
from apps.products.models import Product, ProductField, ProductPlan


class OrderServiceTests(TestCase):
    def test_order_service_creates_order(self):
        category = Category.objects.create(slug='ai', title='AI', description='AI')
        product = Product.objects.create(
            category=category,
            slug='chatgpt-plus',
            title='ChatGPT Plus',
            description='desc',
            brand='OpenAI',
            tagline='Advanced AI access',
            color='#22C55E',
            rating=4.9,
            reviews=100,
            delivery='1 hour',
            from_price=1000,
            popular=True,
        )
        ProductPlan.objects.create(product=product, slug='1m', title='1 Month', price=1000, is_default=True)
        ProductField.objects.create(product=product, key='email', label='Email', field_type='email', required=True)

        order = OrderService().create_order(
            customer_name='Test User',
            customer_phone='09123456789',
            customer_email='user@example.com',
            items=[{'product_slug': 'chatgpt-plus', 'plan_slug': '1m', 'quantity': 2, 'fields': {'email': 'user@example.com'}}],
        )

        self.assertEqual(order.total, 2000)
        self.assertEqual(order.items.count(), 1)

    def test_order_service_merges_duplicate_items(self):
        category = Category.objects.create(slug='ai', title='AI', description='AI')
        product = Product.objects.create(
            category=category,
            slug='chatgpt-plus',
            title='ChatGPT Plus',
            description='desc',
            brand='OpenAI',
            tagline='Advanced AI access',
            color='#22C55E',
            rating=4.9,
            reviews=100,
            delivery='1 hour',
            from_price=1000,
            popular=True,
        )
        ProductPlan.objects.create(product=product, slug='1m', title='1 Month', price=1000, is_default=True)
        ProductField.objects.create(product=product, key='email', label='Email', field_type='email', required=True)

        order = OrderService().create_order(
            customer_name='Test User',
            customer_phone='09123456789',
            customer_email='user@example.com',
            items=[
                {'product_slug': 'chatgpt-plus', 'plan_slug': '1m', 'quantity': 1, 'fields': {'email': 'user@example.com'}},
                {'product_slug': 'chatgpt-plus', 'plan_slug': '1m', 'quantity': 2, 'fields': {'email': 'user@example.com'}},
            ],
        )

        self.assertEqual(order.total, 3000)
        self.assertEqual(order.items.count(), 1)
        self.assertEqual(order.items.first().quantity, 3)
