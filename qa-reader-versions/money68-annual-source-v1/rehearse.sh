#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd -- "${1:?exact historical repository required}" && pwd)"
dst="${2:?new output path required}"
[[ ! -e "$dst" ]] || { echo 'MONEY68_ANNUAL destination exists'; exit 1; }
local_commit=160a995d11b2e859340e1fd6cca3f2504a6bc46a
remote_commit=6daa7572bcf92f92543f4fdc3138a6d393f4e217
tree=44e728a48cafaee64285173572dc2bf9462c390a
base=''
for c in "$local_commit" "$remote_commit"; do
 if git -C "$repo" cat-file -e "$c^{commit}" 2>/dev/null; then
  [[ "$(git -C "$repo" rev-parse "$c^{tree}")" == "$tree" ]] || { echo 'MONEY68_ANNUAL historical tree mismatch'; exit 1; }
  [[ -n "$base" ]] || base="$c"
 fi
done
[[ -n "$base" ]] || { echo 'MONEY68_ANNUAL exact historical commit absent'; exit 1; }
[[ -d "$repo/node_modules" ]] || { echo 'MONEY68_ANNUAL preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p "$dst/runtime"
dst="$(cd "$dst" && pwd)"
git -C "$repo" archive "$base" | tar -xf - -C "$dst/runtime"
(cd "$dst/runtime"; sha256sum -c "$package/BASE_SHA256.txt")
for f in "$package/overlay/"*; do
 name="${f##*/}"
 case "$name" in
 qa-authored-money68-deferred-rehearsal.js|qa-annual-money-transaction-local.js|report-server-contract.js|report-delivery-scope.js|report-validator.js) [[ -f "$dst/runtime/$name" ]];;
 *) [[ ! -e "$dst/runtime/$name" ]];;
 esac
 cp "$f" "$dst/runtime/$name"
done
ln -s "$repo/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-money68-normal.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-money68-private.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-money68-annual-current-tests.js
sha256sum -c <<'EOF'
31f438de3e177d8a66c076b3cec6a5a14106ce467bd2fb33f10fbbdfbe21b3ad  ../ordinary-current.json
d6e712de9697d080daf65e180df03f44e6fc425045bc35655ab72fce3ff89b3f  ../actual-private.json
EOF
echo "MONEY68_ANNUAL_PRIVATE_PORTABLE_PASS historical=$base"
