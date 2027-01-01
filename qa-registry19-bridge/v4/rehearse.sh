#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1")
OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
REV=$(git -C "$BASE" rev-parse HEAD^{commit})
[[ -d "$BASE/node_modules/lunar-javascript" ]] || { echo 'Existing pinned dependencies required' >&2; exit 2; }
(cd "$SELF"; sha256sum -c BRIDGE_SHA256.txt)
V7=$(cd "$SELF/../../qa-reader-versions/v7" && pwd)
(cd "$V7"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p -- "$OUT"
git -C "$BASE" archive "$REV" | tar -xf - -C "$OUT"
(cd "$OUT"; sha256sum -c "$SELF/INPUT_SHA256.txt"; sha256sum -c "$V7/BASE_RUNTIME_SHA256.txt"; sha256sum -c qa-reader-versions/v6/RUNTIME_AND_DEFAULT_SHA256.txt)
for version in v4 v5 v6; do
 (cd "$OUT/qa-reader-versions/$version"; sha256sum -c OVERLAY_SHA256.txt)
 cp -- "$OUT/qa-reader-versions/$version/overlay/"* "$OUT/"
done
cp -- "$V7/overlay/"* "$OUT/"
ln -s -- "$(realpath "$BASE/node_modules")" "$OUT/node_modules"
cp -- "$SELF/"*.js "$SELF/"*.html "$SELF/"*.json "$OUT/"
(cd "$OUT"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-only-intake-v3-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v4-source-only-risk.js)
