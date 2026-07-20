from __future__ import annotations

from django.db import migrations, models


def forwards_order_items(apps, schema_editor):
    OrderItem = apps.get_model("orders", "OrderItem")
    with schema_editor.connection.cursor() as cursor:
        existing_columns = {
            column.name
            for column in schema_editor.connection.introspection.get_table_description(cursor, OrderItem._meta.db_table)
        }

    field_specs = [
        ("product_title", models.CharField(max_length=180, default="")),
        ("plan_title", models.CharField(max_length=120, blank=True, default="")),
        ("dynamic_fields", models.JSONField(default=dict, blank=True)),
    ]

    for field_name, field in field_specs:
        if field_name in existing_columns:
            continue
        field.set_attributes_from_name(field_name)
        schema_editor.add_field(OrderItem, field)


class Migration(migrations.Migration):
    dependencies = [
        ("orders", "0007_order_status_cancelled"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RunPython(forwards_order_items, migrations.RunPython.noop),
            ],
            state_operations=[
                migrations.AddField(
                    model_name="orderitem",
                    name="product_title",
                    field=models.CharField(default="", max_length=180),
                ),
                migrations.AddField(
                    model_name="orderitem",
                    name="plan_title",
                    field=models.CharField(blank=True, default="", max_length=120),
                ),
                migrations.AddField(
                    model_name="orderitem",
                    name="dynamic_fields",
                    field=models.JSONField(blank=True, default=dict),
                ),
            ],
        ),
    ]
