#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1")
OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
REV=$(git -C "$BASE" rev-parse HEAD^{commit})
[[ -d "$BASE/node_modules/lunar-javascript" ]] || { echo 'Existing pinned local dependencies required' >&2; exit 2; }
(cd "$SELF"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p -- "$OUT"
git -C "$BASE" archive "$REV" | tar -xf - -C "$OUT"
(cd "$OUT"; sha256sum -c "$SELF/RUNTIME_AND_DEFAULT_SHA256.txt"; cd qa-reader-versions/v4; sha256sum -c OVERLAY_SHA256.txt); (cd "$OUT/qa-reader-versions/v5"; sha256sum -c OVERLAY_SHA256.txt)
ln -s -- "$(realpath "$BASE/node_modules")" "$OUT/node_modules"
cp -- "$OUT/qa-reader-versions/v4/overlay/"* "$OUT/"
cp -- "$OUT/qa-reader-versions/v5/overlay/"* "$OUT/"
cp -- "$SELF/overlay/"* "$OUT/"
(cd "$OUT"
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-editorial-v3.js
 echo '5536776c0b76d6e9709015b71de414fe1def095c2dc64dea93aeab80ced1baf9  actual-mbti35.json' | sha256sum -c -
 mv actual-mbti35.json baseline-v3.json
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-core-seasonal35.js
 echo '75c003e28d6b8219a714fe1e8791d53c0184ad2b614e7b6ab59dd132e297c969  actual-seasonal35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-core-seasonal-actual35-tests.js
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-earning35.js
 echo 'ec0bab3a809b3cfda6b421a3770599ba264a14055a61254b7c03a66e98dc7217  actual-earning35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-money-earning-additive-actual35-tests.js
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-month35.js
 echo '7e7b503090f274b4bc3dd9ed7e697b6108491ee9455a9ed6f0514ff5d6cf145b  actual-month35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-annual-overview-month-actual35-tests.js
)
