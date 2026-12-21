'use strict';
// Exact normal paid transport capture, disconnected before fetch. Synthetic only.
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const coverage=require('./report-product-coverage');
const readiness=require('./report-paid-core-precharge-value');
const writer=require('./report-generation-request');
const INPUT={calendar:'solar',birthDate:'1994-10-15',birthTime:'02:20',gender:'male',mbti:'ISFP',
 readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
const MODEL='gpt-6-luna';
async function inspect(){
 for(const setting of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL'])
  assert(!Object.hasOwn(process.env,setting),'launch this offline capture with a clean environment');
 const oldFetch=global.fetch;
 process.env.OPENAI_API_KEY='synthetic-do-not-use';
 process.env.REPORT_MODEL=MODEL;
 let transport,expected,facts,wireRequests=0,promptAttempts=0;
 global.fetch=async(url,options)=>{
  wireRequests++;
  assert.equal(url,'https://api.openai.com/v1/responses');
  assert.equal(wireRequests,1,'a preview never calls any transport; capture exactly one request');
  transport=options.body;
  throw Error('OFFLINE_STOP_BEFORE_FIRST_NETWORK_REQUEST');
 };
 try{
  const shown=coverage.calculate(INPUT);
  const precheck=readiness.inspect(INPUT);
  assert.equal(shown.status,'ready');
  assert.equal(shown.purchaseEnabled,false);
  assert.equal(precheck.eligible,true);
  assert.equal(precheck.customerSaleApproved,false);
  assert.equal(wireRequests,0);
  await assert.rejects(generate(INPUT,prompt=>{
   promptAttempts++;
   assert.equal(promptAttempts,1);
   assert.equal(prompt.stage,'body');
   assert.deepEqual(prompt.requestedSections,['saju_core']);
   facts=prompt.facts;
   expected=writer.compile(prompt);
   return callOpenAI(prompt);
  },()=>{},()=>{},[],{paidWholeNatalContext:true}),/AI report service request failed/);
  assert.equal(wireRequests,1);
  assert.equal(promptAttempts,1);
  const request=JSON.parse(transport);
  const payload=JSON.parse(request.input[1].content);
  assert.equal(request.model,MODEL);
  assert.equal(request.max_output_tokens,18000,
   'current ordinary first-chapter provider output ceiling changed; refresh the cost review');
  assert.equal(request.reasoning?.effort,'none');
  assert(!Object.hasOwn(request,'tools')&&!Object.hasOwn(request,'tool_choice'));
  assert.equal(request.store,false);
  assert.equal(request.text.format.strict,true);
  const core=expected.task.chapters.saju_core;
  const t=core.topics.temperament;
  const extra=t.sourceOwnedHourExtension;
  const sameFree=core.coreReaderChoiceContext.alreadyPublicFreeReading;
  for(const seen of sameFree.cards)
   assert.equal(seen.text,shown.readingSample.cards.find(card=>card.id===seen.id).text);
  const freeFull=require('./report-reading-sample').build(facts);
  assert.deepEqual(shown.readingSample.cards,freeFull.cards);
  assert(sameFree.cards.some(x=>x.id==='birth-month'));
  assert(sameFree.cards.some(x=>x.id==='year-hour'));
  for(const seen of sameFree.domainReadings)
   assert.equal(seen.text,shown.interpretivePreviews.find(card=>card.id===seen.id)?.text);
  assert.equal(extra.readerDomain,'money');
  assert(extra.twoBuyerChoicesParsed&&extra.wholeNatalCategoryDistinct);
  assert.equal(core.coreReaderChoiceContext.mayCiteAsCalculatedEvidence,false);
  assert.deepEqual(extra.sourceRefs,['natal.hour.stem','natal.hour.hidden.己']);
  const linkedFreeRefs=coverage.alreadyPublicDomainReadings(facts,{includeSourceRefs:true});
  assert(linkedFreeRefs.some(card=>card.sourceRefs.includes('natal.hour.hidden.癸')),
   'another hidden hour source is already publicly explained; do not claim all hour internals are new');
  assert(!linkedFreeRefs.some(card=>card.sourceRefs.includes('natal.hour.hidden.己')),
   'the specific additional hour-hidden role must be absent from all public domain excerpts');
  const paidSlots=request.text.format.schema.properties.chapters.properties.saju_core.properties.paragraphs.properties;
  const paidLeaf=paidSlots.temperament.anyOf[0];
  assert.equal(paidSlots.temperament.anyOf.length,1,'paid hour addition must not be silently null');
  assert.deepEqual(paidLeaf.properties.basis.properties.refs.items.enum,extra.sourceRefs);
  assert.deepEqual(Object.keys(payload.task.chapters),['saju_core']);
  const wireCore=payload.task.chapters.saju_core;
  assert(!Object.hasOwn(wireCore,'readerQuestion'),'natal-only first request must not send the buyer question');
  assert(!transport.includes(INPUT.readerDecision),'the exact buyer question must not exist elsewhere in the wire request');
  assert.deepEqual(wireCore.hourRelation.sourceRefs,extra.sourceRefs);
  assert.equal(wireCore.hourRelation.direction,t.sourceOwnedHourPairMeaning.elementDirection);
  assert(wireCore.hourRelation.application,'natal-only writer owns one evidence-based condition');
  assert.equal(t.sourceOwnedHourPairMeaning.sourceRefs.length,2);
  const {inspectParagraph}=require('./report-paid-core-hour-pair-reader-gate');
  assert(inspectParagraph('태어난 시간은 두 뜻이 함께 나옵니다.',t.sourceOwnedHourPairMeaning).includes('hour-pair-relation-not-explained'));
  assert.deepEqual(inspectParagraph(t.calculatedOpening.text,t.sourceOwnedHourPairMeaning),[]);
  return {stage:'first-paid-natal-chapter-offline-only',fixture:INPUT,modelForEnvelopeOnly:request.model,
   requestBytes:Buffer.byteLength(transport),requestSha256:crypto.createHash('sha256').update(transport).digest('hex'),
   maxOutputTokens:request.max_output_tokens,bodyProviderRequestsCaptured:wireRequests,
   actualModelCalls:0,merchantCalls:0,
   free:{cards:freeFull.cards,domainReadings:linkedFreeRefs,
    cardsSuppliedToWriter:sameFree.cards.map(card=>card.id),
    alreadyPublic:['출생월의 겉·중심 글자, 출생시간의 겉글자 및 별도의 시간 안쪽 癸 풀이']},
   additionalPaidEvidence:{refs:extra.sourceRefs,opening:t.calculatedOpening.text,
    hourHiddenRole:extra.hourHiddenRole,direction:t.sourceOwnedHourPairMeaning.elementDirection},
   firstCallScope:{natalOnly:true,buyerQuestionSent:false,promisesBuyerChoiceAnswers:false,
    rejectIf:['무료 월·겉글자 풀이를 다시 판매','시간 겉·안의 관계 누락 또는 방향 뒤집기',
     '금전 상담, 행동 지시, 재정 성과 또는 정답 단정']},
   downstreamBuyerChoiceReview:{verifiedHere:false,requiresQuestionOwnedWriting:true,
    rejectIf:['적금 유지·대출 상환에 같은 조건 반복 또는 한 선택 누락','재정 성과 또는 정답 단정']},
   verificationPlan:{allowedRequestsBeforeApproval:0,
    requestedLimitAfterSeparateApproval:1,autoRetryAllowed:false,subsequentBatchesAllowed:false,
    bindApprovalToExactCandidateModelAndRequestHash:true,providerTimeoutIsNotProofOfZeroBilling:true,
    outputCeilingIsProviderRequestFieldNotDollarCap:true,accountModelAvailabilityVerified:false},
   oneCallApprovalRequired:true,currentPriceAndModelMustBeVerifiedBeforeApproval:true,
   mayReusePreviousApproval:false,receivedFreshManuscript:false,humanEditorialPassed:false,customerSaleApproved:false};
 }finally{
  global.fetch=oldFetch;
  delete process.env.OPENAI_API_KEY;
  delete process.env.REPORT_MODEL;
 }
}
if(require.main===module)inspect().then(e=>console.log(JSON.stringify(e,null,2)))
 .catch(err=>{console.error(err);process.exitCode=1;});
