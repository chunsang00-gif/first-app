#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_HISTORICAL_PREREQUISITES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/PREREQUISITES_SHA256.txt")
for v in v25-expression v25-money v26; do (cd "$SELF/../$v"; sha256sum -c OVERLAY_SHA256.txt); done
mkdir -p -- "$OUT"
# Immutable V24 script selects exact historical pre-backup21 commit not current HEAD.
bash "$BASE/qa-reader-versions/v24/rehearse.sh" "$BASE" "$OUT/v24-runtime"
for v in v25-expression v25-money v26; do
  SRC=$(realpath "$SELF/../$v")
  RUNTIME="$OUT/$v-runtime"; mkdir -- "$RUNTIME"
  cp -a -- "$OUT/v24-runtime/." "$RUNTIME/"
  (cd "$RUNTIME"; sha256sum -c "$SRC/BASE_V24_SHA256.txt")
  # V25 branches are independently rehearsed; V26 applied directly on V24, not on a V25 runtime.
  cp -- "$SRC/overlay/"* "$RUNTIME/"
done
cmp "$SELF/overlay/qa-relationship-expression-local.js" "$SELF/../v25-expression/overlay/qa-relationship-expression-local.js"
cmp "$SELF/overlay/qa-annual-money-transaction-local.js" "$SELF/../v25-money/overlay/qa-annual-money-transaction-local.js"
(cd "$OUT/v25-expression-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v25-source-expression35.js; echo 'e42cd9a18955a083f828e1b1f7f87b223d3758f06f0d88105523edf47c7450cb  actual-v25-source-expression35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v25-source-expression35-tests.js)
(cd "$OUT/v25-money-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v25-source-money35.js; echo '94bfb2b2ea6c2b8a13fc5e3eb3510e496454fadbf38cd4e24b678ab086c99d8e  actual-v25-source-money35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v25-source-money35-tests.js)
(cd "$OUT/v26-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v26-combined35.js; echo 'c9a54f193f45bcfa41511e20c4243957fab36b439a38f04b80838c5342e51012  actual-v26-combined35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v26-combined35-tests.js)
