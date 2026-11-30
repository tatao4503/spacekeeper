#!/bin/bash
# DMG 창 배경(desktop/dmg-assets/background.tiff)을 다시 만든다.
#
#   ./scripts/dmg/build.sh
#
# 1배·2배 그림을 한 TIFF에 넣어 Retina 화면에서도 또렷하게 한다.
# 문구와 배치는 scripts/dmg/render-background.swift에 있다.
set -euo pipefail
cd "$(dirname "$0")/../.."
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
swiftc -O scripts/dmg/render-background.swift -o "$WORK/render"
"$WORK/render" "$WORK/bg.png" 1
"$WORK/render" "$WORK/bg@2x.png" 2
tiffutil -cathidpicheck "$WORK/bg.png" "$WORK/bg@2x.png" -out desktop/dmg-assets/background.tiff
echo "DMG 배경을 다시 만들었습니다: desktop/dmg-assets/background.tiff"
