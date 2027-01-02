#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)"
src="$(cd "${1:?prepared exact V15 workstyle runtime}"&&pwd)"
dst="${2:?new output directory}"; baseline="${3:-$src/../case-ISFP-workstyle.json}"; [[ ! -e "$dst" && -d "$src/node_modules" && -f "$baseline" ]]
baseline="$(realpath "$baseline")"
(cd "$p"; sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime";dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$p" "$baseline" <<'PY'
import hashlib,json,pathlib,sys,shutil
src,dst,pkg,baseline=map(pathlib.Path,sys.argv[1:]);pin=json.loads((pkg/'overlay/full35-normal-annual-source-pins-v16.json').read_text());old=json.loads((src/'full35-normal-workstyle-source-pins-v15.json').read_text());allowed=set((pkg/'OVERLAY_SOURCE_DIFF.txt').read_text().splitlines());sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert len(old)==1255 and len(pin)==1261 and all(pin[k]==v for k,v in old.items()) and set(pin)-set(old)==allowed
for f,d in pin.items():
 q=(pkg/'overlay'/f) if f in allowed else (src/f)
 assert q.is_file() and sha(q)==d,f
 if f.startswith('node_modules/'):continue
 p=dst/f;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,p)
for q in (pkg/'overlay').iterdir():
 p=dst/q.name
 if p.exists():assert sha(p)==sha(q)
 else:shutil.copy2(q,p)
q=src/'normal-v6-synthetic-answers.json';shutil.copy2(q,dst/q.name)
shutil.copy2(baseline,dst/'../baseline-ISFP-v15.json')
print('Exact anchor annual V16 source pins',len(pin),'new overlay',len(allowed))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v16-annual-case.js ISFP retain 10000000 7000000 5000000 ISFP-annual
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node test-anchor-annual-live-regression-v16.js ../case-ISFP-annual.json
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node test-anchor-annual-live-guards-v16.js
