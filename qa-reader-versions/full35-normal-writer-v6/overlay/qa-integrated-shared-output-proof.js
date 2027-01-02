'use strict';
// Research-only cross-context source synthesis. Actual prior report is a
// comparator, not same-run generation authority or a paid receipt.
const req=require('node:module').createRequire(require('node:path').join(__dirname,'package.json')),F=req('./report-facts-node'),I=req('./report-calculation-integrity'),G=req('./report-analysis-guidance'),M=req('./report-native-mbti-difference-omission'),W=req('./report-generation-request'),L=req('./report-source-ledger'),eq=require('node:util').isDeepStrictEqual,hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const KIND='qa-integrated-shared-output-context-v1',REFS=['natal.month.hidden.壬','natal.year.hidden.丁','natal.day.hidden.丙','person.mbti'];
function source(packet){try{
 if(packet?.status!=='ready'||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||packet.person?.mbti?.[2]!=='T'||packet.calculationInput?.mbti!==packet.person.mbti||packet.calculationInput.birthCountry!=='KR'||!packet.chart.hour)return null;
 let b=M.ordinaryPlan(packet,G.preflight(packet));
 function compile(ids,flags){let q={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,b[id]]))},...flags};return W.compile(q)}
 const a=compile(['money','career'],{paidNativeWorkstyleReader:true}),t=a.task.chapters.career.topics.workstyle,
 d=compile(['relationship'],{paidNativeRelationshipExpressionReader:true}),u=d.task.chapters.relationship.topics.expression,
 m=compile(['mbti_contradiction'],{paidNativeMbtiDimensions:true,paidNativeMbtiDifferenceOmission:true}),j=m.task.chapters.mbti_contradiction.topics.judgment;
 const k=t.sourceOwnedNativeWorkstyleReader,h=u.sourceOwnedNativeRelationshipExpressionReader,mb=req('./report-paid-mbti-information-judgment-reader').build(packet,j,m.source,'judgment',true);
 if(!k||!h||!mb||k.kind!=='verified-native-workstyle-reader-v1'||h.kind!=='verified-native-relationship-expression-reader-v1'||mb.selectedCode!=='T'||!eq(k.sourceRefs,REFS.slice(0,2))||!eq(h.sourceRefs,REFS.slice(1,3))||!eq(mb.sourceRefs,['person.mbti']))return null;
 const tr=t.sourceOwnedInterpretiveThesis,ur=u.sourceOwnedInterpretiveThesis;
 if(!eq(tr.sourceElementRelation.refs,k.sourceRefs)||tr.sourceElementRelation.elementalDirection!=='control-on-day'||!eq(tr.sourceRoles.map(r=>r.tenGod),['정인','식신'])||!eq(ur.sourceElementRelation.refs,h.sourceRefs)||ur.sourceElementRelation.elementalDirection!=='same-element'||!eq(ur.sourceRoles.map(r=>r.tenGod),['식신','상관']))return null;
 if(!eq(a.source[REFS[1]],d.source[REFS[1]])||mb.actualBehaviorObserved!==false||mb.sajuAgreementVerified!==false||tr.sourceElementRelation.realizedEffect!==false||ur.sourceElementRelation.realizedEffect!==false)return null;
 if(b.integrated_judgment?.topicTasks?.insight?.mode==='state-limits')return null;
 // Existing exact editorial omission remains. No new source reference;
 // synthesis reads two verified different relationships at shared hidden 丁.
 const choice=req('./report-chapter-selection').select(req('./report-paid-batch-plan').chapterGroups,b,{mode:'adaptive-v1',readerQuestion:packet.person.readerDecision,mbti:packet.person.mbti});
 if(choice.plannedIds.includes('integrated_judgment'))return null;
 const calc={kind:KIND,chart:packet.chart,sourceRefs:REFS.slice(),actualSourceAtoms:{work:[REFS[0],REFS[1],'restrain'],expression:[REFS[1],REFS[2],'same-element-no-direction'],shared:REFS[1],preference:['person.mbti','entered-T-not-observed']},nativeRows:{work:k,expression:h,judgment:mb},existingChapterOmitted:true,additionalSourceRefCount:0,actualBehaviorInferred:false,actualOutcomePredicted:false,traditionalPriorityAssessed:false,saleApproved:false};
 return {...calc,binding:hash({packet,calc})};
 }catch{return null}}
function exactRow(section,topic,canonical){if(!section||!Array.isArray(section.bodyTopics)||!Array.isArray(section.body)||!Array.isArray(section.bodyLabels)||!Array.isArray(section.evidence))return false;const i=section.bodyTopics.indexOf(topic);if(i<0||section.body[i]!==canonical.text||section.bodyLabels[i]!==canonical.label||!eq(L.usedPaths(section,topic),canonical.sourceRefs))return false;
 const ev=section.evidence.filter(x=>typeof x==='string'&&x.startsWith(topic+': '));
 return ev.length===1&&ev[0].endsWith(' / 해석: '+canonical.interpretation+' / 조건: '+canonical.condition+' / 한계: '+canonical.limit)}
function context(c){if(!c||Object.getPrototypeOf(c)!==Object.prototype||Reflect.ownKeys(c).length!==3)return null;for(let k of ['kind','workCriterionKnown','jointMethodAgreed']){let d=Object.getOwnPropertyDescriptor(c,k);if(!d?.enumerable||!Object.hasOwn(d,'value')||typeof d.value!=='string')return null;}if(c.kind!=='integrated-two-context-criteria-reflection-v1'||!['yes','no','unknown'].includes(c.workCriterionKnown)||!['yes','no','unknown'].includes(c.jointMethodAgreed))return null;return structuredClone(c)}
function compare(packet,archive,c){
 let q=source(packet),ctx=context(c);if(!q||!ctx||!archive||archive.actualModelCalls!==0||archive.merchantCalls!==0||archive.saleApproved!==false||archive.providerGenerated!==false||archive.result?.status!=='ready'||archive.result.qa?.errors?.length||archive.result.qa?.warnings?.length)return null;
 if(!eq(F.build(archive.fixture,2027),packet))return null;
 const report=archive.result.report,sections=report?.sections;if(!Array.isArray(sections)||!eq(report.meta.chart,packet.chart)||report.meta.mbti!==packet.person.mbti||report.meta.deliveryContract?.saleApproved!==false||report.meta.deliveryContract?.actualTopicCount!==sections.reduce((n,s)=>n+s.bodyTopics.length,0))return null;
 if(!Array.isArray(archive.checkpoints)||!eq(archive.checkpoints.flatMap(x=>x.sections),sections)||req('./report-quality-node').verifyEvidenceAgainstFacts(report,packet).errors.length!==0)return null;
 const validated=req('./report-quality-node').validate(report,packet);if(!validated.pass)return null;
 const seen=sections.flatMap(s=>s.bodyTopics.map(t=>({topic:s.id+'.'+t,refs:L.usedPaths(s,t)})));
 if(!exactRow(sections.find(s=>s.id==='career'),'workstyle',q.nativeRows.work)||!exactRow(sections.find(s=>s.id==='relationship'),'expression',q.nativeRows.expression)||!exactRow(sections.find(s=>s.id==='mbti_contradiction'),'judgment',q.nativeRows.judgment)||!REFS.every(ref=>seen.some(x=>x.refs.includes(ref))))return null;
 return {kind:KIND,source:q,context:ctx,contextReportedByUser:true,contextCalculated:false,actualCriterionUsedInferred:false,actualJointAgreementInferred:false,oldReportDigest:hash(report),oldCheckpointDigest:hash(archive.checkpoints),oldTopicCount:report.meta.deliveryContract.actualTopicCount,oldSourceOwnerLedger:seen,newSourceRefCount:0,
  question:'일에서 익힌 확인 기준을 사람과 함께 결정하는 상황에도 그대로 적용할 수 있을까요?',
  answerContract:{work:'결과물의 비교에 적용할 이미 정해진 기준이 무엇인지를 별도로 살펴봄',joint:'함께 결정을 내리는 상황에서는 같은 기준을 적용하는 것과 어떤 기준을 함께 쓰기로 했는지를 구별함',crossContext:'한 상황에서 기준이 정해졌거나 같은 결과가 나왔다는 사실만으로 다른 공동 결정의 기준에 합의했다고 볼 수 없음',traditionalSourceDifference:'같은 태어난 해의 안쪽 글자가 작업에서는 지침과 결과물의 제한 관계에, 대화에서는 다른 제안과 같은 성질의 별도 의미에 연결된다. 사용자가 직접 입력한 T 선호는 같은 기준을 중시하는 설명일 뿐 이 둘의 관계를 검증하지 않음',actualChoicesOrConsentPredicted:false},
  contextChangesOnlyFactualObservation:true,sameRunOwnershipClaimed:false,actualPaidValueIndependentlyApproved:false,additionalPaidTopicCount:0,saleApproved:false,provider:0};
}
function verifyPriorRows(packet,sections){const q=source(packet);if(!q||!Array.isArray(sections)||req('./report-quality-node').verifyEvidenceAgainstFacts({sections},packet).errors.length)return false;return exactRow(sections.find(s=>s.id==='career'),'workstyle',q.nativeRows.work)&&exactRow(sections.find(s=>s.id==='relationship'),'expression',q.nativeRows.expression)&&exactRow(sections.find(s=>s.id==='mbti_contradiction'),'judgment',q.nativeRows.judgment);}
module.exports={source,context,compare,verifyPriorRows};
