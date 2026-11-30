#!/bin/bash
# USER_GUIDE.html을 인쇄용 PDF(Spacekeeper_사용설명서.pdf)로 다시 만든다.
#
#   ./scripts/guide/build-pdf.sh
#
# Google Chrome의 헤드리스 인쇄를 쓴다. 가이드를 고치면 이 스크립트를 돌려 PDF도 맞춘다.
set -euo pipefail
cd "$(dirname "$0")/../.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
[ -x "$CHROME" ] || { echo "Google Chrome이 필요합니다: $CHROME" >&2; exit 1; }
PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT
"$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$PROFILE" \
  --no-pdf-header-footer --print-to-pdf="$PWD/Spacekeeper_사용설명서.pdf" \
  "file://$PWD/USER_GUIDE.html" 2>/dev/null
echo "만들었습니다: Spacekeeper_사용설명서.pdf"
