#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_PRIOR_VERSION_FILES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
WS="$SELF/../v32-workstyle"; PLAIN="$SELF/../v32-plain"
(cd "$BASE"; sha256sum -c "$WS/HISTORICAL_PACKAGE_SHA256.txt")
for D in "$WS" "$PLAIN" "$SELF"; do (cd "$D"; sha256sum -c OVERLAY_SHA256.txt); done
(cd "$WS"; sha256sum -c REGRESSION_SHA256.txt)
# Immutable prior V30 package materializer reconstructs exact V4–V29 layered source from historical tree.
V30="$BASE/qa-reader-versions/v30-ownerfix"
bash "$V30/materialize-prerequisites.sh" "$BASE" "$OUT"
# Exact V30 ownerfix and V31 source overlays into fresh scratch only. Previous canonical actual
# and captures independently verified in V31 portable; raw V31 regression below is comparison only.
V31="$BASE/qa-reader-versions/v31"
for D in "$V30" "$V31"; do (cd "$D"; sha256sum -c OVERLAY_SHA256.txt); done
mkdir -- "$OUT/v30-ownerfix-base"; cp -a -- "$OUT/v29-compact-both-runtime/." "$OUT/v30-ownerfix-base/"
R="$OUT/v30-ownerfix-base"; (cd "$R"; sha256sum -c "$V30/BASE_SHA256.txt")
cp -- "$V30/overlay/"* "$R/"
(cd "$R"; sha256sum -c "$V30/CURRENT_SOURCE_SHA256.txt")
mkdir -- "$OUT/v31-runtime"; cp -a -- "$R/." "$OUT/v31-runtime/"
R="$OUT/v31-runtime"; (cd "$R"; sha256sum -c "$V31/BASE_SHA256.txt")
cp -- "$V31/overlay/"* "$R/"
(cd "$R"; sha256sum -c "$V31/CURRENT_SOURCE_SHA256.txt")
cp -- "$WS/regression/actual-v31-all-six35.json" "$R/"
mkdir -- "$OUT/v31-workstyle-regression"; cp -- "$WS/regression/actual-v31-workstyle35.json" "$OUT/v31-workstyle-regression/"
# Independent source-native lanes from exact same V31 base (no stacking V32 variants).
for v in v32-workstyle v32-plain v33; do
 D="$SELF/../$v"; R="$OUT/$v-runtime"; mkdir -- "$R"; cp -a -- "$OUT/v31-runtime/." "$R/"
 (cd "$R"; sha256sum -c "$D/BASE_V31_SHA256.txt"; while IFS= read -r f; do [[ ! -e "$f" ]] || exit 1; done < "$D/BASE_V31_ABSENT.txt")
 cp -- "$D/overlay/"* "$R/"
 (cd "$R"; sha256sum -c "$D/CURRENT_SOURCE_SHA256.txt")
 cp -- "$WS/overlay/qa-portable-v31-mode-check.js" "$R/"
done
# Prior V32 plain context runner is a test-only dependency in combined V33 source mode tests.
cp -- "$PLAIN/overlay/run-v32-plain35.js" "$OUT/v33-runtime/"
cmp "$SELF/overlay/qa-workstyle-additive-local.js" "$WS/overlay/qa-workstyle-additive-local.js"
for f in qa-relationship-group-place-local.js report-generation-request.js report-provider-preflight.js; do cmp "$SELF/overlay/$f" "$PLAIN/overlay/$f"; done
# Fresh source actual workstyle and complete local adapter owner proof.
(cd "$OUT/v32-workstyle-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v32-workstyle35.js; echo 'a7daa835911d2d19118c4d563c7ffad1d6ba3a14763b75acae4c4765b64c6cbc  actual-v32-workstyle35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v32-workstyle-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v32-workstyle-pins.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v32-regression-context.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-portable-v31-mode-check.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v32-workstyle-live.js)
# Plain audited runner captures exact canonical source/raw/schema in same fresh actual.
(cd "$OUT/v32-plain-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v32-plain-audit.js; echo 'e2fd6f275f925afe9ac7d85eb0b946b4508cbdebfe900b87c6fc4005d9de2f13  actual-v32-plain35.json' | sha256sum -c -; echo 'd1a4d482c532fb9c7fb4f52ec861c368049f250a15fee5745b69833bb9f2aacd  v32-plain-local-wire-audit.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-plain-reader-v32-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-plain-reader-v32-pin-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-portable-v31-mode-check.js)
# Combined V33 local same-run proof and source/native comparison, separate from both V32 branches.
(cd "$OUT/v33-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v33-combined35.js; echo '54d1939cb0142d5ebebea1e22fbc4ffe3e0023de5d9be3416144b5098c9a6229  actual-v33-combined35.json' | sha256sum -c -; echo 'd1a4d482c532fb9c7fb4f52ec861c368049f250a15fee5745b69833bb9f2aacd  v33-combined-local-wire-audit.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v33-combined-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v33-pin-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-portable-v31-mode-check.js)
