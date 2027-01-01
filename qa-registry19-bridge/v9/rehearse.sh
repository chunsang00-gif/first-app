#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_EXACT_HISTORICAL_PREREQUISITES NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/PREREQUISITES_SHA256.txt")
(cd "$SELF"; sha256sum -c BRIDGE_SHA256.txt)
V8=$(realpath "$SELF/../v8")
(cd "$V8"; sha256sum -c BRIDGE_SHA256.txt)
V26=$(realpath "$SELF/../../qa-reader-versions/v26")
bash "$V26/rehearse.sh" "$BASE" "$OUT"
RUNTIME="$OUT/v26-runtime"
# Copy immutable earlier bridge runtime dependencies to fresh scratch only.
for v in v4 v5; do
  D="$RUNTIME/qa-registry19-bridge/$v"
  (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  cp -- "$D/"*.js "$D/"*.html "$D/"*.json "$RUNTIME/"
done
for v in v6 v7; do
  D="$BASE/qa-registry19-bridge/$v"
  (cd "$D"; sha256sum -c BRIDGE_SHA256.txt)
  # v7 is the checked historical V24 bridge. It has no preview HTML.
  find "$D" -maxdepth 1 -type f \( -name '*.js' -o -name '*.html' -o -name '*.json' \) -exec cp -- {} "$RUNTIME/" \;
done
cp -- "$V8/"*.js "$V8/"*.html "$RUNTIME/"
cp -- "$SELF/"*.js "$SELF/"*.html "$RUNTIME/"
# Frozen synthetic test fixtures (original harness expects ../ file paths).
cp -- "$V8/explicit54.json" "$OUT/explicit54.json"
cp -- "$SELF/explicit51.json" "$OUT/explicit51.json"
cp -- "$SELF/browser-capture51.json" "$OUT/browser-capture51.json"
cp -- "$BASE/qa-registry19-bridge/v7/qa-v24-captured-browser-fixture.json" "$OUT/browser-capture57.json"
(cd "$RUNTIME"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-expression-money51-portable-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-expression-money-scope-owner-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v9-source-expression-money51.js; cd ..; echo '0e2f48f0598ee7e2e82dc917749d3a28597867ed8635353b7dd4c744272e476b  actual51-fixture-private.json' | sha256sum -c -)
(cd "$RUNTIME"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-registry19-v9-captured51.js "$OUT/browser-capture51.json"; cd ..; echo '78bd22b7ada215d0a7fb074e87da053b58efb8b18d8f36d5bddf2e5886e8833a  actual51-captured-private.json' | sha256sum -c -)
