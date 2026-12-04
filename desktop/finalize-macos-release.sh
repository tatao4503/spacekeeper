#!/bin/bash
# Remove cloud/Finder metadata, seal the complete app bundle, and recreate the DMG.
set -euo pipefail

DESKTOP_DIR="$(cd "$(dirname "$0")" && pwd)"
BUNDLE_DIR="${CARGO_TARGET_DIR:-$DESKTOP_DIR/src-tauri/target}/release/bundle"
APP_DIR="$BUNDLE_DIR/macos"
APP_NAME="Spacekeeper.app"
APP_PATH="$APP_DIR/$APP_NAME"
DMG_DIR="$BUNDLE_DIR/dmg"
CREATE_DMG="$DMG_DIR/bundle_dmg.sh"
STAGING_DIR="$(mktemp -d /tmp/spacekeeper-release-stage.XXXXXX)"
SOURCE_DIR="$STAGING_DIR/source"
STAGED_APP="$SOURCE_DIR/$APP_NAME"
DMG_STYLE="${SPACEKEEPER_DMG_STYLE:-styled}"
MOUNT_PATH=""

cleanup() {
  if [ -n "$MOUNT_PATH" ] && /sbin/mount | /usr/bin/grep -Fq " on $MOUNT_PATH "; then
    /usr/bin/hdiutil detach "$MOUNT_PATH" >/dev/null 2>&1 || true
  fi
  case "$STAGING_DIR" in
    /tmp/spacekeeper-release-stage.*)
      /bin/rm -rf "$STAGING_DIR"
      ;;
  esac
}
trap cleanup EXIT

test -d "$APP_PATH"
test -x "$APP_PATH/Contents/MacOS/spacekeeper-desktop"
test -x "$APP_PATH/Contents/Resources/sidecar/spacekeeper-server"

VERSION="$(/usr/bin/plutil -extract CFBundleShortVersionString raw -o - "$APP_PATH/Contents/Info.plist")"
APP_ARCH="$(/usr/bin/lipo -archs "$APP_PATH/Contents/MacOS/spacekeeper-desktop")"
SIDECAR_ARCH="$(/usr/bin/lipo -archs "$APP_PATH/Contents/Resources/sidecar/spacekeeper-server")"
if [ "$APP_ARCH" != "$SIDECAR_ARCH" ]; then
  echo "App and sidecar architectures differ: $APP_ARCH / $SIDECAR_ARCH" >&2
  exit 1
fi
case "$APP_ARCH" in
  arm64) RELEASE_ARCH="aarch64" ;;
  x86_64) RELEASE_ARCH="x64" ;;
  *) echo "Unsupported macOS release architecture" >&2; exit 1 ;;
esac
DMG_NAME="Spacekeeper_${VERSION}_${RELEASE_ARCH}.dmg"
DMG_PATH="$DMG_DIR/$DMG_NAME"
STAGED_DMG="$STAGING_DIR/$DMG_NAME"
mkdir -p "$SOURCE_DIR" "$DMG_DIR"

# Desktop가 File Provider로 관리되는 환경에서도 메타데이터가 다시 붙지 않도록
# 최종 이미지는 /tmp의 동기화 비대상 복사본에서 조립한다.
/usr/bin/ditto --noextattr --noqtn "$APP_PATH" "$STAGED_APP"

for attribute in \
  'com.apple.fileprovider.fpfs#P' \
  'com.apple.fileprovider.dir#N' \
  com.apple.ResourceFork \
  com.apple.FinderInfo
do
  /usr/bin/xattr -rd "$attribute" "$STAGED_APP" 2>/dev/null || true
done

# Tauri가 한 ad-hoc 서명은 메타데이터만 걷어내면 대개 그대로 유효하다. 유효하지 않을 때만
# 여기서 다시 서명한다 — /tmp는 File Provider가 관리하지 않아 FinderInfo가 다시 붙지 않는다
# (2026-12-04 확인). 어느 쪽이든 마지막에 엄격 검증을 통과해야 한다.
if ! /usr/bin/codesign --verify --deep --strict "$STAGED_APP" 2>/dev/null; then
  /usr/bin/codesign --force --deep --sign - "$STAGED_APP"
fi
/usr/bin/codesign --verify --deep --strict --verbose=2 "$STAGED_APP"

case "$DMG_STYLE" in
  styled)
    test -x "$CREATE_DMG"
    "$CREATE_DMG" \
      --volname "Spacekeeper" \
      --volicon "$DMG_DIR/icon.icns" \
      --background "$DESKTOP_DIR/dmg-assets/background.tiff" \
      --filesystem APFS \
      --window-size 660 440 \
      --icon-size 128 \
      --icon "$APP_NAME" 170 150 \
      --app-drop-link 490 150 \
      --no-internet-enable \
      "$STAGED_DMG" \
      "$SOURCE_DIR"
    ;;
  plain)
    # Finder에서 이미지를 마운트할 수 없는 빌드 환경에서도 설치 이미지를 만든다.
    /bin/ln -s /Applications "$SOURCE_DIR/Applications"
    RAW_DMG="$STAGING_DIR/hybrid.dmg"
    /usr/bin/hdiutil makehybrid -hfs -hfs-volume-name Spacekeeper \
      -hfs-openfolder "$SOURCE_DIR" -o "$RAW_DMG" "$SOURCE_DIR"
    /usr/bin/hdiutil convert "$RAW_DMG" -format UDZO -o "$STAGED_DMG"
    ;;
  *) echo "Unsupported Spacekeeper DMG style: $DMG_STYLE" >&2; exit 1 ;;
esac

/usr/bin/hdiutil verify "$STAGED_DMG"

if [ "$DMG_STYLE" = "styled" ]; then
  ATTACH_PLIST="$STAGING_DIR/attach.plist"
  /usr/bin/hdiutil attach -nobrowse -readonly -plist "$STAGED_DMG" > "$ATTACH_PLIST"
  MOUNT_PATH="$(/usr/bin/plutil -convert json -o - "$ATTACH_PLIST" | python3 -c '
import json, sys
for entity in json.load(sys.stdin)["system-entities"]:
    if "mount-point" in entity:
        print(entity["mount-point"])
        break
')"
  test -n "$MOUNT_PATH"
  /usr/bin/codesign --verify --deep --strict --verbose=2 "$MOUNT_PATH/$APP_NAME"
  /usr/bin/hdiutil detach "$MOUNT_PATH"
  MOUNT_PATH=""
fi

/bin/mv -f "$STAGED_DMG" "$DMG_PATH"
(
  cd "$DMG_DIR"
  /usr/bin/shasum -a 256 "$DMG_NAME" > "$DMG_NAME.sha256"
)

echo "Finalized macOS release: $DMG_PATH"
