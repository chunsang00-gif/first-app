'use strict';
// Existing teamwork topic only: the fixed-role source constrains the
// peer-allocation source in the original chart. Clarify one distinct
// hypothetical handover, not a verified company rule or actual outcome.
const REFS=Object.freeze(['natal.year.stem','natal.year.hidden.辛']);
const eq=require('node:util').isDeepStrictEqual;
function matches(thesis){
 return thesis?.kind==='paid-source-owned-interpretive-thesis-v1'&&thesis.topic==='career.teamwork'&&
  eq(thesis.sourceRoles?.map(r=>r.ref),REFS)&&
  eq(thesis.sourceRoles.map(r=>[r.stem,r.tenGod,r.position,r.layer]),
   [['甲','비견','연간','천간'],['辛','정관','연지','지장간']])&&
  thesis.sourceElementRelation?.elementalDirection==='day-controls'&&
  thesis.sourceElementRelation.realizedEffect===false&&thesis.sourceElementRelation.predictedIncomeOrBehavior===false&&
  thesis.exactStemBridge===null&&thesis.claimedRealWorldOutcome===false&&thesis.traditionalPriorityAssessed===false;
}
function build(packet,topic,source){
 if(!packet?.calculationInput)return null;
 if(packet.chart?.year!=='甲戌'||packet.chart?.day?.[0]!=='甲'){
  if(matches(topic?.sourceOwnedInterpretiveThesis))throw Error('PAID_TEAMWORK_HANDOVER_CALCULATION_DRIFT');
  return null;
 }
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.tenGods,packet.facts.tenGods))
  throw Error('PAID_TEAMWORK_HANDOVER_CALCULATION_DRIFT');
 const plan=require('./report-analysis-guidance').preflight(actual).career.topicTasks.teamwork;
 const all=require('./report-fact-bindings').build(actual);
 const rows=plan.allowedSourceRefs.map(ref=>all.find(r=>r.id===ref)).filter(Boolean);
 const bridge=require('./report-paid-interpretive-bridge');
 const rebuilt=bridge.build({chapterId:'career',topicId:'teamwork',topic:{...plan,citableFacts:rows},packet:actual});
 if(!matches(rebuilt)){
  if(matches(topic?.sourceOwnedInterpretiveThesis))throw Error('PAID_TEAMWORK_HANDOVER_SELECTION_DRIFT');
  return null;
 }
 if(!matches(topic?.sourceOwnedInterpretiveThesis)||!eq(rebuilt,topic.sourceOwnedInterpretiveThesis)||
    !REFS.every(ref=>topic.allowedSourceRefs?.includes(ref)&&topic.citableFacts?.some(r=>r.id===ref)))
  throw Error('PAID_TEAMWORK_HANDOVER_SELECTION_DRIFT');
 const checked=REFS.map(ref=>all.find(r=>r.id===ref));
 if(checked.some(r=>!r||['stem','tenGod','position','layer','traditionalMeaning'].some(k=>source?.[r.id]?.[k]!==r[k]||topic.citableFacts.find(f=>f.id===r.id)?.[k]!==r[k]))||
    !eq(bridge.exactElementRelation(...checked),rebuilt.sourceElementRelation))
  throw Error('PAID_TEAMWORK_HANDOVER_SOURCE_DRIFT');
 const interpretation='태어난 해의 겉글자는 동료 사이에서 각자 맡을 몫을 정하는 질문이고, 안쪽 글자는 정해진 규칙과 책임을 살피는 질문입니다. 전통적인 계산에서는 정해진 책임이 동료 사이의 몫을 정하는 질문을 제약하는 방향입니다.';
 const condition='가령 작업자들이 서로 작업 물량을 바꾸기로 합의했더라도, 완제품을 확인해 인계하는 책임까지 저절로 옮겨지는 것은 아닙니다. 물량 변경에 동의한 사람과 인계 때 결과를 확인하기로 한 사람은 구별하고, 확인 책임을 넘기려면 그 사람과도 따로 합의했는지 살핍니다.';
 const limit='실제 직장의 권한이나 동료의 평가, 업무 결과는 이 계산으로 확인하지 않습니다.';
 return Object.freeze({kind:'verified-teamwork-handover-conditional-reader-v1',sourceRefs:REFS,
  label:'물량 변경과 인계 확인 책임',text:interpretation+' '+condition+' '+limit,
  interpretation,condition,limit,additionalPaidTopic:false,independentPaidValueApproved:false,observedWorkOutcome:false});
}
module.exports={build};
