'use strict';
// The selected two ORIGINAL day-branch hidden roles support two distinct
// questions in ONE hypothetical personal conversation. No partner is
// observed, and no kind of relationship outcome is computed here.
const CHECK=Object.freeze({
 비견:['함께 참여할 일과 각자의 몫','누가 어디까지 함께하기로 했는가'],
 겁재:['함께 사용할 자원과 나눌 몫','함께 쓰는 물품이나 시간을 어떻게 나누는가'],
 식신:['전하고자 하는 생각을 구체적으로 표현하는 일','상대에게 구체적으로 무엇을 말하려는가'],
 상관:['이미 정한 방식을 바꾸자는 제안','기존 약속에서 무엇을 바꾸자고 이야기할 것인가'],
 정재:['계속 관리할 공동 자원과 비용','공동 자원과 반복 비용을 어떻게 정할 것인가'],
 편재:['필요한 도움이나 물품을 외부에서 마련하는 경로','필요한 자원을 어디에서 어떤 조건으로 마련할 것인가'],
 정관:['서로 합의한 약속과 책임의 경계','기존 약속에서 누가 어떤 책임을 맡기로 했는가'],
 편관:['뜻밖의 부탁을 받아들일 책임의 범위','새로 생긴 부탁을 어디까지 맡을 수 있는가'],
 정인:['서로 필요한 조언과 설명','결정 전에 어떤 설명이나 조언을 더 들어야 하는가'],
 편인:['낯선 말을 이해하고 해석할 내용','익숙하지 않은 말의 어떤 뜻을 먼저 확인할 것인가']
});
const FAMILY=Object.freeze({
 비견:'peers',겁재:'peers',식신:'output',상관:'output',
 정재:'wealth',편재:'wealth',정관:'rules',편관:'rules',
 정인:'learning',편인:'learning'
});
const SITUATIONS=Object.freeze({
 'peers|rules':'두 사람이 앞으로 함께할 일과 약속을 정하는 가상 상황',
 'output|learning':'가까운 사람과 새 계획의 내용을 의논하는 가상 대화',
 'wealth|rules':'함께 쓰는 물품과 지킬 약속을 정하는 가상 상황',
 'peers|output':'함께 맡을 일과 의견을 나누는 가상 대화',
 'wealth|learning':'가까운 사람과 준비물과 필요한 도움을 의논하는 가상 상황',
 'output|wealth':'함께할 활동에 필요한 자원과 의견을 나누는 가상 상황'
});
function build(a,b,relation){
 const rows=[a,b];
 if(rows.some(row=>!row?.id?.startsWith('natal.day.hidden.')||
   !row.layer||!row.position||!row.stem||!CHECK[row.tenGod])||
   a.id===b.id)throw Error('PAID_CLOSENESS_DAY_SOURCE_UNVERIFIED');
 if(relation?.refs?.[0]!==a.id||relation?.refs?.[1]!==b.id||
   relation.realizedEffect!==false||relation.predictedIncomeOrBehavior!==false)
  throw Error('PAID_CLOSENESS_ELEMENT_SOURCE_DRIFT');
 const scene=SITUATIONS[FAMILY[a.tenGod]+'|'+FAMILY[b.tenGod]];
 if(!scene||FAMILY[a.tenGod]===FAMILY[b.tenGod])
  throw Error('PAID_CLOSENESS_PAIR_UNSUPPORTED');
 const [firstFocus,firstQuestion]=CHECK[a.tenGod];
 const [secondFocus,secondQuestion]=CHECK[b.tenGod];
 const computedCondition=a.position+' '+a.layer+' '+a.stem+'('+a.tenGod+') / '+
  b.position+' '+b.layer+' '+b.stem+'('+b.tenGod+')가 출생일의 서로 다른 숨은 글자에 확인된다. '+
  relation.computedRelation+'. '+scene+'에서 한쪽은 '+firstFocus+
  '를, 다른 쪽은 '+secondFocus+'를 묻는다. '+
  '실제 성격·상대방 반응·관계의 성패는 확인되지 않았다.';
 return Object.freeze({
  kind:'verified-day-closeness-two-question-reading-v1',
  sourceRefs:Object.freeze([a.id,b.id]),
  categories:Object.freeze([a.tenGod,b.tenGod]),
  sourceStems:Object.freeze([a.stem,b.stem]),
  scene,firstFocus,secondFocus,firstQuestion,secondQuestion,
  relation:relation.elementalDirection,computedCondition,
  readerWritingGoal:scene+'에서 '+firstQuestion+'와 '+secondQuestion+
   '를 서로 다른 확인 조건으로 설명한다. 한 질문에만 답했을 때 '+
   '아직 남는 다른 질문이 무엇인지 한 문장으로 구별한다. '+
   '동료·자원·표현·규칙·배움 가운데 이 명식의 두 분류에 해당하지 않는 '+
   '제3의 의미나 상대의 실제 감정을 끌어오지 않는다. '+
   '돈·일 장의 거래·성과 판단을 관계 장에서 다시 쓰지 않는다.',
  realRelationshipObserved:false,partnerMindKnown:false,
  relationshipOutcomePredicted:false,traditionalPrioritySelected:false
 });
}
module.exports={build};

// Optional exact three-source application inside the EXISTING closeness
// topic. The selected two-role thesis is unchanged. A third role is allowed
// only where all three original hidden rows and the actual day are verified.
function buildTriad(packet,topic,source){
 const pair=topic?.sourceOwnedInterpretiveThesis?.relationshipClosenessCondition;
 const refs=['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁'];
 const categories=['편재','정관','상관'];
 if(packet?.chart?.day!=='甲戌'||!packet.calculationInput)return null;
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 const eq=require('node:util').isDeepStrictEqual;
 if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.tenGods.day,packet.facts.tenGods.day))
  throw Error('PAID_CLOSENESS_TRIAD_CALCULATION_DRIFT');
 if(JSON.stringify(pair?.sourceRefs)!==JSON.stringify(refs.slice(0,2))||
    JSON.stringify(pair?.categories)!==JSON.stringify(categories.slice(0,2)))return null;
 const rows=refs.map(ref=>topic.citableFacts?.find(r=>r.id===ref));
 if(rows.some((r,i)=>!r||!topic.allowedSourceRefs?.includes(refs[i])||
    r.stem!==refs[i].slice(-1)||r.tenGod!==categories[i]||
    r.position!=='일지'||r.layer!=='지장간'||
    source[refs[i]]?.stem!==r.stem||source[refs[i]]?.tenGod!==r.tenGod||
    source[refs[i]]?.position!==r.position||source[refs[i]]?.layer!==r.layer))
  throw Error('PAID_CLOSENESS_TRIAD_SOURCE_DRIFT');
 const hidden=actual.facts.tenGods.day.hiddenStems;
 if(hidden.length!==3||rows.some(r=>!hidden.some(h=>h.stem===r.stem&&h.tenGod===r.tenGod)))
  throw Error('PAID_CLOSENESS_TRIAD_HIDDEN_DRIFT');
 const relation=require('./report-paid-interpretive-bridge').exactElementRelation;
 const directions=[relation(rows[2],rows[0]),relation(rows[0],rows[1]),relation(rows[2],rows[1])];
 if(!eq(directions.map(d=>d.elementalDirection),['resource','resource','control-on-day']))
  throw Error('PAID_CLOSENESS_TRIAD_DIRECTION_DRIFT');
 const interpretation='태어난 날의 세 안쪽 글자는 필요한 물품을 마련하는 방법, 서로 합의한 책임, 기존 약속을 바꾸는 제안이라는 다른 질문을 다룹니다. 전통 계산에서는 변경 제안이 물품 마련을, 물품 마련이 합의한 책임을 뒷받침하는 방향인 반면, 변경 제안은 기존 약속을 제약하는 방향도 함께 있습니다.';
 const scene='가령 함께 쓰던 물건 대신 다른 물건을 구할 길이 생겼더라도, 기존 반환일을 바꾸거나 반환 책임을 옮기려면 상대와 다시 합의해야 합니다. 필요한 물건을 마련하는 일과 이미 합의한 책임을 바꾸는 일은 같은 결정이 아닙니다.';
 const limit='실제 상대의 동의나 감정, 관계의 결과 또는 세 방향 중 어느 쪽이 더 강한지는 판단하지 않습니다.';
 return {kind:'verified-day-closeness-triad-v1',sourceRefs:refs,categories,directions,
  title:'함께 쓰는 물건과 약속을 바꾸는 조건',keyJudgment:'물품을 마련하는 방법이 생겨도 반환 약속을 바꾸려면 다시 합의해야 합니다.',
  label:'물품 마련과 약속 변경의 차이',text:interpretation+' '+scene+' '+limit,interpretation,
  condition:pair.computedCondition+' 세 번째 출생일 안쪽 丁(상관)은 戊를 돕는 방향과 辛을 제약하는 방향이 함께 계산된다.',
  limit,additionalPaidTopic:false,independentPaidValueApproved:false,personalOutcomeObserved:false};
}
module.exports.buildTriad=buildTriad;
