"""Application uninstaller scan.

설치된 앱과, 그 앱이 `~/Library` 여기저기에 남긴 지원·캐시·설정 파일을 함께
찾습니다. 실제 제거는 engine의 격리(이동)로 처리하므로 되돌릴 수 있습니다.
"""

from __future__ import annotations

import plistlib
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from .report import format_bytes
from .scanner import _allocated_size, _measure_dir

APP_DIRS = (Path("/Applications"), Path.home() / "Applications")

# 앱 잔여물이 흔히 쌓이는 ~/Library 하위 폴더.
_LEFTOVER_DIRS = (
    "Application Support",
    "Caches",
    "Containers",
    "HTTPStorages",
    "Logs",
    "Preferences",
    "Saved Application State",
    "WebKit",
    "Group Containers",
    "LaunchAgents",
    "LaunchDaemons",
    "Developer",
    "Cookies",
    "Application Scripts",
    "Autosave Information",
)

_CATEGORY_MAP = {
    "Caches": "cache",
    "HTTPStorages": "cache",
    "WebKit": "cache",
    "Cookies": "cache",
    "Saved Application State": "state",
    "Autosave Information": "state",
    "Preferences": "preference",
    "Containers": "container",
    "Group Containers": "container",
    "Application Scripts": "container",
    "Logs": "logs",
}


def _measure(path: Path) -> tuple[int, bool]:
    """(할당 바이트, 일부만 쟀는지). 못 읽은 곳이 있으면 실제 크기는 더 크다.

    ~/Library/Containers 같은 곳은 macOS 개인정보 보호로 막혀 있어, 전에는 조용히
    0으로 잡혔다(2026-11-25, 앱 8개가 '잔여 0MB'로 보임).
    """
    if path.is_dir() and not path.is_symlink():
        size, _files, partial = _measure_dir(path)
        return size, partial
    try:
        return _allocated_size(path.stat(follow_symlinks=False)), False
    except OSError:
        return 0, True


@dataclass(frozen=True)
class LeftoverItem:
    path: str
    allocated_bytes: int
    category: str = "support"
    partial: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "path": self.path,
            "allocated_bytes": self.allocated_bytes,
            "allocated_human": format_bytes(self.allocated_bytes),
            "category": self.category,
            "partial": self.partial,
        }


@dataclass(frozen=True)
class InstalledApp:
    name: str
    path: str
    bundle_id: str
    app_bytes: int
    leftovers: list[LeftoverItem]
    app_partial: bool = False

    @property
    def leftover_bytes(self) -> int:
        return sum(item.allocated_bytes for item in self.leftovers)

    @property
    def leftover_partial(self) -> bool:
        return any(item.partial for item in self.leftovers)

    @property
    def total_bytes(self) -> int:
        return self.app_bytes + self.leftover_bytes

    def to_dict(self) -> dict[str, Any]:
        payload = asdict(self)
        payload["leftover_bytes"] = self.leftover_bytes
        payload["total_bytes"] = self.total_bytes
        payload["leftover_partial"] = self.leftover_partial
        payload["total_partial"] = self.app_partial or self.leftover_partial
        payload["leftovers"] = [item.to_dict() for item in self.leftovers]
        payload["app_human"] = format_bytes(self.app_bytes)
        payload["leftover_human"] = format_bytes(self.leftover_bytes)
        payload["total_human"] = format_bytes(self.total_bytes)
        return payload


def _bundle_id(app_path: Path) -> str:
    info = app_path / "Contents" / "Info.plist"
    if not info.is_file():
        return ""
    try:
        with info.open("rb") as handle:
            data = plistlib.load(handle)
    except (OSError, ValueError):
        return ""
    return str(data.get("CFBundleIdentifier", ""))


def _find_leftovers(bundle_id: str, app_stem: str) -> list[LeftoverItem]:
    library = Path.home() / "Library"
    needles = {n for n in (bundle_id, app_stem) if n}
    if not needles:
        return []
    found: list[LeftoverItem] = []
    seen: set[Path] = set()
    for sub in _LEFTOVER_DIRS:
        base = library / sub
        if not base.is_dir():
            continue
        try:
            entries = list(base.iterdir())
        except OSError:
            continue
        for entry in entries:
            if entry.is_symlink() or entry in seen:
                continue
            stem = entry.name.rsplit(".", 1)[0] if "." in entry.name else entry.name
            if entry.name in needles or stem in needles or (
                bundle_id and entry.name.startswith(bundle_id)
            ):
                seen.add(entry)
                category = _CATEGORY_MAP.get(sub, "support")
                size, partial = _measure(entry)
                found.append(
                    LeftoverItem(
                        path=str(entry),
                        allocated_bytes=size,
                        category=category,
                        partial=partial,
                    )
                )
    return found


def scan_apps() -> list[InstalledApp]:
    apps: list[InstalledApp] = []
    for app_dir in APP_DIRS:
        if not app_dir.is_dir():
            continue
        try:
            entries = sorted(app_dir.iterdir())
        except OSError:
            continue
        for entry in entries:
            if entry.suffix != ".app" or entry.is_symlink():
                continue
            bundle_id = _bundle_id(entry)
            app_stem = entry.stem
            app_bytes, app_partial = _measure(entry)
            apps.append(
                InstalledApp(
                    name=app_stem,
                    path=str(entry),
                    bundle_id=bundle_id,
                    app_bytes=app_bytes,
                    leftovers=_find_leftovers(bundle_id, app_stem),
                    app_partial=app_partial,
                )
            )
    apps.sort(key=lambda a: a.total_bytes, reverse=True)
    return apps
