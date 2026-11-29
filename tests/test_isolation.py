from __future__ import annotations

import unittest
from pathlib import Path

try:
    import isolation
except ImportError:
    from tests import isolation

from spacekeeper import history, notifier


class RealUserDataIsUntouchedTests(unittest.TestCase):
    """테스트 실행이 사용자의 실제 기록·알림에 닿지 않는다."""

    def test_history_is_redirected_away_from_the_home_folder(self) -> None:
        self.assertNotEqual(history.HISTORY_PATH, isolation.REAL_HISTORY_PATH)
        self.assertNotIn(Path.home() / ".spacekeeper", history.HISTORY_PATH.parents)

    def test_notifications_are_not_really_sent(self) -> None:
        self.assertIsNot(notifier.notify_macos, isolation.REAL_NOTIFY_MACOS)
        self.assertTrue(notifier.notify_macos("t", "m"))

    def test_every_module_that_runs_the_server_or_scheduler_loads_the_guard(self) -> None:
        tests_dir = Path(__file__).resolve().parent
        for path in sorted(tests_dir.glob("test_*.py")):
            source = path.read_text(encoding="utf-8")
            runs_real_actions = (
                "import engine, launchd_agent, scheduler, server" in source
                or "scheduler.run_scheduled(" in source
            )
            if runs_real_actions:
                self.assertIn("isolation", source, f"{path.name}은 isolation을 불러와야 합니다")


if __name__ == "__main__":
    unittest.main()
