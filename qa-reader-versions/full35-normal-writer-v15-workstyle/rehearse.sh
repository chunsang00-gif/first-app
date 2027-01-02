#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)"
src="$(cd "${1:?prepared exact V14 runtime required}"&&pwd)"
dst="${2:?new output directory required}"; [[ ! -e "$dst" ]]; [[ -d "$src/node_modules" ]]
(cd "$p"; sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime"; dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$p" <<'PY'
import hashlib,json,pathlib,sys,shutil
src,dst,pkg=map(pathlib.Path,sys.argv[1:]);pin=json.loads((pkg/'overlay/full35-normal-workstyle-source-pins-v15.json').read_text());old=json.loads((src/'full35-normal-source-pins-v14.json').read_text());allowed=set((pkg/'OVERLAY_SOURCE_DIFF.txt').read_text().splitlines());sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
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
print('V15 workstyle exact source pins',len(pin),'new overlay',len(allowed))
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst/runtime"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v15-workstyle-case.js ISFP retain 10000000 7000000 5000000 ISFP-retain
node - <<'JS'
const A=require('assert/strict'),C=require('crypto'),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),x=require('../case-ISFP-retain.json'),r=x.result.normalDevelopmentAssembly.report,row=x.result.developmentCheckpointRows.find(a=>a.topicId==='career.workstyle'),receipt=row.meta.workstyleAdditiveReceipt;
A.equal(x.result.normalDevelopmentAssembly.actualNormalDraftTopicCount,35);A.deepEqual(row.row.basis.refs,['natal.month.hidden.丙','natal.hour.hidden.辛','natal.month.hidden.甲']);A(row.meta.baseOnly&&receipt.baseOnlyStillTrue&&receipt.oldFreeRecapBodyExact&&receipt.oldBasisRetained);A.equal(receipt.oldNativeRawDigest,'ec7f542bb8f3a9294c8a8140b0ec660f6e9cfa72d545831649ec033c109126e0');A(row.row.text.includes('48센티미터'));const owners=x.result.developmentCheckpointRows.flatMap(z=>z.meta.ownerObligations).filter(o=>o.topicId==='career.workstyle');A.equal(owners.length,6);A(owners.every(o=>o.acceptedCheckpointDigest===row.checkpointDigest&&o.bodyDigest===h(row.row.text)&&o.evidenceDigest===h(row.row.basis)));A.equal(r.finalJudgment.strengths.length,3);A.equal(r.finalJudgment.watchouts.length,3);A(r.cover.highlights[0].description.includes('200만원'));A(r.finalJudgment.body[2].startsWith('일에서는 배운 방법'));A.equal(x.result.actualNormalFull35Count,0);A.equal(x.preReserve.reserveAllowed,false);A.deepEqual(x.result.normalDevelopmentAssembly.qa.errors,[]);A.deepEqual(x.result.normalDevelopmentAssembly.qa.warnings,[]);A.deepEqual(x.result.normalDevelopmentAssembly.fact,{errors:[],warnings:[]});console.log('V15_WORKSTYLE_PORTABLE_PASS actual 35, genuine new pair, preserved recap/cover/final, paid authority0');
JS
