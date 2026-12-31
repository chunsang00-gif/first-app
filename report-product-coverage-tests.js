'use strict';
const assert=require('node:assert/strict');
const coverage=require('./report-product-coverage');
const qa12=require('./report-qa12-chapter-topic-evidence-matrix');
const facts=require('./report-facts-node');
const cases=[
 ['1982-11-24','14:20','lunar',6,18],
 ['1994-07-15','14:20','solar',7,18],
 ['1994-01-15','14:20','solar',7,19],
 ['1994-05-15','20:20','solar',8,null]
];
const names=['NODE_ENV','RENDER','PAID_CORE_DEPTH_V2',
 'PAID_CORE_V2_CLASSICAL_WRITER','PAID_CORE_V2_CLAIM_LINKS',
 'PAID_CORE_V2_REQUIRED_RESEARCH_SLOT'];
(async()=>{
 const saved=Object.fromEntries(names.map(k=>[k,process.env[k]]));
 try{
  process.env.NODE_ENV='test';delete process.env.RENDER;
  for(const k of names.slice(2))delete process.env[k];
  // Checkout must bind the same solar-term clock as the real report.
  const offer=require('./report-checkout-offer');
  const boundary={calendar:'solar',birthDate:'2026-02-04',birthTime:'04:30',
   gender:'male',mbti:'ISFP'};
  const legacy=offer.build(boundary);
  assert.equal(legacy.inputFingerprint,'68a6e4eb80c17767d85fda3fbdd13fa38ec2c6eaa7a462badc90f2da4e748baf');
  // The clock fingerprint is preserved. The old scope is reconstructed
  // exactly; only the unsupported comparison candidate is removed in the
  // new ordinary offer, so old reserved orders cannot silently rebind.
  const {digest:newDigest,...oldScope}=legacy;
  oldScope.candidateTopicUpperBound++;oldScope.additionalTopicCandidateUpperBound++;
  assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(oldScope)).digest('hex'),
   '384a10f319f947162eb2b636b4280862efd0f65ddb36654a362278fb56637a27');
  assert.equal(newDigest,'cdc20a472702c4faa9776c530bd9513ece2fcfaad89653f15778331d0f52783d');
  assert.equal(legacy.candidateTopicUpperBound,16);
  assert.deepEqual(offer.build({...boundary,birthplace:'도쿄'}),legacy);
  let koreanOffer;
  for(const birthplace of ['서울','평택','경기도 안성','대한민국']){
   const d={...boundary,birthplace},estimate=coverage.calculate(d).estimate;
   const actual=offer.build(d);
   assert.equal(actual.candidateTopicUpperBound,estimate.evidenceEligibleTopicUpperBound,
    'checkout must reflect the verified Korean solar-term clock');
   assert.equal(actual.candidateTopicUpperBound,17);
   assert.notEqual(actual.inputFingerprint,legacy.inputFingerprint);
   assert.deepEqual(actual.plannedChapterIds,estimate.chapters.filter(c=>c.includedInPlan).map(c=>c.id));
   if(koreanOffer)assert.deepEqual(actual,koreanOffer);else koreanOffer=actual;
   assert.throws(()=>offer.build({...d,birthTime:'05:02'}),/ADAPTIVE_OFFER_PREVIEW_NOT_VERIFIED/);
   assert.throws(()=>offer.build({...d,unknownBirthTime:true}),/ADAPTIVE_OFFER_PREVIEW_NOT_VERIFIED/);
  }
  const after={...boundary,birthTime:'05:15'};
  assert.notEqual(offer.build({...after,birthplace:'서울'}).inputFingerprint,
   offer.build(after).inputFingerprint,'clock policy is bound even for equal plan counts');
  // Work71: exercise the ACTUAL customer preview + its actual chapter scope,
  // not only a fake blueprint in report-chapter-selection-tests.js.
  // A topical sentence must not be sold as a personal decision plus synthesis.
  const merged=coverage.calculate({calendar:'solar',birthDate:'1990-02-15',birthTime:'08:20',
   gender:'male',mbti:'ISFP',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.'});
  assert.equal(merged.estimate.plannedChapters,6);
  assert(merged.estimate.chapters.find(row=>row.id==='year_2027').includedInPlan);
  const mergedWork=merged.estimate.chapters.find(row=>row.id==='year_2027_career');
  assert.equal(mergedWork.includedInPlan,false);
  assert(mergedWork.omittedReason.includes('2027년 기본 장'));
  const scopeBase={calendar:'solar',birthDate:'1994-07-15',
   birthTime:'14:20',gender:'male',mbti:'ISFP'};
  const scoped=q=>coverage.calculate({...scopeBase,readerDecision:q});
  const topical=scoped('적금 만기일이 궁금합니다.');
  const moneyChoice=scoped('적금을 유지할지 대출을 상환할지 고민입니다.');
  const pressureConcern=scoped('스트레스와 피로를 줄이고 싶다.');
  const selectedIds=x=>x.estimate.chapters.filter(c=>c.includedInPlan).map(c=>c.id);
  for(const x of [topical,moneyChoice,pressureConcern]){
   assert.equal(x.status,'ready');
   assert.equal(x.purchaseEnabled,false);
   assert.equal(x.modelCalls,0);
  }
  assert(!selectedIds(topical).includes('decision'));
  assert(!selectedIds(topical).includes('integrated_judgment'));
  assert(selectedIds(topical).includes('money'));
  assert(!selectedIds(moneyChoice).includes('decision'));
  assert(!selectedIds(moneyChoice).includes('integrated_judgment'));
  assert(selectedIds(moneyChoice).includes('money'),
   'the exact financial dilemma is owned by its original money domain');
  assert(selectedIds(moneyChoice).includes('mbti_contradiction'),
   'the independent user-reported MBTI explanation still belongs in the report');
  const duplicateReasons=moneyChoice.estimate.chapters.filter(c=>
   ['decision','integrated_judgment'].includes(c.id)).map(c=>c.omittedReason);
  assert.equal(duplicateReasons.length,2);
  assert(duplicateReasons.every(x=>x.includes('같은 고민을')&&x.includes('반복')),
   'the buyer must see why the two generic chapters were honestly removed');
  assert(!selectedIds(pressureConcern).includes('decision'));
  assert(!selectedIds(pressureConcern).includes('integrated_judgment'));
  const noChoiceReasons=topical.estimate.chapters.filter(c=>
   ['decision','integrated_judgment'].includes(c.id)).map(c=>c.omittedReason);
  assert(noChoiceReasons.every(x=>/고객|선택|비교/.test(x)&&
   !x.includes('근거가 부족합니다')),
   'a topic-only buyer must be told the REAL omission reason, not false missing evidence');
  const pressureBase={calendar:'solar',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'ISFP'};
  const pressureChoice=coverage.calculate({...pressureBase,
   readerDecision:'업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.'});
  assert.equal(pressureChoice.status,'ready');
  assert.equal(pressureChoice.purchaseEnabled,false);
  assert.equal(pressureChoice.modelCalls,0);
  const decisionRows=pressureChoice.estimate.chapters.filter(c=>['decision','integrated_judgment'].includes(c.id));
  assert.equal(decisionRows.length,2);
  assert(decisionRows.every(x=>!x.includedInPlan&&x.omittedReason.includes('업무 압박의 두 선택은 입력됐지만')),
   'customer preview must acknowledge the verified pressure pair without promising an extra chapter');
  const omitted=(readerDecision)=>coverage.calculate({...pressureBase,readerDecision}).estimate.chapters
   .filter(c=>['decision','integrated_judgment'].includes(c.id));
  for(const q of [undefined,'업무 압박 때문에 책임 범위가 고민입니다.',
   '마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.'])
   assert(omitted(q).every(x=>!x.includedInPlan&&!x.omittedReason.includes('업무 압박의 두 선택은 입력됐지만')));
  // Same chart and question: an absent preference cannot be sold as an MBTI comparison.
  const mbtiRows=Object.fromEntries(['ISFP','ENTJ','모름'].map(mbti=>[mbti,
   coverage.calculate({...pressureBase,mbti,readerDecision:'업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.'})
    .estimate.chapters.find(c=>c.id==='mbti_contradiction')]));
  for(const type of ['ISFP','ENTJ'])assert.equal(mbtiRows[type].includedInPlan,true);
  assert.equal(mbtiRows['모름'].includedInPlan,false,'must not advertise MBTI comparison when no type was entered');
  assert.match(mbtiRows['모름'].omittedReason,/MBTI.*입력/);
  const checked=[];
  for(const [birthDate,birthTime,calendar,chapters,expectedEligible] of cases){
   const input={calendar,birthDate,birthTime,gender:'male',
    mbti:'ISFP',name:'TEST_DO_NOT_EXPOSE',birthplace:'TEST_ADDRESS_DO_NOT_EXPOSE',
    ...(calendar==='lunar'?{leapMonth:false}:{})};
   const before=JSON.stringify(input);
   const result=coverage.calculate(input);
   // Compare the customer-facing counts with a fresh independent recalculation
   // of the ACTUAL adaptive writer's active topics, not historic 9-chapter
   // arithmetic that silently includes three now-omitted editorial chapters.
   const packet=facts.build(input,2027);
   const historicalPlan=require('./report-analysis-guidance').preflight(packet);
   const writerPlan=require('./report-native-mbti-difference-omission').ordinaryPlan(packet,historicalPlan);
   assert.equal(historicalPlan.mbti_contradiction.topicTasks.difference.mode,'use-primary');
   assert.equal(writerPlan.mbti_contradiction.topicTasks.difference.mode,'state-limits');
   const chosen=require('./report-chapter-selection').select(
    require('./report-qa11-premium-scope-audit').GROUPS,writerPlan,
    {mode:'adaptive-v1',readerQuestion:packet.person?.readerDecision});
   const eligible=chosen.plannedIds.reduce((n,id)=>
    n+Object.values(writerPlan[id].topicTasks).filter(t=>t.mode!=='state-limits').length,0);
   assert.deepEqual(result.estimate.chapters.filter(x=>x.includedInPlan)
    .map(x=>x.id),chosen.plannedIds,
    'public chapter labels must match the real generator selection');
   if(expectedEligible!==null)assert.equal(eligible+1,expectedEligible,
    'historical source-candidate count remains exact; only one unverified comparison is now unavailable');
   assert.equal(JSON.stringify(input),before,'never rewrite caller birth data');
   assert.equal(result.status,'ready');
   assert.equal(result.kind,'prepurchase-report-scope-v1');
   assert.equal(result.firstChapterFeasibility.kind,
    'prepurchase-first-chapter-differentiation-v1');
   assert.equal(result.firstChapterFeasibility.status,'not-qualified',
    'buyer-neutral preview must not advertise a novel paid first chapter');
   assert.equal(result.firstChapterFeasibility.customerSaleApproved,false);
   assert.equal(result.firstChapterFeasibility.newPaymentEnabled,false);
   assert.equal(result.firstChapterFeasibility.additionalModelCalls,0);
   assert(!/TEST_DO_NOT_EXPOSE|TEST_ADDRESS_DO_NOT_EXPOSE/.test(
    JSON.stringify(result.firstChapterFeasibility)),
    'first-chapter status must never leak personal identifying fields');
   const planned=result.estimate.chapters.filter(row=>row.includedInPlan).map(row=>row.id);
   assert(!planned.some(id=>['decision','stress','integrated_judgment'].includes(id)),
    'buyer-neutral paid report must NOT advertise the three repetitive chapters');
   assert.deepEqual(result.estimate.chapters.filter(row=>
    ['decision','stress','integrated_judgment'].includes(row.id))
    .map(row=>row.omittedReason),[
     '고객이 비교하거나 결정할 선택을 구체적으로 적지 않아 일반 조언을 반복하는 선택 장은 제외했습니다.',
     '스트레스에 관한 별도 질문이 없거나 해당 분야의 독립된 풀이가 없어 이 장을 제외했습니다.',
     '독립적으로 비교할 고객 선택이 없어 기존 풀이를 반복하는 종합 장은 제외했습니다.'
    ]);

   assert.equal(result.readingSample.kind,'free-calculated-meaning-preview-v1');
   assert.equal(result.readingSample.status,'calculated-example');
   assert.equal(result.readingSample.modelCalls,0);
   assert.equal(result.readingSample.completedPremiumParagraphs,0);
   assert.equal(result.readingSample.humanEditorialApproved,false);
   assert([3,4].includes(result.readingSample.cards.length),
    'known-hour chart may add a fourth card only for a verified month-to-visible-stem link');
   assert(result.readingSample.cards[0].text.includes('태어난 달'));
   assert(!result.readingSample.cards[0].text.includes('반대로 안쪽'),
    'the free intro must not use the old mirror-condition boilerplate');
   assert(!result.readingSample.cards[0].text.includes('둘 다 중요합니다'));
   assert(result.readingSample.cards.at(-1).text.includes('2027년'));
   assert(!/TEST_DO_NOT_EXPOSE|TEST_ADDRESS_DO_NOT_EXPOSE/.test(JSON.stringify(result.readingSample)));
   assert(Array.isArray(result.interpretivePreviews));
   assert(result.interpretivePreviews.length<=2);
   assert(result.interpretivePreviews.every(row=>
    ['money.earning','career.workstyle'].includes(row.id)&&
    row.title&&row.text.length>=130));
   assert(!/TEST_DO_NOT_EXPOSE|TEST_ADDRESS_DO_NOT_EXPOSE/.test(
    JSON.stringify(result.interpretivePreviews)),
    'never return private name or location in substantive mini-readings');
   assert(!/(?:natal\\.|annual\\.|facts\\.|person\\.)/.test(
    JSON.stringify(result.interpretivePreviews)),
    'displayed preview must not expose internal source identifiers');

   assert(!/(?:natal\\.|annual\\.|facts\\.)/.test(JSON.stringify(result.readingSample)),
    'actual source identifiers belong in internal audit, not public copy');

   assert.equal(result.catalog.chapterDefinitions,12);
   assert.equal(result.catalog.topicDefinitions,35);
   assert.equal(result.catalog.originallyPlannedTopics,35);
   assert.equal(result.catalog.historicalDefinitionShortfall,0);
   const selectedCoverage=result.estimate.chapters.filter(x=>x.includedInPlan);
   const unselectedCoverage=result.estimate.chapters.filter(x=>!x.includedInPlan);
   const omittedWithin=selectedCoverage.reduce((n,x)=>n+x.excludedTopics.length,0);
   const excludedChapters=unselectedCoverage.reduce((n,x)=>n+x.definedTopicSlots,0);
   assert.equal(result.estimate.excludedDefinedTopicsWithinPlannedChapters,
    omittedWithin);
   assert.equal(result.estimate.topicsUnavailableBecauseChaptersOmitted,
    excludedChapters);
   assert.equal(result.estimate.totalDefinedTopicsNotEligible,
    omittedWithin+excludedChapters);
   assert.equal(35,eligible+omittedWithin+excludedChapters);
   assert.equal(35-eligible,omittedWithin+excludedChapters);
   for(const c of result.estimate.chapters){
    assert(Array.isArray(c.excludedTopics));
    if(!c.includedInPlan){assert.deepEqual(c.excludedTopics,[]);continue;}
    assert.equal(c.eligibleTopicUpperBound+c.excludedTopics.length,c.definedTopicSlots);
    const present=new Set(c.eligibleTopics.map(x=>x.id));
    const missing=new Set(c.excludedTopics.map(x=>x.id));
    assert.equal(present.size+missing.size,c.definedTopicSlots);
    assert([...missing].every(id=>!present.has(id)));
    assert(c.excludedTopics.every(t=>t.title&&t.reason&&
     !/natal\\.|person\\.|facts\\.|TEST_DO_NOT_EXPOSE/.test(t.reason)));
   }
   assert.equal(result.estimate.plannedChapters,chapters);
   assert.equal(result.estimate.evidenceEligibleTopicUpperBound,eligible);
   assert.equal(result.estimate.freeBaselineTopicCount,1,
    'mandatory birth-month explanation was already FREE');
   assert.equal(result.estimate.additionalTopicCandidateUpperBound,eligible-1,
    'potential NEW paragraphs must exclude the already free month-only strength');
   const coreScope=result.estimate.chapters.find(x=>x.id==='saju_core');
   assert.equal(coreScope.freeBaselineTopicCount,1);
   assert.equal(coreScope.additionalTopicCandidateUpperBound,
    coreScope.eligibleTopicUpperBound-1);
   assert.equal(coreScope.eligibleTopics.find(x=>x.id==='strength').alreadyFreeBaseline,true);
   assert(result.estimate.chapters.flatMap(x=>x.eligibleTopics)
    .filter(x=>x.alreadyFreeBaseline).length===1,
    'only the real month-strength paragraph is a known free recap');
   assert.equal(result.estimate.targetChapterCount,12);
   assert.equal(result.estimate.targetTopicCount,35);
   assert.equal(result.estimate.chaptersNotSelected,12-chapters);
   assert.equal(result.estimate.topicUpperBoundGapToTarget,35-eligible);
   assert.equal(result.estimate.advertised12x35NotDeliverable,true);
   const proposal=result.productProposal;
   assert.equal(proposal.kind,'chart-specific-evidence-scoped-product-proposal-v1');
   assert.equal(proposal.status,'draft-not-for-sale');
   assert.equal(proposal.plannedChapterCount,chapters);
   assert.equal(proposal.topicCandidateUpperBound,eligible);
   assert.equal(proposal.freeBaselineTopicCount,1);
   assert.equal(proposal.additionalTopicCandidateUpperBound,eligible-1);
   assert.equal(proposal.mainChapterCount+proposal.conditionalChapterCount,chapters);
   assert.equal(proposal.mainTopicCandidateUpperBound+
    proposal.conditionalTopicCandidateUpperBound,eligible);
   assert.equal(proposal.fixed12ChaptersPromised,false);
   assert.equal(proposal.fixed35TopicsPromised,false);
   assert.equal(proposal.pricingDecided,false);
   assert.equal(proposal.paymentEnabled,false);
   assert.equal(proposal.humanEditorialApproved,false);
   assert(result.notice.includes('기본 해석 '+proposal.mainChapterCount+'개 장'));
   assert(result.notice.includes('조건부 2027년 분야별 해석 '+proposal.conditionalChapterCount+'개 장'));
   assert(result.notice.includes('전체 작성 후보는 최대 '+eligible+'개'));
   assert(result.notice.includes('무료에서 제공한 해석 근거'));
   assert(!result.notice.includes('추가 풀이 후보는 최대'));
   assert.equal(result.valueDisclosure.topicCount,eligible);
   assert(result.notice.includes('실제 완성·품질 승인된 유료 문단 수가 아니라'));
   assert(!/TEST_DO_NOT_EXPOSE|TEST_ADDRESS_DO_NOT_EXPOSE/.test(result.notice),
    'customer notice cannot echo sensitive input');
   assert.equal(result.estimate.chapters.length,12);
   assert.equal(result.estimate.chapters.filter(x=>x.includedInPlan).length,chapters);
   assert.equal(result.estimate.chapters.reduce((n,x)=>n+x.eligibleTopicUpperBound,0),eligible);
   assert.equal(result.estimate.chapters.reduce((n,x)=>n+x.eligibleTopics.length,0),eligible,
    'the sum of actually displayed topic questions must equal the verified preflight upper bound');
   assert.deepEqual([...result.productProposal.mainChapterIds,
    ...result.productProposal.conditional2027ChapterIds].sort(),
    result.estimate.chapters.filter(x=>x.includedInPlan).map(x=>x.id).sort(),
    'the product proposal may never contain a section not selected by the actual paid writer');
   const blueprint=writerPlan;
   const outline=require('./report-outline').topics;
   for(const chapter of result.estimate.chapters){
    const allowed=chapter.includedInPlan?Object.keys(outline[chapter.id]).filter(topic=>
     blueprint[chapter.id].topicTasks[topic]?.mode!=='state-limits'):[];
    assert.deepEqual(chapter.eligibleTopics.map(t=>t.id),allowed,
     'question list must match the same source plan as the paid writer');
    assert(chapter.eligibleTopics.every(t=>t.title.length>8&&
     !/^(?:natal\\.|facts\\.|person\\.)/.test(t.title)),
     'visible questions must be readable without disclosing calculated raw references');
    if(!chapter.includedInPlan)assert.deepEqual(chapter.eligibleTopics,[]);
   }
   assert.equal(result.purchaseEnabled,false);
   assert.equal(result.paymentVerificationAvailable,false);
   assert.equal(result.premiumReportCompleted,false);
   assert.equal(result.customerSaleApproved,false);
   assert.equal(result.modelCalls,0);
   assert.equal(JSON.stringify(result).includes('TEST_DO_NOT_EXPOSE'),false);
   assert.equal(JSON.stringify(result).includes('TEST_ADDRESS_DO_NOT_EXPOSE'),false);
   assert.equal(JSON.stringify(result).includes(birthDate),false);
   assert(result.estimate.selectedDefinedTopicUpperBound>=eligible);
   assert(result.estimate.canAttemptGeneration);
   for(const chapter of result.estimate.chapters){
    assert(chapter.name.length>=2);
    if(!chapter.includedInPlan){
     assert(chapter.omittedReason);
     assert.equal(chapter.eligibleTopicUpperBound,0);
    }
   }
   checked.push({birthDate,plannedChapters:chapters,upperBound:eligible});
  }
  const chartWithHour=coverage.calculate({calendar:'solar',
   birthDate:'1994-07-15',birthTime:'14:20',gender:'male',mbti:'ISFP'});
  const income=chartWithHour.interpretivePreviews.find(x=>x.id==='money.earning');
  const career=chartWithHour.interpretivePreviews.find(x=>x.id==='career.workstyle');
  assert(income&&career,'the real natal chart must expose both independently supported domains');
  assert(income.text.includes('대가를 정하는 가상 상황'));
  assert(career.text.includes('새로운 작업 방식을 적용하는 가상 상황'));
  assert.notEqual(income.text,career.text,
   'career interpretation cannot be the same money paragraph with different heading');
  assert(income.text.includes('첫 번째 조건만')&&income.text.includes('반대로'));
  assert(career.text.includes('앞의 조건만')&&career.text.includes('뒤의 조건만'));
  assert(!/(?:실제 소득이나|실제 업무 능력이나)/.test(income.text.slice(0,30)),
   'the reader explanation should lead with the traditional difference');
  const directLink=chartWithHour.readingSample.cards.find(x=>x.id==='month-visible-link');
  assert(directLink&&directLink.text.includes('태어난 시간'),
   'the exact verified 丁 month-hidden to 丁 birth-hour visible relationship should be explained');
  assert(directLink.title.includes('다른 출생 자리에서 확인한 연결'),
   'the free preview must say source linkage, not promise a new personality interpretation');
  assert(directLink.text.includes('정확히 같은 글자로 확인됩니다'));
  assert(directLink.text.includes('역할과 승인·검수의 기준')&&
   directLink.text.includes('반복해서 들어갈 비용과 관리 자원'),
   'the actual 1994 chart exposes distinct authority and recurring-cost questions');
  assert(directLink.text.includes('태어난 달에 숨겨진 중심 글자 하나만 읽으면')&&
   directLink.text.includes('되풀이되는 별도 분류를 놓치게 됩니다'),
   'the chart-specific distinction must show exactly what the natal month baseline omitted');
  assert(!/(?:여섯 달|운영하는 가상의 상황|첫 번째 조건만|반대로 두 번째 조건만|장비|납품)/.test(directLink.text),
   'rejected reusable adult-workplace examples may not return to the real customer preview');
  assert(directLink.text.includes('두 글자 사이에는')&&directLink.text.includes('도와주는 방향'),
   'the actual Ding/己 elements must determine their verified direction, not a fixed template');
  assert(directLink.text.includes('실제 생활의 행동이나 능력')&&
   directLink.text.includes('판단할 수는 없습니다'),
   'new reader-friendly limit must still explicitly reject unsupported lived-behavior conclusions');
  assert(!/(?:실제로 성실한 사람|돈을 잘 번다|재물운이 강하다)/.test(directLink.text),
   'a chart-specific hypothetical cannot become a verified personal trait');
  assert(!directLink.text.includes('辛')&&!directLink.text.includes('壬'),
   'reader copy should not become an unexplained character ledger');
  // A 2018 birth is still a minor for the 2027 preview. Do not smuggle
  // the rejected adult factory/job story into the free personalized card.
  const youngerDates=['2018-02-15','2018-05-15','2018-07-15','2018-10-15'];
  for(const birthDate of youngerDates){
   const younger=coverage.calculate({calendar:'solar',birthDate,birthTime:'14:20',
    gender:'female',mbti:'ISFP'});
   assert.equal(younger.status,'ready');
   const text=younger.readingSample.cards.map(x=>x.text).join(' / ');
   assert(!/(?:여섯 달간 운영|회사에서|납품 일정|장비 운영|업무 인수인계)/.test(text),
    'free personal preview cannot assume a child runs an adult workplace: '+birthDate);
   assert.deepEqual(younger.interpretivePreviews,[],
    'adult income and workstyle mini-readings must not appear to child users');
   const link=younger.readingSample.cards.find(x=>x.id==='month-visible-link');
   if(link){
    assert(!/(?:운영하는 가상의 상황|월급|회사|직장|납품)/.test(link.text));
    assert(link.text.includes('정확히 같은 글자로 확인됩니다'));
   }
  }
  const alteredHour=coverage.calculate({calendar:'solar',
   birthDate:'1994-07-15',birthTime:'20:20',gender:'male',mbti:'ISFP'});
  assert(!alteredHour.readingSample.cards.some(x=>x.id==='month-visible-link'&&
   x.text.includes('태어난 시간')),
   'an altered birth hour must never inherit an old month-to-hour link');
  const alternateYear=coverage.calculate({calendar:'solar',
   birthDate:'1994-01-15',birthTime:'14:20',gender:'male',mbti:'ISFP'});
  const yearLink=alternateYear.readingSample.cards.find(x=>x.id==='month-visible-link');
  assert(yearLink&&yearLink.text.includes('태어난 해'),
   'a genuine year exposure must be about the year rather than a generic hour case');
  assert.notEqual(yearLink.text,directLink.text,
   'the independent chart must produce a different role-grounded conditional reading');
  assert(!/(?:태어난 해을|태어난 해를을|태어난 시간를|태어난 시간을을)/.test(
   [yearLink.text,directLink.text].join(' ')),
   'year/hour linkage must never attach the wrong Korean object particle');
  assert(directLink.text.includes('태어난 시간을 나타내는'),
   'the birth-hour linkage must say 시간을, not 시간를');
  const unknownTime=coverage.calculate({calendar:'solar',birthDate:'2001-11-03',
   unknownBirthTime:true,birthTime:'12:00',gender:'male',mbti:'모름'});
  assert.equal(unknownTime.status,'ready');
  const unknownPreview=coverage.purchasePreview(unknownTime);
  assert.match(unknownPreview.firstChapterFeasibility.message,/출생시간을 입력하지 않아 시간에 따른 풀이는 제외/);
  const unknownCore=unknownPreview.estimate.chapters.find(row=>row.id==='saju_core');
  assert(!unknownCore.eligibleTopics.some(topic=>topic.title.includes('출생시간에서 확인')));
  assert(!unknownTime.readingSample.cards.some(x=>x.id==='year-hour'||(
   x.id==='month-visible-link'&&x.text.includes('태어난 시간'))),
   'unknown birth time must never include an hour-derived traditional interpretation');
  assert(unknownTime.readingSample.note.includes('잠정 계산'),
   'unknown birth hour must disclose the boundary limitation to readers');
  assert.deepEqual(unknownTime.interpretivePreviews,[],
   'unknown birth hour is not an adult paid-source cross-domain sample');
  const independent=cases.map(([birthDate,birthTime,calendar])=>coverage.calculate({
   calendar,birthDate,birthTime,gender:'male',mbti:'ISFP',
   ...(calendar==='lunar'?{leapMonth:false}:{})
  }).readingSample.cards.map(c=>c.text).join(' / '));
  assert(new Set(independent).size>=3,
   'the free explanation must change with actually computed natal symbols across charts');
  // Source scope rather than a hardcoded four-chart lookup:
  // a different MBTI field cannot fabricate a new natal ten-god relation.
  const input={calendar:'solar',birthDate:'1994-07-15',birthTime:'14:20',
   gender:'male',mbti:'모름'};
  const noMBTI=coverage.calculate(input);
  assert.equal(noMBTI.catalog.topicDefinitions,35);
  assert.equal(noMBTI.catalog.historicalDefinitionShortfall,0);
  const mbti=noMBTI.estimate.chapters.find(x=>x.id==='mbti_contradiction');
  assert(mbti.excludedTopics.some(x=>x.id==='information'&&x.reason.includes('MBTI')));
  assert(mbti.excludedTopics.some(x=>x.id==='judgment'&&x.reason.includes('MBTI')));
  assert(mbti.excludedTopics.some(x=>x.id==='energy'&&x.reason.includes('MBTI')));
  assert(mbti.excludedTopics.some(x=>x.id==='planning'&&x.reason.includes('MBTI')));
  const visibleUI=require('node:fs').readFileSync(
   require('node:path').join(__dirname,'live-report-ui.js'),'utf8');
  const purchasePreview=coverage.purchasePreview(noMBTI);
  assert.equal(Object.hasOwn(purchasePreview,'readingSample'),false);
  assert.equal(Object.hasOwn(purchasePreview,'interpretivePreviews'),false);
  assert.deepEqual(purchasePreview.estimate,noMBTI.estimate);
  assert(!visibleUI.includes('sample.cards.map'));
  assert(!visibleUI.includes('interpretivePreviews'));
  assert.equal(noMBTI.customerSaleApproved,false);
  // Customer-visible first-chapter status must match the ACTUAL server
  // precharge writer, not optimistic chapter/topic counts.
  const questionInput=require('./qa-next-first-chapter-offline-preflight').SAMPLE;
  const candidate=coverage.calculate(questionInput);
  const actualPrecharge=require('./report-paid-core-precharge-value')
   .inspect(questionInput);
  assert.equal(actualPrecharge.eligible,false,
   'same hour hidden category exists in year/day and cannot silently be monetized');
  assert.equal(actualPrecharge.reason,
   'hour-role-already-in-other-natal-pillar-unreviewed-positional-meaning');
  assert.equal(candidate.firstChapterFeasibility.status,'not-qualified');
  assert(candidate.firstChapterFeasibility.message.includes('원국의 다른 위치'));
  assert.equal(candidate.firstChapterFeasibility.customerSaleApproved,false);
  assert.equal(candidate.purchaseEnabled,false);
  const withoutTime=coverage.calculate({...questionInput,
   unknownBirthTime:true,birthTime:'12:00'});
  assert.equal(withoutTime.firstChapterFeasibility.status,'not-qualified');
  assert.equal(withoutTime.purchaseEnabled,false);
  // A novel source alone no longer authorizes a generic work/skill
  // question for which the exact ordinary career answer is unavailable.
  const unsupportedInput={
   calendar:'solar',birthDate:'1982-10-15',birthTime:'02:20',
   gender:'male',mbti:'ISFP',
   readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.'
  };
  const unsupportedPrecharge=require('./report-paid-core-precharge-value').inspect(unsupportedInput);
  assert.equal(unsupportedPrecharge.wholeNatalHourRoleNotRepeated,true);
  assert.equal(unsupportedPrecharge.eligible,false);
  assert.equal(unsupportedPrecharge.reason,'buyer-work-skill-comparison-route-unavailable');
  const unsupported=coverage.calculate(unsupportedInput);
  assert.equal(unsupported.firstChapterFeasibility.status,'not-qualified');
  assert.equal(unsupported.firstChapterFeasibility.buyerQuestionRouteAvailable,false);
  assert(unsupported.firstChapterFeasibility.message.includes('두 선택의 답변을 따로 검증할 수 없어'));
  assert.equal(unsupported.firstChapterFeasibility.newPaymentEnabled,false);
  assert.equal(unsupported.firstChapterFeasibility.customerSaleApproved,false);
  assert.equal(unsupported.purchaseEnabled,false);
  // Exact supported 1964 work/skill route is still a source candidate,
  // not an independently reviewed paid manuscript or live purchase.
  const uniqueInput={calendar:'solar',birthDate:'1964-05-10',birthTime:'02:20',
   birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',
   readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'};
  const uniquePrecharge=require('./report-paid-core-precharge-value').inspect(uniqueInput);
  assert.equal(uniquePrecharge.wholeNatalHourRoleNotRepeated,true);
  assert.equal(uniquePrecharge.eligible,true);
  assert.equal(uniquePrecharge.reason,'verified-hour-addition-awaits-human-review');
  const uniqueSource=coverage.calculate(uniqueInput);
  assert.equal(uniqueSource.firstChapterFeasibility.status,'source-candidate-not-validated');
  assert(uniqueSource.firstChapterFeasibility.message.includes('현재 구매할 수 없습니다'));
  assert.equal(uniqueSource.firstChapterFeasibility.customerSaleApproved,false);
  assert.equal(uniqueSource.purchaseEnabled,false);
  const currentUI=require('node:fs').readFileSync(
   require('node:path').join(__dirname,'live-report-ui.js'),'utf8');
  assert(currentUI.includes('유료 보고서 제공 여부'));
  assert(currentUI.includes('firstChapter.message'));
  assert(currentUI.includes('계산 근거 후보만 확인 · 현재 유료 판매 불가'));
  assert(currentUI.includes('firstChapter.status'));
  assert(currentUI.includes('firstChapter.newPaymentEnabled!==false'));
  assert(currentUI.indexOf('firstChapterHtml}')<
   currentUI.indexOf('맞춤형 심화 풀이 구성안'),
   'buyer must see qualification status before the aspirational report scope');
  const fake={...input,chart:{year:'甲子',month:'甲子',day:'甲子',hour:'甲子'},
   facts:{tenGods:{year:{stemTenGod:'정재'}}},purchaseEnabled:true};
  const actual=coverage.calculate(fake);
  assert.equal(JSON.stringify(actual),JSON.stringify(noMBTI),
   'forged caller chart or purchaseEnabled may not control server report scope');
  // Stage-independent source ownership: a single wealth subtype, even
  // when repeated in several positions, does not support selling earning
  // and spending as two independent personal interpretations.
  const base=facts.build({calendar:'solar',birthDate:'1994-07-15',
   birthTime:'14:20',gender:'male',mbti:'ISFP'},2027);
  assert.equal(base.status,'ready');
  function symbolicProfile(rows){
   const packet=structuredClone(base);
   for(const position of ['year','month','day','hour']){
    packet.facts.tenGods[position].stemTenGod='비견';
    packet.facts.tenGods[position].hiddenStems=[];
   }
   for(const [position,tenGod] of rows)
    packet.facts.tenGods[position].stemTenGod=tenGod;
   const plan=require('./report-analysis-guidance').preflight(packet);
   return plan.money.topicTasks;
  }
  const oneWealth=symbolicProfile([['year','정재']]);
  assert.equal(oneWealth.earning.mode,'use-primary');
  assert.equal(oneWealth.spending.mode,'state-limits',
   'one wealth subtype alone must not create both paid financial topics');
  assert.deepEqual(oneWealth.spending.allowedSourceRefs,[]);
  const repeatedWealth=symbolicProfile([['year','정재'],['month','정재']]);
  assert.equal(repeatedWealth.spending.mode,'state-limits',
   'two positions with the same traditional subtype are not automatically two different claims');
  const distinctWealth=symbolicProfile([['year','정재'],['month','편재']]);
  assert.equal(distinctWealth.spending.mode,'use-primary',
   'different genuine wealth subtypes can support distinct questions, subject to final review');
  const wealthAndOutput=symbolicProfile([['year','정재'],['month','식신']]);
  assert.equal(wealthAndOutput.spending.mode,'use-primary',
   'an independent production/output meaning can separate earning from wealth stewardship');
  const onlyOutput=symbolicProfile([['year','식신']]);
  assert.equal(onlyOutput.earning.mode,'use-primary');
  assert.equal(onlyOutput.spending.mode,'state-limits');
  assert.deepEqual(onlyOutput.spending.allowedSourceRefs,[]);
  console.log('PRODUCT_COVERAGE='+JSON.stringify({
   samples:checked.length,
   definedChapters:Object.keys(require('./report-outline').topics).length,
   definedTopics:Object.values(require('./report-outline').topics)
    .reduce((sum,topics)=>sum+Object.keys(topics).length,0),
   actualProviderCalls:0,purchaseStillDisabled:true,
   clientSuppliedChartIgnored:true,personalInputNotEchoed:true,
   results:checked
  }));
 }finally{
  for(const [k,v] of Object.entries(saved))
   if(v===undefined)delete process.env[k];else process.env[k]=v;
 }
})().catch(e=>{console.error(e);process.exitCode=1});
