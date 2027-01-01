#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd -- "${1:?exact historical repository required}" && pwd)"
dst="${2:?new output path required}"
[[ ! -e "$dst" ]] || { echo 'GROWTH76 destination exists'; exit 1; }
local_commit=160a995d11b2e859340e1fd6cca3f2504a6bc46a
remote_commit=6daa7572bcf92f92543f4fdc3138a6d393f4e217
tree=44e728a48cafaee64285173572dc2bf9462c390a
base=''
for c in "$local_commit" "$remote_commit"; do
 if git -C "$repo" cat-file -e "$c^{commit}" 2>/dev/null; then
  [[ "$(git -C "$repo" rev-parse "$c^{tree}")" == "$tree" ]] || { echo 'GROWTH76 historical tree mismatch'; exit 1; }
  [[ -n "$base" ]] || base="$c"
 fi
done
[[ -n "$base" ]] || { echo 'GROWTH76 exact historical commit absent'; exit 1; }
[[ -d "$repo/node_modules" ]] || { echo 'GROWTH76 preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p "$dst/runtime"
dst="$(cd "$dst" && pwd)"
git -C "$repo" archive "$base" | tar -xf - -C "$dst/runtime"
(cd "$dst/runtime"; sha256sum -c "$package/BASE_SHA256.txt")
for f in "$package/overlay/"*; do
 name="${f##*/}"
 case "$name" in
 qa-career-growth-assessment-local.js|report-generation-request.js|report-provider-preflight.js|report-server-contract.js|report-delivery-scope.js|report-validator.js) [[ -f "$dst/runtime/$name" ]];;
 *) [[ ! -e "$dst/runtime/$name" ]];;
 esac
 cp "$f" "$dst/runtime/$name"
done
ln -s "$repo/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-growth76-normal.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-growth76-current.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-growth76-current-tests.js
sha256sum -c <<'EOF'
059009c43771de554ed04ab0179c1b038b7aed820927a80565fdb8a64481c890  ../ordinary-current.json
ea894399ae5d03c7487d4aeb3e9dffbf82f1876c9095e0f81ef4bb6a67881538  ../actual-private.json
c996b988b55f5f5f6eb925304edc558bb548bf5fe17b6f706f6d5e96a9f2164e  ../local-canonical-additive.json
EOF
echo "GROWTH76_PRIVATE_PORTABLE_PASS historical=$base"
