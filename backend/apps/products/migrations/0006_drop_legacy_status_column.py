from __future__ import annotations

from django.db import migrations


def forwards(apps, schema_editor):
    with schema_editor.connection.cursor() as cursor:
        columns = {
            column.name
            for column in schema_editor.connection.introspection.get_table_description(cursor, "products_product")
        }
        if "status" in columns:
            cursor.execute("ALTER TABLE products_product DROP COLUMN status")


class Migration(migrations.Migration):

    dependencies = [
        ("products", "0005_product_option"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
