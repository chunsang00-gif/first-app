#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh HISTORICAL_COMPATIBLE_REPOSITORY NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1")
OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
REV=$(git -C "$BASE" rev-parse HEAD^{commit})
[[ -d "$BASE/node_modules/lunar-javascript" ]] || { echo 'Existing pinned dependencies required' >&2; exit 2; }
(cd "$SELF"; sha256sum -c BRIDGE_SHA256.txt)
mkdir -p -- "$OUT"
git -C "$BASE" archive "$REV" | tar -xf - -C "$OUT"
(cd "$OUT"; sha256sum -c "$SELF/INPUT_AND_RUNTIME_SHA256.txt"; sha256sum -c qa-reader-versions/v7/BASE_RUNTIME_SHA256.txt; sha256sum -c qa-reader-versions/v6/RUNTIME_AND_DEFAULT_SHA256.txt)
for version in v4 v5 v6 v7; do
 (cd "$OUT/qa-reader-versions/$version"; sha256sum -c OVERLAY_SHA256.txt)
 cp -- "$OUT/qa-reader-versions/$version/overlay/"* "$OUT/"
done
(cd "$OUT"; sha256sum -c qa-reader-versions/v8/BASE_AFTER_V7_SHA256.txt)
(cd "$OUT/qa-reader-versions/v8"; sha256sum -c OVERLAY_SHA256.txt)
cp -- "$OUT/qa-reader-versions/v8/overlay/"* "$OUT/"
(cd "$OUT/qa-registry19-bridge/v4"; sha256sum -c BRIDGE_SHA256.txt)
cp -- "$OUT/qa-registry19-bridge/v4/"*.js "$OUT/qa-registry19-bridge/v4/"*.html "$OUT/qa-registry19-bridge/v4/"*.json "$OUT/"
ln -s -- "$(realpath "$BASE/node_modules")" "$OUT/node_modules"
cp -- "$SELF/"*.js "$SELF/"*.html "$SELF/"*.json "$OUT/"
(cd "$OUT"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-current-mbti-intake-v4-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v5-source-only-risk-current-mbti.js)
