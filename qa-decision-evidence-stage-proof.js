'use strict';
// Static research only: prior archived rows are a comparator, never generation authority.
const req=require,F=req('./report-facts-node'),I=req('./report-calculation-integrity'),G=req('./report-analysis-guidance'),M=req('./report-native-mbti-difference-omission'),W=req('./report-generation-request'),L=req('./report-source-ledger'),eq=require('node:util').isDeepStrictEqual,hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const KIND='qa-decision-shared-output-evidence-stage-v1';
function source(packet){try{
 if(packet?.status!=='ready'||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||packet.calculationInput.birthCountry!=='KR'||!packet.chart.hour)return null;
 const b=M.ordinaryPlan(packet,G.preflight(packet)),ids=['money','career'];
 const a=W.compile({stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,b[id]]))},paidNativeEarningReader:true,paidNativeWorkstyleReader:true});
 const t=a.task.chapters.career.topics.workstyle,u=a.task.chapters.money.topics.earning,k=t.sourceOwnedNativeWorkstyleReader,h=u.sourceOwnedNativeEarningReader;
 if(!k||!h||k.kind!=='verified-native-workstyle-reader-v1'||h.kind!=='verified-native-earning-reader-v1'||k.sourceRefs?.length!==2||h.sourceRefs?.length!==2||k.sourceRefs[1]!==h.sourceRefs[0])return null;
 const REFS=[k.sourceRefs[0],k.sourceRefs[1],h.sourceRefs[1]],bindings=req('./report-fact-bindings').build(packet);
 if(new Set(REFS).size!==3||REFS.some(ref=>!/^natal\.(year|month|day|hour)\.hidden\.[壬丁戊丙辛甲乙庚己癸]$/.test(ref)))return null;
 const atoms=REFS.map(ref=>bindings.find(e=>e.id===ref));if(atoms.some(x=>!x||x.layer!=='지장간')||!eq(atoms.map(x=>x.tenGod),['정인','식신','정재']))return null;
 const tr=t.sourceOwnedInterpretiveThesis,ur=u.sourceOwnedInterpretiveThesis;
 const E=req('./report-paid-interpretive-bridge');
 if(!eq(E.exactElementRelation(atoms[0],atoms[1]),tr.sourceElementRelation)||!eq(E.exactElementRelation(atoms[1],atoms[2]),ur.sourceElementRelation))return null;

 if(!eq(tr.sourceElementRelation.refs,k.sourceRefs)||tr.sourceElementRelation.elementalDirection!=='control-on-day'||!eq(tr.sourceRoles.map(r=>r.tenGod),['정인','식신'])||!eq(ur.sourceElementRelation.refs,h.sourceRefs)||ur.sourceElementRelation.elementalDirection!=='resource'||!eq(ur.sourceRoles.map(r=>r.tenGod),['식신','정재'])||tr.sourceElementRelation.realizedEffect!==false||ur.sourceElementRelation.realizedEffect!==false||h.observedIncome!==false||h.financialOutcomeVerified!==false)return null;
 const choice=req('./report-chapter-selection').select(req('./report-paid-batch-plan').chapterGroups,b,{mode:'adaptive-v1',readerQuestion:packet.person.readerDecision,mbti:packet.person.mbti});
 if(choice.plannedIds.includes('decision')||b.decision?.topicTasks?.approach?.mode==='state-limits')return null;
 const calc={kind:KIND,chart:packet.chart,sourceRefs:REFS.slice(),actualSourceAtoms:{work:[REFS[0],REFS[1],'restrain'],earning:[REFS[1],REFS[2],'support'],shared:REFS[1]},nativeRows:{work:k,earning:h},existingChapterOmitted:true,additionalSourceRefCount:0,actualBehaviorInferred:false,actualOutcomePredicted:false,traditionalPriorityAssessed:false,saleApproved:false};
 return {...calc,binding:hash({packet,calc})};
 }catch{return null}}
// Recompute all visible evidence atoms from the verified calculation packet.
// Exported for same-run ownership guard: exact text, label, order and roles.
function exactEvidence(packet,topic,canonical){try{
 const entries=req('./report-fact-bindings').build(packet),byRef=new Map(entries.map(x=>[x.id,x]));
 if(!Array.isArray(canonical?.sourceRefs)||!canonical.sourceRefs.length||new Set(canonical.sourceRefs).size!==canonical.sourceRefs.length)return null;
 const atoms=canonical.sourceRefs.map(ref=>{const s=byRef.get(ref);if(!s||typeof s.position!=='string'||typeof s.stem!=='string'||typeof s.tenGod!=='string')throw Error('QA_DECISION_EVIDENCE_MISSING_CANONICAL_ATOM');return ref+' ('+s.position+' '+s.stem+' '+s.tenGod+')'});
 if(!['interpretation','condition','limit'].every(k=>typeof canonical[k]==='string'))return null;
 return topic+': '+atoms.join('; ')+' / 해석: '+canonical.interpretation+' / 조건: '+canonical.condition+' / 한계: '+canonical.limit;
 }catch{return null}}
function exactRow(packet,section,topic,canonical){if(!section||!Array.isArray(section.bodyTopics)||!Array.isArray(section.body)||!Array.isArray(section.bodyLabels)||!Array.isArray(section.evidence))return false;const i=section.bodyTopics.indexOf(topic);if(i<0||section.bodyTopics.lastIndexOf(topic)!==i||section.body[i]!==canonical.text||section.bodyLabels[i]!==canonical.label||!eq(L.usedPaths(section,topic),canonical.sourceRefs))return false;
 const ev=section.evidence.filter(x=>typeof x==='string'&&x.startsWith(topic+': ')),expected=exactEvidence(packet,topic,canonical);
 return expected!==null&&ev.length===1&&ev[0]===expected}
function plain(c,keys){if(!c||Object.getPrototypeOf(c)!==Object.prototype||Reflect.ownKeys(c).length!==keys.length)return false;return keys.every(k=>{let d=Object.getOwnPropertyDescriptor(c,k);return d?.enumerable&&Object.hasOwn(d,'value')})}
function context(c){if(!plain(c,['kind','optionA','optionB'])||c.kind!=='decision-same-recurring-output-evidence-v1')return null;
 const keys=['resultMeetsKnownCriterion','repeatResourcesReady'],status=['yes','no','unknown'];if(![c.optionA,c.optionB].every(x=>plain(x,keys)&&keys.every(k=>status.includes(x[k]))))return null;
 const a=c.optionA,b=c.optionB,result=x=>x.resultMeetsKnownCriterion==='yes'&&x.repeatResourcesReady==='unknown',resources=x=>x.resultMeetsKnownCriterion==='unknown'&&x.repeatResourcesReady==='yes';
 if(!(result(a)&&resources(b)||resources(a)&&result(b)))return null;
 return structuredClone(c)}
function traditionalSourceDifference(refs){const pos=refs.map(ref=>ref.split('.')[1]),named={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'},branch={year:'연지',month:'월지',day:'일지',hour:'시지'},same={year:'같은 해',month:'같은 달',day:'같은 날',hour:'같은 시간'};return named[pos[1]]+'의 같은 안쪽 글자가 '+branch[pos[0]]+'의 배운 지침을 나타내는 글자와는 제한 방향으로, '+(pos[1]===pos[2]?same[pos[2]]:named[pos[2]])+'의 안쪽 자원 역할 글자와는 생하는 방향으로 연결되어 계산됨. 실제 강약이나 작용은 판단하지 않음'}
function compare(packet,archive,c){
 let q=source(packet),ctx=context(c);if(!q||!ctx||!archive||archive.actualModelCalls!==0||archive.merchantCalls!==0||archive.saleApproved!==false||archive.providerGenerated!==false||archive.result?.status!=='ready'||archive.result.qa?.errors?.length||archive.result.qa?.warnings?.length)return null;
 if(!eq(F.build(archive.fixture||archive.input,2027),packet))return null;
 const report=archive.result.report,sections=report?.sections;if(!Array.isArray(sections)||!eq(report.meta.chart,packet.chart)||report.meta.mbti!==packet.person.mbti||report.meta.deliveryContract?.saleApproved!==false||report.meta.deliveryContract?.actualTopicCount!==sections.reduce((n,s)=>n+s.bodyTopics.length,0))return null;
 if(!Array.isArray(archive.checkpoints)||!eq(archive.checkpoints.flatMap(x=>x.sections),sections)||req('./report-quality-node').verifyEvidenceAgainstFacts(report,packet).errors.length!==0||!req('./report-quality-node').validate(report,packet).pass)return null;
 const seen=sections.flatMap(s=>s.bodyTopics.map(t=>({topic:s.id+'.'+t,refs:L.usedPaths(s,t)})));
 if(!exactRow(packet,sections.find(s=>s.id==='career'),'workstyle',q.nativeRows.work)||!exactRow(packet,sections.find(s=>s.id==='money'),'earning',q.nativeRows.earning)||!q.sourceRefs.every(ref=>seen.some(x=>x.refs.includes(ref))))return null;
 return {kind:KIND,source:q,context:ctx,contextReportedByUser:true,contextCalculated:false,oldReportDigest:hash(report),oldCheckpointDigest:hash(archive.checkpoints),oldTopicCount:report.meta.deliveryContract.actualTopicCount,oldSourceOwnerLedger:seen,newSourceRefCount:0,
  question:'두 선택지를 비교할 때 한쪽은 결과를 한 번 확인했고 다른 쪽은 계속할 여건만 확인했다면 같은 정도로 검증된 것일까요?',
  answerContract:{distinction:'같은 반복 과제를 두 방식으로 수행한다는 가상 전제에서 결과가 알려진 확인 기준에 맞았는지와 다시 수행할 자원이 준비되었는지는 각각 다른 확인 대상',crossOption:'한 번 결과 확인만 알려진 선택지와 반복 여건만 알려진 선택지는 확인된 내용이 다르므로 이 입력만으로 동등하게 검증되었다거나 한쪽이 앞선다고 판단하지 않음',traditionalSourceDifference:traditionalSourceDifference(q.sourceRefs),unknownIsNotNo:true,actualChoicesOrOutcomesPredicted:false,recommendedOption:null},
  contextChangesOnlyFactualObservation:true,sameRunOwnershipClaimed:false,actualPaidValueIndependentlyApproved:false,additionalPaidTopicCount:0,saleApproved:false,provider:0};
}
function verifyPriorRows(packet,sections){const q=source(packet);if(!q||!Array.isArray(sections)||sections.some(s=>s.id==='integrated_judgment'||s.id==='decision')||req('./report-quality-node').verifyEvidenceAgainstFacts({sections},packet).errors.length)return false;return exactRow(packet,sections.find(s=>s.id==='career'),'workstyle',q.nativeRows.work)&&exactRow(packet,sections.find(s=>s.id==='money'),'earning',q.nativeRows.earning);}
module.exports={source,context,compare,exactEvidence,exactRow,verifyPriorRows};
