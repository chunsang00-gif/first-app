'use strict';
// Customer-readable PRE-PURCHASE report SCOPE, not an AI interpretation.
// All inputs are recalculated; a browser-supplied chart never determines
// eligibility. It makes no payment, provider, job or cached-report call.
const facts=require('./report-facts-node');
const integrity=require('./report-calculation-integrity');
const guidance=require('./report-analysis-guidance');
const selection=require('./report-chapter-selection');
const outline=require('./report-outline');
const quality=require('./report-quality-node');
const freeScope=require('./report-paid-free-recap-scope');
const groups=require('./report-paid-batch-plan').chapterGroups;
const NAMES=Object.freeze({
 saju_core:'사주 기본 풀이',mbti_contradiction:'사주와 MBTI 비교',
 decision:'선택과 결정',money:'금전',career:'직업과 일',
 relationship:'인간관계',stress:'압박과 대처',
 integrated_judgment:'종합 풀이',year_2027:'2027년 기본 해석',
 year_2027_money:'2027년 금전',year_2027_career:'2027년 직업',
 year_2027_relationship:'2027년 관계'
});
// These are PREVIEW QUESTION LABELS, never a generated answer or a promise
// that a completed premium paragraph will survive final quality review.
const TOPIC_NAMES=Object.freeze({
 saju_core:Object.freeze({
  temperament:'태어난 시기의 풀이 후보(추가 유료 근거 미확정)',
  strength:'태어난 달의 기본 해석'
 }),
 mbti_contradiction:Object.freeze({
  agreement:'사주와 MBTI가 각각 설명하는 공통 질문',
  difference:'두 풀이가 다르게 설명할 수 있는 조건',
  information:'입력한 MBTI에서 정보를 받아들이는 선호',
  judgment:'입력한 MBTI에서 선택할 때의 판단 선호',
  energy:'입력한 MBTI에서 생각을 정리할 때의 상호작용 선호',
  planning:'입력한 MBTI에서 결정을 마무리하고 일정을 진행하는 선호'
 }),
 decision:Object.freeze({
  approach:'선택할 때 정보를 비교하는 관점',
  followthrough:'결정을 유지하거나 바꾸는 조건'
 }),
 money:Object.freeze({
  earning:'수입 활동과 보상에 대한 전통적 질문',
  spending:'자원의 사용과 보유에 관한 질문',
  risk:'출생월의 숨은 재성과 실제 충을 구별하는 고전적 질문'
 }),
 career:Object.freeze({
  workstyle:'활동과 일을 수행하는 방식에 대한 질문',
  teamwork:'함께 맡는 일과 역할의 관점',
  growth:'배움과 새로운 과제를 보는 관점',
  change:'현재 대운과 태어난 사주의 직업 관련 관점 비교'
 }),
 relationship:Object.freeze({
  closeness:'가까운 관계를 이해하는 관점',
  expression:'마음을 표현하고 이해하는 관점',
  conflict:'태어난 날과 다른 자리의 마주 보는 관계',
  coordination:'출생일과 다른 자리 사이의 독립적 결합 조건'
 }),
 stress:Object.freeze({
  trigger:'압박과 요구를 해석할 수 있는 조건',
  response:'대응과 회복에 관해 살펴볼 조건'
 }),
 integrated_judgment:Object.freeze({
  insight:'사주와 MBTI를 함께 볼 때 추가되는 설명',
  tradeoff:'서로 다른 조건을 함께 고려할 부분'
 }),
 year_2027:Object.freeze({
  change:'2027년 계산에서 달라지는 부분',
  impact:'2027년 풀이의 적용 조건과 한계',
  new_triad:'2027년에 새로 모이는 세 지지의 조건',
  root_contrast:'2027년 충을 받는 자리와 별도 뿌리 위치의 차이'
 }),
 year_2027_money:Object.freeze({
  change:'2027년 금전 분야에 연결되는 별도 근거',
  action:'2027년 금전 행동을 예측할 때의 한계'
 }),
 year_2027_career:Object.freeze({
  change:'2027년 일과 배움에 연결되는 별도 근거',
  action:'2027년 직업 변화를 예측할 때의 한계'
 }),
 year_2027_relationship:Object.freeze({
  change:'2027년 관계 분야에 연결되는 별도 근거',
  action:'2027년 관계 사건을 예측할 때의 한계'
 })
});
const WHY=Object.freeze({
 'missing-plan':'계산에 필요한 분석 계획이 확인되지 않았습니다.',
 'no-grounded-topic':'독립적으로 해석할 계산 근거가 확인되지 않았습니다.',
 'annual-work-comparison-in-year':'정해진 역할과 뜻밖의 요구의 비교는 2027년 기본 장에 함께 담습니다.',
 'no-direct-annual-domain-evidence':'2027년 계산과 이 분야를 따로 연결할 근거가 확인되지 않았습니다.',
 'no-explicit-buyer-choice-for-decision-chapter':'고객이 비교하거나 결정할 선택을 구체적으로 적지 않아 일반 조언을 반복하는 선택 장은 제외했습니다.',
 'no-specific-buyer-stress-question':'스트레스에 관한 별도 질문이 없거나 해당 분야의 독립된 풀이가 없어 이 장을 제외했습니다.',
 'no-explicit-buyer-choice-for-integration':'독립적으로 비교할 고객 선택이 없어 기존 풀이를 반복하는 종합 장은 제외했습니다.',
 'pressure-choice-entered-no-separate-chapter':'업무 압박의 두 선택은 입력됐지만, 같은 고민을 별도의 일반 조언으로 반복하지 않도록 이 장은 제외했습니다.',
 'mbti-type-not-entered':'MBTI 유형을 입력하지 않아 사주와 MBTI를 비교하는 장은 제외했습니다.',
 'buyer-choice-already-owned-by-core-and-domain':'입력한 동일한 두 선택은 기본 풀이와 해당 분야에서 다룹니다. 같은 고민을 일반적인 결정·종합 조언으로 반복하지 않도록 이 장은 제외했습니다.'
});
// These two brief reader paragraphs come from the SAME source-owned
// interpretive builder used by the REAL paid writer. They are free,
// unapproved illustrative interpretations, not a paid provider response.
// Never return the original natal ledger, raw IDs, personal name or birth date.
function independentDomainReadings(packet,blueprint,planned,{includeSourceRefs=false}={}){
 if(packet.calculationInput?.unknownBirthTime===true)return [];
 const birthYear=Number(packet.calculationInput?.birthDate?.slice(0,4));
 const targetYear=Number(packet.targetYear?.year||2027);
 // A younger reader's study and allowance questions require a different
 // audience. Do not reuse adult income/employment illustrations for minors.
 if(!Number.isInteger(birthYear)||targetYear-birthYear<=19)return [];
 const owned=[
  {id:'money.earning',chapter:'money',topic:'earning',title:'돈을 얻는 활동의 두 조건',
   field:'earnedValueConditionalReading'},
  {id:'career.workstyle',chapter:'career',topic:'workstyle',title:'일을 배우고 완성하는 두 조건',
   field:'careerWorkstyleCondition'}
 ].filter(x=>planned.has(x.chapter)&&
  blueprint[x.chapter]?.topicTasks?.[x.topic]?.mode!=='state-limits');
 if(!owned.length)return [];
 const sections=[...new Set(owned.map(x=>x.chapter))];
 const guidance=require('./report-analysis-guidance');
 const prompt={
  facts:packet,stage:'body',requestedSections:sections,
  includeFinal:false,includeCover:false,priorSections:[],
  analysisGuidance:{...guidance.forRequest(sections,packet.person.mbti),
   editorialBlueprint:blueprint},
  rules:{sectionGoals:require('./report-prompt').sectionGoals}
 };
 // This only compiles local calculated evidence; it cannot call the model.
 const payload=require('./report-generation-request').compile(prompt);
 return owned.flatMap(x=>{
  const task=payload.task.chapters?.[x.chapter]?.topics?.[x.topic];
  const reading=task?.sourceOwnedInterpretiveThesis?.[x.field];
  if(!reading)return [];
  if(!Array.isArray(reading.sourceRefs)||reading.sourceRefs.length!==2||
     !reading.sourceRefs.every(ref=>payload.source[ref]?.stem)||
     reading.observedIncome===true||reading.observedWorkPerformance===true||
     typeof reading.readerParagraph!=='string'||
     reading.readerParagraph.length<130||
     /(?:natal\.|annual\.|facts\.|person\.)/.test(reading.readerParagraph))
   throw Error('PREPURCHASE_INTERPRETIVE_READING_SOURCE_DRIFT:'+x.id);
  return [Object.freeze({id:x.id,title:x.title,text:reading.readerParagraph,
   ...(includeSourceRefs?{sourceRefs:Object.freeze(reading.sourceRefs.slice())}:{})})];
 });
}
function calculate(input){
 const reflection=require('./report-reader-reflection-context'),context=input&&typeof input==='object'&&!Array.isArray(input)?reflection.fromInput(input):undefined;
 if(context){
  // The new self-report is transport-tested only, not another paid topic.
  const baseline={...input};delete baseline.readerReflection;
  const summary=calculate(baseline);
  if(summary.status!=='ready')return summary;
  return {...summary,estimate:{...summary.estimate,canAttemptGeneration:false},
   readerReflectionPreview:{...reflection.readyFlags(input),status:'not-yet-available-for-purchase'},
   purchaseEnabled:false,customerSaleApproved:false};
 }
 const packet=facts.build(input,2027);
 if(packet.status!=='ready')return {status:'blocked',code:'CHART_UNAVAILABLE'};
 const verified=integrity.verify(packet);
 if(!verified.pass)return {status:'blocked',code:'CALCULATION_NOT_VERIFIED'};
 const readingSample=require('./report-reading-sample').build(packet);
 const mbtiDifference=require('./report-native-mbti-difference-omission');
 const blueprint=mbtiDifference.ordinaryPlan(packet,guidance.preflight(packet));
 // The customer-visible pre-purchase composition MUST match the real
 // adaptive-v1 paid generator, including buyer-neutral editorial omissions.
 const choice=selection.select(groups,blueprint,{mode:'adaptive-v1',
  readerQuestion:packet.person?.readerDecision,mbti:packet.person?.mbti});
 const expected=quality.IDS;
 if(JSON.stringify(groups.flat())!==JSON.stringify([
    'saju_core','mbti_contradiction','decision','stress',
    'money','career','relationship','integrated_judgment',
    'year_2027','year_2027_money','year_2027_career','year_2027_relationship'
  ])||JSON.stringify(Object.keys(outline.topics))!==JSON.stringify(expected)||
  expected.some(id=>!NAMES[id]||!blueprint[id]||
    JSON.stringify(Object.keys(TOPIC_NAMES[id]||{}))!==
    JSON.stringify(Object.keys(outline.topics[id]))))
  throw Error('PRODUCT_COVERAGE_CONTRACT_DRIFT');
 const planned=new Set(choice.plannedIds);
 const productProposal=require('./report-adaptive-product-proposal').build(blueprint,choice);
 const publicDomains=independentDomainReadings(packet,blueprint,planned,{includeSourceRefs:true});
 const interpretivePreviews=publicDomains.map(({sourceRefs,...preview})=>preview);
 // Chapter counts are only a broad scope estimate. They MUST NOT imply
 // that the first PAID chapter can contain anything beyond the FREE text.
 // Reuse the exact production precharge gate; no model/merchant is called.
 const firstChapterPrecharge=require('./report-paid-core-precharge-value').inspect(input);
 if(firstChapterPrecharge.kind!=='adaptive-first-chapter-precharge-unique-evidence-v1'||
    firstChapterPrecharge.additionalModelCalls!==0||
    firstChapterPrecharge.customerSaleApproved!==false)
  throw Error('PREVIEW_FIRST_CHAPTER_GATE_CONTRACT_DRIFT');
 const firstChapterReasons=Object.freeze({
  'report-scope-unavailable':'계산된 근거로 구성할 수 있는 유료 보고서 분량이 부족합니다.',
  'hour-role-already-in-other-natal-pillar-unreviewed-positional-meaning':
   '출생시간에서 찾은 전통 분류와 정확히 같은 글자가 원국의 다른 위치에도 있습니다. 위치만 바뀐 설명을 새 유료 가치로 팔지 않으며, 검증된 위치별 해석법을 마련하기 전에는 유료 첫 장을 제공하지 않습니다.',
  'hour-pair-already-explained-in-free-domain-reading':
   '무료 풀이에서 이미 출생시간의 같은 두 근거를 함께 설명했습니다. 이 근거만으로는 유료 첫 장을 제공하지 않습니다.',
  'hour-whole-natal-category-audit-unverified':
   '출생시간의 추가 글자를 원국 전체와 대조해 독립성을 확인할 수 없어 유료 첫 장을 제공하지 않습니다.',
  'verified-hour-addition-awaits-human-review':
   '무료 풀이에 없는 출생시간의 계산 근거 후보만 확인됐습니다. 유료 첫 장의 독립적인 해석과 실제 원고 품질은 검증되지 않아 현재 구매할 수 없습니다.',
  'no-guaranteed-independent-first-chapter-paragraph':
   packet.person?.readerDecision?
    '현재 질문과 출생정보로는 무료 풀이와 구별되는 유료 첫 장의 별도 해석 근거가 확인되지 않았습니다.':
    '직접 입력한 고민이 없어 무료 풀이와 구별되는 유료 첫 장의 별도 해석 근거를 확인할 수 없습니다.',
  'year-visible-meaning-already-in-free-preview':
   '추가로 보이는 해석은 이미 무료 풀이에 포함돼 있습니다. 같은 의미를 유료로 다시 제공하지 않습니다.',
  'buyer-question-cannot-pass-first-chapter-reader-gate':
   '입력한 고민에서 어떤 상황을 따져야 할지 분명하지 않아, 유료 첫 장의 차별화된 해석을 검증하기 어렵습니다.',
  'buyer-context-unusable-for-two-option-paid-explanation':
   '직접 입력한 현재 업무와 배우려는 기술을 두 선택에 정확하게 연결할 수 없어 유료 첫 장을 만들지 않습니다.',
  'buyer-question-more-than-two-options-unavailable':
   '현재 검증 가능한 비교는 두 가지 선택까지입니다. 고민을 두 선택으로 정리하면 다시 확인할 수 있습니다. 무료 풀이는 볼 수 있습니다.',
  'buyer-question-two-option-tail-unreviewed':
   '두 선택 뒤에 적은 내용을 빠뜨리지 않고 검증할 수 없어 유료 보고서를 제공하지 않습니다. 무료 풀이는 볼 수 있습니다.',
  'buyer-stress-comparison-route-unavailable':
   '휴식과 계속하기에 관한 두 선택의 별도 풀이를 현재 검증할 수 없어 유료 보고서를 제공하지 않습니다. 무료 풀이와 계산 결과는 볼 수 있습니다.',
  'buyer-work-skill-comparison-route-unavailable':
   '현재 일과 새로운 기술을 배우는 두 선택의 답변을 따로 검증할 수 없어 유료 보고서를 제공하지 않습니다. 무료 풀이와 계산 결과는 볼 수 있습니다.',
  'buyer-pressure-comparison-route-unavailable':
   '입력한 고민에 대한 서로 다른 두 선택의 답변을 현재 검증할 수 없어 유료 보고서를 제공하지 않습니다. 무료 풀이와 계산 결과는 볼 수 있습니다.'
 });
 if(!Object.hasOwn(firstChapterReasons,firstChapterPrecharge.reason))
  throw Error('PREVIEW_FIRST_CHAPTER_UNKNOWN_PRECHARGE_REASON');
 const firstChapterFeasibility=Object.freeze({
  kind:'prepurchase-first-chapter-differentiation-v1',
  status:firstChapterPrecharge.eligible?'source-candidate-not-validated':'not-qualified',
  ...(require('./report-paid-core-precharge-value').isBuyerRouteUnavailable(firstChapterPrecharge.reason)?
   {buyerQuestionRouteAvailable:false}:{}),
  birthTimeKnown:Boolean(packet.chart.hour),
  message:firstChapterReasons[firstChapterPrecharge.reason],
  modelGeneratedPremiumTextVerified:false,
  customerSaleApproved:false,additionalModelCalls:0,
  newPaymentEnabled:false
 });
 // Work83: the first paid chapter's real mandatory 'strength' slot repeats
 // birth-MONTH material that has already been given away for free.
 // The optional 'temperament' slot changes source/mode with the chart.
 // A static title claiming both are paid/new is a misleading sales scope.
 const coreTopicTitle=(topicId)=>{
  if(topicId==='strength')return TOPIC_NAMES.saju_core.strength;
  if(topicId!=='temperament')throw Error('UNKNOWN_CORE_SCOPE_TOPIC');
  const reason=firstChapterPrecharge.reason;
  if(reason==='verified-hour-addition-awaits-human-review')
   return '출생시간에서 확인한 별도 계산 관계(유료 원고 미검증)';
  if(reason==='hour-role-already-in-other-natal-pillar-unreviewed-positional-meaning'||
     reason==='hour-whole-natal-category-audit-unverified')
   return '출생시간에서 확인한 글자(새 유료 해석 근거 미확정)';
  if(reason==='year-visible-meaning-already-in-free-preview')
   return '출생 해에서 확인한 전통적 뜻(이미 무료 공개)';
  if(!packet.chart.hour)
   return '출생시간을 제외한 풀이 후보(추가 유료 근거 미확정)';
  return TOPIC_NAMES.saju_core.temperament;
 };
 const scopedTitle=(id,topicId)=>id==='saju_core'?
  coreTopicTitle(topicId):TOPIC_NAMES[id][topicId];
 const chapters=expected.map(id=>{
  const entries=Object.keys(outline.topics[id]);
  const selected=planned.has(id);
  const modes=Object.fromEntries(entries.map(key=>[
   key,blueprint[id]?.topicTasks?.[key]?.mode
  ]));
  if(Object.values(modes).some(mode=>
    !['use-primary','use-verified-fallback','state-limits'].includes(mode)))
   throw Error('PRODUCT_COVERAGE_MISSING_TOPIC_DECISION:'+id);
  const active=selected?entries.filter(key=>modes[key]!=='state-limits'):[];
  const omitted=choice.omitted.find(x=>x.id===id);
  const noMbti=omitted?.reason==='mbti-type-not-entered';
  const excludedTopics=selected||noMbti?entries.filter(key=>noMbti||modes[key]==='state-limits')
   .map(key=>({id:key,title:scopedTitle(id,key),
    reason:noMbti?WHY['mbti-type-not-entered']:id==='mbti_contradiction'&&key==='difference'?mbtiDifference.REASON:id==='mbti_contradiction'&&['information','judgment','energy','planning'].includes(key)?
     '해당 MBTI 선호가 확인되지 않아 이 질문을 제외했습니다.':
     '이 질문에만 사용할 별도의 계산 근거가 확인되지 않았습니다.'
   })):[];
  if(selected&&(!active.length||
    !active.includes(blueprint[id].anchorTopic)))throw Error('PRODUCT_COVERAGE_INVALID_ANCHOR:'+id);
  // The displayed questions are derived from the same canonical evidence
  // plan that selects actual provider output slots. A topic name cannot
  // create eligibility, and a disabled or omitted topic is never advertised.
  const value=freeScope.classifyChapter(id,active);
  const eligibleTopics=active.map(topicId=>({
   id:topicId,title:scopedTitle(id,topicId),
   alreadyFreeBaseline:freeScope.isFreeBaseline(id,topicId)
  }));
  return {id,name:NAMES[id],includedInPlan:selected,
   definedTopicSlots:entries.length,
   eligibleTopicUpperBound:active.length,
   freeBaselineTopicCount:value.freeBaselineTopicCount,
   additionalTopicCandidateUpperBound:value.additionalTopicCandidateUpperBound,
   eligibleTopics,excludedTopics,
   omittedReason:selected?null:
    (omitted?.reason==='no-direct-annual-domain-evidence'?
     require('./report-annual-domain-omission').explain(packet,id):null)||
    WHY[omitted?.reason]||'독립적인 근거가 부족합니다.'};
 });
 const currentDefined=chapters.reduce((n,x)=>n+x.definedTopicSlots,0);
 const selectedDefined=chapters.filter(x=>x.includedInPlan)
  .reduce((n,x)=>n+x.definedTopicSlots,0);
 const eligible=chapters.reduce((n,x)=>n+x.eligibleTopicUpperBound,0);
 const alreadyFree=chapters.reduce((n,x)=>n+x.freeBaselineTopicCount,0);
 const additional=chapters.reduce((n,x)=>n+x.additionalTopicCandidateUpperBound,0);
 if(alreadyFree+additional!==eligible||alreadyFree!==1||
    productProposal.freeBaselineTopicCount!==alreadyFree||
    productProposal.additionalTopicCandidateUpperBound!==additional)
  throw Error('PRODUCT_COVERAGE_FREE_VS_ADDITIONAL_SCOPE_DRIFT');
 const excludedWithinPlanned=chapters.filter(x=>x.includedInPlan).reduce((n,x)=>n+x.excludedTopics.length,0);
 const omittedWithChapter=chapters.filter(x=>!x.includedInPlan)
  .reduce((n,x)=>n+x.definedTopicSlots,0);
 const historicalDefinitionShortfall=Math.max(0,35-currentDefined);
 if(currentDefined!==eligible+excludedWithinPlanned+omittedWithChapter||
    Math.max(0,35-eligible)!==
      historicalDefinitionShortfall+excludedWithinPlanned+omittedWithChapter)
  throw Error('PRODUCT_COVERAGE_TOPIC_GAP_ARITHMETIC_DRIFT');
 if(productProposal.topicCandidateUpperBound!==eligible||
    productProposal.plannedChapterCount!==choice.plannedIds.length)
  throw Error('PRODUCT_PROPOSAL_AND_PAID_PLAN_MISMATCH');
 if(eligible>selectedDefined||selectedDefined>currentDefined||
    choice.plannedIds.length!==chapters.filter(x=>x.includedInPlan).length||
    chapters.some(c=>c.eligibleTopics.length!==c.eligibleTopicUpperBound||
    (c.includedInPlan?
     c.eligibleTopics.length+c.excludedTopics.length!==c.definedTopicSlots:
     c.excludedTopics.length!==(c.omittedReason===WHY['mbti-type-not-entered']?c.definedTopicSlots:0))))
  throw Error('PRODUCT_COVERAGE_COUNT_MISMATCH');
 const valueDisclosure=require('./report-value-disclosure').candidate({packet,blueprint,chapters,readingSample,publicDomains});
 return {
  status:'ready',kind:'prepurchase-report-scope-v1',valueDisclosure,
  readingSample,interpretivePreviews,productProposal,firstChapterFeasibility,
  catalog:{chapterDefinitions:expected.length,topicDefinitions:currentDefined,
   originallyPlannedTopics:35,historicalDefinitionShortfall},
  estimate:{plannedChapters:choice.plannedIds.length,
   chaptersNotSelected:expected.length-choice.plannedIds.length,
   targetChapterCount:12,targetTopicCount:35,
   topicUpperBoundGapToTarget:Math.max(0,35-eligible),
   excludedDefinedTopicsWithinPlannedChapters:excludedWithinPlanned,
   topicsUnavailableBecauseChaptersOmitted:omittedWithChapter,
   totalDefinedTopicsNotEligible:excludedWithinPlanned+omittedWithChapter,
   advertised12x35NotDeliverable:choice.plannedIds.length!==12||eligible<35,
   selectedDefinedTopicUpperBound:selectedDefined,
   evidenceEligibleTopicUpperBound:eligible,
   freeBaselineTopicCount:alreadyFree,
   additionalTopicCandidateUpperBound:additional,
   chapters,
   canAttemptGeneration:choice.canGenerate,
   eligibilityIssues:choice.issues.slice()},
  notice:'이 출생정보에서는 기본 해석 '+productProposal.mainChapterCount+
   '개 장과 조건부 2027년 분야별 해석 '+productProposal.conditionalChapterCount+
   '개 장이 선택됐습니다. 전체 작성 후보는 최대 '+eligible+
   '개이며, 이미 무료에서 제공한 해석 근거와 겹치는 항목과 직접 입력한 MBTI의 설명 등이 포함됩니다. '+
   '실제 완성·품질 승인된 유료 문단 수가 아니라 미검증 작성 상한입니다.',
  limitations:[
   '항목마다 독립적인 풀이가 가능한지는 실제 작성·검증 후에만 확정됩니다.',
   '근거가 약하거나 다른 항목과 중복되면 해당 문단이 생략될 수 있습니다.',
   '기존 12장·35항목 고정 제공 목표는 현재 상품 약속에 사용할 수 없습니다. 실제 구성과 가격은 미확정입니다.'
  ],
  purchaseEnabled:false,
  paymentVerificationAvailable:false,
  premiumReportCompleted:false,
  customerSaleApproved:false,
  modelCalls:0
 };
}
// Reuse the EXACT already-free domain reader paragraphs at the paid-copy
// boundary. A free example may not be resold as a fresh paid insight.
// Reconstruct the EXACT same FREE domain examples from the same plan as
// calculate(), without calling calculate() and its paid precharge/schema
// (which would recurse when the paid first-chapter writer asks for context).
// This is public writing context ONLY, never another birth-chart fact.
function alreadyPublicDomainReadings(packet,options){
 if(packet?.status!=='ready')throw Error('FREE_DOMAIN_CONTEXT_NEEDS_CALCULATED_PACKET');
 const blueprint=guidance.preflight(packet);
 const choice=selection.select(groups,blueprint,{mode:'adaptive-v1',
  readerQuestion:packet.person?.readerDecision,mbti:packet.person?.mbti});
 return independentDomainReadings(packet,blueprint,new Set(choice.plannedIds),options);
}
// The unauthenticated purchase route exposes scope, while the existing
// calculated manuscripts stay available to internal editorial checks.
function purchasePreview(summary){
 if(summary.status!=='ready')return summary;
 const {readingSample,interpretivePreviews,...preview}=summary;
 const first=preview.firstChapterFeasibility;
 // This route intentionally returns scope only. The internal free-reading
 // ledger is not delivered to this screen; do not claim it was shown.
 const publicTitle=topic=>({...topic,title:topic.title==='출생 해에서 확인한 전통적 뜻(이미 무료 공개)'?
  '출생 해에서 확인한 전통적 뜻(기본 풀이 후보)':topic.title});
 const estimate={...preview.estimate,chapters:preview.estimate.chapters.map(c=>({...c,
  eligibleTopics:c.eligibleTopics.map(publicTitle),excludedTopics:c.excludedTopics.map(publicTitle)}))};
 if(preview.readerReflectionPreview)return {...preview,estimate,firstChapterFeasibility:{...first,message:'직접 입력한 비교 항목은 아직 유료 보고서에서 제공하지 않습니다.'},notice:'기존 무료 풀이만 이용할 수 있습니다.'};
 if(first.buyerQuestionRouteAvailable===false)
  return {...preview,estimate:{...estimate,canAttemptGeneration:false},
   firstChapterFeasibility:{...first,message:first.message.replace(/무료 풀이(?:와 계산 결과는|는) 볼 수 있습니다\.$/,
    '현재 화면에서는 계산에 따른 구성안만 확인할 수 있습니다.')},
   notice:'현재 화면에서는 계산에 따른 구성안만 확인할 수 있습니다. 유료 보고서를 제공할 수 없는 질문입니다.'};
 return {...preview,estimate,
  firstChapterFeasibility:{...first,message:(first.birthTimeKnown===false?'출생시간을 입력하지 않아 시간에 따른 풀이는 제외합니다. ':'')+(first.status==='source-candidate-not-validated'?
   '입력에 맞춘 보고서의 계산 근거를 확인했습니다. 실제 원고 검증과 판매 승인이 완료되기 전에는 구매할 수 없습니다.':
   '현재 입력으로는 유료 첫 장의 해석 근거를 충분히 확인할 수 없습니다.')},
  notice:'입력에 맞춰 구성 후보를 확인했습니다. 기본 풀이 초안과 겹치는 근거 및 입력한 MBTI 설명이 포함될 수 있으며, 독립적인 유료 가치나 실제 보고서 항목은 검증되지 않았습니다.'
 };
}
module.exports={calculate,NAMES,independentDomainReadings,alreadyPublicDomainReadings,purchasePreview};
