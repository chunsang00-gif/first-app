#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_PRIOR_VERSION_FILES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$SELF"; sha256sum -c OVERLAY_SHA256.txt)
ORIGINAL="$SELF/../v30-original"; (cd "$ORIGINAL"; sha256sum -c OVERLAY_SHA256.txt; sha256sum -c REGRESSION_SHA256.txt)
bash "$SELF/materialize-prerequisites.sh" "$BASE" "$OUT"
# Build exact original V30 historical source separately; never use original pure copied ownership as current.
mkdir -- "$OUT/v30-original-regression"; cp -a -- "$OUT/v29-compact-both-runtime/." "$OUT/v30-original-regression/"
R="$OUT/v30-original-regression"; (cd "$R"; sha256sum -c "$ORIGINAL/BASE_SHA256.txt")
cp -- "$ORIGINAL/overlay/"* "$R/"; cp -- "$ORIGINAL/regression/"* "$R/"
(cd "$R"; sha256sum -c "$ORIGINAL/CURRENT_SOURCE_SHA256.txt")
# V30 ownerfix source direct from V29 compact; verify all prior 15 + four detectors.
mkdir -- "$OUT/v30-ownerfix-runtime"; cp -a -- "$OUT/v29-compact-both-runtime/." "$OUT/v30-ownerfix-runtime/"
R="$OUT/v30-ownerfix-runtime"; (cd "$R"; sha256sum -c "$SELF/BASE_SHA256.txt")
cp -- "$SELF/overlay/"* "$R/"
(cd "$R"; sha256sum -c "$SELF/CURRENT_SOURCE_SHA256.txt")
for f in qa-decision-evidence-stage-local.js report-delivery-scope.js report-paid-reader-question-domain.js report-validator.js; do cmp "$SELF/overlay/$f" "$ORIGINAL/overlay/$f"; done
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v30-ownerfix35.js; echo '45b6b7fcd7c311e0b16709056bdb0e5ccc7b000b7c05de8f7b83c40e01c77d04  actual-v30-ownerfix35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v30-ownerfix-whole-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v30-ownerfix-context-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v30-ownerfix-pure-tests.js)
mkdir -- "$OUT/v30-ownerfix-pin-probe"; cp -a -- "$R/." "$OUT/v30-ownerfix-pin-probe/"
(cd "$OUT/v30-ownerfix-pin-probe"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v30-ownerfix-pin-tests.js)
(cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v30-ownerfix-live.js)
