from __future__ import annotations

from django.db import migrations


LEGACY_COLUMNS = [
    "status",
    "seo_title",
    "seo_description",
    "brand",
    "color",
    "delivery",
    "popular",
    "rating",
    "reviews",
    "tagline",
]


def forwards(apps, schema_editor):
    with schema_editor.connection.cursor() as cursor:
        columns = {
            column.name
            for column in schema_editor.connection.introspection.get_table_description(cursor, "products_product")
        }
        for column_name in LEGACY_COLUMNS:
            if column_name in columns:
                cursor.execute(f"ALTER TABLE products_product DROP COLUMN {column_name}")


class Migration(migrations.Migration):

    dependencies = [
        ("products", "0006_drop_legacy_status_column"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
