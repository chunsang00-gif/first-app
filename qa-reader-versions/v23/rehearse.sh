#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_CONTAINING_HISTORICAL_COMMIT NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1")
OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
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
V81=$(cd "$SELF/../v81" && pwd)
(cd "$V81"; sha256sum -c "$SELF/V81_MANIFEST_PINS.txt"; sha256sum -c OVERLAY_SHA256.txt)
(cd "$SELF"; sha256sum -c OVERLAY_SHA256.txt)
deps=$(realpath "$BASE/node_modules")
mkdir -p "$OUT/current/runtime" "$OUT/v7-naturalness-stage-2107/frozen-final" "$OUT/mbti-current-reference-natural-v81-actual35-2110/frozen-final"
R="$OUT/current/runtime"
git -C "$BASE" archive "$REV" | tar -xf - -C "$R"
(cd "$R"; sha256sum -c qa-reader-versions/v7/BASE_RUNTIME_SHA256.txt; sha256sum -c qa-reader-versions/v6/RUNTIME_AND_DEFAULT_SHA256.txt; sha256sum -c "$SELF/UNCHANGED_DETECTORS.txt")
for v in v4 v5 v6 v7; do
 (cd "$R/qa-reader-versions/$v"; sha256sum -c OVERLAY_SHA256.txt)
 cp "$R/qa-reader-versions/$v/overlay/"* "$R/"
done
ln -s "$deps" "$R/node_modules"
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-month35.js
 echo '7e7b503090f274b4bc3dd9ed7e697b6108491ee9455a9ed6f0514ff5d6cf145b  actual-month35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-risk-source-only35.js
 echo '21d88a4d8ed8c589db6a6f4cfddd8442b05e8af54d46a0c8d6184268d1f02494  actual-risk-source-only35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-source-only-risk-actual35-tests.js)
N="$OUT/v7-naturalness-stage-2107/runtime"
cp -a "$R" "$N"
cp "$SELF/prior-v71/"* "$N/"
(cd "$N"; sha256sum -c "$SELF/UNCHANGED_DETECTORS.txt"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-naturalness35.js
 echo 'f3f81fc2cc4fb2a82d57853a142ff980de0dd336f61a28a85bfed355a5372fdf  actual-naturalness35.json' | sha256sum -c -)
cp "$N/actual-naturalness35.json" "$OUT/v7-naturalness-stage-2107/frozen-final/"
(cd "$R"; sha256sum -c qa-reader-versions/v8/BASE_AFTER_V7_SHA256.txt)
(cd "$R/qa-reader-versions/v8"; sha256sum -c OVERLAY_SHA256.txt)
cp "$R/qa-reader-versions/v8/overlay/"* "$R/"
(cd "$R"; sha256sum -c "$V81/BASE_AFTER_V8_SHA256.txt"
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-current-mbti35.js
 echo '8f223da807af58283a362579ab15db018886574dd3e099cb0ab864cd03c7e3f2  actual-current-mbti35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-current-mbti35-tests.js)
cp "$V81/overlay/"* "$R/"
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-natural-mbti35.js
 echo 'dba22d5719125aadee35b323762e252a506a74170ce1c680a1ba3744f0af3bcd  actual-natural-mbti35.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-natural-mbti35-tests.js)
M="$OUT/mbti-current-reference-natural-v81-actual35-2110/runtime"
cp -a "$R" "$M"
cp "$M/actual-natural-mbti35.json" "$OUT/mbti-current-reference-natural-v81-actual35-2110/frozen-final/"
# Distinct local modes: only exact current six pins or exact old six pins accepted.
for mode in default clean-default partial unknown; do
 P="$OUT/$mode"
 cp -a "$R" "$P"
 for f in qa-money95-composite-run.js qa-combined-natural-overlay-mode-tests.js run-combined-natural35.js; do cp "$SELF/overlay/$f" "$P/"; done
 case "$mode" in
 clean-default) rm -- "$P/qa-money-risk-source-only-prospective-v1.js";;
 partial) cp "$SELF/overlay/qa-secondary-stress-criterion-local.js" "$P/";;
 unknown) printf '\n// deliberately unknown digest\n' >> "$P/qa-secondary-stress-criterion-local.js";;
 esac
 (cd "$P"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-combined-natural-overlay-mode-tests.js "$mode")
done
cp "$SELF/overlay/"* "$R/"
(cd "$R"; sha256sum -c "$SELF/UNCHANGED_DETECTORS.txt"
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-combined-natural-overlay-mode-tests.js active
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-combined-natural-typed-tests.js
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-combined-natural35.js
 echo '02ba31209223f6bdd09312f7e9fab573ba5cd1ef27512663e9a9dee41165fa17  actual-combined-natural35.json' | sha256sum -c -
 echo '40e553e0515ef1d24f29ec8f8fee6a35675d9c3691c8655e8316df749d3f4e70  combined-natural-raw-rows.json' | sha256sum -c -
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-combined-natural35-tests.js)
