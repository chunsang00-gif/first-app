#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd -- "${1:?exact historical repository required}" && pwd)"
dst="${2:?new output path required}"
[[ ! -e "$dst" ]] || { echo 'STRESS62_SINGLE destination exists'; exit 1; }
local_commit=160a995d11b2e859340e1fd6cca3f2504a6bc46a
remote_commit=6daa7572bcf92f92543f4fdc3138a6d393f4e217
tree=44e728a48cafaee64285173572dc2bf9462c390a
base=''
for c in "$local_commit" "$remote_commit"; do
 if git -C "$repo" cat-file -e "$c^{commit}" 2>/dev/null; then
  [[ "$(git -C "$repo" rev-parse "$c^{tree}")" == "$tree" ]] || { echo 'STRESS62_SINGLE historical tree mismatch'; exit 1; }
  [[ -n "$base" ]] || base="$c"
 fi
done
[[ -n "$base" ]] || { echo 'STRESS62_SINGLE exact historical commit absent'; exit 1; }
[[ -d "$repo/node_modules" ]] || { echo 'STRESS62_SINGLE preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p "$dst/runtime"
dst="$(cd "$dst" && pwd)"
git -C "$repo" archive "$base" | tar -xf - -C "$dst/runtime"
(cd "$dst/runtime"; sha256sum -c "$package/BASE_SHA256.txt")
for f in "$package/overlay/"*; do
 name="${f##*/}"
 case "$name" in
 qa-secondary-stress-criterion-local.js|report-generation-request.js|report-provider-preflight.js|report-server-contract.js|report-delivery-scope.js|report-validator.js) [[ -f "$dst/runtime/$name" ]];;
 *) [[ ! -e "$dst/runtime/$name" ]];;
 esac
 cp "$f" "$dst/runtime/$name"
done
ln -s "$repo/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-stress62-normal.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-stress62-private.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-stress62-current-tests.js
sha256sum -c <<'EOF'
7ec192e8b85299529cdb6526feb6873507c6f1e1851e74a6967588acb4d775e2  ../ordinary-current.json
5cdd03649dbfc7f502389f255068d475958d7bae31954b7d814bcefc214bf578  ../actual-private.json
EOF
echo "STRESS62_SINGLE_PRIVATE_PORTABLE_PASS historical=$base"
