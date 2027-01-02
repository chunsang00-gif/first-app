'use strict';
// Modular candidate builder and graph materializer; alternate topics only.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),Plain=require('./qa-normal-backup83-current-family').plain,h=require('./qa-normal-backup83-current-family').h,Old=require('./qa-third-work-prospective-v4'),M=require('./qa-third-work-money-source-v5'),Intake=require('./qa-third-work-money-intake-v5');
const keys=['scope',...Intake.moneyKeys],prefix='reader_context.full35.'+Intake.moneyKey+'.',ids=M.ids,variantRoot='normal-third-work-money-v5/';
const strip=ctx=>Object.fromEntries(Object.entries(ctx).filter(([k])=>k!==Intake.moneyKey));
function candidates(p,ctx,g){try{
 if(!M.valid(p)||!Plain(ctx)||!Plain(g)||g.slots.length!==35)return [];
 const map=new Map();
 for(const id of ids){
 if(g.slots.find(x=>x.id===id)?.selectedSourceKind!=='missing-held')continue;
 const r=M.source(p,id,ctx,g);if(!r)continue;
 const action=id===ids[2];if(action&&!map.has(ids[1]))continue;
 const owners=action?[{topicId:ids[1],refs:['annual.hidden.乙'],sourcePlanBinding:map.get(ids[1]).binding,actualRunOwnershipVerified:false}]:r.owners;
 if(owners.some(o=>!map.has(o.topicId)&&g.slots.find(x=>x.id===o.topicId)?.selectedSourceKind!=='ordinary-eligible-only'))continue;
 const d=action?ctx[Intake.moneyKey]:null,tq=d?keys.map(k=>({ref:prefix+k,digest:h(d[k]),sourceKind:'reader-self-report-only'})):[];
 const source={refs:r.raw.basis.refs.slice(),typedRefs:tq.map(x=>x.ref),typedSourceEvidence:tq,...(d?{context:structuredClone(d),typedContextBinding:h(d),contextIsDirectInput:true,arithmetic:r.arithmetic}:{}),prospectivePriorOwners:owners,sourceRowDigest:h(r.raw),sourceProof:r.proof,actualObservation:false,archiveAuthority:false};
 const descriptor={id,variant:variantRoot+id,consumerQuestion:r.raw.label,oldLiteralSatisfied:false,sourceType:action?'reader-self-report-only':'calculated-traditional-conditional-example-only',requiredContext:action?Intake.moneyKey:null,sourceReuseDisclosed:true,ownerRule:action?'Current exact annual money position-comparison owner and separately consented planned expense, no observed transaction.':'Current exact native owner task, body, refs; traditional method-negative or same category position distinction only; no forecast or loss.'};
 map.set(id,{id,state:'prospective-review-only',ordinary:null,descriptor,sourceEvidence:M.ev(p,r.raw.basis.refs),typedSourceEvidence:tq,source,binding:h({packetBinding:h(p),descriptor,source})});
 }return [...map.values()];
 }catch{return []}}
function graphSlot(s){const d=s.source,refs=d.refs,action=s.id===ids[2];return {id:s.id,selectedSourceKind:'prospective-candidate',ordinary:null,prospective:{variant:s.descriptor.variant,internalCalculationRefs:refs,candidateVisibleCitationRefs:refs,internalOnlyCalculationRefs:[],internalSourceEvidence:s.sourceEvidence,visibleSourceEvidence:s.sourceEvidence,typedReaderInputPaths:action?keys.map(k=>({path:Intake.moneyKey+'.'+k,digest:h(d.context[k]),sourceKind:'explicit-consented-context',reportedByReader:true})):[],typedEvidenceRefs:d.typedRefs,typedSourceEvidence:d.typedSourceEvidence,inventoryProjection:null,sourcePlanBinding:s.binding,typedContextBinding:d.typedContextBinding??null,requiredExplicitContext:action?Intake.moneyKey:null,sourceOwnerObligations:{namedOwnerTasks:d.prospectivePriorOwners,requiredTopicOwners:[],ownerRule:s.descriptor.ownerRule,additionalExactMeaningAndUniqueOwnershipReviewRequired:true,actualRunOwnershipVerified:false,archiveAuthority:false},oldLiteralSatisfied:false,visibleCitationMeaningApproved:false,actualCitationVerified:false},holdReason:null,actualDeliveryVerified:false,actualCurrentRunOwnerVerified:false};}
function plan(input,ctx){try{
 if(!Plain(input)||!Plain(ctx))throw Error('BAD_MONEY_PLAN');
 const p=F.build(input,2027),old=Old.plan(input,strip(ctx)),g=Old.graph(input,strip(ctx),old),rows=candidates(p,ctx,g);if(!rows.length)return old;
 const m=new Map(rows.map(x=>[x.id,x])),slots=old.slots.map(x=>m.get(x.id)??x),upper=g.sourceReviewUpper+m.size,deps={...old.prospectiveOwnerDependencyRequirements};
 for(const [id,r] of m)deps[id]=r.source.prospectivePriorOwners.map(o=>({topicId:o.topicId,prospective:m.has(o.topicId)}));
 return {...old,registryVersion:'normal-third-work-money-source-review-v5',slots,prospectiveCandidateCount:upper-old.ordinarySourceEligibleUpper,rawUniqueSourceReviewUpper:upper,compatibleSourceReviewUpper:upper,missingUnsupported:old.missingUnsupported.filter(s=>!m.has(s.id)),prospectiveOwnerDependencyRequirements:deps,additionalCandidateTopicIds:[...new Set([...old.additionalCandidateTopicIds,...m.keys()])],full35PlanEligible:false,actualNormalProofAvailable:false,allOwnerObligationsUnverified:true,actualNormalReportCount:0};
 }catch{return{status:'HOLD_INVALID_WORK_MONEY_PLAN',slots:[]}}}
function graph(input,ctx,p){try{
 if(!Plain(input)||!Plain(ctx)||!Plain(p)||!eq(p,plan(input,ctx)))throw Error('WORK_MONEY_PLAN_DRIFT');if(p.registryVersion!=='normal-third-work-money-source-review-v5')return Old.graph(input,strip(ctx),p);
 const old=Old.plan(input,strip(ctx)),g=Old.graph(input,strip(ctx),old),slots=g.slots.map(v=>{const s=p.slots.find(x=>x.id===v.id);return s.descriptor?.variant?.startsWith(variantRoot)?graphSlot(s):v;});
 A(slots.length===35&&slots.filter(x=>x.selectedSourceKind!=='missing-held').length===p.compatibleSourceReviewUpper);
 return {...g,kind:'normal-third-work-money-source-graph-v5-review-only',slots,planBinding:h(p),sourceReviewUpper:p.compatibleSourceReviewUpper,conditionalShapeComplete:false,full35PlanEligible:false};
 }catch{return{status:'HOLD_INVALID_WORK_MONEY_GRAPH',slots:[]}}}
function verifyPlan(i,c,p){return Plain(p)&&p.status==='HOLD_NO_AUTHENTICATED_NORMAL_RUN'&&eq(p,plan(i,c))}
function verifyGraph(i,c,p,g){return Plain(g)&&g.slots?.length===35&&eq(g,graph(i,c,p))}
module.exports=Object.freeze({plan,graph,verifyPlan,verifyGraph,candidates,graphSlot,variantRoot});
