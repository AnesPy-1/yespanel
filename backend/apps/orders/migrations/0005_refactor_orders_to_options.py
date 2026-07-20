from __future__ import annotations

import django.db.models.deletion
import uuid
from django.db import migrations, models


def forwards_orders(apps, schema_editor):
    with schema_editor.connection.cursor() as cursor:
        columns = {
            column.name
            for column in schema_editor.connection.introspection.get_table_description(cursor, "orders_order")
        }
        if "discount" in columns:
            cursor.execute(
                """
                UPDATE orders_order
                SET discount_amount = COALESCE(discount, 0)
                """
            )
        if "coupon_id" in columns:
            cursor.execute(
                """
                UPDATE orders_order
                SET coupon_code = COALESCE((
                    SELECT code
                    FROM coupons_coupon
                    WHERE coupons_coupon.id = orders_order.coupon_id
                ), '')
                """
            )
        if "status" in columns:
            cursor.execute(
                """
                UPDATE orders_order
                SET status = CASE status
                    WHEN 'pending' THEN 'pending_payment'
                    WHEN 'waiting_payment' THEN 'pending_payment'
                    WHEN 'paid' THEN 'paid'
                    WHEN 'assigned' THEN 'paid'
                    WHEN 'processing' THEN 'paid'
                    WHEN 'completed' THEN 'paid'
                    WHEN 'cancelled' THEN 'failed'
                    WHEN 'rejected' THEN 'failed'
                    WHEN 'refunded' THEN 'failed'
                    ELSE status
                END
                """
            )


def forwards_order_items(apps, schema_editor):
    with schema_editor.connection.cursor() as cursor:
        columns = {
            column.name
            for column in schema_editor.connection.introspection.get_table_description(cursor, "orders_orderitem")
        }
        if {"unit_price", "quantity"}.issubset(columns):
            label_source = "plan_title" if "plan_title" in columns else ("product_title" if "product_title" in columns else None)
            if label_source:
                cursor.execute(
                    f"""
                    UPDATE orders_orderitem
                    SET line_total = unit_price * quantity,
                        option_label_snapshot = COALESCE({label_source}, '')
                    """
                )
            else:
                cursor.execute(
                    """
                    UPDATE orders_orderitem
                    SET line_total = unit_price * quantity
                    """
                )


class Migration(migrations.Migration):

    dependencies = [
        ("orders", "0004_sync_simplified_order_model"),
        ("products", "0005_product_option"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RenameField(
                    model_name="order",
                    old_name="amount",
                    new_name="total_amount",
                ),
                migrations.AddField(
                    model_name="order",
                    name="discount_amount",
                    field=models.PositiveIntegerField(default=0),
                ),
                migrations.AddField(
                    model_name="order",
                    name="coupon_code",
                    field=models.CharField(blank=True, default="", max_length=40),
                ),
                migrations.AddField(
                    model_name="order",
                    name="payment_method",
                    field=models.CharField(
                        choices=[
                            ("telegram_manual", "Telegram Manual"),
                            ("zarinpal", "Zarinpal"),
                        ],
                        default="telegram_manual",
                        max_length=32,
                    ),
                ),
                migrations.RunPython(forwards_orders, migrations.RunPython.noop),
                migrations.RunSQL(
                    "ALTER TABLE orders_orderitem ADD COLUMN product_option_id char(32) NULL",
                    migrations.RunSQL.noop,
                ),
                migrations.RunSQL(
                    "ALTER TABLE orders_orderitem ADD COLUMN option_label_snapshot varchar(255) NOT NULL DEFAULT ''",
                    migrations.RunSQL.noop,
                ),
                migrations.RunSQL(
                    "ALTER TABLE orders_orderitem ADD COLUMN line_total integer NOT NULL DEFAULT 0",
                    migrations.RunSQL.noop,
                ),
                migrations.RunPython(forwards_order_items, migrations.RunPython.noop),
            ],
            state_operations=[
                migrations.RenameField(
                    model_name="order",
                    old_name="amount",
                    new_name="total_amount",
                ),
                migrations.AddField(
                    model_name="order",
                    name="discount_amount",
                    field=models.PositiveIntegerField(default=0),
                ),
                migrations.AddField(
                    model_name="order",
                    name="coupon_code",
                    field=models.CharField(blank=True, default="", max_length=40),
                ),
                migrations.AddField(
                    model_name="order",
                    name="payment_method",
                    field=models.CharField(
                        choices=[
                            ("telegram_manual", "Telegram Manual"),
                            ("zarinpal", "Zarinpal"),
                        ],
                        default="telegram_manual",
                        max_length=32,
                    ),
                ),
                migrations.AddField(
                    model_name="order",
                    name="status",
                    field=models.CharField(
                        choices=[
                            ("pending_payment", "Pending Payment"),
                            ("paid", "Paid"),
                            ("failed", "Failed"),
                        ],
                        default="pending_payment",
                        max_length=32,
                    ),
                ),
                migrations.CreateModel(
                    name="OrderItem",
                    fields=[
                        ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                        ("created_at", models.DateTimeField(auto_now_add=True)),
                        ("updated_at", models.DateTimeField(auto_now=True)),
                        (
                            "order",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="items",
                                to="orders.order",
                            ),
                        ),
                        (
                            "product",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.PROTECT,
                                related_name="order_items",
                                to="products.product",
                            ),
                        ),
                        (
                            "product_option",
                            models.ForeignKey(
                                blank=True,
                                null=True,
                                on_delete=django.db.models.deletion.SET_NULL,
                                related_name="order_items",
                                to="products.productoption",
                            ),
                        ),
                        ("option_label_snapshot", models.CharField(blank=True, max_length=255)),
                        ("unit_price", models.PositiveIntegerField()),
                        ("quantity", models.PositiveIntegerField(default=1)),
                        ("line_total", models.PositiveIntegerField()),
                    ],
                    options={
                        "ordering": ["created_at"],
                    },
                ),
            ],
        ),
    ]
