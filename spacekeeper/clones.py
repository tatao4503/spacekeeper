"""내용이 같은 파일들이 디스크 공간을 함께 쓰게 만든다 (APFS 복제).

중복 파일을 정리하는 흔한 방법은 하나만 남기고 나머지를 치우는 것이다. 하지만
여러 곳에 다 있어야 하는 파일도 있다. APFS는 내용이 같은 파일들이 같은 블록을
가리키게 할 수 있다 — 파일은 제자리에 그대로 있고, 디스크는 한 벌 분량만 쓴다.
어느 한쪽을 나중에 고치면 고친 부분만 따로 저장된다(copy-on-write).

실측(2026-11-29, APFS):
- 따로 쓴 같은 내용의 두 파일: 각각 private = 전체 크기, clone id 서로 다름
- 한쪽을 다른 쪽의 복제로 바꾼 뒤: 둘 다 private = 0, clone id 같음
- 그 뒤 한쪽 앞 4KB를 고치면: private = 16KB, 고친 쪽의 clone id만 바뀜
- `st_blocks`는 복제 전후가 같다 — 그래서 겉보기 크기로는 구분할 수 없다

표준 라이브러리만 쓰므로 getattrlist/fclonefileat은 ctypes로 부른다.
"""

from __future__ import annotations

import ctypes
import os
import stat as stat_module
import struct
import uuid
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

_ATTR_BIT_MAP_COUNT = 5
_ATTR_CMNEXT_PRIVATESIZE = 0x00000008
_ATTR_CMNEXT_CLONEID = 0x00000100
_FSOPT_NOFOLLOW = 0x00000001
_FSOPT_ATTR_CMN_EXTENDED = 0x00000020
_XATTR_NOFOLLOW = 0x0001
_AT_FDCWD = -2  # Darwin
_CHUNK = 1024 * 1024
# 바꿔치기가 불가능하거나 위험한 파일 플래그
_LOCKED_FLAGS = (
    stat_module.UF_IMMUTABLE | stat_module.SF_IMMUTABLE
    | stat_module.UF_APPEND | stat_module.SF_APPEND
)
_UF_COMPRESSED = 0x00000020  # HFS+/APFS 투명 압축 — 플래그를 옮기면 파일이 깨진다


class _AttrList(ctypes.Structure):
    _fields_ = [
        ("bitmapcount", ctypes.c_ushort),
        ("reserved", ctypes.c_ushort),
        ("commonattr", ctypes.c_uint32),
        ("volattr", ctypes.c_uint32),
        ("dirattr", ctypes.c_uint32),
        ("fileattr", ctypes.c_uint32),
        ("forkattr", ctypes.c_uint32),
    ]


try:
    _lib = ctypes.CDLL("/usr/lib/libSystem.B.dylib", use_errno=True)
    _lib.getattrlist.argtypes = [
        ctypes.c_char_p, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_size_t, ctypes.c_ulong,
    ]
    _lib.getattrlist.restype = ctypes.c_int
    _lib.fclonefileat.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_char_p, ctypes.c_uint32]
    _lib.fclonefileat.restype = ctypes.c_int
    _lib.listxattr.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_size_t, ctypes.c_int]
    _lib.listxattr.restype = ctypes.c_ssize_t
    _lib.getxattr.argtypes = [
        ctypes.c_char_p, ctypes.c_char_p, ctypes.c_void_p, ctypes.c_size_t,
        ctypes.c_uint32, ctypes.c_int,
    ]
    _lib.getxattr.restype = ctypes.c_ssize_t
    _lib.setxattr.argtypes = [
        ctypes.c_char_p, ctypes.c_char_p, ctypes.c_void_p, ctypes.c_size_t,
        ctypes.c_uint32, ctypes.c_int,
    ]
    _lib.setxattr.restype = ctypes.c_int
    _lib.removexattr.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_int]
    _lib.removexattr.restype = ctypes.c_int
except (OSError, AttributeError):  # macOS가 아니면 복제도 없다
    _lib = None


@dataclass(frozen=True)
class CloneInfo:
    private_bytes: int  # 이 파일만 차지하는 크기 (지우면 실제로 돌아오는 양)
    clone_id: int       # 같은 값이면 블록을 함께 쓰는 복제 관계


def clone_info(path: Path | str) -> CloneInfo | None:
    """파일의 복제 정보를 돌려준다. 알 수 없으면(APFS가 아님 등) None."""
    if _lib is None:
        return None
    request = _AttrList(
        _ATTR_BIT_MAP_COUNT, 0, 0, 0, 0, 0,
        _ATTR_CMNEXT_PRIVATESIZE | _ATTR_CMNEXT_CLONEID,
    )
    buffer = ctypes.create_string_buffer(64)
    result = _lib.getattrlist(
        os.fsencode(str(path)), ctypes.byref(request), buffer, len(buffer),
        _FSOPT_NOFOLLOW | _FSOPT_ATTR_CMN_EXTENDED,
    )
    if result != 0:
        return None
    length, private, clone_id = struct.unpack_from("=IqQ", buffer.raw, 0)
    if length < 20 or clone_id == 0:
        return None
    return CloneInfo(private_bytes=max(0, private), clone_id=clone_id)


def unique_copies(paths: list[str] | list[Path]) -> int:
    """내용이 같은 파일들이 디스크에 실제로 몇 벌 저장돼 있는지.

    복제 관계인 파일들은 한 벌로 센다. 복제 정보를 알 수 없는 파일은 각자 한 벌로
    센다(겉보기 크기를 그대로 믿는 쪽 — 과장하지 않는 쪽이 아니라 기존 동작과 같은 쪽).
    """
    seen: set[int] = set()
    unknown = 0
    for path in paths:
        info = clone_info(path)
        if info is None:
            unknown += 1
        else:
            seen.add(info.clone_id)
    return len(seen) + unknown


def _same_bytes(left: Path, right: Path) -> bool:
    with left.open("rb") as a, right.open("rb") as b:
        while True:
            chunk_a = a.read(_CHUNK)
            chunk_b = b.read(_CHUNK)
            if chunk_a != chunk_b:
                return False
            if not chunk_a:
                return True


def _xattr_names(path: str) -> list[bytes]:
    raw = os.fsencode(path)
    size = _lib.listxattr(raw, None, 0, _XATTR_NOFOLLOW)
    if size <= 0:
        return []
    buffer = ctypes.create_string_buffer(size)
    size = _lib.listxattr(raw, buffer, size, _XATTR_NOFOLLOW)
    if size <= 0:
        return []
    return [name for name in buffer.raw[:size].split(b"\0") if name]


def _copy_xattrs(source: str, target: str) -> None:
    """target의 확장 속성을 source의 것으로 맞춘다. 시스템이 막는 속성은 건너뛴다."""
    raw_source = os.fsencode(source)
    raw_target = os.fsencode(target)
    for name in _xattr_names(target):
        _lib.removexattr(raw_target, name, _XATTR_NOFOLLOW)
    for name in _xattr_names(source):
        size = _lib.getxattr(raw_source, name, None, 0, 0, _XATTR_NOFOLLOW)
        if size < 0:
            continue
        value = ctypes.create_string_buffer(max(1, size))
        size = _lib.getxattr(raw_source, name, value, size, 0, _XATTR_NOFOLLOW)
        if size < 0:
            continue
        _lib.setxattr(raw_target, name, value, size, 0, _XATTR_NOFOLLOW)


def _fingerprint(info: os.stat_result) -> tuple[int, int, int, int, int]:
    return info.st_dev, info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns


@dataclass
class ShareOutcome:
    shared: list[str] = field(default_factory=list)
    already: list[str] = field(default_factory=list)
    skipped: list[dict[str, str]] = field(default_factory=list)
    freed_bytes: int = 0

    def to_dict(self) -> dict[str, Any]:
        return {
            "shared": self.shared,
            "shared_count": len(self.shared),
            "already": self.already,
            "already_count": len(self.already),
            "skipped": self.skipped,
            "skipped_count": len(self.skipped),
            "freed_bytes": self.freed_bytes,
        }


def share_space(keep: Path | str, others: list[Path] | list[str]) -> ShareOutcome:
    """`others`의 각 파일을 `keep`과 공간을 함께 쓰는 복제로 바꾼다.

    파일은 제자리에 같은 내용·같은 이름으로 남는다. 만든 복제본을 대상 파일과
    바이트 단위로 비교하고, 작업 중 기준이나 대상 파일이 바뀌었으면 건드리지 않는다.
    복제가 안 되는 볼륨에서는 복사로 대신하지 않고 건너뛴다(공간이 줄지 않으므로).
    """
    outcome = ShareOutcome()
    keep = Path(keep)
    if _lib is None:
        for other in others:
            outcome.skipped.append({"path": str(other), "reason": "이 시스템은 공간 합치기를 지원하지 않습니다."})
        return outcome
    try:
        keep_stat = os.lstat(keep)
    except OSError as exc:
        for other in others:
            outcome.skipped.append({"path": str(other), "reason": f"기준 파일을 읽을 수 없습니다: {exc}"})
        return outcome
    if not stat_module.S_ISREG(keep_stat.st_mode):
        for other in others:
            outcome.skipped.append({"path": str(other), "reason": "기준 파일이 일반 파일이 아닙니다."})
        return outcome
    keep_before = _fingerprint(keep_stat)

    for raw_other in others:
        other = Path(raw_other)

        def skip(reason: str) -> None:
            outcome.skipped.append({"path": str(other), "reason": reason})

        try:
            other_stat = os.lstat(other)
        except OSError as exc:
            skip(f"파일을 읽을 수 없습니다: {exc}")
            continue
        if not stat_module.S_ISREG(other_stat.st_mode):
            skip("일반 파일이 아닙니다.")
            continue
        if other_stat.st_ino == keep_stat.st_ino and other_stat.st_dev == keep_stat.st_dev:
            skip("기준 파일과 같은 파일입니다.")
            continue
        if other_stat.st_dev != keep_stat.st_dev:
            skip("다른 볼륨에 있어 공간을 함께 쓸 수 없습니다.")
            continue
        if other_stat.st_nlink > 1:
            skip("하드 링크가 걸린 파일이라 건드리지 않습니다.")
            continue
        if other_stat.st_size != keep_stat.st_size or other_stat.st_size == 0:
            skip("크기가 달라졌습니다. 다시 분석하세요.")
            continue
        if other_stat.st_flags & _LOCKED_FLAGS:
            skip("잠긴 파일이라 건드리지 않습니다.")
            continue
        if (other_stat.st_flags | keep_stat.st_flags) & _UF_COMPRESSED:
            skip("압축 저장된 파일은 건드리지 않습니다.")
            continue

        keep_info = clone_info(keep)
        other_info = clone_info(other)
        if keep_info and other_info and keep_info.clone_id == other_info.clone_id:
            outcome.already.append(str(other))
            continue

        temporary = other.with_name(f".{other.name}.spacekeeper-share-{uuid.uuid4().hex[:8]}")
        cloned = False
        try:
            # 경로가 바뀌어도 처음 확인한 일반 파일만 복제한다.
            source_fd = os.open(keep, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
            try:
                source_stat = os.fstat(source_fd)
                if (
                    not stat_module.S_ISREG(source_stat.st_mode)
                    or _fingerprint(source_stat) != keep_before
                ):
                    skip("작업하는 사이 파일이 바뀌어 건드리지 않았습니다.")
                    continue
                if _lib.fclonefileat(source_fd, _AT_FDCWD, os.fsencode(temporary), 0) != 0:
                    error = ctypes.get_errno()
                    skip(f"이 볼륨에서는 공간을 함께 쓸 수 없습니다 ({os.strerror(error)}).")
                    continue
                cloned = True
            finally:
                os.close(source_fd)
            # 실제로 넣을 복제본의 내용을 확인한다.
            if not _same_bytes(temporary, other):
                skip("내용이 달라졌습니다. 다시 분석하세요.")
                continue
            # 복제본은 기준 파일의 속성을 물려받는다. 바꿀 파일의 것으로 되돌린다.
            _copy_xattrs(str(other), str(temporary))
            os.chmod(temporary, stat_module.S_IMODE(other_stat.st_mode))
            os.utime(temporary, ns=(other_stat.st_atime_ns, other_stat.st_mtime_ns))
            if other_stat.st_flags & stat_module.UF_HIDDEN:
                try:  # Finder에서 숨긴 파일은 계속 숨김으로
                    os.chflags(temporary, stat_module.UF_HIDDEN)
                except OSError:
                    pass
            if (
                _fingerprint(os.lstat(keep)) != keep_before
                or _fingerprint(os.lstat(other)) != _fingerprint(other_stat)
            ):
                skip("작업하는 사이 파일이 바뀌어 건드리지 않았습니다.")
                continue
            private_before = other_info.private_bytes if other_info else other_stat.st_blocks * 512
            os.replace(temporary, other)
            outcome.shared.append(str(other))
            outcome.freed_bytes += private_before
        except OSError as exc:
            skip(f"공간을 합치지 못했습니다: {exc}")
        finally:
            if cloned:
                try:
                    temporary.unlink(missing_ok=True)
                except OSError:
                    pass
    return outcome
