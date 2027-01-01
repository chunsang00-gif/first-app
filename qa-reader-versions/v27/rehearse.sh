#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_VERSION_PREREQUISITES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
LOCAL_REV=10a8a6b1939b96940e07442b0f368a1ee94e87a6
REMOTE_REV=01bb8e8fbb5db8ffb734a039ce6fd9b14271f088
EXPECTED_TREE=12fafec90c32883a544a2d0760e9f512b7e04ed3
REV=
for candidate in "$LOCAL_REV" "$REMOTE_REV"; do
 if git -C "$BASE" cat-file -e "$candidate^{commit}" 2>/dev/null; then
  [[ $(git -C "$BASE" rev-parse "$candidate^{tree}") == "$EXPECTED_TREE" ]] || { echo 'Historical tree mismatch' >&2; exit 2; }
  [[ -n "$REV" ]] || REV=$candidate
 fi
done
[[ -n "$REV" ]] || { echo 'Exact historical commit unavailable' >&2; exit 2; }
[[ -d "$BASE/node_modules/lunar-javascript" ]] || { echo 'Existing pinned dependencies required' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/HISTORICAL_PACKAGE_SHA256.txt")
(cd "$SELF"; sha256sum -c OVERLAY_SHA256.txt)
mkdir -p -- "$OUT/v26-runtime"; R="$OUT/v26-runtime"
git -C "$BASE" archive "$REV" | tar -xf - -C "$R"
# Same layered historical source pins as immutable V9 / V24 / V26 wrappers. Earlier actual
# full runs already independently recorded; this wrapper replays latest V26+V27+V29.
(cd "$R"; sha256sum -c qa-reader-versions/v7/BASE_RUNTIME_SHA256.txt; sha256sum -c qa-reader-versions/v6/RUNTIME_AND_DEFAULT_SHA256.txt)
for v in v4 v5 v6 v7; do
 (cd "$R/qa-reader-versions/$v"; sha256sum -c OVERLAY_SHA256.txt)
 cp -- "$R/qa-reader-versions/$v/overlay/"* "$R/"
done
(cd "$R"; sha256sum -c qa-reader-versions/v8/BASE_AFTER_V7_SHA256.txt)
(cd "$R/qa-reader-versions/v8"; sha256sum -c OVERLAY_SHA256.txt)
cp -- "$R/qa-reader-versions/v8/overlay/"* "$R/"
V9="$BASE/qa-reader-versions/v9"
(cd "$V9"; sha256sum -c OVERLAY_SHA256.txt)
(cd "$R"; sha256sum -c "$V9/BASE_AFTER_V8_SHA256.txt")
cp -- "$V9/overlay/"* "$R/"
V24="$BASE/qa-reader-versions/v24"
(cd "$V24"; sha256sum -c OVERLAY_SHA256.txt)
(cd "$R"; sha256sum -c "$V24/BASE_AFTER_V9_SHA256.txt"; sha256sum -c "$V24/UNCHANGED_SHA256.txt")
[[ ! -e "$R/qa-mbti-current-reference-natural-v81.js" ]] || { echo 'Unexpected V81 source before V24' >&2; exit 2; }
for f in qa-mbti-current-reference-natural-v81.js qa-mbti-dated-comparison-local.js; do cmp "$V24/overlay/$f" "$BASE/qa-reader-versions/v81/overlay/$f"; done
cp -- "$V24/overlay/"* "$R/"
(cd "$R"; sha256sum -c "$V24/UNCHANGED_SHA256.txt")
V26="$BASE/qa-reader-versions/v26"
(cd "$V26"; sha256sum -c OVERLAY_SHA256.txt)
(cd "$R"; sha256sum -c "$V26/BASE_V24_SHA256.txt")
cmp "$V26/overlay/qa-relationship-expression-local.js" "$BASE/qa-reader-versions/v25-expression/overlay/qa-relationship-expression-local.js"
cmp "$V26/overlay/qa-annual-money-transaction-local.js" "$BASE/qa-reader-versions/v25-money/overlay/qa-annual-money-transaction-local.js"
cp -- "$V26/overlay/"* "$R/"
ln -s -- "$(realpath "$BASE/node_modules")" "$R/node_modules"
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v26-combined35.js; echo 'c9a54f193f45bcfa41511e20c4243957fab36b439a38f04b80838c5342e51012  actual-v26-combined35.json' | sha256sum -c -)
mkdir -- "$OUT/v27-runtime"; cp -a -- "$R/." "$OUT/v27-runtime/"
R="$OUT/v27-runtime"
(cd "$R"; sha256sum -c "$SELF/BASE_SHA256.txt")
cp -- "$SELF/overlay/"* "$R/"
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v27-growth35.js; echo '649b817dfeb9701e417a38ecb6e05c3053200ce5788b744226e261c1aef58833  actual-v27-growth35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v27-growth35-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v27-source-counter-tests.js active)
