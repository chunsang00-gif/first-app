#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
src="$(cd -- "${1:?prepared exact full35-normal-prospective-v1 runtime required}" && pwd)"
dst="${2:?new output directory required}"
[[ ! -e "$dst" ]] || { echo 'destination exists'; exit 1; }
[[ -d "$src/node_modules" ]] || { echo 'preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime"; dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$package" <<'PY'
import hashlib,json,pathlib,shutil,sys
src,dst,pkg=map(pathlib.Path,sys.argv[1:])
pins=json.loads((pkg/'overlay/full35-normal-source-pins-v6.json').read_text())
allowed=set((pkg/'OVERLAY_SOURCE_DIFF.txt').read_text().splitlines())
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for f,d in pins.items():
 q=src/f
 if f in allowed:
  q=pkg/'overlay'/f
 assert q.is_file() and sha(q)==d, f
 if f.startswith('node_modules/'):continue
 p=dst/f;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,p)
for q in (pkg/'overlay').iterdir():
 p=dst/q.name
 if p.exists():assert sha(p)==sha(q),q.name
 else:shutil.copy2(q,p)
print('exact v6 source pins',len(pins),'explicit overlay',len(allowed))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-full35-normal-v6.js
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-full35-normal-http-v6-tests.js
node - <<'JS'
const A=require('assert/strict'),d=require('../normal-writer-v6-diagnostics.json'),w=require('../normal-writer-v6-http-actual.json'),a=d.result.normalDevelopmentAssembly,b=w.response.normalDevelopmentAssembly;
A.equal(d.result.verifiedDevelopmentRowCount,35); A.equal(w.response.verifiedDevelopmentRowCount,35);
A.deepEqual([a.qa.errors,a.qa.warnings,b.qa.errors,b.qa.warnings],[[],[],[],[]]);
A.deepEqual(a.report.sections,b.report.sections);A.deepEqual(a.report.finalJudgment,b.report.finalJudgment);A.deepEqual(a.report.cover,b.report.cover);
A.equal(a.actualNormalDraftCount,1);A.equal(b.actualNormalDraftCount,1);
A.equal(d.preReserve.reserveAllowed,false);A.equal(w.preReserve.reserveAllowed,false);A.equal(d.result.actualNormalFull35Count,0);
A.equal(w.result.negatives,9);A.equal(w.result.external,0);
console.log('NORMAL_V6_PORTABLE_PASS 35 CURRENT ROWS, 12/35 FIXED-DRAFT, QA0/0, ACTUAL NORMAL PAID/RELEASE AUTHORITY 0');
JS
