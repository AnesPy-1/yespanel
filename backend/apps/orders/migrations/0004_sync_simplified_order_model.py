from __future__ import annotations

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


def forwards(apps, schema_editor):
    with schema_editor.connection.cursor() as cursor:
        cursor.execute(
            """
            UPDATE orders_order
            SET telegram_id = COALESCE(customer_phone, '')
            WHERE telegram_id IS NULL OR telegram_id = ''
            """
        )
        cursor.execute(
            """
            UPDATE orders_order
            SET payment_status = CASE payment_status
                WHEN 'unpaid' THEN 'pending'
                WHEN 'pending' THEN 'pending'
                WHEN 'paid' THEN 'paid'
                WHEN 'failed' THEN 'failed'
                WHEN 'refunded' THEN 'failed'
                ELSE payment_status
            END
            """
        )


def backfill_user(apps, schema_editor):
    with schema_editor.connection.cursor() as cursor:
        cursor.execute(
            """
            UPDATE orders_order
            SET user_id = (
                SELECT id
                FROM users_user
                ORDER BY CASE WHEN role IN ('super_admin', 'admin') THEN 0 ELSE 1 END, created_at
                LIMIT 1
            )
            WHERE user_id IS NULL
            """
        )


class Migration(migrations.Migration):

    dependencies = [
        ("orders", "0003_remove_order_deleted_at_remove_orderitem_deleted_at_and_more"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RenameField(
                    model_name="order",
                    old_name="customer_user",
                    new_name="user",
                ),
                migrations.RenameField(
                    model_name="order",
                    old_name="receipt_uuid",
                    new_name="receipt_token",
                ),
                migrations.RenameField(
                    model_name="order",
                    old_name="subtotal",
                    new_name="amount",
                ),
                migrations.AddField(
                    model_name="order",
                    name="telegram_id",
                    field=models.CharField(default="", max_length=64),
                    preserve_default=False,
                ),
                migrations.AddField(
                    model_name="order",
                    name="product",
                    field=models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="orders",
                        to="products.product",
                    ),
                ),
                migrations.AddField(
                    model_name="order",
                    name="paid_at",
                    field=models.DateTimeField(blank=True, null=True),
                ),
                migrations.AddField(
                    model_name="order",
                    name="payment_reference",
                    field=models.CharField(default="", max_length=120),
                    preserve_default=False,
                ),
                migrations.RunPython(backfill_user, migrations.RunPython.noop),
                migrations.AlterField(
                    model_name="order",
                    name="user",
                    field=models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="orders",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                migrations.AlterField(
                    model_name="order",
                    name="receipt_token",
                    field=models.UUIDField(blank=True, db_index=True, null=True, unique=True),
                ),
                migrations.AlterField(
                    model_name="order",
                    name="payment_status",
                    field=models.CharField(
                        choices=[
                            ("pending", "Pending"),
                            ("paid", "Paid"),
                            ("failed", "Failed"),
                        ],
                        default="pending",
                        max_length=20,
                    ),
                ),
                migrations.RunPython(forwards, migrations.RunPython.noop),
            ],
            state_operations=[
                migrations.RenameField(
                    model_name="order",
                    old_name="customer_user",
                    new_name="user",
                ),
                migrations.RenameField(
                    model_name="order",
                    old_name="receipt_uuid",
                    new_name="receipt_token",
                ),
                migrations.RenameField(
                    model_name="order",
                    old_name="subtotal",
                    new_name="amount",
                ),
                migrations.AddField(
                    model_name="order",
                    name="telegram_id",
                    field=models.CharField(max_length=64),
                ),
                migrations.AddField(
                    model_name="order",
                    name="product",
                    field=models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="orders",
                        to="products.product",
                    ),
                ),
                migrations.AddField(
                    model_name="order",
                    name="paid_at",
                    field=models.DateTimeField(blank=True, null=True),
                ),
                migrations.AddField(
                    model_name="order",
                    name="payment_reference",
                    field=models.CharField(blank=True, max_length=120),
                ),
                migrations.RunPython(backfill_user, migrations.RunPython.noop),
                migrations.AlterField(
                    model_name="order",
                    name="user",
                    field=models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="orders",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                migrations.AlterField(
                    model_name="order",
                    name="receipt_token",
                    field=models.UUIDField(blank=True, db_index=True, null=True, unique=True),
                ),
                migrations.AlterField(
                    model_name="order",
                    name="payment_status",
                    field=models.CharField(
                        choices=[
                            ("pending", "Pending"),
                            ("paid", "Paid"),
                            ("failed", "Failed"),
                        ],
                        default="pending",
                        max_length=20,
                    ),
                ),
                migrations.RemoveField(model_name="order", name="customer_name"),
                migrations.RemoveField(model_name="order", name="customer_phone"),
                migrations.RemoveField(model_name="order", name="customer_email"),
                migrations.RemoveField(model_name="order", name="discount"),
                migrations.RemoveField(model_name="order", name="total"),
                migrations.RemoveField(model_name="order", name="status"),
                migrations.RemoveField(model_name="order", name="notes"),
                migrations.RemoveField(model_name="order", name="coupon"),
                migrations.RemoveField(model_name="order", name="operator"),
                migrations.DeleteModel(name="OrderItem"),
                migrations.DeleteModel(name="OrderTimelineEvent"),
            ],
        ),
    ]
