#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_PRIOR_VERSION_FILES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/HISTORICAL_BRIDGE_SHA256.txt")
for v in v16 v17; do (cd "$SELF/../$v"; sha256sum -c BRIDGE_SHA256.txt); done
V33=$(realpath "$SELF/../../qa-reader-versions/v33")
bash "$V33/rehearse.sh" "$BASE" "$OUT"
# Preserve prior V31 runtime for old24 source-plan graph comparison; only scratch receives prior bridge files.
for R in "$OUT/v31-runtime" "$OUT/v32-workstyle-runtime" "$OUT/v33-runtime"; do
 for v in v4 v5; do
  D="$R/qa-registry19-bridge/$v"; (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' -o -name '*.json' \) -exec cp -- {} "$R/" \;
 done
 for v in v6 v7 v8 v9 v10 v11 v12 v13 v14 v15; do
  D="$BASE/qa-registry19-bridge/$v"; (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' -o -name '*.json' \) -exec cp -- {} "$R/" \;
 done
done
for R in "$OUT/v32-workstyle-runtime" "$OUT/v33-runtime"; do
 D="$SELF/../v16"; find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' \) -exec cp -- {} "$R/" \;
done
# V17 unchanged registry/graph/intake/API source must be byte-identical V16, only actual bridge variant changes.
for f in qa-prospective-source-plan-registry-v15.js qa-prospective-source-citation-plan-v12.js qa-prospective-occurrence-intake-v13.js qa-prospective-intake-api-v12.js qa-prospective-intake-all-six-preview.html; do cmp "$SELF/$f" "$SELF/../v16/$f"; done
find "$SELF" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' \) -exec cp -- {} "$OUT/v33-runtime/" \;
(cd "$OUT/v32-workstyle-runtime"; sha256sum -c "$V33/../v32-workstyle/CURRENT_SOURCE_SHA256.txt")
(cd "$OUT/v33-runtime"; sha256sum -c "$V33/CURRENT_SOURCE_SHA256.txt")
# Accepted prior V31 synthetic capture uses exact file SHA in predecessor evidence. No live authority from it.
cp -- "$BASE/qa-registry19-bridge/v15/explicit24.json" "$OUT/explicit24-v31.json"
cp -- "$BASE/qa-registry19-bridge/v15/explicit-ui-320.json" "$OUT/v31-capture320.json"
cp -- "$SELF/../v16/v31-captured-regression.json" "$OUT/v31-captured-regression.json"
echo 'ad82a1903492159141d1830a3b1092fb9bbd3100dcbcc16e61fe42df84d2476c  v31-captured-regression.json' | (cd "$OUT"; sha256sum -c -)
# Genuine workstyle V32 capture raw same V31 with current source.
cp -- "$SELF/../v16/explicit24.json" "$OUT/explicit24.json"
cp -- "$SELF/../v16/explicit-ui-320.json" "$OUT/explicit-ui-320.json"
cp -- "$SELF/../v16/explicit-ui-390.json" "$OUT/explicit-ui-390.json"
(cd "$OUT/v32-workstyle-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-workstyle24-portable-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v16-workstyle24.js captured 4bbc2210586089db03f8dec97ee509608ae8f038239baf72df48317c5c149739; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v32-captured-portable-audit.js; cd ..; echo 'b57fe7c25450cb4261a454a28338f7fe690b08b88b3ba088654666016ae1b8fb  actual24-captured-private.json' | sha256sum -c -)
mv -- "$OUT/actual24-captured-private.json" "$OUT/actual24-v32-captured-private.json"
cp -- "$OUT/explicit-ui-320.json" "$OUT/v32-capture320.json"
# Genuine V33 capture same raw controls with both independent additive/plain current owner proof.
cp -- "$SELF/explicit24.json" "$OUT/explicit24.json"
cp -- "$SELF/explicit-ui-320.json" "$OUT/explicit-ui-320.json"
cp -- "$SELF/explicit-ui-390.json" "$OUT/explicit-ui-390.json"
(cd "$OUT/v33-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v17-combined24.js captured 39ca6c16cd8e15c72863fc3ba13e9f1eabd176d81d50d710dde7bc74050c7fc0; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v33-captured-portable-audit.js; cd ..; echo 'cb652762d4327dc90b8fb5f225e151fe4170c7ebec03d9e109b52573ee878b24  actual24-captured-private.json' | sha256sum -c -)
