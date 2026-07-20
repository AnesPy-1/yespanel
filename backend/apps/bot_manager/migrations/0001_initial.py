from __future__ import annotations

import django.db.models.deletion
import uuid
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("orders", "0008_orderitem_snapshot_fields"),
        ("users", "0001_initial"),
        ("products", "0005_product_option"),
    ]

    operations = [
        migrations.CreateModel(
            name="BotManagerSettings",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("deleted_at", models.DateTimeField(blank=True, null=True)),
                ("bot_token", models.CharField(blank=True, default="", max_length=255)),
                ("api_id", models.CharField(blank=True, default="", max_length=64)),
                ("api_hash", models.CharField(blank=True, default="", max_length=128)),
                ("proxy_type", models.CharField(choices=[("none", "None"), ("http", "HTTP"), ("socks5", "SOCKS5"), ("mtproto", "MTProto")], default="none", max_length=20)),
                ("proxy_url", models.URLField(blank=True, default="")),
                ("proxy_host", models.CharField(blank=True, default="", max_length=255)),
                ("proxy_port", models.PositiveIntegerField(blank=True, null=True)),
                ("proxy_username", models.CharField(blank=True, default="", max_length=128)),
                ("proxy_password", models.CharField(blank=True, default="", max_length=128)),
                ("backup_interval_minutes", models.PositiveIntegerField(default=10)),
                ("group_id", models.BigIntegerField(blank=True, null=True)),
                ("topic_orders_id", models.BigIntegerField(blank=True, null=True)),
                ("topic_payments_id", models.BigIntegerField(blank=True, null=True)),
                ("topic_users_id", models.BigIntegerField(blank=True, null=True)),
                ("topic_backup_id", models.BigIntegerField(blank=True, null=True)),
                ("reports_enabled", models.BooleanField(default=True)),
                ("auto_backup_enabled", models.BooleanField(default=True)),
                ("restore_enabled", models.BooleanField(default=True)),
                ("admin_only_mode", models.BooleanField(default=True)),
                ("support_message", models.TextField(blank=True, default="")),
                ("event_poll_seconds", models.PositiveIntegerField(default=15)),
            ],
            options={
                "verbose_name": "Bot Manager",
                "verbose_name_plural": "Bot Manager",
            },
        ),
        migrations.CreateModel(
            name="BotAdmin",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("deleted_at", models.DateTimeField(blank=True, null=True)),
                ("telegram_user_id", models.BigIntegerField(db_index=True, unique=True)),
                ("is_active", models.BooleanField(default=True)),
                ("can_manage_orders", models.BooleanField(default=True)),
                ("can_manage_users", models.BooleanField(default=True)),
                ("can_manage_reports", models.BooleanField(default=True)),
                ("can_manage_backups", models.BooleanField(default=True)),
                ("can_manage_restore", models.BooleanField(default=True)),
                ("notes", models.CharField(blank=True, default="", max_length=255)),
                (
                    "user",
                    models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="bot_admin_links", to="users.user"),
                ),
            ],
            options={
                "verbose_name": "Bot Admin",
                "verbose_name_plural": "Bot Admins",
            },
        ),
        migrations.CreateModel(
            name="BotEvent",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("deleted_at", models.DateTimeField(blank=True, null=True)),
                ("event_type", models.CharField(choices=[("order_created", "Order Created"), ("order_paid", "Order Paid"), ("payment_created", "Payment Created"), ("payment_paid", "Payment Paid"), ("user_created", "User Created"), ("user_updated", "User Updated"), ("backup_created", "Backup Created"), ("backup_failed", "Backup Failed"), ("restore_created", "Restore Created"), ("restore_failed", "Restore Failed"), ("system", "System")], max_length=32)),
                ("title", models.CharField(max_length=180)),
                ("message", models.TextField()),
                ("payload", models.JSONField(blank=True, default=dict)),
                ("payment_status", models.CharField(blank=True, choices=[("pending", "Pending"), ("paid", "Paid"), ("failed", "Failed")], default="", max_length=20)),
                ("processed_at", models.DateTimeField(blank=True, null=True)),
                ("process_attempts", models.PositiveIntegerField(default=0)),
                ("last_error", models.TextField(blank=True, default="")),
                ("order", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="bot_events", to="orders.order")),
                ("product", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="bot_events", to="products.product")),
                ("user", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="bot_events", to="users.user")),
            ],
            options={
                "ordering": ["-created_at"],
                "verbose_name": "Bot Event",
                "verbose_name_plural": "Bot Events",
            },
        ),
    ]
