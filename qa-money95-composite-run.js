'use strict';
// QA-only: one private canonical run state, three immutable source-bound lanes.
// No caller-provided decoded sections, archive or public marker authority.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,L=require('./report-source-ledger'),Q=require('./report-quality-node'),R=require('./qa-money-overlap-risk-local'),RP=require('./qa-money-overlap-risk-proof'),S=require('./qa-secondary-stress-criterion-local'),D=require('./qa-decision-evidence-stage-local'),DP=require('./qa-decision-evidence-stage-proof');
const runStates=new WeakMap(),coverageRecords=new WeakMap(),FLAG='qaMoney95CompositeOfflineV1',KIND='offline-combined-money95-structural-v1',baseGroups=[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027'],['year_2027_career']],groups=[...baseGroups,['stress'],['decision']];
function contextRow(p,c){if(!c||Object.getPrototypeOf(c)!==Object.prototype||Reflect.ownKeys(c).length!==4||!['kind','risk','stress','decision'].every(k=>{let d=Object.getOwnPropertyDescriptor(c,k);return d?.enumerable&&Object.hasOwn(d,'value')})||!['money95-three-context-development-v1','money95-three-context-development-sf-v2'].includes(c.kind))return null;
 if(c.kind==='money95-three-context-development-sf-v2'&&p.person?.mbti!=='ISFP')return null;
 const risk=R.textRow(p,c.risk),stress=S.makeRows(p,c.stress),decision=D.compositeTextRow(p,c.decision);return risk&&stress&&decision?{risk,stress,decision}:null}
function stripRisk(sections){const copy=structuredClone(sections),m=copy.find(s=>s.id==='money'),i=m?.bodyTopics?.indexOf('risk')??-1;if(i<0)return null;for(const k of ['body','bodyTopics','bodyLabels','evidence'])m[k].splice(i,1);return copy}
function riskOwned(p,sections,c){return RP.verifyFinalRows(p,sections,R.textRow(p,c.risk))}
// Additional two rows are existing self-reported S/F canonical readers,
// not independently paid natal evidence. Verify them against freshly
// compiled exact source and strip ONLY for the original 14-row stress proof.
function sfBase(p,sections,c){
 if(c.kind!=='money95-three-context-development-sf-v2')return sections;
 if(!Array.isArray(sections)||p.person?.mbti!=='ISFP')return null;
 const copy=structuredClone(sections),sec=copy.find(x=>x.id==='mbti_contradiction');
 if(!eq(sec?.bodyTopics,['agreement','information','judgment','energy','planning']))return null;
 const G=require('./report-analysis-guidance'),W=require('./report-generation-request'),MB=require('./report-paid-mbti-information-judgment-reader'),M=require('./report-native-mbti-difference-omission'),plan=M.ordinaryPlan(p,G.preflight(p));
 const q={stage:'body',facts:p,requestedSections:['mbti_contradiction'],analysisGuidance:{...G.forRequest(['mbti_contradiction'],p.person.mbti),editorialBlueprint:{mbti_contradiction:plan.mbti_contradiction}}},compiled=W.compile(q);
 for(const t of ['information','judgment']){
  const reader=MB.build(p,compiled.task.chapters.mbti_contradiction.topics[t],compiled.source,t),i=sec.bodyTopics.indexOf(t);
  if(!reader||reader.additionalPaidTopic!==false||reader.independentPaidValueApproved!==false||reader.natalEvidenceUsed!==false||reader.actualBehaviorObserved!==false||sec.body[i]!==reader.text||sec.bodyLabels[i]!==reader.label||!eq(L.usedPaths(sec,t),['person.mbti'])||!eq(sec.evidence.filter(e=>e.startsWith(t+': ')),[t+': person.mbti / 해석: '+reader.interpretation+' / 조건: '+reader.condition+' / 한계: '+reader.limit]))return null;
  for(const k of ['bodyTopics','bodyLabels','body','evidence'])sec[k].splice(i,1);
 }
 return copy;
}
function stressOwned(p,sections,c){const clean=sfBase(p,stripRisk(sections.filter(s=>s.id!=='stress'&&s.id!=='decision')),c);return !!clean&&S.verifyOwnership(p,clean)&&S.verifyDelivered(p,sections.find(s=>s.id==='stress'),S.makeRows(p,c.stress))}
function decisionOwned(p,sections,c){const s=sections.find(x=>x.id==='decision'),r=D.compositeTextRow(p,c.decision);return s&&eq(s.bodyTopics,['approach'])&&['title','keyJudgment','mood'].every(k=>s[k]===D.HEADER[k])&&DP.exactRow(p,s,'approach',r)}
function verifyFinal(p,sections,c){const base=sections.filter(x=>x.id!=='stress'&&x.id!=='decision'),old=sfBase(p,stripRisk(base),c);return Array.isArray(old)&&old.reduce((n,s)=>n+s.bodyTopics.length,0)===14&&sections.reduce((n,s)=>n+s.bodyTopics.length,0)===(c.kind==='money95-three-context-development-sf-v2'?20:18)&&riskOwned(p,sections,c)&&stressOwned(p,sections,c)&&DP.verifyPriorRows(p,sections.filter(s=>s.id!=='decision'))&&decisionOwned(p,sections,c)&&Q.verifyEvidenceAgainstFacts({sections},p).errors.length===0}
function lane(M,chapter,key,verifyOwnership,contextRow){return {flag:M.FLAG,chapter,context:c=>c[key],contextRow,prepare:M.prepare,installMarker:M.installCompositeMarker,getMarker:M.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&q.requestedSections.includes(chapter),verifyOwnership}}
const lanes={
 2:lane(R,'money','risk',(p,s,c)=>RP.verifyPriorRows(p,s),R.textRow),
 6:lane(S,'stress','stress',(p,s,c)=>{const clean=sfBase(p,stripRisk(s),c);return !!clean&&riskOwned(p,s,c)&&S.verifyOwnership(p,clean)},S.makeRows),
 7:lane(D,'decision','decision',(p,s,c)=>riskOwned(p,s,c)&&stressOwned(p,s,c)&&DP.verifyPriorRows(p,s),D.compositeTextRow)
};
function blueprintThrough(s,index){let p=s.plan;if(index>=2)p=R.compositePlan(s.packet,p,s.context.risk);if(index>=6)p=S.compositePlan(s.packet,p,s.context.stress);if(index>=7)p=D.compositePlan(s.packet,p,s.context.decision);return p}
function extendPlan(c,actual,plan,p){A(eq(actual,baseGroups)&&!c.plannedIds.includes('stress')&&!c.plannedIds.includes('decision')&&c.omitted.some(x=>x.id==='stress'&&x.reason==='no-specific-buyer-stress-question')&&c.omitted.some(x=>x.id==='decision'));const ids=Q.IDS.filter(id=>c.plannedIds.includes(id)||['stress','decision'].includes(id));return {coverage:{...c,plannedIds:ids,groups:[...c.groups,['stress'],['decision']],omitted:c.omitted.filter(x=>!['stress','decision'].includes(x.id))},groups}}
const composite={laneAt:(s,index)=>lanes[index],validateGroups:g=>eq(g,groups),blueprintThrough,verifyFinal,installSynthesis:D.installCompositeSynthesis};
const engine=require('./report-annual-offline-run-engine').createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,errorPrefix:'QA_MONEY95_COMPOSITE_',contextRow,extendPlan,canonicalOrder:true,composite});
function markChapter(ids){const l=Object.keys(lanes).find(k=>eq(ids,groups[k]));return l===undefined?null:lanes[l].chapter}
function reusedBeforeCombined(s,token,ids,blueprint,prior,packet){
 const v=runStates.get(s);A(v?.open&&v.token===token&&eq(packet,s.packet)&&eq(blueprint,blueprintThrough(s,v.batches.length-1)),'QA_MONEY95_COMPOSITE_REUSE_SCOPE');
 if(v.batches.length<=2)return L.reusedBefore(ids,s.plan,prior,packet);
 const accepted=v.batches.flatMap(x=>x.sections),expected=accepted.map(x=>({id:x.id,keyJudgment:x.keyJudgment,bodyLabels:x.bodyLabels,bodyTopics:x.bodyTopics,topicConclusions:x.body.slice(),evidence:x.evidence.slice()}));
 A(eq(prior,expected)&&riskOwned(packet,accepted,s.context),'QA_MONEY95_COMPOSITE_REUSE_OWNER');
 const existing=L.reusedBefore(ids,s.plan,prior,packet),W=require('./report-generation-request'),compiled=W.compile({stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{editorialBlueprint:s.plan}}),needed=new Set(ids.flatMap(id=>Object.entries(compiled.task.chapters[id].topics).flatMap(([t,x])=>[...W.allowedRefs(compiled,x,id,t)]))),m=accepted.find(x=>x.id==='money'),i=m.bodyTopics.indexOf('risk');
 return [...existing,...RP.REFS.filter(ref=>needed.has(ref)).map(path=>({path,chapter:'money',topic:'risk',previousConclusion:L.priorConclusion(m,i)}))];
}
function localRaw(q){if(q[S.FLAG]===true)return S.rawLocal(q);if(q[D.FLAG]===true)return D.rawCompositeLocal(q);return null}
module.exports={...engine,FLAG,KIND,contextRow,markChapter,reusedBeforeCombined,localRaw,verifyFinal,stripRisk,sfBase};
