'use strict';
// Pure opt-in candidate. No generation, storage, provider or payment.
const {isDeepStrictEqual:eq}=require('node:util');
const bridge=require('./report-paid-interpretive-bridge');
const labels=Object.freeze({year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'});
const draft={
 "sourcePositionLabels": {
  "stem": "{pillar}의 윗글자",
  "hidden": "{pillar}의 아랫글자에 담긴 한 글자",
  "samePositionAndLayer": "같은 곳의 또 다른 글자"
 },
 "families": {
  "식신/편재": {
   "label": "첫 주문을 실제 납품으로 이어갈 조건",
   "interpretation": "만들어 낸 물건이나 서비스가 실제 거래로 이어지기 위해 무엇이 필요한지 살피는 풀이입니다. 전통 사주에서는 {first}를 완성한 결과물을 전달하는 일로, {second}를 외부에서 필요한 돈과 물건을 마련하는 일로 해석합니다.",
   "scene": "주문받은 물건을 만들어 납품한다고 가정해 보겠습니다. 수량과 납품 날짜, 완성품의 기준을 알아도 재료와 제작비를 마련하지 못하면 제때 납품하기 어렵습니다. 반대로 재료와 돈이 준비됐어도 무엇을 언제까지 만들어야 하는지 모르면 거래를 제대로 준비했다고 볼 수 없습니다."
  },
  "상관/편재": {
   "label": "새 납품 방식과 첫 거래 준비",
   "interpretation": "새로운 방법이 아이디어에 그치지 않고 실제 거래로 이어질 수 있는지를 보는 풀이입니다. 전통 사주에서는 {first}를 기존 방식을 바꾸려는 제안으로, {second}를 거래에 필요한 돈과 물건을 마련하는 일로 해석합니다.",
   "scene": "새 거래처에 납품하려고 포장을 바꾼다고 가정해 보겠습니다. 거래처가 요구하는 규격에 맞고 변경 허락을 받아도, 포장재를 구할 곳과 첫 물량을 준비할 돈이 없다면 주문을 받기 어렵습니다. 반대로 돈과 포장재가 있어도 거래처가 새 포장을 받아들이지 않으면 납품 조건을 충족했다고 볼 수 없습니다."
  },
  "식신/정재": {
   "label": "한 번의 납품과 다음 납품의 비용",
   "interpretation": "한 번의 납품에서 끝나지 않고 다음 일까지 이어 갈 조건을 살피는 풀이입니다. 전통 사주에서는 {first}를 완성한 결과물을 전달하는 일로, {second}를 일을 계속하는 데 필요한 비용과 물건을 관리하는 일로 해석합니다.",
   "scene": "물건을 납품하고 대금을 받는 상황을 생각해 보겠습니다. 무엇을 언제까지 만들지 정했더라도, 받은 돈으로 다음 제작에 필요한 재료비와 작업비를 낼 수 있는지 따져 봐야 일을 이어 갈 수 있습니다. 반대로 제작비를 알아도 완성품의 기준과 납기, 받을 돈이 정해지지 않았다면 거래 후 얼마가 남는지 알 수 없습니다."
  },
  "상관/정재": {
   "label": "방법을 바꾼 뒤 반복해서 드는 비용",
   "interpretation": "방법을 바꾸면서 실제로 반복 비용을 줄일 수 있는지 살피는 풀이입니다. 전통 사주에서는 {first}를 기존 방식을 바꾸려는 제안으로, {second}를 반복해서 들어가는 비용과 물건을 관리하는 일로 해석합니다.",
   "scene": "기존 포장 방식을 바꾼다고 가정해 보겠습니다. 왜 바꿔야 하는지 설명하고 허락을 받았더라도, 재료비를 얼마나 아낄 수 있는지, 작업 시간이 늘어난다면 인건비가 얼마나 더 드는지 따져 봐야 합니다. 반대로 비용이 줄어들어도 새 포장이 요구 규격에 맞지 않거나 변경 허락을 받지 못했다면 그 방법을 바로 채택하기 어렵습니다."
  }
 },
 "classicalCaveat": {
  "oneHidden": "두 글자 중 하나는 사주표의 아랫글자 속에 숨어 있습니다.",
  "bothHidden": "두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다.",
  "visibleNonAdjacent": "두 근거는 {firstPillar}와 {secondPillar}의 윗글자에 각각 놓여 있고, 그 사이에는 {betweenPillars}의 글자도 있습니다.",
  "hiddenWithBetween": "사주표에서 두 글자 사이에는 {betweenPillars}의 글자도 있습니다.",
  "adjacentVisible": "두 근거는 출생 위치상 서로 이웃한 윗글자에 있습니다.",
  "boundary": "옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다."
 },
 "limit": "이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다."
};
const COPY=draft.families,LIMIT=draft.limit;
function sameRow(a,b){
 return !!a&&!!b&&['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>a[k]===b[k]);
}
function position(role){
 const parts=role.ref.split('.'),time=labels[parts[1]];
 if(!time||!['stem','hidden'].includes(parts[2]))throw Error('EARNING_V2_POSITION_DRIFT');
 return draft.sourcePositionLabels[parts[2]].replace('{pillar}',time);
}
function classicCaveat(classic){
 const layers=classic.sourceLayers;
 const hidden=layers.filter(l=>l.startsWith('hidden.')).length;
 const between=classic.betweenPillars.map(p=>labels[p]);
 const caveat=draft.classicalCaveat;
 const pillar=(ref)=>labels[ref.split('.')[1]];
 let location;
 if(hidden){
  location=hidden===2?caveat.bothHidden:caveat.oneHidden;
  if(between.length)location+=' '+caveat.hiddenWithBetween.replace('{betweenPillars}',between.join('과 '));
 }else{
  location=classic.adjacentVisibleStems?caveat.adjacentVisible:
   caveat.visibleNonAdjacent.replace('{firstPillar}',pillar(classic.sourceRefs[0]))
    .replace('{secondPillar}',pillar(classic.sourceRefs[1])).replace('{betweenPillars}',between.join('과 '));
  if(!classic.adjacentVisibleStems&&!between.length)throw Error('EARNING_V2_CLASSIC_LOCATION_UNSUPPORTED');
 }
 return location+' '+caveat.boundary;
}
function build(packet,topic,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!topic||!source)
  throw Error('EARNING_V2_PACKET_REQUIRED');
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))
  throw Error('EARNING_V2_CALCULATION_DRIFT');
 const plan=require('./report-analysis-guidance').preflight(actual).money.topicTasks.earning;
 if(!plan||topic.mode!==plan.mode||!eq(topic.allowedSourceRefs,plan.allowedSourceRefs)||!Array.isArray(topic.citableFacts))
  throw Error('EARNING_V2_SCOPE_DRIFT');
 const all=require('./report-fact-bindings').build(actual);
 const rows=plan.allowedSourceRefs.map(ref=>all.find(r=>r.id===ref));
 const citable=topic.citableFacts.filter(r=>r?.id?.startsWith('natal.'));
 if(rows.length!==citable.length||rows.some((r,i)=>!r||!sameRow(citable[i],r)||!sameRow({...source[r.id],id:r.id},r)))
  throw Error('EARNING_V2_LEDGER_DRIFT');
 const rebuilt=bridge.build({chapterId:'money',topicId:'earning',topic:{...plan,citableFacts:rows},packet:actual});
 if(!eq(rebuilt,topic.sourceOwnedInterpretiveThesis??null))
  throw Error('EARNING_V2_SELECTION_DRIFT');
 const proof=rebuilt?.earnedValueConditionalReading;
 if(!proof)return null;
 if(rebuilt.kind!=='paid-source-owned-interpretive-thesis-v1'||rebuilt.topic!=='money.earning'||
    rebuilt.claimedRealWorldOutcome!==false||rebuilt.traditionalPriorityAssessed!==false||
    proof.kind!=='verified-two-sided-earning-condition-v1'||proof.relation!=='resource'||
    proof.observedIncome!==false||proof.guaranteedOutcome!==false||proof.patternPriorityAssessed!==false)
  throw Error('EARNING_V2_PROOF_DRIFT');
 const [first,second]=rebuilt.sourceRoles;
 const selected=[first,second].map(r=>rows.find(row=>row.id===r.ref));
 const refs=selected.map(r=>r.id), relation=bridge.exactElementRelation(...selected);
 if(!eq(refs,proof.sourceRefs)||new Set(refs).size!==2||!eq(selected.map(r=>r.stem),proof.sourceStems)||
    !eq(selected.map(r=>r.tenGod),proof.categories)||!eq(relation,rebuilt.sourceElementRelation)||
    relation.elementalDirection!=='resource'||relation.realizedEffect!==false||relation.predictedIncomeOrBehavior!==false||
    !eq(proof,bridge.earnedValueConditionalReading('money.earning',...selected,relation)))
  throw Error('EARNING_V2_DIRECTION_DRIFT');
 const classic=bridge.classicalOutputWealthCandidate('money.earning',...selected,relation,actual);
 if(!eq(classic,rebuilt.classicalOutputWealthCandidate))
  throw Error('EARNING_V2_CLASSIC_DRIFT');
 if(proof.categories[0]==='식신'){
  if(!classic||classic.kind!=='verified-food-god-generates-wealth-symbolic-candidate-v1'||
   !eq(classic.sourceRefs,refs)||classic.firstTenGod!=='식신'||classic.secondTenGod!==proof.categories[1]||
   classic.literalElementCycleOnly!==true||classic.candidateOnly!==true||
   ['actualFlowEstablished','monthPatternChosen','dayMasterStrengthVerified','financialOutcomeVerified'].some(k=>classic[k]!==false))
   throw Error('EARNING_V2_CLASSIC_PROOF_DRIFT');
 }else if(classic)throw Error('EARNING_V2_CLASSIC_UNEXPECTED');
 // Additional required source scope is intentionally not covered by this writer.
 if(rebuilt.exactStemBridge||rebuilt.classicalMonthQuestion)return null;
 const copy=COPY[proof.categories.join('/')];
 if(!copy)throw Error('EARNING_V2_ROLE_DRIFT');
 const firstPosition=position(first),secondPosition=position(second);
 const interpretation=copy.interpretation.replace('{first}',firstPosition)
    .replace('{second}',firstPosition===secondPosition?draft.sourcePositionLabels.samePositionAndLayer:secondPosition);
 const classicLimit=classic?classicCaveat(classic):null;
 const limit=classicLimit?classicLimit+' '+LIMIT:LIMIT;
 const text=[interpretation,copy.scene,...(classicLimit?[classicLimit]:[]),LIMIT].join('\n\n');
 return Object.freeze({kind:'verified-money-earning-reader-v2',sourceRefs:Object.freeze(refs),
  label:copy.label,text,interpretation,condition:proof.computedCondition,limit,classic,
  additionalPaidTopic:false,independentPaidValueApproved:false,observedIncome:false,
  financialOutcomeVerified:false,traditionalPriorityAssessed:false});
}
module.exports={build};
