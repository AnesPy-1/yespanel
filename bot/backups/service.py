from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
import time
import zipfile
from dataclasses import dataclass
from pathlib import Path

from django.conf import settings as django_settings
from django.utils import timezone

from bot.config import bot_project_root
from bot.models.backup import BackupResult


@dataclass(slots=True)
class DatabaseDumpResult:
    database_path: Path | None
    database_name: str


def _media_dir() -> Path:
    return Path(django_settings.MEDIA_ROOT)


def _db_path() -> Path | None:
    engine = django_settings.DATABASES["default"]["ENGINE"]
    if engine == "django.db.backends.sqlite3":
        name = django_settings.DATABASES["default"]["NAME"]
        return Path(name)
    return None


def _dump_database(target_dir: Path) -> DatabaseDumpResult:
    db_settings = django_settings.DATABASES["default"]
    engine = db_settings["ENGINE"]
    dump_path: Path | None = None
    database_name = engine.rsplit(".", 1)[-1]

    if engine == "django.db.backends.sqlite3":
        source = _db_path()
        if source and source.exists():
            dump_path = target_dir / source.name
            shutil.copy2(source, dump_path)
    elif engine == "django.db.backends.postgresql":
        dump_path = target_dir / "database.sql"
        host = db_settings.get("HOST") or "127.0.0.1"
        port = str(db_settings.get("PORT") or "5432")
        user = db_settings.get("USER") or ""
        name = db_settings.get("NAME") or ""
        command = ["pg_dump", "-h", host, "-p", port, "-U", user, "-f", str(dump_path), name]
        env = dict(os.environ)
        env["PGPASSWORD"] = db_settings.get("PASSWORD") or ""
        subprocess.run(command, check=True, env=env)
    elif engine == "django.db.backends.mysql":
        dump_path = target_dir / "database.sql"
        host = db_settings.get("HOST") or "127.0.0.1"
        port = str(db_settings.get("PORT") or "3306")
        user = db_settings.get("USER") or ""
        password = db_settings.get("PASSWORD") or ""
        name = db_settings.get("NAME") or ""
        command = ["mysqldump", "-h", host, "-P", port, "-u", user, f"--password={password}", name]
        with dump_path.open("w", encoding="utf-8") as handle:
            subprocess.run(command, check=True, stdout=handle)
    return DatabaseDumpResult(database_path=dump_path, database_name=database_name)


def create_backup_archive() -> BackupResult:
    start = time.perf_counter()
    backup_root = bot_project_root() / "backup"
    backup_root.mkdir(parents=True, exist_ok=True)
    timestamp = timezone.now().strftime("%Y-%m-%d_%H-%M-%S")

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        database_result = _dump_database(tmp_path)
        media_source = _media_dir()
        media_target = tmp_path / "media"
        file_count = 0

        if media_source.exists():
            shutil.copytree(media_source, media_target)
            file_count = sum(1 for item in media_target.rglob("*") if item.is_file())
        else:
            media_target.mkdir(parents=True, exist_ok=True)

        archive_path = backup_root / f"backup_{timestamp}.zip"
        with zipfile.ZipFile(archive_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            if database_result.database_path and database_result.database_path.exists():
                archive.write(database_result.database_path, arcname=f"backup/{database_result.database_path.name}")
            for file in media_target.rglob("*"):
                if file.is_file():
                    archive.write(file, arcname=str(Path("backup") / "media" / file.relative_to(media_target)))

        elapsed = time.perf_counter() - start
        size_bytes = archive_path.stat().st_size
        return BackupResult(
            archive_path=archive_path,
            database_path=database_result.database_path,
            media_dir=media_source if media_source.exists() else None,
            elapsed_seconds=elapsed,
            size_bytes=size_bytes,
            file_count=file_count,
        )
