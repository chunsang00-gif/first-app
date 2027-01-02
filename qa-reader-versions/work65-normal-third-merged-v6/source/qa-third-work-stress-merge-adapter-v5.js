'use strict';
// Pure lane adapter for unified fresh current base planning. Same source and
// two exact mappings as standalone V5, without calling old planner twice.
const A=require('node:assert/strict'),M=require('./qa-third-work-stress-source-v5'),Intake=require('./qa-third-work-stress-intake-v5'),h=require('./qa-normal-backup83-current-family').h;
const ids=M.ids,prefix='reader_context.full35.stressRequest.';
function candidates(packet,ctx,basePlan,baseGraph){
 if(!Object.hasOwn(ctx,Intake.key))return [];
 const c=ctx[Intake.key],m=M.source(packet);
 A(m&&M.validContext(c)&&basePlan.slots.length===35&&baseGraph.slots.length===35&&ids.every(id=>baseGraph.slots.find(s=>s.id===id).selectedSourceKind==='missing-held'),'STRESS_SOURCE_UNAVAILABLE');
 const mappings=new Map();
 for(const id of ids){
  const r=M.row(packet,id,c);A(r,'STRESS_ROW_HOLD');
  const owners=m.owners[id].map(o=>{if(o.topicId===ids[0]){const prior=mappings.get(ids[0]);A(prior);return {...o,sourceBinding:h(prior.source),sourcePlanBinding:prior.binding}}A(baseGraph.slots.find(s=>s.id===o.topicId)?.selectedSourceKind==='ordinary-eligible-only');return o});
  const refs=m.refs[id],tq=r.fields.map(k=>({ref:prefix+k,digest:h(c[k]),sourceKind:'reader-self-report-only'})),source={refs,typedRefs:tq.map(x=>x.ref),typedSourceEvidence:tq,context:structuredClone(c),typedContextBinding:h(c),contextIsDirectInput:true,prospectivePriorOwners:owners,sourceRowDigest:h(r.raw),sourceProofDigest:h(r.proof),actualStressObserved:false,actualBehaviorObserved:false,actualHealthDiagnosed:false,actualRecoveryAssessed:false,archiveAuthority:false};
  const descriptor={id,variant:'normal-third-work-stress-v5/'+id.split('.').at(-1),consumerQuestion:id===ids[0]?'이 별도의 일상 부탁이 기존에 약속한 것인지 새로 들어온 것인지, 다른 약속과 시간이 겹치는지?':'별도의 일상 부탁에 직접 선택한 답변 범위와 이유 전달 방식은 무엇인지?',oldLiteralSatisfied:false,sourceType:'mixed-traditional-typed',requiredContext:Intake.key,sourceReuseDisclosed:true,ownerRule:'Exact Work65 stress source, separate consented noncareer everyday request; preserve prior owner refs/graph and current source plan. No actual stress, ability, recovery or performance inference.'};
  mappings.set(id,{id,state:'prospective-review-only',ordinary:null,descriptor,sourceEvidence:r.sourceEvidence,typedSourceEvidence:tq,source,binding:h({packetBinding:h(packet),descriptor,source})});
 }
 return [...mappings.values()];
}
function graphSlot(s){
 A(s.descriptor?.variant?.startsWith('normal-third-work-stress-v5/'));const d=s.source,refs=d.refs,keys=M.fields[s.id];
 return {id:s.id,selectedSourceKind:'prospective-candidate',ordinary:null,prospective:{variant:s.descriptor.variant,internalCalculationRefs:refs,candidateVisibleCitationRefs:refs,internalOnlyCalculationRefs:[],internalSourceEvidence:s.sourceEvidence,visibleSourceEvidence:s.sourceEvidence,typedReaderInputPaths:keys.map(k=>({path:Intake.key+'.'+k,digest:h(d.context[k]),sourceKind:'explicit-consented-context',reportedByReader:true})),typedEvidenceRefs:d.typedRefs,typedSourceEvidence:d.typedSourceEvidence,inventoryProjection:null,sourcePlanBinding:s.binding,typedContextBinding:d.typedContextBinding,requiredExplicitContext:Intake.key,sourceOwnerObligations:{namedOwnerTasks:d.prospectivePriorOwners,requiredTopicOwners:[],ownerRule:s.descriptor.ownerRule,additionalExactMeaningAndUniqueOwnershipReviewRequired:true,actualRunOwnershipVerified:false,archiveAuthority:false},oldLiteralSatisfied:false,visibleCitationMeaningApproved:false,actualCitationVerified:false},holdReason:null,actualDeliveryVerified:false,actualCurrentRunOwnerVerified:false};
}
module.exports=Object.freeze({candidates,graphSlot,ids});
