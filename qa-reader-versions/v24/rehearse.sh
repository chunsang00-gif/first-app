#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_HISTORIC_BASE_AND_VERSION_PREREQUISITES NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/PREREQUISITES_SHA256.txt")
(cd "$SELF"; sha256sum -c OVERLAY_SHA256.txt)
# Exact historical archive selected by V9's checked immutable script; no V81 runtime overlay.
bash "$BASE/qa-reader-versions/v9/rehearse.sh" "$BASE" "$OUT"
(cd "$OUT"; sha256sum -c "$SELF/BASE_AFTER_V9_SHA256.txt"; sha256sum -c "$SELF/UNCHANGED_SHA256.txt")
[[ ! -e "$OUT/qa-mbti-current-reference-natural-v81.js" ]] || { echo 'Unexpected V81 helper in V9 runtime' >&2; exit 2; }
for f in qa-mbti-current-reference-natural-v81.js qa-mbti-dated-comparison-local.js; do cmp "$SELF/overlay/$f" "$BASE/qa-reader-versions/v81/overlay/$f"; done
cp -- "$SELF/overlay/"* "$OUT/"
(cd "$OUT"; sha256sum -c "$SELF/UNCHANGED_SHA256.txt"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v24-overlay-mode-tests.js active; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v24-source-natural35.js; echo '24e072d4f04288d322dd7ad4c55e22d4f09250b74a52f54e494a17a0e3653ee3  actual-v24-source-natural35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v24-portable-tests.js)
