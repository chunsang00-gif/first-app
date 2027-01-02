#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)"
src="$(cd "${1:?prepared exact V13 runtime required}"&&pwd)"
dst="${2:?new output directory required}"; [[ ! -e "$dst" ]]; [[ -d "$src/node_modules" ]]
(cd "$p"; sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime"; dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$p" <<'PY'
import hashlib,json,pathlib,sys,shutil
src,dst,pkg=map(pathlib.Path,sys.argv[1:]);pin=json.loads((pkg/'overlay/full35-normal-source-pins-v14.json').read_text());old=json.loads((src/'full35-normal-source-pins-v13.json').read_text());allowed=set((pkg/'OVERLAY_SOURCE_DIFF.txt').read_text().splitlines());sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert all(pin[k]==v for k,v in old.items()) and set(pin)-set(old)==allowed
for f,d in pin.items():
 q=(pkg/'overlay'/f) if f in allowed else (src/f)
 assert q.is_file() and sha(q)==d,f
 if f.startswith('node_modules/'):continue
 p=dst/f;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,p)
for q in (pkg/'overlay').iterdir():
 p=dst/q.name
 if p.exists():assert sha(p)==sha(q)
 else:shutil.copy2(q,p)
shutil.copy2(src/'normal-v6-synthetic-answers.json',dst/'normal-v6-synthetic-answers.json')
print('V14 exact source pins',len(pin),'new overlay',len(allowed))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v14-case.js ISFP retain 10000000 7000000 5000000 ISFP-retain
node - <<'JS'
const A=require('assert/strict'),x=require('../case-ISFP-retain.json'),r=x.result.normalDevelopmentAssembly.report,row=x.result.developmentCheckpointRows.find(a=>a.topicId==='saju_core.strength');A.equal(x.result.normalDevelopmentAssembly.actualNormalDraftTopicCount,35);A(row.row.basis.refs.includes('facts.seasonalEvidence'));A(row.meta.baseOnly);A(row.row.text.includes('봄에 태어났다는 사실은 사주를 읽는 출발점'));A.equal(r.finalJudgment.strengths.length,3);A.equal(r.finalJudgment.watchouts.length,3);A(r.cover.highlights[0].description.includes('200만원'));A(r.finalJudgment.body[2].startsWith('일에서는 배운 방법'));A.equal(x.result.actualNormalFull35Count,0);A.equal(x.preReserve.reserveAllowed,false);console.log('V14_PORTABLE_PASS actual 35, composed seasonal+synopsis, paid authority0');
JS
