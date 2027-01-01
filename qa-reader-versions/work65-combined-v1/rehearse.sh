#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd -- "${1:?exact historical repository required}" && pwd)"
dst="${2:?new output path required}"
[[ ! -e "$dst" ]] || { echo 'WORK65_COMBINED destination exists'; exit 1; }
local_commit=160a995d11b2e859340e1fd6cca3f2504a6bc46a
remote_commit=6daa7572bcf92f92543f4fdc3138a6d393f4e217
tree=44e728a48cafaee64285173572dc2bf9462c390a
base=''
for c in "$local_commit" "$remote_commit"; do
 if git -C "$repo" cat-file -e "$c^{commit}" 2>/dev/null; then
  [[ "$(git -C "$repo" rev-parse "$c^{tree}")" == "$tree" ]] || { echo 'WORK65_COMBINED historical tree mismatch'; exit 1; }
  [[ -n "$base" ]] || base="$c"
 fi
done
[[ -n "$base" ]] || { echo 'WORK65_COMBINED exact historical commit absent'; exit 1; }
[[ -d "$repo/node_modules" ]] || { echo 'WORK65_COMBINED preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p "$dst/runtime" "$dst/archive"
dst="$(cd "$dst" && pwd)"
git -C "$repo" archive "$base" | tar -xf - -C "$dst/runtime"
(cd "$dst/runtime"; sha256sum -c "$package/BASE_SHA256.txt")
for f in "$package/overlay/"*; do
 name="${f##*/}"
 case "$name" in
 qa-relationship-expression-local.js|qa-career-teamwork-dependency-local.js|report-delivery-scope.js|report-server-contract.js|report-validator.js) [[ -f "$dst/runtime/$name" ]];;
 *) [[ ! -e "$dst/runtime/$name" ]];;
 esac
 cp "$f" "$dst/runtime/$name"
done
(cd "$dst/runtime"; sha256sum -c "$package/FROZEN_COMBINED_SOURCE_SHA256.txt")
cp "$package/archive/compact-evidence.json" "$dst/archive/"
ln -s "$repo/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-work65-fresh-normal.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-work65-current.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-expression-current-run-tests.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-expression-local-tests.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-work65-teamwork-current.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-teamwork-source-local-tests.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-teamwork-break-tests.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-teamwork-current-run-portable-tests.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node independent-work65-teamwork-audit.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-work65-combined.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-work65-combined-current-tests.js
sha256sum -c "$package/FROZEN_COMBINED_SOURCE_SHA256.txt"
sha256sum -c <<'EOF'
86b3cca690124113341b1d219fa62b9781ef7894892dd9a6497e7a7795f90b0b  ../fresh-normal.json
0fa116d6555affd9c788802a6d7ad8fe195358b04ee9175c4b65be40a49f8708  ../actual-current.json
25d23d66b50bfd69d5f274275a047b9c664ed1e1c031c431adda3fd79d4e2f8c  ../actual-teamwork.json
7608a2b439893ef8f9766cf8ecb3c4127b206c9a73c8d8844103af4cef62f51a  ../actual-combined.json
EOF
echo "WORK65_COMBINED_PRIVATE_PORTABLE_PASS historical=$base"
