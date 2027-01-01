#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_PRIOR_VERSION_FILES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/HISTORICAL_BRIDGE_SHA256.txt")
for v in v13 v14 v15; do (cd "$SELF/../$v"; sha256sum -c BRIDGE_SHA256.txt); done
V31=$(realpath "$SELF/../../qa-reader-versions/v31")
bash "$V31/rehearse.sh" "$BASE" "$OUT"
# Previous compact V29 runtime retained separately for exact old35 graph comparison.
for R in "$OUT/v29-compact-both-runtime" "$OUT/v30-ownerfix-runtime" "$OUT/v31-runtime"; do
 for v in v4 v5; do
  D="$R/qa-registry19-bridge/$v"; (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' -o -name '*.json' \) -exec cp -- {} "$R/" \;
 done
 for v in v6 v7 v8 v9 v10 v11 v12; do
  D="$BASE/qa-registry19-bridge/$v"; (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' -o -name '*.json' \) -exec cp -- {} "$R/" \;
 done
done
for R in "$OUT/v30-ownerfix-runtime" "$OUT/v31-runtime"; do
 for v in v13 v14; do
  D="$SELF/../$v"; find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' \) -exec cp -- {} "$R/" \;
 done
done
find "$SELF" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' \) -exec cp -- {} "$OUT/v31-runtime/" \;
# Exact V30 and V31 current source pins revalidated after loading bridge.
(cd "$OUT/v30-ownerfix-runtime"; sha256sum -c "$V31/../v30-ownerfix/CURRENT_SOURCE_SHA256.txt")
(cd "$OUT/v31-runtime"; sha256sum -c "$V31/CURRENT_SOURCE_SHA256.txt")
cp -- "$BASE/qa-registry19-bridge/v12/explicit35.json" "$OUT/explicit35.json"
cp -- "$SELF/../v14/explicit27.json" "$OUT/explicit27.json"
cp -- "$SELF/../v14/explicit-ui-320.json" "$OUT/explicit-ui-320.json"
cp -- "$SELF/../v14/explicit-ui-390.json" "$OUT/explicit-ui-390.json"
(cd "$OUT/v30-ownerfix-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-ownerfix27-portable-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v14-ownerfix27.js captured 3c3a64baeaaee6d3ea1f108b1ae3e0f13db35dd643c7a1335384e17e04e5d6d9; cd ..; echo 'e3eff522b8483790a254ed7860a7ce9d14148b36c45e106c0a14b7c9031f77b9  actual27-captured-private.json' | sha256sum -c -)
# Now genuine separate V31 browser capture 24 (same filename only in fresh scratch root).
cp -- "$SELF/explicit24.json" "$OUT/explicit24.json"
cp -- "$SELF/explicit-ui-320.json" "$OUT/explicit-ui-320.json"
cp -- "$SELF/explicit-ui-390.json" "$OUT/explicit-ui-390.json"
(cd "$OUT/v31-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-all-six24-portable-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v15-all-six24.js captured b515a09351c8d806d8621e20e2feba27132e1547c27eae0f0f8ff828e48d2126; cd ..; echo 'ad82a1903492159141d1830a3b1092fb9bbd3100dcbcc16e61fe42df84d2476c  actual24-captured-private.json' | sha256sum -c -)
