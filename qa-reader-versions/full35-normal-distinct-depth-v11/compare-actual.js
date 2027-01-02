'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),old=JSON.parse(fs.readFileSync(process.argv[3]??__dirname+'/../distinct-normal-full-three-scopes-1941/contract-actual-v8.json','utf8')),fresh=JSON.parse(fs.readFileSync(process.argv[2]??__dirname+'/contract-actual-depth-v11.json','utf8'));
const rows=x=>x.result.developmentCheckpointRows,oldR=rows(old),newR=rows(fresh),by=new Map(newR.map(r=>[r.topicId,r])),r0=old.result.normalDevelopmentAssembly.report,r1=fresh.result.normalDevelopmentAssembly.report,asm=fresh.result.normalDevelopmentAssembly;
A.equal(newR.length,35);A.deepEqual(newR.map(r=>r.topicId),oldR.map(r=>r.topicId));
const nativeChanged=[],visibleChanged=[],sourceChanged=[],ownerLinks=[];
for(const [i,r] of newR.entries()){
 const oldRow=oldR[i];A.deepEqual(r.row.basis,oldRow.row.basis);if(h(r.row)!==h(oldRow.row))nativeChanged.push(r.topicId);
 const {checkpointDigest,...record}=r;A.equal(h(record),checkpointDigest);A.equal(h(r.row),r.rawDigest);A(r.actualCurrentRunOwnerVerified&&r.meta.actualCurrentRunOwnerVerified);
 for(const o of r.meta.ownerObligations){const cp=by.get(o.topicId);A(cp);A.equal(o.acceptedCheckpointDigest,cp.checkpointDigest);if(o.sourceRefs)A.deepEqual(o.sourceRefs,cp.row.basis.refs);A.equal(o.bodyDigest,h(cp.row.text));A.equal(o.evidenceDigest,h(cp.row.basis));ownerLinks.push([r.topicId,o.topicId]);}
 const [ch,t]=r.topicId.split('.'),a=r0.sections.find(s=>s.id===ch),b=r1.sections.find(s=>s.id===ch),j=a.bodyTopics.indexOf(t);
 if(a.body[j]!==b.body[j]||a.bodyLabels[j]!==b.bodyLabels[j])visibleChanged.push(r.topicId);if(a.evidence[j]!==b.evidence[j])sourceChanged.push(r.topicId);
}
A.deepEqual(nativeChanged,['mbti_contradiction.information','mbti_contradiction.judgment','career.workstyle']);
A.deepEqual(visibleChanged,['saju_core.strength','mbti_contradiction.information','mbti_contradiction.judgment','money.earning','career.workstyle']);
A.deepEqual(sourceChanged,['saju_core.strength','money.earning']);
A.deepEqual(r1.cover,r0.cover);A.deepEqual(r1.finalJudgment,r0.finalJudgment);
A.equal(ownerLinks.length,45);A.equal(newR.filter(r=>r.meta.baseOnly).length,6);
A.deepEqual(r1.meta.deliveryContract.sourceCheckpointDigests,newR.map(r=>r.checkpointDigest));A.equal(r1.meta.deliveryContract.readerProjectionDigests.length,2);
for(const [i,p] of asm.readerProjections.entries()){
 const cp=by.get(i===0?'saju_core.strength':'money.earning'),r=p.receipt,{projectionReceiptDigest,...body}=r;A.equal(h(body),projectionReceiptDigest);A.equal(r.ownerCheckpointDigest,cp.checkpointDigest);A.equal(r.projectionRowDigest,h(p.row));A.equal(r.reviewDigest,fresh.review.reviewDigest);for(const k of ['packetBinding','planBinding','graphBinding','contextBinding','occurrenceBinding'])A.equal(r[k],fresh.review[k]);A.equal(r.projectionReceiptDigest,r1.meta.deliveryContract.readerProjectionDigests[i]);A.equal(r.baseOnly,true);A.equal(r.developmentOnly,true);A(p.row.text.startsWith(cp.row.text+'\n\n'));A.equal(p.row.basis.refs.length,cp.row.basis.refs.length+2);
}
A.equal(asm.reportDigest,h(r1));A.equal(fresh.ext,0);A.equal(fresh.result.actualNormalFull35Count,0);A.equal(fresh.result.reserveAllowed,false);A.equal(fresh.result.independentPaidValueApproved,false);A.equal(fresh.result.saleApproved,false);
console.log(JSON.stringify({report:asm.reportDigest,nativeChanged,visibleChanged,sourceChanged,other30Exact:true,coverFinalExact:true,ownerLinks:ownerLinks.length,nativeRefs:newR.reduce((n,r)=>n+r.row.basis.refs.length,0),typedRefs:newR.reduce((n,r)=>n+r.row.basis.typedRefs.length,0),extraSourceRefs:4,baseOnly:6,qa:asm.qa,fact:asm.fact,normalPaidAuthority:0},null,2));
A.deepEqual([asm.qa.errors,asm.qa.warnings,asm.fact.errors,asm.fact.warnings],[[],[],[],[]]);
