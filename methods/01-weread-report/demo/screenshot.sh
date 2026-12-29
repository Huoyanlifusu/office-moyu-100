#!/usr/bin/env bash
# 重拍 README 用的三张预览图。需要本机有 Chrome / Chromium。
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$DIR/../../.." && pwd)"
CHROME="${CHROME:-google-chrome}"

if ! command -v "$CHROME" >/dev/null 2>&1; then
  for candidate in chromium chromium-browser google-chrome-stable; do
    if command -v "$candidate" >/dev/null 2>&1; then
      CHROME="$candidate"
      break
    fi
  done
fi

if ! command -v "$CHROME" >/dev/null 2>&1; then
  echo "找不到 Chrome/Chromium；可用 CHROME=/path/to/chrome 手动指定。" >&2
  exit 1
fi

COMMON=(--headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1440,900 --virtual-time-budget=4000)

"$CHROME" "${COMMON[@]}" --screenshot="$REPO/docs/preview-before.png" "file://$DIR/weread-mock.html?moyu=off" 2>/dev/null
"$CHROME" "${COMMON[@]}" --screenshot="$REPO/docs/preview-report.png" "file://$DIR/weread-mock.html" 2>/dev/null
"$CHROME" "${COMMON[@]}" --screenshot="$REPO/docs/preview-boss.png" "file://$DIR/weread-mock.html?boss=1" 2>/dev/null
"$CHROME" "${COMMON[@]}" --screenshot="$REPO/docs/preview-dark.png" "file://$DIR/weread-mock.html?theme=dark" 2>/dev/null
"$CHROME" "${COMMON[@]}" --screenshot="$REPO/docs/preview-generic.png" "file://$DIR/novel-mock.html" 2>/dev/null

echo "预览图已更新: $REPO/docs/"
