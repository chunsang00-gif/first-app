'use strict';
// Pure test-only reader candidate. No transport, payment, persistence or real outcome claim.
const {isDeepStrictEqual:eq}=require('node:util');
const facts=require('./report-facts-node');
const bindings=require('./report-fact-bindings');
const guidance=require('./report-analysis-guidance');
const extension=require('./report-paid-core-hour-extension');
const pairMeaning=require('./report-paid-core-hour-pair-meaning');
const label='함께 나눌 비용과 마련할 돈';
const text=[
 '밖에서 필요한 돈이나 물건을 구할 길이 있어도, 그중 얼마를 내가 부담할지는 함께 쓰는 사람들과 정한 몫에 따라 달라질 수 있습니다. 전통 사주에서 태어난 시간의 겉에 드러난 글자는 함께 쓰는 자원에서 나눌 몫을, 안쪽의 다른 글자는 밖에서 필요한 돈이나 물건을 마련하는 일을 뜻합니다. 함께 쓰는 비용을 어떻게 나누느냐에 따라 밖에서 마련할 돈과 물건에 제한이 생기는 관계로 풀이합니다.',
 '두 사람이 장비를 함께 빌린다고 가정해 볼까요. 대여료와 보증금을 어떻게 나누느냐에 따라 각자 준비할 돈이 달라집니다. 한 사람이 보증금까지 맡는다면 그 사람은 대여료 몫 외에 보증금도 준비해야 합니다. 반대로 부담할 몫을 정해도 대여처의 조건을 충족하지 못하면 장비를 빌리기 어렵습니다.',
 '전통 풀이에서 살펴볼 것은 공동으로 부담할 내 몫과 밖에서 마련할 자원을 구별하는 일입니다. 이 사례는 현실의 재산이나 공동 구매 경험을 추정한 것이 아니라, 사주에서 읽는 관계를 보여 주기 위한 가정입니다.'
].join('\n\n');
const interpretation='함께 부담할 몫이 돈이나 물건을 마련하는 일을 제한하는 전통 풀이입니다.';
const condition='공동 장비의 비용 분담과 대여처의 이용 조건은 각각 다른 확인 사항입니다.';
const limit='가상 상황이며 실제 공동 구매 경험이나 재산은 확인되지 않습니다.';
function build(packet,topic,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!topic||!source)
  throw Error('CORE_HOUR_V2_PACKET_REQUIRED');
 const actual=facts.build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))
  throw Error('CORE_HOUR_V2_CALCULATION_DRIFT');
 const plan=guidance.preflight(actual).saju_core?.topicTasks?.temperament;
 if(!plan||topic.mode!==plan.mode||topic.sourcePath!==plan.primaryEvidencePath||
    !eq(topic.requiredSourceKinds,plan.requiredSourceKinds)||!eq(topic.fallbackPaths,plan.verifiedFallbackPaths))
  throw Error('CORE_HOUR_V2_PLAN_DRIFT');
 const ledger=Object.fromEntries(bindings.build(actual).map(row=>[row.id,row]));
 for(const [ref,row] of Object.entries(source))if(ref.startsWith('natal.')&&!eq(row,ledger[ref]))
  throw Error('CORE_HOUR_V2_NATAL_LEDGER_DRIFT');
 const ext=extension.build(actual,ledger);
 if(!eq(ext,topic.sourceOwnedHourExtension??null))
  throw Error('CORE_HOUR_V2_EXTENSION_DRIFT');
 const pair=pairMeaning.build(actual,ledger,ext);
 if(!eq(pair,topic.sourceOwnedHourPairMeaning??null))
  throw Error('CORE_HOUR_V2_PAIR_DRIFT');
 if(!ext||!pair||ext.readerDomain!=='money'||!ext.wholeNatalCategoryDistinct||
    ext.repeatedExactStemNatalRefs.length||pair.hourVisibleRole!=='겁재'||
    pair.hourHiddenRole!=='편재'||pair.elementDirection!=='day-controls')return null;
 if(!ext.distinctFromMonth||!ext.distinctFromFreeVisibleNatal||
    ext.positionSpecificPaidMethodApproved||ext.chosenHiddenStemIsGoverning||
    ext.realAbilityObserved||ext.realOutcomePredicted||ext.classicalPriorityApproved||
    ext.premiumValueApproved||ext.extraPaidTopic||!ext.optionalOnly||
    !pair.strictlySymbolic||pair.independentClassicalMethodChosen||
    pair.observedPersonalBehavior||pair.saleApproved)
  throw Error('CORE_HOUR_V2_BOUNDARY_DRIFT');
 const refs=pair.sourceRefs;
 if(!eq(refs,ext.sourceRefs)||refs.length!==2||refs[0]!=='natal.hour.stem'||
    !eq(topic.calculatedOpening,{text:'태어난 시간의 겉글자가 안쪽 글자를 제약합니다.',refs})||
    pairMeaning.composeReaderParagraph(pair,topic.calculatedOpening))
  throw Error('CORE_HOUR_V2_OPENING_DRIFT');
 for(const ref of refs){
  const row=ledger[ref],matched=topic.citableFacts?.filter(c=>c.id===ref);
  if(!row||!eq(row,source[ref])||row.observedBehavior!==false||
     row.interpretationScope!=='traditional-symbol-only'||matched?.length!==1||
     !['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>matched[0][k]===row[k]))
   throw Error('CORE_HOUR_V2_LEDGER_DRIFT');
 }
 return Object.freeze({kind:'verified-core-hour-reader-v2',sourceRefs:Object.freeze([...refs]),label,text,interpretation,condition,limit,
  candidateOnly:true,additionalPaidTopic:false,independentPaidValueApproved:false,observedPersonalBehavior:false,saleApproved:false});
}
module.exports={build};
