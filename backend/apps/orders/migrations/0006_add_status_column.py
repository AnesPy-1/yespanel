from __future__ import annotations

from django.db import migrations, models


def forwards(apps, schema_editor):
    Order = apps.get_model("orders", "Order")
    for order in Order.objects.all().only("id", "payment_status", "status"):
        if order.payment_status == "paid":
            next_status = "paid"
        elif order.payment_status == "failed":
            next_status = "failed"
        else:
            next_status = "pending_payment"
        if order.status != next_status:
            Order.objects.filter(pk=order.pk).update(status=next_status)


class Migration(migrations.Migration):

    dependencies = [
        ("orders", "0005_refactor_orders_to_options"),
    ]

    operations = [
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
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
