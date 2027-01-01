'use strict';
// QA-only: one private canonical run state, three immutable source-bound lanes.
// No caller-provided decoded sections, archive or public marker authority.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,L=require('./report-source-ledger'),Q=require('./report-quality-node'),R=require('./qa-money-overlap-risk-local'),RP=require('./qa-money-overlap-risk-proof'),S=require('./qa-secondary-stress-criterion-local'),D=require('./qa-decision-evidence-stage-local'),DP=require('./qa-decision-evidence-stage-proof');
const runStates=new WeakMap(),coverageRecords=new WeakMap(),FLAG='qaMoney95CompositeOfflineV1',KIND='offline-combined-money95-structural-v1',baseGroups=[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027'],['year_2027_career']],groups=[...baseGroups,['stress'],['decision']];
const HISTORY_KIND='money95-four-context-development-sf-history-v3',HISTORY_RECEIPT='offline-combined-money95-history-structural-v1';
const AM=require('./qa-annual-money-transaction-local'),ANNUAL_KIND='money95-five-context-development-sf-history-annual-v4',ANNUAL_RECEIPT='offline-combined-money95-history-annual-money-structural-v1',annualGroups=[...groups,['year_2027_money']];
const I=require('./qa-integrated-duration-local'),INTEGRATED_KIND='money95-five-context-development-sf-history-integrated-v4',INTEGRATED_RECEIPT='offline-combined-money95-history-integrated-duration-structural-v1',BOTH_KIND='money95-six-context-development-sf-history-annual-integrated-v5',BOTH_RECEIPT='offline-combined-money95-history-annual-money-integrated-duration-structural-v1',integratedGroups=[...groups,['integrated_judgment']],bothGroups=[...annualGroups,['integrated_judgment']];
function integratedContext(c){const d=c&&Object.getOwnPropertyDescriptor(c,'kind');return !!d&&Object.hasOwn(d,'value')&&[INTEGRATED_KIND,BOTH_KIND].includes(d.value)}
function annualContext(c){const d=c&&Object.getOwnPropertyDescriptor(c,'kind');return !!d&&Object.hasOwn(d,'value')&&[ANNUAL_KIND,BOTH_KIND].includes(d.value);}
function historyContext(c){const d=c&&Object.getOwnPropertyDescriptor(c,'kind');return !!d&&Object.hasOwn(d,'value')&&[HISTORY_KIND,ANNUAL_KIND,INTEGRATED_KIND,BOTH_KIND].includes(d.value);}
function decisionContext(c){return historyContext(c)?{kind:'decision-atomic-history-v3',decision:c.decision,history:c.history}:c.decision;}
function contextRow(p,c){if(!c||Object.getPrototypeOf(c)!==Object.prototype)return null;const keys=['kind','risk','stress','decision',...(historyContext(c)?['history']:[]),...(annualContext(c)?['annualMoney']:[]),...(integratedContext(c)?['integratedDuration']:[])];if(Reflect.ownKeys(c).length!==keys.length||!keys.every(k=>{let d=Object.getOwnPropertyDescriptor(c,k);return d?.enumerable&&Object.hasOwn(d,'value')})||!['money95-three-context-development-v1','money95-three-context-development-sf-v2',HISTORY_KIND,ANNUAL_KIND,INTEGRATED_KIND,BOTH_KIND].includes(c.kind))return null;
 if(c.kind!=='money95-three-context-development-v1'&&p.person?.mbti!=='ISFP')return null;
 const risk=R.textRow(p,c.risk),stress=S.makeRows(p,c.stress),decision=D.compositeTextRow(p,c.decision),history=historyContext(c)?require('./qa-decision-followthrough-history-proof').row(p,c.history):null;
 return risk&&stress&&decision&&(!historyContext(c)||history?.provenance.historyComplete)&&(!annualContext(c)||AM.currentFlat(p,c.annualMoney))&&(!integratedContext(c)||I.sourceEligible(p,c.integratedDuration))?{risk,stress,decision,...(history?{history}:{}),...(annualContext(c)?{annualMoney:AM.currentFlat(p,c.annualMoney)}:{})}:null;}
function stripRisk(sections){const copy=structuredClone(sections),m=copy.find(s=>s.id==='money'),i=m?.bodyTopics?.indexOf('risk')??-1;if(i<0)return null;for(const k of ['body','bodyTopics','bodyLabels','evidence'])m[k].splice(i,1);return copy}
function riskOwned(p,sections,c){return RP.verifyFinalRows(p,sections,R.textRow(p,c.risk))}
// Additional two rows are existing self-reported S/F canonical readers,
// not independently paid natal evidence. Verify them against freshly
// compiled exact source and strip ONLY for the original 14-row stress proof.
function sfBase(p,sections,c){
 if(c.kind==='money95-three-context-development-v1')return sections;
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
function typedHistory(p,sections,c){if(!historyContext(c))return null;const row=require('./qa-decision-followthrough-history-proof').row(p,c.history),s=sections.find(x=>x.id==='decision');if(!row?.provenance.historyComplete||!eq(s?.bodyTopics,['approach','followthrough'])||s.body[1]!==row.text||s.bodyLabels[1]!==row.label||!eq(L.usedPaths(s,'followthrough'),[]))return null;
 const evidence='followthrough: '+row.basis.refs.join('; ')+' / 해석: '+row.basis.interpretation+' / 조건: '+row.basis.condition+' / 한계: '+row.basis.limit;
 if(!eq(s.evidence.filter(e=>e.startsWith('followthrough: ')),[evidence])||sections.some(sec=>sec.evidence.some(e=>e.includes('reader_context.followthrough.')&&(sec!==s||e!==evidence))))return null;
 return {kind:'run-owned-decision-followthrough-self-report-v1',chapterId:'decision',topicId:'followthrough',sourceRefs:row.basis.refs.slice(),packetBinding:row.provenance.packetBinding,historyComplete:true,independentPaidValueApproved:false,calculated:false,saleApproved:false};}
function decisionOwned(p,sections,c){const s=sections.find(x=>x.id==='decision'),r=D.compositeTextRow(p,c.decision);return s&&eq(s.bodyTopics,historyContext(c)?['approach','followthrough']:['approach'])&&['title','keyJudgment','mood'].every(k=>s[k]===D.HEADER[k])&&DP.exactRow(p,s,'approach',r)&&(!historyContext(c)||!!typedHistory(p,sections,c))}
function verifyBase(p,sections,c){const base=sections.filter(x=>x.id!=='stress'&&x.id!=='decision'),old=sfBase(p,stripRisk(base),c);return Array.isArray(old)&&old.reduce((n,s)=>n+s.bodyTopics.length,0)===14&&sections.reduce((n,s)=>n+s.bodyTopics.length,0)===(historyContext(c)?21:c.kind==='money95-three-context-development-sf-v2'?20:18)&&riskOwned(p,sections,c)&&stressOwned(p,sections,c)&&DP.verifyPriorRows(p,sections.filter(s=>s.id!=='decision'))&&decisionOwned(p,sections,c)&&Q.verifyEvidenceAgainstFacts({sections},p).errors.length===0}

function annualCareerOwner(p,sections){
 const ch='year_2027_career',G=require('./report-analysis-guidance'),W=require('./report-generation-request'),M=require('./report-native-mbti-difference-omission'),q={stage:'body',facts:p,requestedSections:[ch],analysisGuidance:{...G.forRequest([ch],p.person.mbti),editorialBlueprint:{[ch]:M.ordinaryPlan(p,G.preflight(p))[ch]}},paidNativeAnnualDomainReader:true},compiled=W.compile(q),task=compiled.task.chapters[ch].topics.change,row=task.sourceOwnedNativeAnnualDomainReader,header=require('./report-native-annual-header').effective(q,compiled.task.chapters[ch],compiled.source,ch),s=sections.find(x=>x.id===ch);
 if(!row||!header||!s||!eq(s.bodyTopics,['change'])||s.title!==header.title||s.keyJudgment!==header.keyJudgment||s.mood!=='reflective'||!eq(s.body,[row.text])||!eq(s.bodyLabels,[row.label])||!eq(L.usedPaths(s,'change'),row.sourceRefs))return false;
 return eq(s.evidence,['change: '+row.sourceRefs.map(id=>{const b=compiled.source[id];return b.position?id+' ('+b.position+' '+b.stem+' '+b.tenGod+')':id}).join('; ')+' / 해석: '+row.interpretation+' / 조건: '+row.condition+' / 한계: '+row.limit]);
}
function priorAnnualOwned(p,sections,c){
 if(!annualContext(c)||!verifyBase(p,sections,c)||sections.some(s=>s.id==='year_2027_money'))return false;
 const rows=sections.flatMap(s=>s.bodyTopics.map(t=>({topic:s.id+'.'+t,refs:L.usedPaths(s,t)}))),[a,b,d]=AM.REFS;
 const owners=[[a,b],[b,d],[d,a]].map(pair=>rows.filter(z=>pair.every(ref=>z.refs.includes(ref))).map(z=>z.topic));
 const by=t=>rows.find(z=>z.topic===t);
 return rows.length===21&&new Set(rows.map(x=>x.topic)).size===21&&eq(owners.map(x=>x.slice().sort()),[[],['decision.approach','money.earning'],[]])&&annualCareerOwner(p,sections)&&
 eq(by('money.earning')?.refs,[b,d])&&eq(by('decision.approach')?.refs,['natal.month.hidden.丙',b,d])&&eq(by('year_2027_career.change')?.refs,['annual.stem','natal.month.hidden.丙']);
}
function annualTyped(p,sections,c){
 if(!annualContext(c)||!Array.isArray(sections)||!priorAnnualOwned(p,sections.filter(s=>s.id!=='year_2027_money'),c)||!AM.verifyDelivered(p,sections.find(s=>s.id==='year_2027_money'),c.annualMoney))return null;
 const row=AM.currentFlat(p,c.annualMoney);
 return {kind:'run-owned-annual-money-transaction-self-report-v1',chapterId:'year_2027_money',topicId:'change',sourceRefs:row.sourceRefs.slice(),typedRefs:row.typedRefs.slice(),packetContextBinding:row.proof.binding,typedContext:structuredClone(row.proof.inputContext),traditionalCalculatedDirection:true,actualTransactionVerified:false,independentPaidValueApproved:false,calculatedTransaction:false,saleApproved:false};
}
function verifyAnnualOrBase(p,sections,c){if(!annualContext(c))return verifyBase(p,sections,c);return sections.length===10&&sections.reduce((n,s)=>n+s.bodyTopics.length,0)===22&&!!annualTyped(p,sections,c)&&Q.verifyEvidenceAgainstFacts({sections},p).errors.length===0;}

function verifyFinal(p,sections,c){if(!integratedContext(c))return verifyAnnualOrBase(p,sections,c);const base=sections.filter(s=>s.id!=='integrated_judgment');return verifyAnnualOrBase(p,base,c)&&!!I.verifyDelivered(p,sections,c.integratedDuration)&&sections.reduce((n,s)=>n+s.bodyTopics.length,0)===(annualContext(c)?24:23);}

function lane(M,chapter,key,verifyOwnership,contextRow){return {flag:M.FLAG,chapter,context:c=>key==='decision'?decisionContext(c):c[key],contextRow,prepare:M.prepare,installMarker:M.installCompositeMarker,getMarker:M.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&q.requestedSections.includes(chapter),verifyOwnership}}
const lanes={
 2:lane(R,'money','risk',(p,s,c)=>RP.verifyPriorRows(p,s),R.textRow),
 6:lane(S,'stress','stress',(p,s,c)=>{const clean=sfBase(p,stripRisk(s),c);return !!clean&&riskOwned(p,s,c)&&S.verifyOwnership(p,clean)},S.makeRows),
 7:lane(D,'decision','decision',(p,s,c)=>riskOwned(p,s,c)&&stressOwned(p,s,c)&&DP.verifyPriorRows(p,s),(p,c)=>D.compositeTextRow(p,D.ctxDecision(c))),
 8:lane(AM,'year_2027_money','annualMoney',priorAnnualOwned,AM.currentFlat)
};
const integratedLane={flag:I.FLAG,chapter:'integrated_judgment',context:c=>c.integratedDuration,contextRow:(p,c,prior)=>I.markedRow(p,prior,c),prepare:I.prepare,installMarker:I.installCompositeMarker,getMarker:I.getCompositeMarker,authorizeMark:q=>q.stage==='body'&&eq(q.requestedSections,['integrated_judgment']),requirePriorSections:true,verifyOwnership:(p,sections,c)=>integratedContext(c)&&verifyAnnualOrBase(p,sections,c)&&I.verifyOwnership(p,sections,c.integratedDuration)};
function groupsFor(c){return annualContext(c)?(integratedContext(c)?bothGroups:annualGroups):(integratedContext(c)?integratedGroups:groups)}
function laneAt(s,index){return eq(s.groups[index],['integrated_judgment'])?integratedLane:lanes[index]}
function blueprintThrough(s,index){let p=s.plan;if(index>=2)p=R.compositePlan(s.packet,p,s.context.risk);if(index>=6)p=S.compositePlan(s.packet,p,s.context.stress);if(index>=7)p=D.compositePlan(s.packet,p,decisionContext(s.context));if(index>=8&&annualContext(s.context))p=AM.compositePlan(s.packet,p,s.context.annualMoney);if(integratedContext(s.context)&&index>=(annualContext(s.context)?9:8))p=I.compositePlan(s.packet,p,s.context.integratedDuration);return p}
function extendPlan(c,actual,plan,p,ctx){A(eq(actual,baseGroups)&&!c.plannedIds.includes('stress')&&!c.plannedIds.includes('decision')&&c.omitted.some(x=>x.id==='stress'&&x.reason==='no-specific-buyer-stress-question')&&c.omitted.some(x=>x.id==='decision'));const added=['stress','decision',...(annualContext(ctx)?['year_2027_money']:[]),...(integratedContext(ctx)?['integrated_judgment']:[])],gg=groupsFor(ctx),ids=Q.IDS.filter(id=>c.plannedIds.includes(id)||added.includes(id));if(annualContext(ctx))A(!c.plannedIds.includes('year_2027_money')&&c.omitted.some(x=>x.id==='year_2027_money'));if(integratedContext(ctx))A(!c.plannedIds.includes('integrated_judgment'));return {coverage:{...c,plannedIds:ids,groups:[...c.groups,...added.map(id=>[id])],omitted:c.omitted.filter(x=>!added.includes(x.id))},groups:gg}}
const composite={laneAt,validateGroups:g=>[groups,annualGroups,integratedGroups,bothGroups].some(x=>eq(g,x)),blueprintThrough,verifyFinal,typedProof:typedHistory,installSynthesis:D.installCompositeSynthesis};
const engine=require('./report-annual-offline-run-engine').createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,errorPrefix:'QA_MONEY95_COMPOSITE_',contextRow,extendPlan,canonicalOrder:true,composite});
function markChapter(ids){if(eq(ids,['integrated_judgment']))return 'integrated_judgment';const l=Object.keys(lanes).find(k=>eq(ids,annualGroups[k]));return l===undefined?null:lanes[l].chapter}
function reusedBeforeCombined(s,token,ids,blueprint,prior,packet){
 const v=runStates.get(s);A(v?.open&&v.token===token&&eq(packet,s.packet)&&eq(blueprint,blueprintThrough(s,v.batches.length-1)),'QA_MONEY95_COMPOSITE_REUSE_SCOPE');
 if(v.batches.length<=2)return L.reusedBefore(ids,s.plan,prior,packet);
 const accepted=v.batches.flatMap(x=>x.sections),expected=accepted.map(x=>({id:x.id,keyJudgment:x.keyJudgment,bodyLabels:x.bodyLabels,bodyTopics:x.bodyTopics,topicConclusions:x.body.slice(),evidence:x.evidence.slice()}));
 A(eq(prior,expected)&&riskOwned(packet,accepted,s.context),'QA_MONEY95_COMPOSITE_REUSE_OWNER');
 const existing=L.reusedBefore(ids,s.plan,prior,packet),W=require('./report-generation-request'),compiled=W.compile({stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{editorialBlueprint:s.plan}}),needed=new Set(ids.flatMap(id=>Object.entries(compiled.task.chapters[id].topics).flatMap(([t,x])=>[...W.allowedRefs(compiled,x,id,t)]))),m=accepted.find(x=>x.id==='money'),i=m.bodyTopics.indexOf('risk');
 return [...existing,...RP.REFS.filter(ref=>needed.has(ref)).map(path=>({path,chapter:'money',topic:'risk',previousConclusion:L.priorConclusion(m,i)}))];
}
function localRaw(q){if(q[S.FLAG]===true)return S.rawLocal(q);if(q[D.FLAG]===true)return D.rawCompositeLocal(q);if(q[AM.FLAG]===true)return AM.rawLocal(q);if(q[I.FLAG]===true)return I.rawLocal(q);return null}
function typedCoverageProof(coverage,packet,report){const entry=coverageRecords.get(coverage);if(!entry)return null;const v=runStates.get(entry.owner);if(!v?.open||!historyContext(entry.owner.context))return null;A(engine.coverageProof(coverage,packet,report),'QA_HISTORY_COVERAGE_PROOF');const proof=typedHistory(packet,report.sections,entry.owner.context);A(proof,'QA_HISTORY_TYPED_COVERAGE_REQUIRED');return proof;}
function annualTypedCoverageProof(coverage,packet,report){const entry=coverageRecords.get(coverage);if(!entry)return null;const v=runStates.get(entry.owner);if(!v?.open||!annualContext(entry.owner.context))return null;A(engine.coverageProof(coverage,packet,report),'QA_ANNUAL_TRANSACTION_COVERAGE_PROOF');const proof=annualTyped(packet,report.sections.filter(s=>s.id!=='integrated_judgment'),entry.owner.context);A(proof,'QA_ANNUAL_TRANSACTION_TYPED_COVERAGE_REQUIRED');return proof;}
function integratedTypedCoverageProof(coverage,packet,report){const entry=coverageRecords.get(coverage);if(!entry)return null;const v=runStates.get(entry.owner);if(!v?.open||!integratedContext(entry.owner.context))return null;A(engine.coverageProof(coverage,packet,report),'QA_INTEGRATED_COVERAGE_PROOF');const proof=I.verifyDelivered(packet,report.sections,entry.owner.context.integratedDuration);A(proof,'QA_INTEGRATED_TYPED_COVERAGE_REQUIRED');return proof;}
module.exports={...engine,FLAG,KIND,HISTORY_KIND,HISTORY_RECEIPT,ANNUAL_KIND,ANNUAL_RECEIPT,INTEGRATED_KIND,INTEGRATED_RECEIPT,BOTH_KIND,BOTH_RECEIPT,integratedContext,integratedTypedCoverageProof,annualContext,annualTypedCoverageProof,typedCoverageProof,contextRow,markChapter,reusedBeforeCombined,localRaw,verifyFinal,stripRisk,sfBase};
