from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass(slots=True, frozen=True)
class BackupResult:
    archive_path: Path
    database_path: Path | None
    media_dir: Path | None
    elapsed_seconds: float
    size_bytes: int
    file_count: int

