'use strict';
// Composable current source plan overlay; every base slot is preserved.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),Plain=require('./qa-normal-backup83-current-family').plain,h=require('./qa-normal-backup83-current-family').h,Base=require('./qa-third-work-prospective-v4'),M=require('./qa-third-work-annual-source-v5');
const invalid=()=>({status:'HOLD_INVALID_WORK_ANNUAL_PLAN',slots:[]});
function wrap(Old){
 function plan(input,ctx){try{if(!Plain(input)||!Plain(ctx))return invalid();
 const old=Old.plan(input,ctx),g=Old.graph(input,ctx,old),p=F.build(input,2027);if(g.slots.length!==35||old.slots.length!==35)return invalid();
 const map=new Map();for(const id of M.ids){
  const r=M.row(p,id);if(!r||g.slots.find(x=>x.id===id)?.selectedSourceKind!=='missing-held'||r.owners.some(o=>g.slots.find(s=>s.id===o.topicId)?.selectedSourceKind==='missing-held'))continue;
  const descriptor={id,variant:'normal-third-work-annual-v5/'+id,consumerQuestion:M.defs[id].question,oldLiteralSatisfied:false,sourceType:'current-calculated-conditional-alternate-reader-question-only',requiredContext:null,sourceReuseDisclosed:true,ownerRule:'Fresh exact canonical chart and current declared prior owner source sets; distinct question; no actual prediction.'};
  const source={refs:r.raw.basis.refs,prospectivePriorOwners:r.owners,sourceRowDigest:h(r.raw),sourceDetailsDigest:h(r.details),actualObservation:false,sourceReuseDisclosed:true,archiveAuthority:false},binding=h({packetBinding:h(p),descriptor,source});
  map.set(id,{id,state:'prospective-review-only',ordinary:null,descriptor,sourceEvidence:r.proof,source,binding});
 }
 if(!map.size)return old;
 const slots=old.slots.map(s=>map.get(s.id)??s),upper=g.sourceReviewUpper+map.size,deps={...old.prospectiveOwnerDependencyRequirements};for(const [id,r] of map)deps[id]=r.source.prospectivePriorOwners.map(o=>({topicId:o.topicId,prospective:slots.find(s=>s.id===o.topicId)?.state==='prospective-review-only'}));
 return {...old,registryVersion:'normal-third-work-annual-source-review-v5',slots,prospectiveCandidateCount:upper-old.ordinarySourceEligibleUpper,rawUniqueSourceReviewUpper:upper,compatibleSourceReviewUpper:upper,missingUnsupported:old.missingUnsupported.filter(s=>!map.has(s.id)),prospectiveOwnerDependencyRequirements:deps,additionalCandidateTopicIds:[...new Set([...old.additionalCandidateTopicIds,...map.keys()])],full35PlanEligible:false,actualNormalProofAvailable:false,allOwnerObligationsUnverified:true,actualNormalReportCount:0};
 }catch{return invalid()}}
 function graph(input,ctx,p){try{if(!Plain(input)||!Plain(ctx)||!Plain(p)||!eq(p,plan(input,ctx)))return invalid();const old=Old.plan(input,ctx),g=Old.graph(input,ctx,old);if(p.registryVersion!=='normal-third-work-annual-source-review-v5')return g;
 const slots=g.slots.map(v=>{const s=p.slots.find(x=>x.id===v.id);if(!s.descriptor?.variant?.startsWith('normal-third-work-annual-v5/'))return v;const refs=s.source.refs,e=s.sourceEvidence;
 return {id:s.id,selectedSourceKind:'prospective-candidate',ordinary:null,prospective:{variant:s.descriptor.variant,internalCalculationRefs:refs,candidateVisibleCitationRefs:refs,internalOnlyCalculationRefs:[],internalSourceEvidence:e,visibleSourceEvidence:e,typedReaderInputPaths:[],typedEvidenceRefs:[],typedSourceEvidence:[],inventoryProjection:null,sourcePlanBinding:s.binding,typedContextBinding:null,requiredExplicitContext:null,sourceOwnerObligations:{namedOwnerTasks:s.source.prospectivePriorOwners,requiredTopicOwners:[],ownerRule:s.descriptor.ownerRule,additionalExactMeaningAndUniqueOwnershipReviewRequired:true,actualRunOwnershipVerified:false,archiveAuthority:false},oldLiteralSatisfied:false,visibleCitationMeaningApproved:false,actualCitationVerified:false},holdReason:null,actualDeliveryVerified:false,actualCurrentRunOwnerVerified:false};});
 A(slots.length===35&&slots.filter(x=>x.selectedSourceKind!=='missing-held').length===p.compatibleSourceReviewUpper);return {...g,kind:'normal-third-work-annual-source-graph-v5-review-only',slots,planBinding:h(p),sourceReviewUpper:p.compatibleSourceReviewUpper,conditionalShapeComplete:false,full35PlanEligible:false};
 }catch{return invalid()}}
 function verifyPlan(i,c,p){return Plain(p)&&p.status==='HOLD_NO_AUTHENTICATED_NORMAL_RUN'&&eq(p,plan(i,c))}
 function verifyGraph(i,c,p,g){return Plain(g)&&g.slots?.length===35&&eq(g,graph(i,c,p))}
 return Object.freeze({plan,graph,verifyPlan,verifyGraph});
}
module.exports=Object.freeze({...wrap(Base),wrap});
