from __future__ import annotations

import shutil
import tempfile
import zipfile
from dataclasses import dataclass
from pathlib import Path

from django.conf import settings as django_settings

from bot.backups.service import _db_path, _media_dir


@dataclass(slots=True)
class RestoreResult:
    restored_database: bool
    restored_media: bool
    extracted_files: int


def restore_backup_archive(archive_path: Path) -> RestoreResult:
    restored_database = False
    restored_media = False
    extracted_files = 0

    if not archive_path.exists():
        raise FileNotFoundError(str(archive_path))

    with tempfile.TemporaryDirectory() as tmpdir:
        extract_dir = Path(tmpdir)
        with zipfile.ZipFile(archive_path, "r") as archive:
            archive.extractall(extract_dir)

        backup_root = extract_dir / "backup"
        if not backup_root.exists():
            backup_root = extract_dir

        db_source = next((p for p in backup_root.iterdir() if p.is_file() and p.suffix in {".sqlite3", ".db", ".sql"}), None)
        media_source = backup_root / "media"
        extracted_files = sum(1 for item in backup_root.rglob("*") if item.is_file())

        current_db = _db_path()
        if current_db and db_source and db_source.exists() and db_source.suffix in {".sqlite3", ".db"}:
            shutil.copy2(db_source, current_db)
            restored_database = True
        elif db_source and db_source.exists() and db_source.suffix == ".sql":
            raise NotImplementedError("SQL restore is not implemented in this environment")

        if media_source.exists():
            destination = _media_dir()
            if destination.exists():
                shutil.rmtree(destination)
            shutil.copytree(media_source, destination)
            restored_media = True

    return RestoreResult(
        restored_database=restored_database,
        restored_media=restored_media,
        extracted_files=extracted_files,
    )

