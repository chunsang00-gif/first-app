#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
src="$(cd -- "${1:?exact prepared V31 portable runtime directory required}" && pwd)"
dst="${2:?new destination required}"
[[ ! -e "$dst" ]] || { echo 'FULL35_NORMAL destination exists'; exit 1; }
[[ -d "$src/node_modules" ]] || { echo 'FULL35_NORMAL preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c OVERLAY_SHA256.txt)
# All 1198 other pinned source/config files must already match. Six prior
# test/run-only files differ in the clean V31 package; exact archived QA
# versions are restored in the isolated copy solely to satisfy broad pins.
python - "$src" "$package" <<'PY'
import json,hashlib,pathlib,sys
src,pkg=map(pathlib.Path,sys.argv[1:]);pins=json.loads((pkg/'overlay/full35-normal-source-pins-v1.json').read_text())
allowed={p.name for p in (pkg/'qa-fixture-reconcile').iterdir()}
assert len(allowed)==6 and all(f.endswith('-tests.js') or f.startswith('run-') for f in allowed)
errors=[]
for f,d in pins.items():
 q=src/f
 if q.is_file() and hashlib.sha256(q.read_bytes()).hexdigest()==d:continue
 if f not in allowed:errors.append(f)
assert not errors,errors
assert all(hashlib.sha256((pkg/'qa-fixture-reconcile'/f).read_bytes()).hexdigest()==pins[f] for f in allowed)
print('FULL35_NORMAL exact V31 runtime source pins matched except permitted QA harness reconciliation')
PY
mkdir -p "$dst/runtime" "$dst/negative-fixtures"
dst="$(cd "$dst" && pwd)"
# Do not copy any old report/output artifacts into the new runtime; only
# pinned source files and preinstalled dependencies. No root or base writes.
python - "$src" "$dst/runtime" "$package" <<'PY'
import json,hashlib,pathlib,shutil,sys
src,dst,pkg=map(pathlib.Path,sys.argv[1:]);pins=json.loads((pkg/'overlay/full35-normal-source-pins-v1.json').read_text())
for f,d in pins.items():
 q=pkg/'qa-fixture-reconcile'/f
 if not q.is_file():q=src/f
 shutil.copy2(q,dst/f)
 assert hashlib.sha256((dst/f).read_bytes()).hexdigest()==d
PY
# Native source JSON templates are required by the current planning/ordinary
# compiler. This outer replay pins them explicitly; the accepted feature-off
# contract itself is not repinned here. Production internal pin expansion is
# future work. These are source data, not archived report outputs.
(cd "$src"; sha256sum -c "$package/SOURCE_JSON_SHA256.txt")
while read -r digest file; do [[ ! -e "$dst/runtime/$file" ]]; cp "$src/$file" "$dst/runtime/$file"; done < "$package/SOURCE_JSON_SHA256.txt"
(cd "$dst/runtime"; sha256sum -c "$package/SOURCE_JSON_SHA256.txt")
for f in "$package/overlay/"*; do [[ ! -e "$dst/runtime/${f##*/}" ]]; cp "$f" "$dst/runtime/"; done
cp "$package/negative-fixtures/"* "$dst/negative-fixtures/"
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-full35-adaptive-negative.js
sha256sum -c <<'EOF'
73378d5856ed08ea9560e6f20763a5f35080eefbd4207e850e788e8bc5c2188c  ../adaptive-actual-negative.json
EOF
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-full35-normal-portable-smoke.js
echo 'FULL35_NORMAL_PROSPECTIVE_OVERLAY_PASS; NO NORMAL LIVE GENERATOR OR RESERVE'
