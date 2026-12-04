from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DESKTOP = ROOT / "desktop"
TAURI_DIR = DESKTOP / "src-tauri"
TAURI_CONFIG = json.loads((TAURI_DIR / "tauri.conf.json").read_text())
MAIN_RS = (TAURI_DIR / "src" / "main.rs").read_text()
BUILD_SIDECAR = (DESKTOP / "build-sidecar.sh").read_text()
FINALIZE_RELEASE = (DESKTOP / "finalize-macos-release.sh").read_text()
BUILD_MACOS = (DESKTOP / "build-macos.sh").read_text()
PACKAGE_JSON = json.loads((DESKTOP / "package.json").read_text())


class DesktopBundleContractTests(unittest.TestCase):
    def test_tauri_build_always_prepares_bundled_runtime(self) -> None:
        self.assertEqual(
            TAURI_CONFIG["build"]["beforeBuildCommand"],
            "./build-sidecar.sh",
        )
        self.assertEqual(
            TAURI_CONFIG["build"]["beforeDevCommand"],
            "./build-sidecar.sh",
        )
        self.assertEqual(
            TAURI_CONFIG["bundle"]["resources"],
            {"../.sidecar-dist/spacekeeper-server/": "sidecar/"},
        )
        self.assertEqual(
            TAURI_CONFIG["bundle"]["macOS"]["signingIdentity"],
            "-",
        )

    def test_version_is_the_same_everywhere(self) -> None:
        """버전이 네 곳(파이썬·Tauri·Cargo·npm)에 흩어져 있어 쉽게 어긋난다.

        릴리스 파일명과 앱 정보가 서로 다른 버전을 말하면 사용자가 무엇을 받았는지
        알 수 없으므로 여기서 묶어 둔다.
        """
        import re

        from spacekeeper import __version__ as py_version

        cargo = (TAURI_DIR / "Cargo.toml").read_text(encoding="utf-8")
        cargo_version = re.search(r'^version\s*=\s*"([^"]+)"', cargo, re.M).group(1)
        self.assertEqual(TAURI_CONFIG["version"], py_version)
        self.assertEqual(PACKAGE_JSON["version"], py_version)
        self.assertEqual(cargo_version, py_version)

    def test_declared_support_matches_what_we_actually_ship(self) -> None:
        """선언한 최소 macOS 버전이 실제 빌드(Apple Silicon 전용)와 맞아야 한다.

        Tauri 기본값은 10.13인데, 우리는 arm64 바이너리만 낸다. 기본값을 그대로
        두면 Info.plist가 Intel Mac도 지원한다고 거짓말하게 된다 — '정직한 숫자'를
        내건 앱이 지원 범위를 속이는 셈이라 여기서 막는다.
        """
        minimum = TAURI_CONFIG["bundle"]["macOS"].get("minimumSystemVersion")
        self.assertIsNotNone(minimum, "최소 macOS 버전을 명시해야 합니다")
        self.assertGreaterEqual(
            int(str(minimum).split(".")[0]),
            11,
            "Apple Silicon은 macOS 11부터입니다",
        )
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn(
            f"macOS {str(minimum).split('.')[0]}",
            readme,
            "README가 알리는 요구사항과 번들 설정이 어긋납니다",
        )
        self.assertIn("Apple Silicon", readme)

    def test_macos_12_target_links_without_chained_fixups(self) -> None:
        # 최소 macOS 12로 빌드하면 현재 링커가 만든 proc-macro를 dyld가 못 연다.
        # 이 설정이 빠지면 serde_derive 등이 "can't find crate"로 빌드가 깨진다.
        self.assertEqual(TAURI_CONFIG["bundle"]["macOS"]["minimumSystemVersion"], "12.0")
        cargo_config = (TAURI_DIR / ".cargo" / "config.toml").read_text(encoding="utf-8")
        self.assertIn("[target.aarch64-apple-darwin]", cargo_config)
        self.assertIn('"link-arg=-Wl,-no_fixup_chains"', cargo_config)

    def test_sidecar_is_self_contained_and_includes_web_assets(self) -> None:
        self.assertIn("--onedir", BUILD_SIDECAR)
        self.assertIn("spacekeeper/web:spacekeeper/web", BUILD_SIDECAR)
        self.assertIn("com.apple.FinderInfo", BUILD_SIDECAR)
        self.assertIn("pyinstaller==6.21.0", (DESKTOP / "sidecar-requirements.txt").read_text())

    def test_release_build_seals_complete_app_and_verifies_dmg(self) -> None:
        # 기본 build는 자가 치유 래퍼를 거치고, 기존 체인은 build:tauri로 보존한다.
        self.assertEqual(PACKAGE_JSON["scripts"]["build"], "./build-macos.sh")
        self.assertEqual(
            PACKAGE_JSON["scripts"]["build:tauri"],
            "tauri build && ./finalize-macos-release.sh",
        )
        # 래퍼는 번들 완성 후 메타데이터를 제거하고 ad-hoc 재서명한 뒤 finalize로 넘긴다.
        self.assertIn("npx tauri build", BUILD_MACOS)
        self.assertIn("xattr -cr", BUILD_MACOS)
        self.assertIn("codesign --force --deep --sign -", BUILD_MACOS)
        self.assertIn("codesign --verify --deep --strict", BUILD_MACOS)
        self.assertIn("./finalize-macos-release.sh", BUILD_MACOS)
        self.assertIn("codesign --verify --deep --strict", FINALIZE_RELEASE)
        # 제자리 서명은 iCloud가 동기화하는 폴더에서 실패할 수 있다. 그래도 빌드는 이어지고,
        # 내보내는 앱은 /tmp 복사본에서 서명을 확인(필요하면 다시 서명)한다.
        self.assertIn("if /usr/bin/codesign --force --deep --sign -", BUILD_MACOS)
        self.assertIn("codesign --force --deep --sign -", FINALIZE_RELEASE)
        self.assertIn("hdiutil verify", FINALIZE_RELEASE)
        self.assertIn("--filesystem APFS", FINALIZE_RELEASE)
        self.assertIn("spacekeeper-release-stage", FINALIZE_RELEASE)
        self.assertIn("CFBundleShortVersionString", FINALIZE_RELEASE)
        self.assertIn('arm64) RELEASE_ARCH="aarch64"', FINALIZE_RELEASE)
        self.assertIn("com.apple.FinderInfo", FINALIZE_RELEASE)

    def test_native_app_never_falls_back_to_system_python(self) -> None:
        self.assertIn("std::env::current_exe()", MAIN_RS)
        self.assertIn('.join("Resources")', MAIN_RS)
        self.assertIn('.join("sidecar")', MAIN_RS)
        self.assertIn('Command::new(sidecar)', MAIN_RS)
        self.assertNotIn('Command::new("python3")', MAIN_RS)
        self.assertFalse((DESKTOP / "stage-runtime.sh").exists())

    def test_native_app_uses_dynamic_port_and_per_launch_api_token(self) -> None:
        self.assertIn('File::open("/dev/urandom")', MAIN_RS)
        self.assertIn(
            "TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], 0)))",
            MAIN_RS,
        )
        self.assertIn('"SPACEKEEPER_API_TOKEN"', MAIN_RS)
        self.assertIn('"SPACEKEEPER_PORT"', MAIN_RS)
        self.assertIn("server_is_ready(port, &api_token)", MAIN_RS)
        self.assertNotIn("const PORT: u16 = 8765", MAIN_RS)
        self.assertIsNotNone(TAURI_CONFIG["app"]["security"]["csp"])


    def test_hidden_title_bar_always_comes_with_a_way_to_move_the_window(self) -> None:
        """제목줄을 걷어냈으면 창을 끌 수 있는 띠와 그 권한이 반드시 함께 있어야 한다.

        셋 중 하나만 빠져도 사용자는 창을 옮길 수 없다. 회색 제목줄이 있는 것보다 나쁘다.
        """
        window = TAURI_CONFIG["app"]["windows"][0]
        if window.get("titleBarStyle") != "Overlay":
            return
        index_html = (ROOT / "spacekeeper" / "web" / "index.html").read_text(encoding="utf-8")
        self.assertIn("data-tauri-drag-region", index_html)
        style = (ROOT / "spacekeeper" / "web" / "style.css").read_text(encoding="utf-8")
        self.assertIn('html[data-shell="desktop"] .titlebar-drag', style)

        remote = json.loads((TAURI_DIR / "capabilities" / "dashboard-drag.json").read_text())
        self.assertIn("core:window:allow-start-dragging", remote["permissions"])

    def test_dashboard_gets_only_window_drag_permissions(self) -> None:
        """대시보드는 원격(127.0.0.1) 페이지다. 거기에 열어주는 네이티브 권한은
        창 끌기와 더블클릭 확대뿐이어야 한다 — 슬쩍 넓어지면 여기서 막는다."""
        remote = json.loads((TAURI_DIR / "capabilities" / "dashboard-drag.json").read_text())
        self.assertEqual(remote["windows"], ["main"])
        self.assertEqual(remote["remote"]["urls"], ["http://127.0.0.1:*"])
        self.assertEqual(
            sorted(remote["permissions"]),
            ["core:window:allow-internal-toggle-maximize", "core:window:allow-start-dragging"],
        )

    def test_app_menu_has_a_working_edit_menu(self) -> None:
        """맥에서는 편집 메뉴가 있어야 입력칸에서 ⌘C·⌘V·⌘A가 동작한다."""
        self.assertIn(".menu(build_app_menu)", MAIN_RS)
        for item in ("PredefinedMenuItem::copy", "PredefinedMenuItem::paste", "PredefinedMenuItem::select_all"):
            self.assertIn(item, MAIN_RS)
        self.assertIn("PredefinedMenuItem::about", MAIN_RS)

    def test_startup_failure_is_shown_instead_of_an_endless_spinner(self) -> None:
        """서버가 끝내 뜨지 않으면 시작 화면이 실패를 말해야 한다.

        예전에는 60초를 기다린 뒤 아무것도 하지 않아 스피너가 영원히 돌았고,
        서버를 아예 못 띄우면 앱이 조용히 종료됐다.
        """
        self.assertIn("show_startup_failure(&win)", MAIN_RS)
        self.assertIn("server_exited(&win)", MAIN_RS)  # 죽은 서버를 60초 기다리지 않는다
        self.assertNotIn('Error::other("Spacekeeper 서버를 시작할 수 없습니다"))?', MAIN_RS)

        loading = (DESKTOP / "dist" / "index.html").read_text(encoding="utf-8")
        self.assertIn('<script src="loading.js"></script>', loading)  # CSP: 인라인 스크립트 금지
        self.assertIn('class="failure"', loading)
        script = (DESKTOP / "dist" / "loading.js").read_text(encoding="utf-8")
        self.assertIn("window.__skStartupFailed", script)
        self.assertIn("window.__skFailReason", script)  # 신호가 먼저 와도 놓치지 않는다

    def test_menu_bar_icon_is_a_template_image(self) -> None:
        """메뉴바 아이콘은 흑백 템플릿이어야 라이트/다크에 맞춰 색이 바뀐다."""
        self.assertIn("icon_as_template(true)", MAIN_RS)
        self.assertTrue((TAURI_DIR / "icons" / "tray-template.png").is_file())

    def test_dmg_has_a_background_that_shows_what_to_do(self) -> None:
        self.assertIn('--background "$DESKTOP_DIR/dmg-assets/background.tiff"', FINALIZE_RELEASE)
        self.assertTrue((DESKTOP / "dmg-assets" / "background.tiff").is_file())

    def test_dmg_window_and_background_agree_on_layout(self) -> None:
        """배경 그림과 DMG 창 설정이 같은 크기·같은 아이콘 높이를 써야 화살표와 글자가 맞는다.

        Finder 창 아래 막대에 안내 문구가 가려진 적이 있어(2026-11), 글자는 위에서 360pt 안에 둔다.
        """
        render = (ROOT / "scripts" / "dmg" / "render-background.swift").read_text(encoding="utf-8")
        self.assertIn("--window-size 660 440", FINALIZE_RELEASE)
        self.assertIn("let W = 660, H = 440", render)
        self.assertIn('--icon "$APP_NAME" 170 150', FINALIZE_RELEASE)
        self.assertIn("--app-drop-link 490 150", FINALIZE_RELEASE)
        self.assertIn("y: y(150) - 1.7", render)
        tops = [float(v) for v in re.findall(r"top: ([0-9.]+), size", render)]
        self.assertTrue(tops and max(tops) + 20 <= 360, tops)

    def test_in_app_marks_draw_the_same_blocks_as_the_app_icon(self) -> None:
        """사이드바와 시작 화면의 마크는 앱 아이콘 원본의 블록 그림을 그대로 써야 한다.

        아이콘을 바꾸면 desktop/icon-src/app-icon.svg를 고치고 scripts/icons/build.sh를 돌린 뒤,
        이 테스트가 알려주는 주소(data: URI)를 두 곳에 다시 넣는다.
        """
        svg = (DESKTOP / "icon-src" / "app-icon.svg").read_text(encoding="utf-8")
        match = re.search(r'<g transform="translate\(-16 -14\)">.*</g>(?=\s*</svg>)', svg, re.S)
        self.assertIsNotNone(match, "앱 아이콘 원본에서 블록 그림 묶음을 찾지 못했습니다")
        glyph = re.sub(r">\s+<", "><", match.group(0).strip()).replace('"', "'")
        doc = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='100 100 824 824'>{glyph}</svg>"
        uri = "data:image/svg+xml," + (
            doc.replace("%", "%25").replace("#", "%23").replace("<", "%3C").replace(">", "%3E")
        )
        style = (ROOT / "spacekeeper" / "web" / "style.css").read_text(encoding="utf-8")
        loading = (DESKTOP / "dist" / "index.html").read_text(encoding="utf-8")
        self.assertEqual(style.count(uri), 1, f"사이드바(.brand-mark)에 넣을 주소:\n{uri}")
        self.assertEqual(loading.count(uri), 1, f"시작 화면(.mark)에 넣을 주소:\n{uri}")

    def test_icon_sources_and_build_script_exist(self) -> None:
        self.assertTrue((DESKTOP / "icon-src" / "tray.svg").is_file())
        build = (ROOT / "scripts" / "icons" / "build.sh").read_text(encoding="utf-8")
        self.assertIn("desktop/icon-src/app-icon.svg", build)
        self.assertIn("tray-template.png", build)

    def test_first_launch_instructions_match_current_macos(self) -> None:
        """공증 전 앱의 첫 실행 안내는 실제 macOS 화면의 이름을 써야 한다.

        macOS 15부터 Control-클릭 → 열기로는 열리지 않는다. 2026-11에 macOS 27에서 확인한
        경로는 경고창 '완료' → 시스템 설정 → 개인정보 보호 및 보안 → 보안 → '그래도 열기'.
        """
        korean = ["README.ko.md", "USER_GUIDE.html", "docs/TESTING_ON_ANOTHER_MAC.md",
                  "docs/SHARING.md", "docs/NOTARIZATION.md", "scripts/dmg/render-background.swift"]
        for name in korean:
            text = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn("그래도 열기", text, name)
            self.assertNotIn("확인 없이 열기", text, name)  # 옛 버튼 이름
        self.assertIn("Open Anyway", (ROOT / "README.md").read_text(encoding="utf-8"))
        self.assertIn("Open Anyway", (ROOT / "scripts/dmg/render-background.swift").read_text(encoding="utf-8"))

    def test_dmg_background_and_guide_pdf_can_be_rebuilt(self) -> None:
        self.assertIn("background.tiff", (ROOT / "scripts/dmg/build.sh").read_text(encoding="utf-8"))
        self.assertIn("USER_GUIDE.html", (ROOT / "scripts/guide/build-pdf.sh").read_text(encoding="utf-8"))

if __name__ == "__main__":
    unittest.main()
