#!/bin/bash
# 앱 아이콘 한 벌을 원본 그림에서 다시 만든다.
#
#   ./scripts/icons/build.sh
#
# 원본: desktop/icon-src/app-icon.svg (앱 아이콘), desktop/icon-src/tray.svg (메뉴 막대)
# 결과: desktop/src-tauri/icons/ 아래의 PNG·icns·ico와 tray-template.png
# 같은 모양을 CSS로 쓰는 곳(사이드바 .brand-mark, 온보딩 .ob-orb, desktop/dist의 .mark)은
# 따로 고쳐야 한다 — tests/test_desktop_contract.py가 어긋나면 알려준다.
set -euo pipefail
cd "$(dirname "$0")/../.."
ROOT="$PWD"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

swiftc -O scripts/icons/render-svg.swift -o "$WORK/render-svg"
"$WORK/render-svg" desktop/icon-src/app-icon.svg "$WORK/icon-1024.png" 1024 shadow

# tauri icon은 Android·iOS용까지 만든다. 이 앱은 macOS 전용이라 임시 폴더에 받아 쓰는 것만 옮긴다.
(cd desktop && npx tauri icon "$WORK/icon-1024.png" -o "$WORK/out" >/dev/null)
ICONS="$ROOT/desktop/src-tauri/icons"
for name in 32x32.png 128x128.png 128x128@2x.png icon.png icon.icns icon.ico StoreLogo.png \
    Square30x30Logo.png Square44x44Logo.png Square71x71Logo.png Square89x89Logo.png \
    Square107x107Logo.png Square142x142Logo.png Square150x150Logo.png \
    Square284x284Logo.png Square310x310Logo.png; do
  cp "$WORK/out/$name" "$ICONS/$name"
done

"$WORK/render-svg" desktop/icon-src/tray.svg "$ICONS/tray-template.png" 44
echo "아이콘을 다시 만들었습니다: $ICONS"
