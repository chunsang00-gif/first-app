'use strict';const A=require('assert/strict'),eq=require('util').isDeepStrictEqual,E=require('./report-annual-offline-run-engine'),X=require('./qa-secondary-stress-criterion-local'),W=require('./qa-stress62-source-local'),L=require('./report-source-ledger'),runStates=new WeakMap(),coverageRecords=new WeakMap(),KIND='offline-stress62-single-criterion-structural-v1',FLAG='qaStress62CurrentRunV1',CTX=W.CTX,CH='stress',groups0=[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027'],['year_2027_career']],groups=[...groups0,[CH]];
const contextRow=W.rows,lane={flag:X.FLAG,chapter:CH,context:c=>c,contextRow:(p,c,s)=>W.before(p,s,c)?.r,prepare:X.prepare,installMarker:X.installCompositeMarker,getMarker:X.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&eq(q.requestedSections,[CH]),requirePriorSections:true,verifyOwnership:(p,s,c)=>!!W.before(p,s,c)};
function extendPlan(c,g,b,p,ctx){A(contextRow(p,ctx)&&eq(g,groups0)&&!c.plannedIds.includes(CH)&&c.omitted.some(x=>x.id===CH&&x.reason==='no-specific-buyer-stress-question'),'STRESS62_GROUPS');const planned=require('./report-quality-node').IDS.filter(x=>c.plannedIds.includes(x)||x===CH);return {coverage:{...c,plannedIds:planned,groups:[...c.groups,[CH]],omitted:c.omitted.filter(x=>x.id!==CH)},groups}}
function blueprintThrough(s,i){return i>=6?X.compositePlan(s.packet,s.plan,s.context):s.plan}function verifyFinal(p,ss,c){return !!W.verify(p,ss,c)}
const composite={laneAt:(s,i)=>i===6?lane:null,validateGroups:g=>eq(g,groups),blueprintThrough,verifyFinal,installSynthesis:(q,cap)=>A(E.consumeComposite(cap,q,'qa-composite-synthesis').owner)};
// Exact existing 1962 ordinary relation adapter; current engine independently
// verifies its deterministic transition, no caller-authored checkpoint.
function approvedTransition(packet,prompt,sections){
 if(!eq(prompt.requestedSections,['relationship']))return sections;
 A(eq(sections.map(s=>s.id),['relationship']),'STRESS62_ADAPTER_SCOPE');
 const s=sections[0],roles=new Map(require('./report-fact-bindings').build(packet).map(x=>[x.id,x.tenGod])),paths=L.usedPaths(s,'closeness');
 if(!eq(paths,['natal.day.hidden.壬','natal.day.hidden.甲'])||roles.get(paths[0])!=='상관'||roles.get(paths[1])!=='정재')return sections;
 const before=structuredClone(s),changed=require('./report-paid-concrete-readings').edit(s,roles,prompt.paidNativeRelationshipPairReader===true?prompt:null);
 A(eq(changed,['closeness'])&&eq(s.evidence,before.evidence)&&eq(s.bodyTopics,before.bodyTopics)&&eq(s.bodyLabels,before.bodyLabels)&&eq(s.body.slice(1),before.body.slice(1)),'STRESS62_ADAPTER_DRIFT');return sections;
}
const engine=E.createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,errorPrefix:'QA_STRESS62_',contextRow,extendPlan,canonicalOrder:true,approvedTransition,composite});
const markChapter=ids=>eq(ids,[CH])?CH:null;
function reusedBeforeCombined(s,token,ids,blueprint,prior,p){const v=runStates.get(s);A(v?.open&&v.token===token&&eq(p,s.packet)&&eq(blueprint,blueprintThrough(s,v.batches.length-1)));const sections=v.batches.flatMap(b=>b.sections),exp=sections.map(x=>({id:x.id,keyJudgment:x.keyJudgment,bodyLabels:x.bodyLabels,bodyTopics:x.bodyTopics,topicConclusions:x.body.slice(),evidence:x.evidence.slice()}));A(eq(prior,exp));return L.reusedBefore(ids,blueprint,prior,p)}
function admission(c,p,r){if(!engine.coverageProof(c,p,r))return null;const e=coverageRecords.get(c);A(e&&runStates.get(e.owner)?.open);const a=W.verify(p,r.sections,e.owner.context);A(a&&a.actualSameRunOwnershipVerified===false);return {...a,actualSameRunOwnershipVerified:true}}
module.exports={...engine,KIND,FLAG,CTX,contextRow,markChapter,reusedBeforeCombined,datedContext:()=>false,verifyFinal,admission};
