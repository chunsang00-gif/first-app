'use strict';
const A=require('node:assert/strict'),Eq=require('node:util').isDeepStrictEqual,Family=require('./qa-normal-backup83-current-family'),F=require('./report-facts-node'),Rows=require('./qa-normal-distinct-source-rows-v5'),Old=require('./qa-normal-distinct-plan-graph-v4'),h=Family.h;
const hold=()=>({status:'HOLD_INVALID_DISTINCT_SOURCE_REVIEW',slots:[],full35PlanEligible:false,releaseApproved:false});
function plan(input,contexts){try{
 if(!Family.plain(input)||!Family.plain(contexts))return hold();const p=F.build(input,2027);if(!Family.valid(p))return Old.plan(input,contexts);
 const old=Old.plan(input,contexts),g=Old.graph(input,contexts,old);A(old.packetBinding===h(p)&&g.slots.length===35);
 const candidates=new Map();for(const [id,d] of Object.entries(Rows.defs)){const r=Rows.row(p,id);if(!r)continue;
 const descriptor={id,variant:'normal-distinct-source-v1/'+id,consumerQuestion:r.raw.label,oldLiteralSatisfied:false,sourceType:'calculated-traditional-conditional-example-only',requiredContext:null,sourceReuseDisclosed:true,ownerRule:'Exact fresh source atoms, current live owner proof, and hypothetical reader application only.'};
 const source={refs:r.raw.basis.refs,prospectivePriorOwners:r.ownerIds.map(topicId=>({topicId,refs:d.owners[topicId],actualRunOwnershipVerified:false})),sourceRowDigest:h(r.raw),actualObservation:false,sourceReuseDisclosed:true,archiveAuthority:false};
 candidates.set(id,{id,state:'prospective-review-only',ordinary:null,descriptor,sourceEvidence:r.proof,source,binding:h({packetBinding:h(p),descriptor,source})});
 }
 const active=new Set(g.slots.filter(x=>x.selectedSourceKind!=='missing-held').map(x=>x.id));for(const id of candidates.keys())active.add(id);
 let changed=true;while(changed){changed=false;for(const [id,r] of candidates)if(r.source.prospectivePriorOwners.some(o=>!active.has(o.topicId))){active.delete(id);candidates.delete(id);changed=true}}
 const slots=old.slots.map(s=>candidates.get(s.id)??s),ordinary=g.slots.filter(s=>s.selectedSourceKind==='ordinary-eligible-only'&&!candidates.has(s.id)).length,deps={...old.prospectiveOwnerDependencyRequirements};for(const [id,r] of candidates)deps[id]=r.source.prospectivePriorOwners.map(o=>({topicId:o.topicId,prospective:slots.find(s=>s.id===o.topicId)?.state==='prospective-review-only'}));
 return {...old,registryVersion:'normal-distinct-prospective-v5-review-only',slots,ordinarySourceEligibleUpper:ordinary,prospectiveCandidateCount:active.size-ordinary,rawUniqueSourceReviewUpper:active.size,compatibleSourceReviewUpper:active.size,missingUnsupported:slots.filter(s=>!active.has(s.id)).map(s=>({id:s.id,reason:s.state})),prospectiveOwnerDependencyRequirements:deps,additionalCandidateTopicIds:[...new Set([...old.additionalCandidateTopicIds,...candidates.keys()])],allOwnerObligationsUnverified:true,actualNormalProofAvailable:false,full35PlanEligible:false,actualNormalReportCount:0};
 }catch{return hold()}}
function graph(input,contexts,p){try{
 if(!Family.plain(input)||!Family.plain(contexts)||!Family.plain(p)||!Eq(p,plan(input,contexts)))return hold();const packet=F.build(input,2027);if(!Family.valid(packet))return Old.graph(input,contexts,p);const old=Old.plan(input,contexts),g=Old.graph(input,contexts,old);
 const slots=g.slots.map(v=>{const s=p.slots.find(x=>x.id===v.id);if(!Object.hasOwn(Rows.defs,s.id)||s===undefined||s.binding===old.slots.find(x=>x.id===s.id)?.binding)return v;
 const refs=s.source.refs,e=s.sourceEvidence;
 return {id:s.id,selectedSourceKind:'prospective-candidate',ordinary:null,prospective:{variant:s.descriptor.variant,internalCalculationRefs:refs,candidateVisibleCitationRefs:refs,internalOnlyCalculationRefs:[],internalSourceEvidence:e,visibleSourceEvidence:e,typedReaderInputPaths:[],typedEvidenceRefs:[],typedSourceEvidence:[],inventoryProjection:null,sourcePlanBinding:s.binding,typedContextBinding:null,requiredExplicitContext:null,sourceOwnerObligations:{namedOwnerTasks:s.source.prospectivePriorOwners,requiredTopicOwners:[],ownerRule:s.descriptor.ownerRule,additionalExactMeaningAndUniqueOwnershipReviewRequired:true,actualRunOwnershipVerified:false,archiveAuthority:false},oldLiteralSatisfied:false,visibleCitationMeaningApproved:false,actualCitationVerified:false},holdReason:null,actualDeliveryVerified:false,actualCurrentRunOwnerVerified:false};
 });A(slots.length===35&&slots.filter(x=>x.selectedSourceKind!=='missing-held').length===p.compatibleSourceReviewUpper);
 return {...g,kind:'normal-distinct-prospective-graph-v5-review-only',planBinding:h(p),slots,sourceReviewUpper:p.compatibleSourceReviewUpper,conditionalShapeComplete:false,full35PlanEligible:false};
 }catch{return hold()}}
function verifyPlan(input,c,p){return Family.plain(p)&&p.status==='HOLD_NO_AUTHENTICATED_NORMAL_RUN'&&Eq(p,plan(input,c))}
function verifyGraph(input,c,p,g){return Family.plain(g)&&g.slots?.length===35&&Eq(g,graph(input,c,p))}
module.exports=Object.freeze({plan,graph,verifyPlan,verifyGraph});
