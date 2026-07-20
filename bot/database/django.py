from __future__ import annotations

import os
import sys
from pathlib import Path


def bootstrap_django() -> None:
    repo_root = Path(__file__).resolve().parents[2]
    backend_root = repo_root / "backend"
    backend_path = str(backend_root)
    if backend_path not in sys.path:
        sys.path.insert(0, backend_path)
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")

    import django
    from django.apps import apps

    if not apps.ready:
        django.setup()
