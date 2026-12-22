'use strict';
// A narrow, source-owned reader for the verified stress question. The
// calculation cannot establish actual stress, illness, relief or outcome.
const eq=require('node:util').isDeepStrictEqual;
const QUESTION='스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.';
const SPECS=Object.freeze({
 trigger:{refs:['natal.year.stem','natal.hour.hidden.丁'],roles:[['丙','정관','연간','천간'],['丁','편관','시지','지장간']],
  label:'기존 약속과 새 요청의 구별',
  interpretation:'태어난 해의 겉글자는 이미 약속한 역할과 책임을 살피는 뜻이고, 시간의 안쪽 글자는 갑작스럽게 더해진 요구에 대응하는 뜻입니다. 두 글자는 전통 계산에서 같은 성질에 속하지만 뜻이 서로 같지는 않습니다.',
  application:'가령 가족과 저녁 약속을 정해 둔 상태에서 지인의 새로운 부탁이 들어왔다고 해보죠. 처음 지키기로 한 약속과 새로 생긴 부탁을 구별합니다. 처음 약속을 유지하더라도 새 부탁까지 반드시 들어줘야 하는 것은 아니며, 새 부탁의 답은 따로 정할 수 있는지 살핍니다.',
  limit:'실제 부담이나 감정 반응은 이 계산으로 확인하지 않습니다.'},
 response:{refs:['natal.year.hidden.戊','natal.hour.hidden.己'],roles:[['戊','정인','연지','지장간'],['己','편인','시지','지장간']],
  label:'설명을 받을 때와 스스로 이해할 때',
  interpretation:'태어난 해의 안쪽 글자는 도움을 받아 필요한 내용을 익히는 뜻이고 시간의 안쪽 글자는 낯선 설명을 스스로 이해하는 뜻입니다.',
  application:'가령 낯선 안내문이 마음에 걸려 잠시 휴식을 취할 경우에는 아직 이해되지 않은 한 가지를 적어 두고 쉬는 동안에는 결론을 내리지 않아도 되는지 살핍니다. 반대로 계속할 경우에는 안내문을 준 사람에게 그 한 가지를 물어본 뒤 돌아온 답을 원래 내용과 비교해 이해할 수 있는지를 살핍니다.',
  limit:'두 글자가 같은 계열이라는 계산이지만 실제로 스트레스가 줄거나 어떤 선택이 더 좋은지는 확인하지 않았습니다.'}
});
function qualified(prompt){return prompt?.stage==='body'&&prompt.requestedSections?.includes('stress')&&
 !prompt.paidCoreDepthV2&&!prompt.qaNatalDepthPreview&&!prompt.qaAdditiveDepthPreview&&!prompt.qaOfflineEditorialResearchPreview&&!prompt.qaPressureBuyerRoutePreview&&
 Boolean(require('./report-stress-rest-continue-scope').options(prompt.facts?.person?.readerDecision))&&Boolean(prompt.facts.calculationInput);}
function matches(thesis,spec){return thesis?.kind==='paid-source-owned-interpretive-thesis-v1'&&eq(thesis.sourceRoles?.map(r=>r.ref),spec.refs)&&
 eq(thesis.sourceRoles?.map(r=>[r.stem,r.tenGod,r.position,r.layer]),spec.roles)&&
 thesis.sourceElementRelation?.elementalDirection==='same-element'&&thesis.claimedRealWorldOutcome===false&&thesis.traditionalPriorityAssessed===false;}
function build(prompt,topicId,topic,source){
 const spec=SPECS[topicId];if(!qualified(prompt)||!spec)return null;
 const packet=prompt.facts,actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.tenGods,packet.facts.tenGods)||actual.person?.readerDecision?.trim()!==packet.person?.readerDecision?.trim())throw Error('STRESS_READER_CALCULATION_DRIFT');
 const plan=require('./report-analysis-guidance').preflight(actual).stress.topicTasks[topicId];
 const rows=require('./report-fact-bindings').build(actual).filter(r=>plan.allowedSourceRefs.includes(r.id));
 const bridge=require('./report-paid-interpretive-bridge');
 const rebuilt=bridge.build({chapterId:'stress',topicId,topic:{...plan,citableFacts:rows},packet:actual});
 if(!matches(rebuilt,spec)){if(matches(topic?.sourceOwnedInterpretiveThesis,spec))throw Error('STRESS_READER_SOURCE_SELECTION_DRIFT');return null;}
 if(!eq(topic?.sourceOwnedInterpretiveThesis,rebuilt)||spec.refs.some(ref=>{
  const actualRow=rows.find(r=>r.id===ref),citable=topic.citableFacts?.find(r=>r.id===ref);
  return !actualRow||['stem','tenGod','position','layer','traditionalMeaning'].some(k=>source?.[ref]?.[k]!==actualRow[k]||citable?.[k]!==actualRow[k]);
 }))throw Error('STRESS_READER_SOURCE_DRIFT');
 const verified=require('./report-paid-stress-application').build('stress',topicId,topic);
 if(!verified||!eq(verified,topic.sourceOwnedStressReading)||!eq(verified.sourceRefs,spec.refs)||verified.mode!=='paired')throw Error('STRESS_READER_PROOF_DRIFT');
 if(topicId==='response'&&(!topic.buyerCurrentQuestion||topic.buyerCurrentQuestion.question!==packet.person.readerDecision.trim()||!eq(topic.buyerCurrentQuestion.sourceRefs,spec.refs)))throw Error('STRESS_READER_QUESTION_ROUTE_DRIFT');
 return Object.freeze({kind:'verified-stress-conditional-reader-v1',sourceRefs:spec.refs,label:spec.label,
  text:spec.interpretation+' '+spec.application+' '+spec.limit,interpretation:spec.interpretation,condition:verified.computedCondition,limit:spec.limit,
  observedStress:false,diagnosedHealth:false,predictedRecovery:false,additionalPaidTopic:false,independentPaidValueApproved:false});
}
function header(topics){return topics?.trigger?.sourceOwnedStressConditionalReader?{title:'기존 약속과 새 요청을 구별하는 기준',keyJudgment:'이미 맡은 책임과 새로 생긴 요구는 따로 살필 조건입니다.'}:null;}
module.exports={build,header,QUESTION};
