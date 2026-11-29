"""테스트가 사용자의 실제 기록과 알림을 건드리지 못하게 막는다.

서버·스케줄러 테스트는 격리·복원·분석을 실제로 실행한다. 이 모듈을 불러오지
않으면 그때마다 ~/.spacekeeper/history.jsonl 에 가짜 항목이 쌓이고 macOS 알림이
실제로 뜬다(2026-11-29: 기록 500줄 중 493줄이 테스트가 쓴 것이었다).

불러오는 순간 적용되고 테스트 프로세스가 끝날 때까지 유지된다.
"""

from __future__ import annotations

import atexit
import tempfile
from pathlib import Path
from unittest import mock

from spacekeeper import history, notifier

REAL_HISTORY_PATH = history.HISTORY_PATH
# notify_macos 자체를 시험하는 테스트(test_notifier)는 이 원본을 쓴다 — 거기서는
# subprocess.run을 가짜로 바꿔서 실제 알림은 나가지 않는다.
REAL_NOTIFY_MACOS = notifier.notify_macos

_tmp = tempfile.TemporaryDirectory(prefix="spacekeeper-tests-")
atexit.register(_tmp.cleanup)

mock.patch.object(history, "HISTORY_PATH", Path(_tmp.name) / "history.jsonl").start()
mock.patch.object(notifier, "notify_macos", lambda *args, **kwargs: True).start()
