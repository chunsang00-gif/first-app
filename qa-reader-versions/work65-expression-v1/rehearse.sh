#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd -- "${1:?exact historical repository required}" && pwd)"
dst="${2:?new output path required}"
[[ ! -e "$dst" ]] || { echo 'WORK65 destination exists'; exit 1; }
local_commit=160a995d11b2e859340e1fd6cca3f2504a6bc46a
remote_commit=6daa7572bcf92f92543f4fdc3138a6d393f4e217
tree=44e728a48cafaee64285173572dc2bf9462c390a
base=''
for c in "$local_commit" "$remote_commit"; do
 if git -C "$repo" cat-file -e "$c^{commit}" 2>/dev/null; then
  [[ "$(git -C "$repo" rev-parse "$c^{tree}")" == "$tree" ]] || { echo 'WORK65 historical tree mismatch'; exit 1; }
  [[ -n "$base" ]] || base="$c"
 fi
done
[[ -n "$base" ]] || { echo 'WORK65 exact historical commit absent'; exit 1; }
[[ -d "$repo/node_modules" ]] || { echo 'WORK65 preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p "$dst/runtime" "$dst/archive"
dst="$(cd "$dst" && pwd)"
git -C "$repo" archive "$base" | tar -xf - -C "$dst/runtime"
(cd "$dst/runtime"; sha256sum -c "$package/BASE_SHA256.txt")
for f in "$package/overlay/"*; do
 name="${f##*/}"
 case "$name" in
 qa-relationship-expression-local.js|report-delivery-scope.js|report-server-contract.js|report-validator.js) [[ -f "$dst/runtime/$name" ]];;
 *) [[ ! -e "$dst/runtime/$name" ]];;
 esac
 cp "$f" "$dst/runtime/$name"
done
cp "$package/archive/compact-evidence.json" "$dst/archive/"
ln -s "$repo/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-work65-fresh-normal.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-work65-current.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-expression-current-run-tests.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-expression-local-tests.js
sha256sum -c <<'EOF'
86b3cca690124113341b1d219fa62b9781ef7894892dd9a6497e7a7795f90b0b  ../fresh-normal.json
0fa116d6555affd9c788802a6d7ad8fe195358b04ee9175c4b65be40a49f8708  ../actual-current.json
EOF
echo "WORK65_PRIVATE_PORTABLE_PASS historical=$base"
