#!/bin/bash
# Resilient macOS build.
#
# 이 저장소는 File Provider(iCloud Desktop 등)로 동기화되는 위치에 있을 수
# 있다. 그런 환경에서는 Tauri가 사이드카의 Python.framework를 번들로 복사하는
# 순간 시스템이 com.apple.FinderInfo를 다시 붙여, Tauri 내부 ad-hoc 서명이
# "resource fork, Finder information, or similar detritus not allowed"로 실패한다.
# 번들 자체는 이미 완성된 뒤이므로, 메타데이터를 제거하고 다시 ad-hoc 서명하면
# 정상적인 앱이 된다. 이 래퍼는 그 자가 치유 단계를 빌드에 포함시킨다.
set -euo pipefail

DESKTOP_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DESKTOP_DIR"
export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$DESKTOP_DIR/src-tauri/target}"
APP="$CARGO_TARGET_DIR/release/bundle/macos/Spacekeeper.app"
BUILD_STARTED="$(mktemp /tmp/spacekeeper-build-start.XXXXXX)"
trap 'rm -f "$BUILD_STARTED"' EXIT

set --
if [ "${SPACEKEEPER_DMG_STYLE:-styled}" = "plain" ]; then
  set -- --bundles app
fi

# 1) Tauri 빌드. 내부 codesign이 위 사유로 실패해도 번들은 만들어지므로
#    실패를 곧바로 치명적으로 보지 않는다 (아래에서 산출물을 검증한다).
npx tauri build "$@" || echo "▶ tauri build가 0이 아닌 코드로 끝났습니다 — 새 산출물을 검증한 뒤 봉인합니다."

# 2) 실제 컴파일 실패(번들 없음)는 여기서 걸러낸다.
if [ ! "$APP/Contents/Info.plist" -nt "$BUILD_STARTED" ]; then
  echo "✗ 새 앱 번들이 생성되지 않았습니다." >&2
  exit 1
fi
EXPECTED_VERSION="$(/usr/bin/plutil -extract version raw -o - src-tauri/tauri.conf.json)"
APP_VERSION="$(/usr/bin/plutil -extract CFBundleShortVersionString raw -o - "$APP/Contents/Info.plist")"
if [ "$EXPECTED_VERSION" != "$APP_VERSION" ]; then
  echo "✗ 앱 버전이 릴리스 설정과 일치하지 않습니다: $APP_VERSION" >&2
  exit 1
fi
if [ ! -x "$APP/Contents/MacOS/spacekeeper-desktop" ] \
   || [ ! -x "$APP/Contents/Resources/sidecar/spacekeeper-server" ]; then
  echo "✗ 번들에 필수 실행 파일이 없습니다. 불완전한 빌드입니다." >&2
  exit 1
fi

# 3) 제자리 번들: 메타데이터 제거 + ad-hoc 재서명을 한 번 해 본다(이 폴더에서 바로 열어 볼 때 쓴다).
#    바탕화면이 iCloud로 동기화되는 Mac에서는 File Provider가 FinderInfo를 곧바로 다시 붙여
#    빌드 직후에는 다섯 번을 다시 해도 실패했다(2026-12-04). 그래서 여기서는 실패해도 멈추지
#    않는다. 내보내는 앱의 서명은 4)가 동기화되지 않는 /tmp 복사본에서 확인하고, 필요하면 거기서 다시 한다.
/usr/bin/xattr -cr "$APP"
if /usr/bin/codesign --force --deep --sign - "$APP" 2>/dev/null \
   && /usr/bin/codesign --verify --deep --strict "$APP" 2>/dev/null; then
  echo "✓ 제자리 번들 서명 완료: $APP"
else
  echo "▶ 제자리 번들은 서명을 확인하지 못했습니다. 설치 이미지는 /tmp 복사본에서 확인합니다."
fi

# 4) 앱과 설치 이미지가 모두 검증되어야 릴리스 빌드가 완료된다.
./finalize-macos-release.sh

echo "BUILD READY: $APP"
