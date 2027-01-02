'use strict';
// Separate, exact extension of the existing ordinary workstyle row. Native
// compile/preflight remains unchanged. The old source pair and existing
// owner are never replaced by the new pair or a looser citation test.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,C=require('node:crypto'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),Reader=require('./report-reader-policy'),WS=require('./qa-workstyle-additive-local'),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const id='career.workstyle',oldRawDigest='ec7f542bb8f3a9294c8a8140b0ec660f6e9cfa72d545831649ec033c109126e0';
const plain=require('./report-normal-core-seasonal-candidate-v2');
const scene='가령 업체와 폭을 50센티미터로 만들기로 한 선반 덮개를 맡았는데, 완성품의 폭이 48센티미터라고 해 볼까요. 정해진 폭에 맞춰 다시 만드는 일과, 실제 사용 공간을 확인한 뒤 폭을 48센티미터로 바꾸자고 제안하는 일은 다릅니다. 폭을 바꾸기로 정하기 전에는 처음 규격에 맞았다고 기록할 수 없습니다. 새 규격을 합의했다면 어떤 작업부터 그 치수를 적용할지도 따로 정해야 합니다.';
const why='이 사주에는 결과물을 만드는 뜻이 있는 태어난 시간 안쪽 글자와 정해진 규칙을 살피는 태어난 달의 중심 안쪽 글자가 있습니다. 두 글자의 전통 계산에서는 결과물을 만드는 뜻이 규칙의 뜻에 제한을 두는 방향입니다. 앞의 일 방식과 기본 풀이에서 각각 살핀 위치를 다시 비교한 것이며, 이번에는 처음 정한 규격에 맞추는 일과 그 규격 자체를 바꾸려는 일을 구별했습니다. 두 글자 자체는 겉에 보이지 않습니다. 실제로 기준 변경에 동의할 사람이나 그 권한은 작업 상황에서 확인할 내용입니다.';
function apply(packet,raw,meta,slot,prior){
 try{
  A(I.verify(packet).pass&&eq(packet,F.build(packet.calculationInput,2027)));
  A.equal(h(raw),oldRawDigest);A.deepEqual(raw.basis.refs,WS.OLD);
  A(meta?.actualNativePreflightPassed===true&&meta.baseOnly===true&&meta.adapter==='native-current-source-owned-row-v2');
  A.equal(meta.ordinaryTaskDigest,slot.ordinary.rawOrdinaryTaskDigest);A.equal(meta.ordinarySlotDigest,h(slot));A.equal(meta.nativeOwnerDigest,'cdf27f4dee10ddd90cf8ce013d3f46c3e9c42db1c2523795f39be3683b16f661');
  A.equal(meta.currentNativeOwnerDigest,'7f02004a89a87452d29941a783d973719a1d3692ee255e1580c5f5c6970eee13');
  const extension=slot.privateValueExtension,fresh=WS.candidate(packet);
  A(fresh&&extension?.kind==='private-workstyle-specification-additive-v32'&&extension.oldFreeRecapRetained===true&&extension.actualCurrentRunOwnerVerified===false&&extension.independentPaidValueApproved===false&&extension.needsVersionedReaderOverlay===true&&extension.additionalTopicCount===0);
  A.equal(extension.sourceProofBinding,h(fresh.proof));A.equal(fresh.proof.packetBinding,h(packet));
  A.deepEqual(extension.oldFreeRecapRefs,WS.OLD);A.deepEqual(extension.internalCalculationRefs,WS.NEW);A.deepEqual(extension.candidateVisibleCitationRefs,WS.ALL);
  const atoms=B.build(packet),ev=refs=>refs.map(ref=>({ref,digest:h(atoms.find(a=>a.id===ref))}));
  A.deepEqual(extension.internalSourceEvidence,ev(WS.NEW));A.deepEqual(extension.sourceEvidence,ev(WS.ALL));A.deepEqual(meta.sourceEvidence,ev(WS.OLD));
  A.deepEqual(extension.prospectivePriorOwners.map(x=>x.topicId),['saju_core.strength',id]);
  const [coreOb,nativeOb]=extension.prospectivePriorOwners;
  A.deepEqual(coreOb.refs,[WS.NEW[1]]);A.equal(coreOb.ordinaryTaskDigest,prior.meta.ordinaryTaskDigest);
  A.deepEqual(nativeOb.refs,WS.OLD);A.equal(nativeOb.ordinaryTaskDigest,meta.ordinaryTaskDigest);
  A(prior?.topicId==='saju_core.strength'&&prior.actualCurrentRunOwnerVerified===true&&prior.meta.actualCurrentRunOwnerVerified===true&&prior.row.basis.refs.includes(WS.NEW[1]));
  A(prior.meta.sourceEvidence.some(x=>eq(x,ev([WS.NEW[1]])[0])));
  const coreDigest=structuredClone(prior);delete coreDigest.checkpointDigest;A.equal(h(coreDigest),prior.checkpointDigest);
  const added='앞의 내용은 무료 풀이에서도 살펴본 주제를 되짚은 것입니다. 이제 같은 출생표의 다른 두 위치를 비교해 보겠습니다.\n\n'+scene+'\n\n'+why;
  const row={label:raw.label,text:raw.text+'\n\n'+added,basis:{refs:WS.ALL.slice(),interpretation:raw.basis.interpretation+' '+fresh.basis.interpretation,condition:raw.basis.condition+' '+fresh.basis.condition,limit:raw.basis.limit+' '+fresh.basis.limit}};
  A(!Reader.errors([row.label,row.text]).length);
  return {row,receipt:{kind:'normal-current-workstyle-source-additive-v1',topicId:id,oldNativeRawDigest:h(raw),oldNativeRefs:WS.OLD.slice(),oldNativeOwnerDigest:meta.nativeOwnerDigest,oldNativeTaskDigest:meta.currentNativeTaskDigest,oldFreeRecapBodyExact:row.text.startsWith(raw.text+'\n\n'),oldBasisRetained:['interpretation','condition','limit'].every(k=>row.basis[k].startsWith(raw.basis[k]+' ')),currentSourceProofDigest:h(fresh.proof),currentGraphSlotDigest:h(slot),currentSourcePlanBinding:extension.sourcePlanBinding,addedCalculatedRefs:[WS.NEW[1]],newPairRefs:WS.NEW.slice(),newSourceEvidence:ev([WS.NEW[1]]),reusedCoreOwnerCheckpoint:prior.checkpointDigest,reusedCoreOwnerBodyDigest:h(prior.row.text),reusedCoreOwnerEvidenceDigest:h(prior.row.basis),readerRowDigest:h(row),additionalTopicCount:0,baseOnlyStillTrue:true,actualWorkObserved:false,newIndependentTraditionalMethod:false,independentPaidValueApproved:false,actualNormalReportApproved:false}};
 }catch{return null}
}
module.exports=Object.freeze({id,apply});
