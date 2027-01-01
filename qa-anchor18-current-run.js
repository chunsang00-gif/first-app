'use strict';
// One same-run development state for independently proven alternate MBTI and annual
// career lanes. No archive authority, no caller-supplied decoded body, no real provider.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,L=require('./report-source-ledger'),Q=require('./report-quality-node'),G=require('./report-analysis-guidance'),M=require('./qa-mbti-late-added-local'),C=require('./qa-annual-opposite-career-local'),N=require('./qa-anchor18-negative-canonical'),oldEngine=require('./qa-1983-mbti-annual-composite'),AR=require('./qa-annual-relation-action-local');
const runStates=new WeakMap(),coverageRecords=new WeakMap(),FLAG='qaAnchor18CompositeRunV1',KIND='offline-anchor1983-verified-negative-annual-structural-v1';
const KIND19='offline-anchor1983-verified-negative-annual-relation-conditions-v2';
const KIND20='offline-anchor1983-annual-role-inventory-structural-v3';
function impact20(c){return Object.getOwnPropertyDescriptor(c||{},'kind')?.value==='anchor1983-verified-negative-relation-impact-development-v3'}
function relation19(c){return impact20(c)||Object.getOwnPropertyDescriptor(c||{},'kind')?.value==='anchor1983-verified-negative-relation-conditions-development-v2'}
function clean19(s,c){return relation19(c)?s.map(x=>x.id===AR.CH&&x.bodyTopics.includes('action')?AR.stripAction(x):x):s}
const baseGroups=[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027','year_2027_money'],['year_2027_relationship']],groups=[...baseGroups,['year_2027_career']];
function contextRow(p,c){
 if(!c||Object.getPrototypeOf(c)!==Object.prototype||Reflect.ownKeys(c).length!==(relation19(c)?5:4)||!['kind','mbti','annual','negative',...(relation19(c)?['relationAction']:[])].every(k=>{const d=Object.getOwnPropertyDescriptor(c,k);return d?.enumerable&&Object.hasOwn(d,'value')})||(!relation19(c)&&c.kind!=='anchor1983-verified-negative-development-v1')||c.negative!==(impact20(c)?N.IM_CTX:'verified-negative-source-no-typed-context-v1')||!require('./qa-anchor18-negative-source').graph(p))return null;
 const mbti=M.textRow(p,c.mbti),annual=C.makeRow(p,c.annual);return mbti&&annual&&(!relation19(c)||AR.contextRow(p,c.relationAction))?{mbti,annual,negative:c.negative}:null;
}
const stripNegative=s=>s.map(N.stripSection);const strip=s=>stripNegative(s).map(x=>x.id===M.ID?M.stripDifference(x):x);
function mbtiOwned(p,s,c){return M.verifyRow(p,s.find(x=>x.id===M.ID),M.textRow(p,c.mbti));}
function beforeMbti(p,s,c){return !!M.source(p)&&s.length===1&&s[0].id==='saju_core'&&!s[0].bodyTopics.some(t=>L.usedPaths(s[0],t).includes(M.REFS[0]))&&Q.verifyEvidenceAgainstFacts({sections:s},p).errors.length===0;}
function annualOwned(p,s,c){return mbtiOwned(p,s,c)&&C.verifyOwnership(p,strip(clean19(s,c)).map(x=>impact20(c)?N.stripImpact(x):x));}
function verifyFinal(p,s,c){if(impact20(c))return s.length===9&&s.reduce((n,x)=>n+x.bodyTopics.length,0)===20&&!!N.verifyImpact(p,s)&&verifyFinal(p,s.map(N.stripImpact),{...c,kind:'anchor1983-verified-negative-relation-conditions-development-v2',negative:'verified-negative-source-no-typed-context-v1'});if(relation19(c))return s.length===9&&s.reduce((n,x)=>n+x.bodyTopics.length,0)===19&&!!AR.verifyDelivered(p,s,c.relationAction)&&verifyFinal(p,clean19(s,c),{...c,kind:'anchor1983-verified-negative-development-v1'});return s.length===9&&s.reduce((n,x)=>n+x.bodyTopics.length,0)===18&&N.verifyDelivered(p,s,c.negative)&&oldEngine.verifyFinal(p,stripNegative(s),{kind:'anchor1983-mbti-annual-development-v1',mbti:c.mbti,annual:c.annual});}
const lanes={
 1:{flag:M.FLAG,chapter:M.ID,context:c=>c.mbti,contextRow:M.textRow,prepare:M.prepare,installMarker:M.installCompositeMarker,getMarker:M.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&eq(q.requestedSections,[M.ID])&&q.paidNativeMbtiDifferenceOmission===true&&q.paidNativeMbtiComparisonReader===true,verifyOwnership:beforeMbti},
 4:{flag:N.RUN,chapter:N.CH,context:c=>c.negative,contextRow:N.runRows,prepare:N.prepare,installMarker:N.installCompositeMarker,getMarker:N.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&eq(q.requestedSections,[N.CH,'year_2027_money']),verifyOwnership:(p,s,c)=>!!N.runRows(p,c.negative,s),requirePriorSections:true},
 6:{flag:C.FLAG,chapter:C.CH,context:c=>c.annual,contextRow:C.makeRow,prepare:C.prepare,installMarker:C.installCompositeMarker,getMarker:C.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&eq(q.requestedSections,[C.CH])&&!('paidNativeAnnualDomainReader'in q),verifyOwnership:annualOwned}
};
const relationLane={flag:AR.FLAG,chapter:AR.CH,context:c=>c.relationAction,contextRow:AR.currentBefore,prepare:AR.prepare,installMarker:AR.installCompositeMarker,getMarker:AR.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&eq(q.requestedSections,[AR.CH]),requirePriorSections:true,verifyOwnership:(p,s,c)=>!!AR.currentBefore(p,c.relationAction,s)&&mbtiOwned(p,s,c)};
function blueprintThrough(s,index){let b=s.plan;if(index>=1)b={...b,[M.ID]:G.preflight(s.packet)[M.ID]};if(index>=4)b=N.compositePlan(s.packet,b,s.context.negative);if(index>=5&&relation19(s.context))b=AR.compositePlan(s.packet,b,s.context.relationAction);if(index>=6)b=C.compositePlan(s.packet,b,s.context.annual);return b;}
function extendPlan(c,actual,b,p){A(eq(actual,baseGroups)&&c.plannedIds.includes(M.ID)&&c.plannedIds.includes('year_2027_money')&&!c.plannedIds.includes(C.CH)&&c.omitted.some(x=>x.id===C.CH));return {coverage:{...c,plannedIds:Q.IDS.filter(id=>c.plannedIds.includes(id)||id===C.CH),groups:[...c.groups,[C.CH]],omitted:c.omitted.filter(x=>x.id!==C.CH)},groups};}
const composite={laneAt:(s,index)=>index===5&&relation19(s.context)?relationLane:lanes[index],validateGroups:g=>eq(g,groups),blueprintThrough,verifyFinal};
const engine=require('./report-annual-offline-run-engine').createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,errorPrefix:'QA_ANCHOR18_COMPOSITE_',contextRow,extendPlan,canonicalOrder:true,composite});
function markChapter(ids,c){if(relation19(c)&&eq(ids,[AR.CH]))return AR.CH;const k=Object.keys(lanes).find(i=>eq(ids,groups[i]));return k===undefined?null:lanes[k].chapter;}
function reusedBeforeCombined(s,token,ids,blueprint,prior,packet){
 const v=runStates.get(s);A(v?.open&&v.token===token&&eq(packet,s.packet)&&eq(blueprint,blueprintThrough(s,v.batches.length-1)),'QA_ANCHOR18_COMPOSITE_REUSE_SCOPE');
 if(v.batches.length<=1)return L.reusedBefore(ids,s.plan,prior,packet);
 const secs=v.batches.flatMap(x=>x.sections),expected=secs.map(x=>({id:x.id,keyJudgment:x.keyJudgment,bodyLabels:x.bodyLabels,bodyTopics:x.bodyTopics,topicConclusions:x.body.slice(),evidence:x.evidence.slice()}));
 A(eq(prior,expected)&&mbtiOwned(packet,secs,s.context),'QA_ANCHOR18_COMPOSITE_REUSE_OWNER');
 const existing=L.reusedBefore(ids,s.plan,prior,packet),W=require('./report-generation-request'),compiled=W.compile({stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{editorialBlueprint:s.plan}}),needed=new Set(ids.flatMap(id=>Object.entries(compiled.task.chapters[id].topics).flatMap(([t,x])=>[...W.allowedRefs(compiled,x,id,t)]))),m=secs.find(x=>x.id===M.ID),i=m.bodyTopics.indexOf('difference');
 if(v.batches.length>4)A(![...Object.values(require('./qa-anchor18-negative-source').REFS).flat()].some(r=>needed.has(r)),'ANCHOR18_NEW_SOURCE_REUSE_NOT_ALLOWED');return [...existing,...M.REFS.filter(ref=>needed.has(ref)).map(path=>({path,chapter:M.ID,topic:'difference',previousConclusion:L.priorConclusion(m,i)}))];
}
function relationCoverageProof(coverage,packet,report){const v=coverageRecords.get(coverage),state=v&&runStates.get(v.owner);if(!state?.open||!relation19(v.owner.context))return null;A(engine.coverageProof(coverage,packet,report));const r=AR.verifyDelivered(packet,report.sections,v.owner.context.relationAction);A(r);return r;}
function impactCoverageProof(coverage,packet,report){const v=coverageRecords.get(coverage),state=v&&runStates.get(v.owner);if(!state?.open||!impact20(v.owner.context))return null;A(engine.coverageProof(coverage,packet,report));const r=N.verifyImpact(packet,report.sections);A(r);return r;}
module.exports={...engine,KIND19,KIND20,impact20,impactCoverageProof,relation19,relationCoverageProof,FLAG,KIND,contextRow,markChapter,reusedBeforeCombined,verifyFinal,strip,stripNegative};
