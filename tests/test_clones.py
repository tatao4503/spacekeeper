from __future__ import annotations

import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from spacekeeper import clones, scanner
from spacekeeper.models import ScanOptions


def _cloning_works() -> bool:
    if clones._lib is None:
        return False
    with tempfile.TemporaryDirectory() as tmp:
        source = Path(tmp) / "a"
        source.write_bytes(b"x" * 4096)
        with source.open("rb") as opened:
            return clones._lib.fclonefileat(
                opened.fileno(), clones._AT_FDCWD, os.fsencode(Path(tmp) / "b"), 0
            ) == 0


def _set_xattr(path: Path, name: bytes, value: bytes) -> None:
    assert clones._lib.setxattr(os.fsencode(str(path)), name, value, len(value), 0, 1) == 0


@unittest.skipUnless(_cloning_works(), "이 볼륨은 APFS 복제를 지원하지 않습니다")
class ShareSpaceTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.root = Path(self._tmp.name)
        self.payload = os.urandom(512 * 1024)
        self.keep = self.root / "keep.bin"
        self.other = self.root / "sub" / "other.bin"
        self.other.parent.mkdir()
        self.keep.write_bytes(self.payload)
        self.other.write_bytes(self.payload)
        os.sync()

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def test_separate_identical_files_are_two_copies(self) -> None:
        self.assertEqual(clones.unique_copies([self.keep, self.other]), 2)

    def test_share_keeps_both_files_and_stores_one_copy(self) -> None:
        os.chmod(self.other, 0o640)
        os.utime(self.other, ns=(1_700_000_000_000_000_000, 1_700_000_001_000_000_000))
        _set_xattr(self.other, b"org.spacekeeper.note", b"mine")
        _set_xattr(self.keep, b"org.spacekeeper.keeponly", b"theirs")
        os.sync()

        outcome = clones.share_space(self.keep, [self.other])

        self.assertEqual(outcome.shared, [str(self.other)])
        self.assertEqual(outcome.skipped, [])
        self.assertGreaterEqual(outcome.freed_bytes, len(self.payload))
        # 두 파일 모두 제자리에, 같은 내용으로
        self.assertEqual(self.keep.read_bytes(), self.payload)
        self.assertEqual(self.other.read_bytes(), self.payload)
        # 이제 한 벌만 저장돼 있다
        self.assertEqual(clones.unique_copies([self.keep, self.other]), 1)
        # 바뀐 파일은 자기 속성을 그대로 갖는다 (기준 파일의 것이 아니라)
        info = os.stat(self.other)
        self.assertEqual(info.st_mode & 0o777, 0o640)
        self.assertEqual(info.st_mtime_ns, 1_700_000_001_000_000_000)
        names = clones._xattr_names(str(self.other))
        self.assertIn(b"org.spacekeeper.note", names)
        self.assertNotIn(b"org.spacekeeper.keeponly", names)
        # 임시 파일이 남지 않는다
        self.assertEqual(sorted(p.name for p in self.other.parent.iterdir()), ["other.bin"])

    def test_changing_one_file_afterwards_leaves_the_other_alone(self) -> None:
        clones.share_space(self.keep, [self.other])
        with self.other.open("r+b") as handle:
            handle.write(b"CHANGED")
        self.assertEqual(self.keep.read_bytes(), self.payload)
        self.assertTrue(self.other.read_bytes().startswith(b"CHANGED"))

    def test_already_shared_files_are_reported_not_redone(self) -> None:
        clones.share_space(self.keep, [self.other])
        again = clones.share_space(self.keep, [self.other])
        self.assertEqual(again.shared, [])
        self.assertEqual(again.already, [str(self.other)])
        self.assertEqual(again.freed_bytes, 0)

    def test_different_contents_of_the_same_size_are_refused(self) -> None:
        self.other.write_bytes(os.urandom(len(self.payload)))
        mine = self.other.read_bytes()
        outcome = clones.share_space(self.keep, [self.other])
        self.assertEqual(outcome.shared, [])
        self.assertIn("내용이 달라졌습니다", outcome.skipped[0]["reason"])
        self.assertEqual(self.other.read_bytes(), mine)

    def test_hard_linked_files_are_left_alone(self) -> None:
        os.link(self.other, self.root / "alias.bin")
        outcome = clones.share_space(self.keep, [self.other])
        self.assertEqual(outcome.shared, [])
        self.assertIn("하드 링크", outcome.skipped[0]["reason"])

    def test_file_changed_during_the_work_is_not_replaced(self) -> None:
        real_compare = clones._same_bytes

        def compare_then_touch(left: Path, right: Path) -> bool:
            same = real_compare(left, right)
            with right.open("r+b") as handle:  # 비교 직후 누군가 파일을 고친 상황
                handle.write(b"LATE-WRITE")
            return same

        with mock.patch.object(clones, "_same_bytes", compare_then_touch):
            outcome = clones.share_space(self.keep, [self.other])

        self.assertEqual(outcome.shared, [])
        self.assertIn("바뀌어", outcome.skipped[0]["reason"])
        self.assertTrue(self.other.read_bytes().startswith(b"LATE-WRITE"))
        self.assertEqual(sorted(p.name for p in self.other.parent.iterdir()), ["other.bin"])

    def test_reference_changed_just_before_cloning_is_not_shared(self) -> None:
        real_clone = clones._lib.fclonefileat

        def edit_reference_then_clone(source_fd: int, target_dir_fd: int, target: bytes, flags: int) -> int:
            with self.keep.open("r+b") as handle:
                handle.write(b"UPDATED REFERENCE")
            return real_clone(source_fd, target_dir_fd, target, flags)

        with mock.patch.object(clones._lib, "fclonefileat", side_effect=edit_reference_then_clone):
            outcome = clones.share_space(self.keep, [self.other])

        self.assertEqual(outcome.shared, [])
        self.assertEqual(outcome.freed_bytes, 0)
        self.assertIn("내용이 달라졌습니다", outcome.skipped[0]["reason"])
        self.assertTrue(self.keep.read_bytes().startswith(b"UPDATED REFERENCE"))
        self.assertEqual(self.other.read_bytes(), self.payload)
        self.assertEqual(sorted(p.name for p in self.other.parent.iterdir()), ["other.bin"])

    def test_reference_replaced_by_directory_leaves_no_temporary_clone(self) -> None:
        real_clone = clones._lib.fclonefileat

        def replace_reference_then_clone(source_fd: int, target_dir_fd: int, target: bytes, flags: int) -> int:
            self.keep.rename(self.root / "old-reference.bin")
            self.keep.mkdir()
            (self.keep / "unrelated.bin").write_bytes(b"not scanned")
            return real_clone(source_fd, target_dir_fd, target, flags)

        with mock.patch.object(clones._lib, "fclonefileat", side_effect=replace_reference_then_clone):
            outcome = clones.share_space(self.keep, [self.other])

        self.assertEqual(outcome.shared, [])
        self.assertEqual(outcome.freed_bytes, 0)
        self.assertIn("바뀌어", outcome.skipped[0]["reason"])
        self.assertEqual(self.other.read_bytes(), self.payload)
        self.assertEqual(sorted(p.name for p in self.other.parent.iterdir()), ["other.bin"])

    def test_scanner_does_not_promise_space_from_files_that_already_share(self) -> None:
        options = ScanOptions(roots=(self.root,), find_duplicates=True, duplicate_min_bytes=1)
        before = scanner.scan(options)
        self.assertEqual(before.duplicate_groups[0].unique_copies, 2)
        self.assertGreater(before.duplicate_groups[0].reclaimable_bytes, 0)

        clones.share_space(self.keep, [self.other])

        after = scanner.scan(options)
        self.assertEqual(len(after.duplicate_groups), 1)
        self.assertEqual(after.duplicate_groups[0].unique_copies, 1)
        self.assertEqual(after.duplicate_groups[0].reclaimable_bytes, 0)
        self.assertEqual(after.duplicate_reclaimable_bytes, 0)


if __name__ == "__main__":
    unittest.main()
