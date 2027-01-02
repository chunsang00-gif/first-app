#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)";src="$(cd "${1:?prepared exact V9 compact runtime}"&&pwd)";dst="${2:?new destination}";[[ ! -e "$dst" && -d "$src/node_modules" && -f "$src/../contract-actual-v9.json" ]]
(cd "$p";sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime";dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$p" <<'PY'
import hashlib,json,pathlib,sys,shutil
src,dst,pkg=map(pathlib.Path,sys.argv[1:]);pin=json.loads((pkg/'overlay/full35-normal-distinct-source-pins-depth-v11.json').read_text());old=json.loads((src/'full35-normal-distinct-source-pins-v9.json').read_text());sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert len(old)==1276 and len(pin)==1285 and all(pin[k]==v for k,v in old.items())
for f,d in pin.items():
 q=(pkg/'overlay'/f) if (pkg/'overlay'/f).is_file() else (src/f)
 assert q.is_file() and sha(q)==d,f
 if f.startswith('node_modules/'):continue
 p=dst/f;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,p)
for q in (pkg/'overlay').iterdir():
 p=dst/q.name
 if p.exists():assert sha(p)==sha(q),q.name
 else:shutil.copy2(q,p)
q=src/'normal-distinct-synthetic-input-v9-three-scopes.json';shutil.copy2(q,dst/q.name)
print('Exact distinct combined depth source pins',len(pin))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules";cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-distinct-contract-depth-v11.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node "$p/compare-actual.js" "$dst/contract-actual-depth-v11.json" "$src/../contract-actual-v9.json"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node test-distinct-core-addon-v2.js "$src/../contract-actual-v9.json"
