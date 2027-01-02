#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
src="$(cd -- "${1:?prepared exact V9 runtime required}" && pwd)"
dst="${2:?new output directory required}"
[[ ! -e "$dst" ]] || { echo 'destination exists'; exit 1; }
(cd "$package"; sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime"; dst="$(cd "$dst" && pwd)"
python - "$src" "$dst/runtime" "$package" <<'PY'
import hashlib,json,pathlib,shutil,sys
src,dst,pkg=map(pathlib.Path,sys.argv[1:])
pins=json.loads((src/'full35-normal-source-pins-v9.json').read_text())
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for f,d in pins.items():
 q=src/f
 assert q.is_file() and sha(q)==d,f
 if f.startswith('node_modules/'):continue
 p=dst/f;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,p)
for n in ['full35-normal-source-pins-v9.json','normal-v6-synthetic-answers.json']:
 q=src/n;p=dst/n
 if not p.exists():shutil.copy2(q,p)
for q in (pkg/'overlay').iterdir():
 p=dst/q.name
 assert not p.exists(),q.name
 shutil.copy2(q,p)
print('exact V9 source pins',len(pins),'new version overlay',len(list((pkg/'overlay').iterdir())))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-normal-distinct-partial-v4.js
node - <<'JS'
const A=require('node:assert/strict'),d=require('../actual-partial-v4.json');A.equal(d.graph.sourceReviewUpper,30);A.equal(d.result.verifiedDevelopmentRowCount,29);A.equal(d.result.normalDevelopmentAssembly,null);A.equal(d.result.actualNormalFull35Count,0);A.equal(d.result.reserveAllowed,false);A.equal(d.external,0);console.log('DISTINCT_NORMAL_PARTIAL_V4_PORTABLE_PASS conditional30 current29 CP; whole NORMAL/HOLD paid0');
JS
