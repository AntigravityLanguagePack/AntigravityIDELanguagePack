#!/usr/bin/env bash
# 把 .vsix 发布到 Open VSX（Antigravity IDE 的扩展商店）。需要环境变量 OVSX_PAT（open-vsx.org 的访问令牌）。
#   bash tools/publish-openvsx.sh dist/*.vsix
# 第一次运行时会创建命名空间 AntigravityLanguagePack（已存在则跳过）。已发布过的版本会跳过，可重复运行。
set -euo pipefail
: "${OVSX_PAT:?set OVSX_PAT to an Open VSX access token}"
OVSX=(npx --yes ovsx@1.3.0)
"${OVSX[@]}" create-namespace AntigravityLanguagePack -p "$OVSX_PAT" 2>&1 | grep -v -i 'already exists' || true
for f in "$@"; do
  echo "Publishing $f"
  if ! out="$("${OVSX[@]}" publish "$f" -p "$OVSX_PAT" 2>&1)"; then
    if printf '%s' "$out" | grep -qi 'already published\|already exists'; then echo "  already published, skipped"; continue; fi
    printf '%s\n' "$out"; exit 1
  fi
  printf '%s\n' "$out" | tail -n 2
done
