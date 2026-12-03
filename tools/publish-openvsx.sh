#!/usr/bin/env bash
# 把 .vsix 发布到 Open VSX（Antigravity IDE 的扩展商店）。需要环境变量 OVSX_PAT（open-vsx.org 的访问令牌）。
#   bash tools/publish-openvsx.sh dist/*.vsix
# 命名空间 AntigravityLanguagePack 不存在时先创建。已发布过的版本会跳过，可重复运行。
# 注意：在 Open VSX 网站上删除过的版本号会被永久保留，不能再次发布，只能发布新版本号；这种情况会报错，不会悄悄跳过。
set -uo pipefail
: "${OVSX_PAT:?set OVSX_PAT to an Open VSX access token}"
NS=AntigravityLanguagePack
REGISTRY="${OVSX_REGISTRY_URL:-https://open-vsx.org}"
OVSX=(npx --yes ovsx@1.3.0)

if curl -fsS -m 30 "$REGISTRY/api/$NS" >/dev/null 2>&1; then
  echo "Namespace $NS exists"
else
  echo "Creating namespace $NS"
  "${OVSX[@]}" create-namespace "$NS" -p "$OVSX_PAT" || echo "  could not create namespace; publishing anyway"
fi

failed=()
for f in "$@"; do
  echo "Publishing $f"
  if out="$("${OVSX[@]}" publish "$f" -p "$OVSX_PAT" 2>&1)"; then
    printf '%s\n' "$out" | tail -n 2
  elif printf '%s' "$out" | grep -qi 'was removed\|permanently reserved'; then
    printf '%s\n' "$out" | tail -n 3
    echo "  ERROR: this version was deleted on Open VSX and cannot be published again. Release a new version instead."
    failed+=("$f")
  elif printf '%s' "$out" | grep -qi 'already published\|already exists'; then
    echo "  already published, skipped"
  else
    printf '%s\n' "$out"
    failed+=("$f")
  fi
done

if [ "${#failed[@]}" -gt 0 ]; then
  echo "Failed to publish: ${failed[*]}"
  exit 1
fi
