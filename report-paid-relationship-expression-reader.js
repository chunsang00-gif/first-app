'use strict';
// Same element, different verified source roles: conveying a specific
// message is not the same question as requesting a changed conversation
// procedure. No observed communication style or interpersonal outcome.
const eq=require('node:util').isDeepStrictEqual;
const REFS=Object.freeze(['natal.year.hidden.丁','natal.day.hidden.丙']);
const ROLES=[['丁','식신','연지','지장간'],['丙','상관','일지','지장간']];
function matches(thesis){return thesis?.kind==='paid-source-owned-interpretive-thesis-v1'&&thesis.topic==='relationship.expression'&&
 eq(thesis.sourceRoles?.map(r=>r.ref),REFS)&&eq(thesis.sourceRoles.map(r=>[r.stem,r.tenGod,r.position,r.layer]),ROLES)&&
 thesis.sourceElementRelation?.elementalDirection==='same-element'&&thesis.sourceElementRelation.realizedEffect===false&&
 thesis.sourceElementRelation.predictedIncomeOrBehavior===false&&thesis.exactStemBridge===null&&thesis.claimedRealWorldOutcome===false&&thesis.traditionalPriorityAssessed===false;}
function build(packet,topic,source){
 if(!packet?.calculationInput)return null;
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.tenGods,packet.facts.tenGods))throw Error('RELATIONSHIP_EXPRESSION_CALCULATION_DRIFT');
 const plan=require('./report-analysis-guidance').preflight(actual).relationship.topicTasks.expression;
 const rows=require('./report-fact-bindings').build(actual),citable=plan.allowedSourceRefs.map(ref=>rows.find(r=>r.id===ref)).filter(Boolean);
 const bridge=require('./report-paid-interpretive-bridge'),rebuilt=bridge.build({chapterId:'relationship',topicId:'expression',topic:{...plan,citableFacts:citable},packet:actual});
 if(!matches(rebuilt)){if(matches(topic?.sourceOwnedInterpretiveThesis))throw Error('RELATIONSHIP_EXPRESSION_SELECTION_DRIFT');return null;}
 if(!eq(rebuilt,topic.sourceOwnedInterpretiveThesis)||
   !REFS.every(ref=>topic.allowedSourceRefs?.includes(ref)&&topic.citableFacts?.some(r=>r.id===ref)))throw Error('RELATIONSHIP_EXPRESSION_SELECTION_DRIFT');
 const checked=REFS.map(ref=>rows.find(r=>r.id===ref));
 if(checked.some(r=>!r||['stem','tenGod','position','layer','traditionalMeaning'].some(k=>source?.[r.id]?.[k]!==r[k]||topic.citableFacts.find(f=>f.id===r.id)?.[k]!==r[k]))||!eq(bridge.exactElementRelation(...checked),rebuilt.sourceElementRelation))throw Error('RELATIONSHIP_EXPRESSION_SOURCE_DRIFT');
 const interpretation='태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다.';
 const condition='가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다.';
 const limit='이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다.';
 return Object.freeze({kind:'verified-expression-message-and-procedure-reader-v1',sourceRefs:REFS,label:'전하고 싶은 내용과 대화 방식의 변경 요청',text:interpretation+' '+condition+' '+limit,interpretation,condition,limit,additionalPaidTopic:false,independentPaidValueApproved:false,observedCommunication:false,predictedRelationshipOutcome:false});
}
function routeFor(packet){
 if(!packet?.calculationInput)return null;
 const g=require('./report-analysis-guidance'),blueprint=g.preflight(packet);
 const prompt={stage:'body',facts:packet,requestedSections:['relationship'],analysisGuidance:{...g.forRequest(['relationship'],packet.person?.mbti),editorialBlueprint:blueprint}};
 return require('./report-generation-request').compile(prompt)?.task?.chapters?.relationship?.topics?.expression?.sourceOwnedExpressionReader||null;
}
function guarantee(fields){
 return (fields||[]).filter(x=>typeof x==='string').flatMap(s=>s.split(/[.!?。！？]+/)).some(s=>{
  const prediction=/(?:반드시|무조건|확실히|틀림없이)\s*[^.!?。！？]{0,24}(?:결혼|연애|재회|좋아|사랑|화해|관계가 좋아)|(?:결혼|연애|재회|관계 회복)[^.!?。！？]{0,15}보장(?:합니다|됩니다|$)|(?:상대방|친구|연인)(?:이|가|은|는)?[^.!?。！？]{0,16}(?:당신을|당신에게|독자를)\s*(?:좋아합니다|사랑합니다)/;
  return prediction.test(s)&&!/(?:다고|라는)\s*(?:단정|판단|확인|보장)(?:할 수 없|하지 않|하지 못)/.test(s);
 });
}
module.exports={build,routeFor,guarantee};
