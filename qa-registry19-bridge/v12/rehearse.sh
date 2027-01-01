#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/HISTORICAL_BRIDGE_SHA256.txt")
for v in v10 v11 v12; do (cd "$SELF/../$v"; sha256sum -c BRIDGE_SHA256.txt); done
V29=$(realpath "$SELF/../../qa-reader-versions/v29-compact-both")
bash "$V29/rehearse.sh" "$BASE" "$OUT"
# Exact historical bridge source modules plus V27/v11/v12 source, in two separate runtimes.
for R in "$OUT/v27-runtime" "$OUT/v29-compact-both-runtime"; do
 for v in v4 v5; do
  D="$R/qa-registry19-bridge/$v"; (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' -o -name '*.json' \) -exec cp -- {} "$R/" \;
 done
 for v in v6 v7 v8 v9; do
  D="$BASE/qa-registry19-bridge/$v"; (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' -o -name '*.json' \) -exec cp -- {} "$R/" \;
 done
 for v in v10 v11 v12; do
  D="$SELF/../$v"; find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' \) -exec cp -- {} "$R/" \;
 done
done
cp -- "$BASE/qa-registry19-bridge/v9/explicit51.json" "$OUT/explicit51.json"
cp -- "$SELF/../v10/explicit49.json" "$OUT/explicit49.json"
cp -- "$SELF/../v10/browser-capture49.json" "$OUT/browser-capture49.json"
cp -- "$SELF/../v11/explicit41.json" "$OUT/explicit41.json"
cp -- "$SELF/explicit35.json" "$OUT/explicit35.json"
cp -- "$SELF/browser-capture35.json" "$OUT/browser-capture35.json"
# Priority newest compact35 real browser captured actual; fixture generation is already
# independently validated in earlier evidence, not repeated in this foreground run.
(cd "$OUT/v29-compact-both-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-compact-both35-portable-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-compact-both35-owner-portable-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v12-captured35.js "$OUT/browser-capture35.json"; cd ..; echo '4178b09dab9177c5b65109928bbbd4c3d5f1639bce21b00b897e877a900f0066  actual35-captured-private.json' | sha256sum -c -)
(cd "$OUT/v27-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-growth-expression-money49-portable-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-growth-expression-money-scope-owner-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v10-captured49.js "$OUT/browser-capture49.json"; cd ..; echo '059a1ee8dceaef752b987d6c01eae9a5364a1e29dcc5343ba184487f0976bc64  actual49-captured-private.json' | sha256sum -c -)
