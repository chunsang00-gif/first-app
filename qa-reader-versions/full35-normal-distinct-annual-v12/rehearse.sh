#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)"
src="$(cd "${1:?prepared exact V11 combined runtime}"&&pwd)"
dst="${2:?new output directory}"; [[ ! -e "$dst" && -d "$src/node_modules" && -f "$src/../contract-actual-depth-v11.json" ]]
(cd "$p"; sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime";dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$p" <<'PY'
import hashlib,json,pathlib,sys,shutil
src,dst,pkg=map(pathlib.Path,sys.argv[1:]);pin=json.loads((pkg/'overlay/full35-normal-distinct-source-pins-annual-v12.json').read_text());old=json.loads((src/'full35-normal-distinct-source-pins-depth-v11.json').read_text());allowed=set((pkg/'OVERLAY_SOURCE_DIFF.txt').read_text().splitlines());sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert len(old)==1285 and len(pin)==1290 and all(pin[k]==v for k,v in old.items()) and set(pin)-set(old)==allowed
for f,d in pin.items():
 q=(pkg/'overlay'/f) if f in allowed else (src/f)
 assert q.is_file() and sha(q)==d,f
 if f.startswith('node_modules/'):continue
 p=dst/f;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,p)
for q in (pkg/'overlay').iterdir():
 p=dst/q.name
 if p.exists():assert sha(p)==sha(q)
 else:shutil.copy2(q,p)
q=src/'normal-distinct-synthetic-input-v9-three-scopes.json'
if not q.is_file():q=src/'normal-distinct-synthetic-input-v8.json'
fixture=json.loads(q.read_text());baseline=json.loads((src/'../contract-actual-depth-v11.json').read_text());assert fixture['input']==baseline['input']
for k in ('integratedMoney','datedHistory','recordAction'):
 assert fixture['groups'][k]['scopeChoice']==baseline['context']['groups'][k]['scopeChoice'] and fixture['groups'][k]['answers']==baseline['context']['groups'][k]['answers']
shutil.copy2(q,dst/'normal-distinct-synthetic-input-v8.json')
# Only the regression and hostile fixture comparators read this *after*
# separately executing the current owner-issued normal writer.
shutil.copy2(src/'../contract-actual-depth-v11.json',dst/'../baseline-v11.json')
print('Exact distinct annual V12 source pins',len(pin),'new overlay',len(allowed))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-distinct-contract-annual-v12.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node test-distinct-annual-live-regression-v12.js ../contract-actual-annual-v12.json
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node test-distinct-annual-live-guards-v12.js
