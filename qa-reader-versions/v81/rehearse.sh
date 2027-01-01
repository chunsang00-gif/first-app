#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh HISTORICAL_COMPATIBLE_REPOSITORY NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1")
OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
REV=$(git -C "$BASE" rev-parse HEAD^{commit})
[[ -d "$BASE/node_modules/lunar-javascript" ]] || { echo 'Existing pinned dependencies required' >&2; exit 2; }
(cd "$SELF"; sha256sum -c OVERLAY_SHA256.txt)
V7=$(cd "$SELF/../v7" && pwd)
V8=$(cd "$SELF/../v8" && pwd)
(cd "$V7"; sha256sum -c OVERLAY_SHA256.txt)
(cd "$V8"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p -- "$OUT"
git -C "$BASE" archive "$REV" | tar -xf - -C "$OUT"
(cd "$OUT"; sha256sum -c "$V7/BASE_RUNTIME_SHA256.txt"; sha256sum -c qa-reader-versions/v6/RUNTIME_AND_DEFAULT_SHA256.txt)
for version in v4 v5 v6; do
 (cd "$OUT/qa-reader-versions/$version"; sha256sum -c OVERLAY_SHA256.txt)
 cp -- "$OUT/qa-reader-versions/$version/overlay/"* "$OUT/"
done
cp -- "$V7/overlay/"* "$OUT/"
(cd "$OUT"; sha256sum -c "$V8/BASE_AFTER_V7_SHA256.txt")
cp -- "$V8/overlay/"* "$OUT/"
ln -s -- "$(realpath "$BASE/node_modules")" "$OUT/node_modules"
(cd "$OUT"; sha256sum -c "$SELF/BASE_AFTER_V8_SHA256.txt"
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-month35.js
 echo '7e7b503090f274b4bc3dd9ed7e697b6108491ee9455a9ed6f0514ff5d6cf145b  actual-month35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-risk-source-only35.js
 echo '21d88a4d8ed8c589db6a6f4cfddd8442b05e8af54d46a0c8d6184268d1f02494  actual-risk-source-only35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-source-only-risk-actual35-tests.js
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-current-mbti35.js
 echo '8f223da807af58283a362579ab15db018886574dd3e099cb0ab864cd03c7e3f2  actual-current-mbti35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-current-mbti35-tests.js)
cp -- "$SELF/overlay/"* "$OUT/"
(cd "$OUT"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-natural-mbti35.js
 echo 'dba22d5719125aadee35b323762e252a506a74170ce1c680a1ba3744f0af3bcd  actual-natural-mbti35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-natural-mbti35-tests.js)
