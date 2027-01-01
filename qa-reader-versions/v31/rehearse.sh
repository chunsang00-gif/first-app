#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_PRIOR_VERSION_FILES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$SELF"; sha256sum -c OVERLAY_SHA256.txt)
CONFLICT="$SELF/../v28-conflict-ownerfix"; (cd "$CONFLICT"; sha256sum -c OVERLAY_SHA256.txt; sha256sum -c REGRESSION_SHA256.txt)
bash "$SELF/../v30-ownerfix/rehearse.sh" "$BASE" "$OUT"
# Exact historical conflict ownerfix source regression-only fixture, separate from V31.
mkdir -- "$OUT/v28-conflict-ownerfix-regression"; cp -a -- "$OUT/v27-base-runtime/." "$OUT/v28-conflict-ownerfix-regression/"
R="$OUT/v28-conflict-ownerfix-regression"; (cd "$R"; sha256sum -c "$CONFLICT/BASE_SHA256.txt")
cp -- "$CONFLICT/overlay/"* "$R/"; cp -- "$CONFLICT/regression/"* "$R/"
# Preserve current V30 ownerfix source, additive V31 in new scratch.
mkdir -- "$OUT/v31-runtime"; cp -a -- "$OUT/v30-ownerfix-runtime/." "$OUT/v31-runtime/"
R="$OUT/v31-runtime"; (cd "$R"; sha256sum -c "$SELF/BASE_SHA256.txt")
cp -- "$SELF/overlay/"* "$R/"
(cd "$R"; sha256sum -c "$SELF/CURRENT_SOURCE_SHA256.txt")
cmp "$SELF/overlay/qa-relationship-group-place-local.js" "$CONFLICT/overlay/qa-relationship-group-place-local.js"
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v31-all-six35.js; echo 'd3591738d3de185c7d03623c6fd4736fe16d4f5a6d4e9cdf3a1d574054682acc  actual-v31-all-six35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v31-all-six-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v31-context-tests.js)
mkdir -- "$OUT/v31-pin-probe"; cp -a -- "$R/." "$OUT/v31-pin-probe/"
(cd "$OUT/v31-pin-probe"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v31-pin-tests.js)
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v31-live-conflict.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v30-ownerfix-on-v31.js; echo '45b6b7fcd7c311e0b16709056bdb0e5ccc7b000b7c05de8f7b83c40e01c77d04  actual-v30-ownerfix-on-v31.json' | sha256sum -c -)
