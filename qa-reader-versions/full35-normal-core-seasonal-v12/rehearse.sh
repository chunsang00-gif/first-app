#!/usr/bin/env bash
set -euo pipefail
package="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
src="$(cd -- "${1:?prepared exact full35-normal-writer-v10 final r3 runtime required}" && pwd)"
dst="${2:?new output directory required}"
[[ ! -e "$dst" ]] || { echo 'destination exists'; exit 1; }
[[ -d "$src/node_modules" ]] || { echo 'preinstalled dependencies required'; exit 1; }
(cd "$package"; sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime"; dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$package" <<'PY'
import hashlib,json,pathlib,shutil,sys
src,dst,pkg=map(pathlib.Path,sys.argv[1:])
pins=json.loads((pkg/'overlay/full35-normal-source-pins-v12-core.json').read_text())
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
print('exact v12-core source pins',len(pins),'explicit overlay',len(allowed))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
for t in ISFP INFP ISTJ; do
 env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v12-core-case.js "$t" retain 10000000 7000000 5000000 "$t-retain" > "../v12-core-$t.log" 2>&1 &
 pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node v12-core-negative.js > ../v12-core-negative.log 2>&1
node - <<'JS'
const A=require('assert/strict');
for(const t of ['ISFP','INFP','ISTJ']){
 const a=require('../case-'+t+'-retain.json'),r=a.result.normalDevelopmentAssembly;
 A.equal(a.result.verifiedDevelopmentRowCount,35);A.equal(r.report.sections.length,12);A.equal(r.report.meta.mbti,t);A.deepEqual([r.qa.errors,r.qa.warnings],[[],[]]);A.equal(a.preReserve.reserveAllowed,false);A.equal(a.result.actualNormalFull35Count,0);A.equal(a.ext,0);
 console.log(t,r.reportDigest);
}
console.log('NORMAL_V12_CORE_PORTABLE_PASS THREE CURRENT 12/35 DRAFTS QA0/0, NO PAID OR RELEASE AUTHORITY');
JS
