#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_CONTAINING_HISTORICAL_COMMIT NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1")
OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
# Deliberately historical pre-backup21/22, never the current HEAD.
LOCAL_REV=10a8a6b1939b96940e07442b0f368a1ee94e87a6
REMOTE_REV=01bb8e8fbb5db8ffb734a039ce6fd9b14271f088
EXPECTED_TREE=12fafec90c32883a544a2d0760e9f512b7e04ed3
REV=
for candidate in "$LOCAL_REV" "$REMOTE_REV"; do
 if git -C "$BASE" cat-file -e "$candidate^{commit}" 2>/dev/null; then
  [[ $(git -C "$BASE" rev-parse "$candidate^{tree}") == "$EXPECTED_TREE" ]] || { echo 'Historical candidate tree mismatch' >&2; exit 2; }
  [[ -n "$REV" ]] || REV=$candidate
 fi
done
[[ -n "$REV" ]] || { echo 'Required exact historical commit unavailable' >&2; exit 2; }
[[ -d "$BASE/node_modules/lunar-javascript" ]] || { echo 'Existing pinned dependencies required' >&2; exit 2; }
V9=$(cd "$SELF/../../qa-reader-versions/v9" && pwd)
(cd "$SELF"; sha256sum -c BRIDGE_SHA256.txt)
(cd "$V9"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p -- "$OUT"
git -C "$BASE" archive "$REV" | tar -xf - -C "$OUT"
(cd "$OUT"; sha256sum -c "$SELF/HISTORICAL_INPUT_SHA256.txt"; sha256sum -c qa-reader-versions/v7/BASE_RUNTIME_SHA256.txt; sha256sum -c qa-reader-versions/v6/RUNTIME_AND_DEFAULT_SHA256.txt)
for version in v4 v5 v6 v7; do
 (cd "$OUT/qa-reader-versions/$version"; sha256sum -c OVERLAY_SHA256.txt)
 cp -- "$OUT/qa-reader-versions/$version/overlay/"* "$OUT/"
done
(cd "$OUT"; sha256sum -c qa-reader-versions/v8/BASE_AFTER_V7_SHA256.txt)
(cd "$OUT/qa-reader-versions/v8"; sha256sum -c OVERLAY_SHA256.txt)
cp -- "$OUT/qa-reader-versions/v8/overlay/"* "$OUT/"
(cd "$OUT"; sha256sum -c "$V9/BASE_AFTER_V8_SHA256.txt")
cp -- "$V9/overlay/"* "$OUT/"
for v in v4 v5; do
 (cd "$OUT/qa-registry19-bridge/$v"; sha256sum -c BRIDGE_SHA256.txt)
 cp -- "$OUT/qa-registry19-bridge/$v/"*.js "$OUT/qa-registry19-bridge/$v/"*.html "$OUT/qa-registry19-bridge/$v/"*.json "$OUT/"
done
ln -s -- "$(realpath "$BASE/node_modules")" "$OUT/node_modules"
cp -- "$SELF/"*.js "$SELF/"*.html "$SELF/"*.json "$OUT/"
(cd "$OUT"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-stress-handover-intake-v5-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-stress-handover-scope-owner-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v6-source-only-stress-handover.js)
