'use strict';
// Pure, opt-in candidate; no generation, storage or payment side effects.
const eq=require('node:util').isDeepStrictEqual;
const bridge=require('./report-paid-interpretive-bridge');
const labels=Object.freeze({year:'출생 연도',month:'출생월',day:'출생일',hour:'출생 시간'});
const COPY={
 "정인/식신": {
  "label": "배운 방법과 완성한 결과",
  "interpretation": "전통 풀이에서는 배운 지침이 결과를 만드는 방식에 기준을 두는 관계로 읽습니다. {first}에는 지침과 조언을 받아 배우는 뜻이 있고, {second}에는 완성된 결과물을 내놓는 뜻이 있습니다.",
  "condition": "예를 들어 처음 맡은 일을 설명받고 시작한다고 해봅시다. 작업 지침에서 요구하는 기준을 먼저 확인할 수 있습니다. 다만 설명을 충분히 들었어도 완성한 결과가 그 기준에 맞는지는 따로 검사해야 합니다. 반대로 결과만 보고 잘됐다고 판단하면 어떤 지침을 따라야 했는지 놓칠 수 있습니다."
 },
 "정인/상관": {
  "label": "기존 지침과 개선안을 검토하는 순서",
  "interpretation": "전통 풀이에서는 기존 지침을 이해하는 일이 바꾸려는 방식에 기준을 두는 관계로 읽습니다. {first}에는 지침과 조언을 받아 배우는 뜻이 있고, {second}에는 기존 방식을 바꾸어 제안하는 뜻이 있습니다.",
  "condition": "예를 들어 작업 순서를 줄이는 방법을 제안한다고 해봅시다. 먼저 기존 지침에서 그 순서가 어떤 실수를 막기 위한 것인지 확인할 수 있습니다. 그렇지만 지침을 이해한 것만으로 새 방법까지 검증한 것은 아닙니다. 반대로 새 방법으로 작업한 결과가 좋아 보여도 기존 기준에서 놓친 검사가 없는지 비교해야 합니다."
 },
 "편인/식신": {
  "label": "낯선 방법을 이해하고 결과로 확인하기",
  "interpretation": "전통 풀이에서는 방법의 원리를 이해하는 일이 결과를 만드는 방식에 기준을 두는 관계로 읽습니다. {first}에는 익숙하지 않은 방법의 원리를 비교해 이해하는 뜻이 있고, {second}에는 완성된 결과물을 내놓는 뜻이 있습니다.",
  "condition": "예를 들어 처음 써 보는 도구로 작업한다고 해봅시다. 여러 사용 방법을 비교하면서 각 설정이 왜 필요한지 알아볼 수 있습니다. 원리를 이해했다고 해서 작업을 제대로 마쳤다고 볼 수는 없습니다. 반대로 결과물이 한 번 기준에 맞았어도 어떤 원리와 방법이 그 결과를 만들었는지 설명할 수 있는지는 별도로 확인해야 합니다."
 },
 "편인/상관": {
  "label": "새로운 방법의 이유와 검증",
  "interpretation": "전통 풀이에서는 방법의 원리를 이해하는 일이 새로 제안할 방식에 기준을 두는 관계로 읽습니다. {first}에는 낯선 방법의 원리를 비교해 이해하는 뜻이 있고, {second}에는 기존 방식을 바꾸어 제안하는 뜻이 있습니다.",
  "condition": "예를 들어 익숙한 업무 순서를 다른 방식으로 바꿀지 검토한다고 해봅시다. 먼저 기존 방법과 대안이 각각 어떤 원리로 작동하는지 비교해 볼 수 있습니다. 다만 원리를 설명했다고 해서 새 방법으로 실제 작업했을 때 더 나은 결과가 나오는지는 알 수 없습니다. 반대로 바꾼 결과만 비교하면 어떤 차이가 생겼는지 그 이유를 설명할 근거가 부족할 수 있습니다."
 }
};
const LIMIT="이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.";
function sameRow(a,b){
 return !!a&&!!b&&['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>a[k]===b[k]);
}
function position(role){
 const parts=role.ref.split('.');
 const time=labels[parts[1]];
 if(!time||!['stem','hidden'].includes(parts[2]))throw Error('WORKSTYLE_V2_POSITION_DRIFT');
 return time+(parts[2]==='stem'?(parts[1]==='year'?'를 나타내는 윗글자':'을 나타내는 윗글자'):'의 아랫글자에 담긴 한 글자');
}
function build(packet,topic,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!topic||!source)
  throw Error('WORKSTYLE_V2_PACKET_REQUIRED');
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))
  throw Error('WORKSTYLE_V2_CALCULATION_DRIFT');
 const plan=require('./report-analysis-guidance').preflight(actual).career.topicTasks.workstyle;
 if(!plan||topic.mode!==plan.mode||!eq(topic.allowedSourceRefs,plan.allowedSourceRefs)||
    !Array.isArray(topic.citableFacts))throw Error('WORKSTYLE_V2_SCOPE_DRIFT');
 const all=require('./report-fact-bindings').build(actual);
 const rows=plan.allowedSourceRefs.map(ref=>all.find(r=>r.id===ref));
 const citable=topic.citableFacts.filter(r=>r?.id?.startsWith('natal.'));
 if(rows.length!==citable.length||rows.some((r,i)=>!r||!sameRow(citable[i],r)||
    !sameRow({...source[r.id],id:r.id},r)))
  throw Error('WORKSTYLE_V2_LEDGER_DRIFT');
 const rebuilt=bridge.build({chapterId:'career',topicId:'workstyle',topic:{...plan,citableFacts:rows},packet:actual});
 if(!eq(rebuilt,topic.sourceOwnedInterpretiveThesis??null))
  throw Error('WORKSTYLE_V2_SELECTION_DRIFT');
 const proof=rebuilt?.careerWorkstyleCondition;
 // A genuine single role/alternative output-pair or unsupported topic remains
 // the previous contract; there is no invented second role.
 if(!proof)return null;
 if(rebuilt.kind!=='paid-source-owned-interpretive-thesis-v1'||rebuilt.topic!=='career.workstyle'||
    rebuilt.claimedRealWorldOutcome!==false||rebuilt.traditionalPriorityAssessed!==false||
    proof.kind!=='verified-work-method-vs-output-condition-v1'||proof.relation!=='control-on-day'||
    proof.observedWorkPerformance!==false||proof.careerOutcomePredicted!==false||proof.traditionalPriorityAssessed!==false)
  throw Error('WORKSTYLE_V2_PROOF_DRIFT');
 const [first,second]=rebuilt.sourceRoles;
 const selected=[first,second].map(r=>rows.find(row=>row.id===r.ref));
 const refs=selected.map(r=>r.id);
 const relation=bridge.exactElementRelation(...selected);
 if(!eq(refs,proof.sourceRefs)||new Set(refs).size!==2||
    !eq(selected.map(r=>r.stem),proof.sourceStems)||
    !eq(selected.map(r=>r.tenGod),proof.categories)||
    !eq(relation,rebuilt.sourceElementRelation)||relation.elementalDirection!=='control-on-day'||
    relation.realizedEffect!==false||relation.predictedIncomeOrBehavior!==false)
  throw Error('WORKSTYLE_V2_DIRECTION_DRIFT');
 // A same-stem exposure introduces a separate required claim beyond the
 // two distinct-role reading. Preserve the existing contract rather than
 // omit that source or add unreviewed interpretation to the new text.
 if(rebuilt.exactStemBridge)return null;
 const copy=COPY[proof.categories.join('/')];
 if(!copy)throw Error('WORKSTYLE_V2_ROLE_DRIFT');
 const firstPosition=position(first),secondPosition=position(second);
 const interpretation=copy.interpretation.replace('{first}',firstPosition)
  .replace('{second}',firstPosition===secondPosition?'같은 위치의 다른 글자':secondPosition);
 const text=[interpretation,copy.condition,LIMIT].join('\n\n');
 return Object.freeze({kind:'verified-career-workstyle-reader-v2',sourceRefs:Object.freeze(refs),
  label:copy.label,text,interpretation,condition:proof.computedCondition,limit:LIMIT,
  additionalPaidTopic:false,independentPaidValueApproved:false,observedWorkOutcome:false,
  careerOutcomePredicted:false,traditionalPriorityAssessed:false});
}
module.exports={build};
