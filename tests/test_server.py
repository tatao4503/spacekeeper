from __future__ import annotations

import json
import threading
import time
import os
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest import mock

try:  # python -m unittest discover -s tests
    import isolation  # noqa: F401  (실제 기록·알림 보호)
except ImportError:  # python -m unittest tests.test_x
    from tests import isolation  # noqa: F401

from spacekeeper import apps as apps_module
from spacekeeper import engine, launchd_agent, scheduler, server


class DesktopParentMonitorTests(unittest.TestCase):
    def test_desktop_parent_pid_ignores_missing_or_invalid_values(self) -> None:
        with mock.patch.dict(server.os.environ, {}, clear=True):
            self.assertIsNone(server._desktop_parent_pid())
        with mock.patch.dict(
            server.os.environ,
            {server._DESKTOP_PARENT_ENV: "not-a-pid"},
            clear=True,
        ):
            self.assertIsNone(server._desktop_parent_pid())

    def test_desktop_parent_pid_accepts_positive_process_id(self) -> None:
        with mock.patch.dict(
            server.os.environ,
            {server._DESKTOP_PARENT_ENV: "4321"},
            clear=True,
        ):
            self.assertEqual(server._desktop_parent_pid(), 4321)

    def test_parent_watcher_stops_server_when_parent_disappears(self) -> None:
        httpd = mock.Mock()
        stop_event = threading.Event()
        with mock.patch.object(
            server,
            "_parent_process_is_alive",
            side_effect=[True, False],
        ):
            server._watch_desktop_parent(
                httpd,
                4321,
                stop_event,
                check_interval=0,
            )
        httpd.shutdown.assert_called_once_with()


class ServerSafetyTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = TemporaryDirectory()
        self.root = Path(self._tmp.name).resolve()
        self.target = self.root / "candidate"
        self.target.mkdir()
        (self.target / "file.bin").write_bytes(b"temporary-test-data")

        quarantine = self.root / ".spacekeeper" / "quarantine"
        patches = {
            "QUARANTINE_ROOT": quarantine,
            "MANIFEST_PATH": quarantine / "manifest.jsonl",
            "JOURNAL_PATH": quarantine / "operation.json",
            "TRASH_ROOT": self.root / ".Trash",
            "_EXTRA_ALLOWED_ROOTS": (self.root,),
            "_PROTECTED_ROOTS": (),
        }
        for name, value in patches.items():
            patcher = mock.patch.object(engine, name, value)
            patcher.start()
            self.addCleanup(patcher.stop)

        for target, attribute, value in (
            (
                scheduler,
                "CONFIG_PATH",
                self.root / ".spacekeeper" / "schedule.json",
            ),
            (
                launchd_agent,
                "PLIST_PATH",
                self.root / "LaunchAgents" / "com.spacekeeper.agent.plist",
            ),
        ):
            patcher = mock.patch.object(target, attribute, value)
            patcher.start()
            self.addCleanup(patcher.stop)

        state = server._State()
        state.register(
            "scan", [("C-test", str(self.target), "cache_directory")]
        )
        self.api_token = "test-spacekeeper-api-token"
        handler = type(
            "_TestHandler",
            (server._Handler,),
            {"state": state, "api_token": self.api_token},
        )
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
        host, port = self.httpd.server_address
        self.base_url = f"http://{host}:{port}"

    def tearDown(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=2)
        self._tmp.cleanup()

    def _post(
        self,
        payload: object,
        path: str = "/api/reclaim",
        headers: dict[str, str] | None = None,
    ) -> tuple[int, dict]:
        request_headers = {
            "Content-Type": "application/json",
            "X-Spacekeeper-Token": self.api_token,
        }
        request_headers.update(headers or {})
        request = Request(
            self.base_url + path,
            data=json.dumps(payload).encode("utf-8"),
            headers=request_headers,
            method="POST",
        )
        try:
            with urlopen(request, timeout=2) as response:
                return response.status, json.load(response)
        except HTTPError as exc:
            try:
                return exc.code, json.load(exc)
            finally:
                exc.close()

    def _get(
        self, path: str, headers: dict[str, str] | None = None
    ) -> tuple[int, dict]:
        request_headers = {"X-Spacekeeper-Token": self.api_token}
        request_headers.update(headers or {})
        request = Request(self.base_url + path, headers=request_headers)
        try:
            with urlopen(request, timeout=2) as response:
                return response.status, json.load(response)
        except HTTPError as exc:
            try:
                return exc.code, json.load(exc)
            finally:
                exc.close()

    def _wait_for_scan(self, job_id: str) -> dict:
        for _ in range(200):
            status, payload = self._get(f"/api/scan/status?job_id={job_id}")
            self.assertEqual(status, 200)
            if payload["status"] not in {"running", "canceling"}:
                return payload
            time.sleep(0.01)
        self.fail("분석 작업이 시간 내에 종료되지 않았습니다.")

    def _active_empty_items(self) -> list[dict[str, str]]:
        return [
            {
                "action_id": record.action_id,
                "instance_token": record.instance_token,
            }
            for record in engine.list_quarantine()
        ]

    def test_dashboard_injects_token_and_security_headers(self) -> None:
        with urlopen(self.base_url + "/", timeout=2) as response:
            body = response.read().decode("utf-8")
            self.assertEqual(response.status, 200)
            self.assertEqual(
                response.headers["X-Content-Type-Options"], "nosniff"
            )
            self.assertIn(
                "frame-ancestors 'none'",
                response.headers["Content-Security-Policy"],
            )

        self.assertIn(self.api_token, body)
        self.assertNotIn(server._API_TOKEN_PLACEHOLDER, body)

    def test_browser_dashboard_is_not_marked_as_desktop_shell(self) -> None:
        """브라우저(--serve)로 열면 앱 전용 처리(우클릭 차단·제목줄 여백)가 붙지 않는다."""
        with mock.patch.dict(server.os.environ, {}, clear=False) as env:
            env.pop(server._DESKTOP_PARENT_ENV, None)
            with urlopen(self.base_url + "/", timeout=2) as response:
                body = response.read().decode("utf-8")
                csp = response.headers["Content-Security-Policy"]
        self.assertNotIn('data-shell="desktop"', body)
        self.assertNotIn("ipc:", csp)

    def test_desktop_dashboard_is_marked_and_only_ipc_is_added(self) -> None:
        """데스크탑 앱 안에서는 셸 표시가 붙고, CSP는 ipc: 통로 하나만 넓어진다."""
        with mock.patch.dict(
            server.os.environ, {server._DESKTOP_PARENT_ENV: str(os.getpid())}
        ):
            with urlopen(self.base_url + "/", timeout=2) as response:
                body = response.read().decode("utf-8")
                csp = response.headers["Content-Security-Policy"]
        self.assertIn('<html lang="ko" data-shell="desktop">', body)
        self.assertIn("connect-src 'self' ipc: http://ipc.localhost;", csp)
        # 나머지 정책은 브라우저용과 똑같아야 한다.
        self.assertEqual(
            csp.replace(" ipc: http://ipc.localhost", ""), server._CSP
        )

    def test_disk_accounting_requires_token_and_returns_the_reconciliation(self) -> None:
        fake = {"available": True, "data_used": 100, "measured": 70, "unexplained": 30}
        with mock.patch.object(server.systemdata, "disk_accounting", return_value=fake):
            status, payload = self._get("/api/disk-accounting")
            denied_status, _ = self._get("/api/disk-accounting", {"X-Spacekeeper-Token": "wrong"})
        self.assertEqual(status, 200)
        self.assertEqual(payload, fake)
        self.assertEqual(denied_status, 403)

    def test_system_data_compares_with_the_previous_analysis(self) -> None:
        import tempfile
        from pathlib import Path as _Path

        first = {"total_bytes": 100, "disk": {"free": 900},
                 "items": [{"key": "codex", "size": 100, "complete": True}]}
        second = {"total_bytes": 400, "disk": {"free": 600},
                  "items": [{"key": "codex", "size": 400, "complete": True}]}
        with tempfile.TemporaryDirectory() as tmp, \
             mock.patch.object(server.history, "HISTORY_PATH", _Path(tmp) / "history.jsonl"), \
             mock.patch.object(server.systemdata, "analyze", side_effect=[first, second]):
            _, a = self._get("/api/system-data")
            _, b = self._get("/api/system-data")
        self.assertIsNone(a["previous"])                       # 처음엔 비교할 게 없다
        self.assertEqual(b["previous"]["areas"], {"codex": 300})
        self.assertEqual(b["previous"]["disk_free_delta"], -300)

    def test_api_rejects_missing_or_wrong_token(self) -> None:
        for headers in ({}, {"X-Spacekeeper-Token": "wrong-token"}):
            request = Request(
                self.base_url + "/api/system-status",
                headers=headers,
            )
            with self.assertRaises(HTTPError) as raised:
                urlopen(request, timeout=2)
            self.assertEqual(raised.exception.code, 403)
            raised.exception.close()

    def test_api_rejects_cross_origin_and_non_json_posts(self) -> None:
        status, payload = self._post(
            {"enabled": False},
            path="/api/schedule",
            headers={"Origin": "https://attacker.example"},
        )
        self.assertEqual(status, 403)
        self.assertIn("출처", payload["error"])

        status, payload = self._post(
            {"enabled": False},
            path="/api/schedule",
            headers={"Content-Type": "text/plain"},
        )
        self.assertEqual(status, 415)
        self.assertIn("JSON", payload["error"])

    def test_api_rejects_unexpected_host(self) -> None:
        status, payload = self._get(
            "/api/system-status",
            headers={"Host": "attacker.example"},
        )
        self.assertEqual(status, 403)
        self.assertIn("로컬", payload["error"])

    def test_reclaim_requires_explicit_confirmation(self) -> None:
        status, payload = self._post({"action_ids": ["C-test"]})

        self.assertEqual(status, 400)
        self.assertIn("확인", payload["error"])
        self.assertTrue(self.target.exists())

    def test_confirmed_reclaim_reports_quarantine_not_freed_space(self) -> None:
        status, payload = self._post(
            {"action_ids": ["C-test"], "confirmed": True}
        )

        self.assertEqual(status, 200)
        self.assertEqual(payload["moved_count"], 1)
        self.assertGreater(payload["quarantined_bytes"], 0)
        self.assertEqual(payload["disk_space_freed_bytes"], 0)
        self.assertFalse(self.target.exists())

    def _register_duplicates(self) -> tuple[Path, Path]:
        payload = os.urandom(256 * 1024)
        keep = self.root / "dup-keep.bin"
        other = self.root / "dup-other.bin"
        keep.write_bytes(payload)
        other.write_bytes(payload)
        os.sync()
        self.httpd.RequestHandlerClass.state.register(
            "scan", [("D-keep", str(keep), "file"), ("D-other", str(other), "file")]
        )
        return keep, other

    def test_share_space_requires_confirmation(self) -> None:
        self._register_duplicates()
        status, payload = self._post(
            {"groups": [{"keep": "D-keep", "others": ["D-other"]}]}, path="/api/share-space"
        )
        self.assertEqual(status, 400)
        self.assertIn("확인", payload["error"])

    def test_share_space_keeps_files_and_only_touches_registered_ones(self) -> None:
        from spacekeeper import clones

        if clones._lib is None:
            self.skipTest("APFS 복제를 쓸 수 없습니다")
        keep, other = self._register_duplicates()
        before = other.read_bytes()
        status, payload = self._post(
            {"confirmed": True,
             "groups": [{"keep": "D-keep", "others": ["D-other", "not-registered"]}]},
            path="/api/share-space",
        )
        self.assertEqual(status, 200)
        if payload["shared_count"] == 0:
            self.skipTest(f"이 볼륨은 복제를 지원하지 않습니다: {payload['skipped']}")
        self.assertEqual(payload["shared"], [str(other)])
        self.assertTrue(keep.exists())
        self.assertEqual(other.read_bytes(), before)
        self.assertEqual(clones.unique_copies([keep, other]), 1)
        self.assertIn("freed_human", payload)

    def test_share_space_leaves_icloud_synced_files_alone(self) -> None:
        keep, other = self._register_duplicates()
        with mock.patch.object(
            server.icloud, "sync_state", return_value=server.icloud.SYNCED
        ):
            status, payload = self._post(
                {"confirmed": True, "groups": [{"keep": "D-keep", "others": ["D-other"]}]},
                path="/api/share-space",
            )
        self.assertEqual(status, 200)
        self.assertEqual(payload["shared_count"], 0)
        self.assertIn("iCloud", payload["skipped"][0]["reason"])

    def test_app_icon_only_serves_app_bundles_in_the_application_folders(self) -> None:
        from urllib.parse import quote

        from spacekeeper import icons

        with mock.patch.object(icons, "get_icon_bytes", return_value=b"PNG") as getter:
            for bad in ("/etc/passwd", str(self.root / "Fake.app"), "/Applications/../etc/x.app"):
                status, payload = self._get("/api/app-icon?path=" + quote(bad))
                self.assertEqual(status, 400, bad)
                self.assertIn("error", payload)
            getter.assert_not_called()

    def test_startup_items_tell_the_page_where_home_is(self) -> None:
        status, payload = self._get("/api/startup-items")
        self.assertEqual(status, 200)
        self.assertEqual(payload["home"], str(Path.home()))

    def test_quarantine_list_tells_the_page_where_home_is(self) -> None:
        # 화면이 원래 경로를 ~로 줄일 때 홈을 짐작하지 않도록 서버가 알려준다.
        status, payload = self._get("/api/quarantine")
        self.assertEqual(status, 200)
        self.assertEqual(payload["items"], [])
        self.assertEqual(payload["home"], str(Path.home()))

    def test_apps_payload_keeps_partial_measurement_flags(self) -> None:
        app = apps_module.InstalledApp(
            name="Demo", path="/Applications/Demo.app", bundle_id="com.demo",
            app_bytes=100,
            leftovers=[apps_module.LeftoverItem(path="/x/Containers/com.demo",
                                                       allocated_bytes=0, partial=True)],
        )
        with mock.patch.object(server, "scan_apps", return_value=[app]):
            payload = server._apps_payload()
        item = payload["apps"][0]
        self.assertFalse(item["app_partial"])
        self.assertTrue(item["leftover_partial"])
        self.assertTrue(item["total_partial"])
        self.assertTrue(item["leftovers"][0]["partial"])

    def test_reclaim_check_counts_icloud_items_without_moving(self) -> None:
        with mock.patch.object(
            server.icloud, "sync_state", return_value=server.icloud.SYNCED
        ):
            status, payload = self._post(
                {"action_ids": ["C-test", "unknown"]}, path="/api/reclaim/check"
            )

        self.assertEqual(status, 200)
        self.assertEqual(payload, {"count": 1, "icloud_synced": 1})
        self.assertTrue(self.target.exists())

    def test_reclaim_check_ignores_excluded_nosync_items(self) -> None:
        with mock.patch.object(
            server.icloud, "sync_state", return_value=server.icloud.EXCLUDED
        ):
            status, payload = self._post(
                {"action_ids": ["C-test"]}, path="/api/reclaim/check"
            )

        self.assertEqual(status, 200)
        self.assertEqual(payload["icloud_synced"], 0)

    def test_reveal_opens_only_registered_existing_path_in_finder(self) -> None:
        with (
            mock.patch.object(server.sys, "platform", "darwin"),
            mock.patch.object(server.subprocess, "run") as run,
        ):
            status, payload = self._post(
                {"action_id": "C-test", "scope": "visible"},
                path="/api/reveal",
            )

        self.assertEqual(status, 200)
        self.assertTrue(payload["revealed"])
        run.assert_called_once_with(
            ["open", "-R", str(self.target)],
            check=True,
            stdout=server.subprocess.DEVNULL,
            stderr=server.subprocess.PIPE,
            text=True,
            timeout=server._REVEAL_TIMEOUT_SECONDS,
        )

    def test_reveal_rejects_unregistered_action_id(self) -> None:
        with mock.patch.object(server.subprocess, "run") as run:
            status, payload = self._post(
                {"action_id": "C-missing", "scope": "visible"},
                path="/api/reveal",
            )

        self.assertEqual(status, 400)
        self.assertIn("현재 화면", payload["error"])
        run.assert_not_called()

    def test_reveal_rejects_path_that_no_longer_exists(self) -> None:
        (self.target / "file.bin").unlink()
        self.target.rmdir()
        with (
            mock.patch.object(server.sys, "platform", "darwin"),
            mock.patch.object(server.subprocess, "run") as run,
        ):
            status, payload = self._post(
                {"action_id": "C-test", "scope": "visible"},
                path="/api/reveal",
            )

        self.assertEqual(status, 400)
        self.assertIn("사라져", payload["error"])
        run.assert_not_called()

    def test_reveal_current_quarantine_instance_uses_stored_path(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})
        current = engine.list_quarantine()[0]
        with (
            mock.patch.object(server.sys, "platform", "darwin"),
            mock.patch.object(server.subprocess, "run") as run,
        ):
            status, payload = self._post(
                {
                    "action_id": current.action_id,
                    "instance_token": current.instance_token,
                    "scope": "quarantine",
                },
                path="/api/reveal",
            )

        self.assertEqual(status, 200)
        self.assertTrue(payload["revealed"])
        self.assertEqual(run.call_args.args[0], ["open", "-R", current.stored_path])

    def test_reveal_rejects_stale_quarantine_instance(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})
        current = engine.list_quarantine()[0]
        with mock.patch.object(server.subprocess, "run") as run:
            status, payload = self._post(
                {
                    "action_id": current.action_id,
                    "instance_token": "stale-token",
                    "scope": "quarantine",
                },
                path="/api/reveal",
            )

        self.assertEqual(status, 409)
        self.assertIn("새로고침", payload["error"])
        run.assert_not_called()

    def test_diagnostics_returns_current_environment_report(self) -> None:
        report = {
            "checked_at": "2026-07-18T00:00:00+00:00",
            "overall_status": "ready",
            "counts": {"ready": 8, "attention": 0, "blocked": 0},
            "checks": [],
            "runtime": {"mode": "development"},
        }
        with mock.patch.object(
            server.diagnostics,
            "diagnose_environment",
            return_value=report,
        ) as diagnose:
            status, payload = self._get("/api/diagnostics")

        self.assertEqual(status, 200)
        self.assertEqual(payload, report)
        diagnose.assert_called_once_with(server_host="127.0.0.1")

    def test_open_system_settings_uses_bundle_id_without_shell(self) -> None:
        with (
            mock.patch.object(server.sys, "platform", "darwin"),
            mock.patch.object(server.subprocess, "run") as run,
        ):
            status, payload = self._post({}, path="/api/open-system-settings")

        self.assertEqual(status, 200)
        self.assertTrue(payload["opened"])
        run.assert_called_once_with(
            ["open", "-b", "com.apple.systempreferences"],
            check=True,
            stdout=server.subprocess.DEVNULL,
            stderr=server.subprocess.PIPE,
            text=True,
            timeout=server._SETTINGS_TIMEOUT_SECONDS,
        )

    def test_schedule_reports_install_failure_without_saving_enabled_state(
        self,
    ) -> None:
        with mock.patch.object(
            launchd_agent, "install_launchd_agent", return_value=False
        ):
            status, payload = self._post(
                {
                    "enabled": True,
                    "interval_hours": 168,
                    "auto_quarantine_low_risk": False,
                    "notify": True,
                },
                path="/api/schedule",
            )

        self.assertEqual(status, 500)
        self.assertIn("등록하지 못했습니다", payload["error"])
        self.assertFalse(scheduler.load_schedule().enabled)

    def test_schedule_validates_payload_and_reports_agent_state(self) -> None:
        status, payload = self._post(
            {
                "enabled": "yes",
                "interval_hours": 168,
                "auto_quarantine_low_risk": False,
                "notify": True,
            },
            path="/api/schedule",
        )
        self.assertEqual(status, 400)
        self.assertIn("true 또는 false", payload["error"])

        with (
            mock.patch.object(
                launchd_agent, "install_launchd_agent", return_value=True
            ),
            mock.patch.object(
                launchd_agent, "is_agent_installed", return_value=True
            ),
        ):
            status, payload = self._post(
                {
                    "enabled": True,
                    "interval_hours": 24,
                    "auto_quarantine_low_risk": False,
                    "notify": True,
                },
                path="/api/schedule",
            )

        self.assertEqual(status, 200)
        self.assertTrue(payload["enabled"])
        self.assertTrue(payload["agent_installed"])

    def test_scan_payload_honors_excluded_paths(self) -> None:
        payload = server._scan_payload(
            {"paths": [str(self.root)], "exclude": [str(self.target)]}
        )

        self.assertEqual(payload["scanned_files"], 0)
        self.assertEqual(payload["skipped"]["excluded_paths"], 1)
        self.assertIn(str(self.target), payload["excluded_paths"])

    def test_scan_payload_reports_entries_omitted_by_display_limit(self) -> None:
        with TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            for index in range(server._PLAN_LIMIT + 1):
                (root / f"candidate-{index}.bin").write_bytes(b"candidate")

            payload = server._scan_payload(
                {"paths": [str(root)], "large_mb": ["0"]}
            )

        self.assertEqual(payload["candidate_count"], server._PLAN_LIMIT + 1)
        self.assertEqual(payload["displayed_entry_count"], server._PLAN_LIMIT)
        self.assertEqual(payload["omitted_entries"], 1)

    def test_background_scan_reports_progress_and_completion(self) -> None:
        status, started = self._post(
            {"paths": [str(self.root)], "duplicates": False},
            path="/api/scan/start",
        )

        self.assertEqual(status, 202)
        self.assertEqual(started["status"], "running")
        finished = self._wait_for_scan(started["job_id"])
        self.assertEqual(finished["status"], "completed")
        self.assertIsNone(finished["error"])
        self.assertGreaterEqual(finished["result"]["scanned_files"], 1)
        self.assertEqual(finished["progress"]["phase"], "finalizing")

    def test_background_scan_can_be_cancelled_and_rejects_overlap(self) -> None:
        worker_started = threading.Event()

        def blocking_scan(
            _params,
            *,
            progress_callback=None,
            cancel_event=None,
        ):
            progress_callback(
                {
                    "phase": "scanning",
                    "current_path": str(self.root),
                    "scanned_files": 7,
                    "scanned_bytes": 4096,
                    "candidates_found": 2,
                    "directories_pending": 3,
                    "duplicate_files_done": 0,
                    "duplicate_files_total": 0,
                }
            )
            worker_started.set()
            if cancel_event.wait(timeout=2):
                raise server.ScanCancelled("사용자가 분석을 중단했습니다.")
            raise AssertionError("취소 신호가 전달되지 않았습니다.")

        with mock.patch.object(server, "_scan_payload", blocking_scan):
            status, started = self._post(
                {"paths": [str(self.root)]},
                path="/api/scan/start",
            )
            self.assertEqual(status, 202)
            self.assertTrue(worker_started.wait(timeout=1))

            overlap_status, overlap = self._post(
                {"paths": [str(self.root)]},
                path="/api/scan/start",
            )
            self.assertEqual(overlap_status, 409)
            self.assertIn("이미", overlap["error"])

            cancel_status, canceling = self._post(
                {"job_id": started["job_id"]},
                path="/api/scan/cancel",
            )
            self.assertEqual(cancel_status, 202)
            self.assertEqual(canceling["status"], "canceling")
            finished = self._wait_for_scan(started["job_id"])

        self.assertEqual(finished["status"], "cancelled")
        self.assertEqual(finished["progress"]["scanned_files"], 7)
        self.assertIsNone(finished["result"])

    def test_empty_requires_confirmation_and_selected_ids(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})

        status, payload = self._post({}, path="/api/empty")

        self.assertEqual(status, 400)
        self.assertIn("확인", payload["error"])
        self.assertEqual(
            [record.action_id for record in engine.list_quarantine()],
            ["C-test"],
        )

    def test_empty_moves_only_selected_quarantine_items_to_trash(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})

        status, payload = self._post(
            {"items": self._active_empty_items(), "confirmed": True},
            path="/api/empty",
        )

        self.assertEqual(status, 200)
        self.assertEqual(payload["count"], 1)
        self.assertEqual(engine.list_quarantine(), [])
        self.assertTrue(any(engine.TRASH_ROOT.iterdir()))

    def test_empty_rejects_stale_action_ids_without_moving_active_item(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})

        status, _payload = self._post(
            {
                "items": [
                    {"action_id": "missing", "instance_token": "stale-token"}
                ],
                "confirmed": True,
            },
            path="/api/empty",
        )

        self.assertEqual(status, 409)
        self.assertEqual(
            [record.action_id for record in engine.list_quarantine()],
            ["C-test"],
        )

    def test_empty_rejects_malformed_items(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})

        status, payload = self._post(
            {"items": None, "confirmed": True},
            path="/api/empty",
        )

        self.assertEqual(status, 400)
        self.assertIn("항목", payload["error"])
        self.assertEqual(len(engine.list_quarantine()), 1)

    def test_post_rejects_non_object_json(self) -> None:
        status, payload = self._post([], path="/api/empty")

        self.assertEqual(status, 400)
        self.assertIn("JSON 객체", payload["error"])

    def test_empty_selection_parser_accepts_more_than_scan_display_limit(self) -> None:
        items = [
            {"action_id": f"C-{index}", "instance_token": f"token-{index}"}
            for index in range(server._PLAN_LIMIT + 1)
        ]

        selections = server._empty_selections({"items": items})

        self.assertEqual(len(selections), server._PLAN_LIMIT + 1)

    def test_empty_rejects_previous_instance_of_same_action_id(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})
        first = engine.list_quarantine()[0]
        engine.restore("C-test")
        self._post({"action_ids": ["C-test"], "confirmed": True})
        second = engine.list_quarantine()[0]

        status, _payload = self._post(
            {
                "items": [
                    {
                        "action_id": first.action_id,
                        "instance_token": first.instance_token,
                    }
                ],
                "confirmed": True,
            },
            path="/api/empty",
        )

        self.assertNotEqual(first.instance_token, second.instance_token)
        self.assertEqual(status, 409)
        self.assertEqual(
            [record.instance_token for record in engine.list_quarantine()],
            [second.instance_token],
        )

    def test_restore_rejects_previous_instance_of_same_action_id(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})
        first = engine.list_quarantine()[0]
        engine.restore("C-test")
        self._post({"action_ids": ["C-test"], "confirmed": True})
        second = engine.list_quarantine()[0]

        status, _payload = self._post(
            {
                "action_id": first.action_id,
                "instance_token": first.instance_token,
            },
            path="/api/restore",
        )

        self.assertNotEqual(first.instance_token, second.instance_token)
        self.assertEqual(status, 409)
        self.assertEqual(
            [record.instance_token for record in engine.list_quarantine()],
            [second.instance_token],
        )

    def test_restore_accepts_current_instance_token(self) -> None:
        self._post({"action_ids": ["C-test"], "confirmed": True})
        current = engine.list_quarantine()[0]

        status, payload = self._post(
            {
                "action_id": current.action_id,
                "instance_token": current.instance_token,
            },
            path="/api/restore",
        )

        self.assertEqual(status, 200)
        self.assertEqual(payload["status"], "restored")
        self.assertTrue(self.target.exists())
        self.assertEqual(engine.list_quarantine(), [])


if __name__ == "__main__":
    unittest.main()
