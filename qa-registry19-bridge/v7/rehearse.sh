#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY_WITH_HISTORIC_BASE_AND_VERSION_PREREQUISITES NEW_SCRATCH_DIR' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
(cd "$BASE"; sha256sum -c "$SELF/PREREQUISITES_SHA256.txt")
(cd "$SELF"; sha256sum -c BRIDGE_SHA256.txt)
V24=$(realpath "$SELF/../../qa-reader-versions/v24")
bash "$V24/rehearse.sh" "$BASE" "$OUT"
# Historical archive already contains pinned v4 and v5. The exact v6 source-only bridge
# prerequisite is validated from current checkout. Never overwrite version directories.
for v in v4 v5; do
 (cd "$OUT/qa-registry19-bridge/$v"; sha256sum -c BRIDGE_SHA256.txt)
 cp -- "$OUT/qa-registry19-bridge/$v/"*.js "$OUT/qa-registry19-bridge/$v/"*.html "$OUT/qa-registry19-bridge/$v/"*.json "$OUT/"
done
V6="$BASE/qa-registry19-bridge/v6"
(cd "$V6"; sha256sum -c BRIDGE_SHA256.txt)
cp -- "$V6/"*.js "$V6/"*.html "$V6/"*.json "$OUT/"
cp -- "$SELF/"*.js "$SELF/"*.json "$OUT/"
(cd "$OUT"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-registry19-source-natural-scope-owner-tests.js; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-captured-v24-portable.js; echo 'a7cdc6afb8f675e751d9ac6fd9a132bc77c255d27c33c37fd364cd18d9a43afd  actual-captured-v24-private.json' | sha256sum -c -)
