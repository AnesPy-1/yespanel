from __future__ import annotations

from django.db import migrations, models
import django.db.models.deletion


def forwards(apps, schema_editor):
    with schema_editor.connection.cursor() as cursor:
        cursor.execute(
            """
            UPDATE products_product
            SET is_active = CASE WHEN status = 'active' THEN 1 ELSE 0 END
            """
        )


class Migration(migrations.Migration):

    dependencies = [
        ("products", "0003_remove_product_deleted_at_and_more"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RenameField(
                    model_name="product",
                    old_name="from_price",
                    new_name="price",
                ),
                migrations.RenameField(
                    model_name="product",
                    old_name="sorting",
                    new_name="sort_order",
                ),
                migrations.AddField(
                    model_name="product",
                    name="is_active",
                    field=models.BooleanField(default=True),
                ),
                migrations.RunPython(forwards, migrations.RunPython.noop),
            ],
            state_operations=[
                migrations.RenameField(
                    model_name="product",
                    old_name="from_price",
                    new_name="price",
                ),
                migrations.RenameField(
                    model_name="product",
                    old_name="sorting",
                    new_name="sort_order",
                ),
                migrations.AddField(
                    model_name="product",
                    name="is_active",
                    field=models.BooleanField(default=True),
                ),
                migrations.AlterField(
                    model_name="product",
                    name="description",
                    field=models.TextField(blank=True),
                ),
                migrations.AlterModelOptions(
                    name="product",
                    options={"ordering": ["sort_order", "title"]},
                ),
                migrations.RemoveField(model_name="product", name="icon"),
                migrations.RemoveField(model_name="product", name="status"),
                migrations.RemoveField(model_name="product", name="seo_title"),
                migrations.RemoveField(model_name="product", name="seo_description"),
                migrations.RemoveField(model_name="product", name="brand"),
                migrations.RemoveField(model_name="product", name="color"),
                migrations.RemoveField(model_name="product", name="delivery"),
                migrations.RemoveField(model_name="product", name="popular"),
                migrations.RemoveField(model_name="product", name="rating"),
                migrations.RemoveField(model_name="product", name="reviews"),
                migrations.RemoveField(model_name="product", name="tagline"),
                migrations.DeleteModel(name="ProductField"),
                migrations.DeleteModel(name="ProductPlan"),
            ],
        ),
    ]
