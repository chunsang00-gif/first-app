'use strict';
// Entire checkout -> durable owner-bound one-report flow, with NO real
// payment, NO real OpenAI/model network request, and NO live sales flags.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http');
const nativeFetch=global.fetch;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-paid-order-http-'));
const env={PREMIUM_SUPPORT_CONTACT_APPROVED:'false',PREMIUM_SUPPORT_EMAIL:'',REPORT_STORAGE_DIR:dir,PREMIUM_REPORT_PRICE_KRW:'9900',
 PREMIUM_SALES_APPROVED:'true',PREMIUM_EDITORIAL_REVIEW_APPROVED:'true',
 PREMIUM_PRODUCT_MODE:'adaptive-v1',PREMIUM_ADAPTIVE_CONTRACT_APPROVED:'true',
 TOSS_SECRET_KEY:'test_gsk_offline_confirm_123456',
 TOSS_CLIENT_KEY:'test_gck_offline_checkout_123456',
 TOSS_LOOKUP_SECRET_KEY:'test_sk_offline_lookup_123456',RENDER:'true',
 REPORT_MODEL_URL:'https://offline-model.invalid/report'};
const prior=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
Object.assign(process.env,env);
let chargeAttempts=0,modelAttempts=0;
const modelPrompts=[];
global.fetch=async(url,opts={})=>{
 const u=String(url);
 if(u==='https://api.tosspayments.com/v1/payments/confirm'){
  chargeAttempts++;
  const p=JSON.parse(opts.body);
  if(p.paymentKey==='offline-uncertain-test')
   throw Error('OFFLINE_SIMULATED_PROVIDER_RESPONSE_LOST');
  assert(opts.headers.authorization?.startsWith('Basic '));
  return {ok:true,json:async()=>({orderId:p.orderId,paymentKey:p.paymentKey,
   totalAmount:p.amount,balanceAmount:p.amount,currency:'KRW',
   status:'DONE',approvedAt:'2026-10-31T09:00:00+09:00',cancels:null})};
 }
 if(u==='https://offline-model.invalid/report'){
  // Fail before any billable output, proving the paid order stays bound and
  // a second automatic model attempt cannot occur.
  modelAttempts++;
  modelPrompts.push(JSON.parse(opts.body));
  return {ok:false,status:503};
 }
 return nativeFetch(url,opts);
};
// Exercise the REAL, existing adaptive product readiness and chart-scoped
// order. All approval flags and payment providers are isolated in THIS
// offline test process. No live deployment or provider request occurs.
const realReadiness=require('./report-commercial-readiness');
const actual=realReadiness.assess();
assert.equal(actual.canAcceptNewPayment,false);
assert.equal(actual.targetTopics,35);
assert.equal(actual.definedTopics,35);
assert.equal(actual.structuralUpperBound,32);
assert.equal(actual.minimumShortfall,3);
assert.equal(realReadiness.assessAdaptive().canPrepareScopeBoundOrder,true);
assert.equal(realReadiness.assessAdaptive().independentlyReviewedPaidManuscript,false);
// Only this isolated HTTP test simulates a future independently reviewed
// manuscript. No environment setting can override real production readiness.
const realAssessAdaptive=realReadiness.assessAdaptive;
realReadiness.assessAdaptive=()=>{
 const structural=realAssessAdaptive();
 return Object.freeze({...structural,
  independentlyReviewedPaidManuscript:true,
  humanEditorialReviewStillRequired:false});
};
const server=http.createServer(require('./server').handler);
(async()=>{
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const post=async(endpoint,value,headers={})=>{
   const r=await nativeFetch(base+endpoint,{method:'POST',
    headers:{'content-type':'application/json',...headers},
    body:JSON.stringify(value||{})});
   return {code:r.status,data:await r.json()};
  };
  const support='support@example.invalid';
  for(const [approval,email] of [[null,null],['true',null],['false',support],['true','support@example.invalid\nBcc:other@example.invalid'],['true','https://example.invalid'],['true','x@y']]){
   if(approval===null)delete process.env.PREMIUM_SUPPORT_CONTACT_APPROVED;else process.env.PREMIUM_SUPPORT_CONTACT_APPROVED=approval;
   if(email===null)delete process.env.PREMIUM_SUPPORT_EMAIL;else process.env.PREMIUM_SUPPORT_EMAIL=email;
   const config=await nativeFetch(base+'/api/checkout/config').then(r=>r.json());
   assert.equal(config.enabled,false,'support gate must block sales');
   assert.equal(config.supportEmail,undefined);
   assert.equal((await post('/api/checkout/start',{})).code,403);
   assert.equal((await post('/api/checkout/confirm',{})).code,403);
   assert.equal(fs.readdirSync(path.join(dir,'purchases')).length,0);
  }
  process.env.PREMIUM_SUPPORT_CONTACT_APPROVED='true';process.env.PREMIUM_SUPPORT_EMAIL=support;
  assert.equal((await nativeFetch(base+'/api/checkout/config').then(r=>r.json())).supportEmail,support);
  const thinInput={calendar:'solar',birthDate:'1994-07-15',
   birthTime:'14:20',gender:'male',mbti:'ISFP',name:'testing'};
  // Even the synthetic configured merchant cannot reserve money for a
  // first chapter that just repeats the FREE month reading.
  const thin=await post('/api/checkout/start',
   {analysisInput:{status:'ready',calculationInput:thinInput}});
  assert.equal(thin.code,422);
  assert.equal(chargeAttempts,0);
  // The former paid example is a REPEATED birth-hour symbol:
  // HOUR 丁 is already in YEAR/DAY. Even simulated merchant+human flags
  // cannot bypass the actual first-chapter precharge value test.
  const repeatedInput={calendar:'lunar',birthDate:'1982-11-24',leapMonth:false,
   birthTime:'14:20',gender:'male',mbti:'ISFP',name:'testing',
   readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.'};
  const repeated=await post('/api/checkout/start',
   {analysisInput:{status:'ready',calculationInput:repeatedInput}});
  assert.equal(repeated.code,422);
  assert.equal(repeated.data.code,'FIRST_CHAPTER_VALUE_NOT_READY');
  assert.equal(chargeAttempts,0);
  assert.equal(modelAttempts,0);
  // Test the existing isolated payment/owner contract only with a
  // DIFFERENT, genuinely UNREPEATED natal role. This is a test process
  // with mocked approval, not an actual commercial go-live.
  const precharge=require('./report-paid-core-precharge-value');
  // Actual normal-flow reviewed test profile with a verified two-role
  // question route. Do not scan for a previously accidental eligible route.
  const input={calendar:'solar',birthDate:'1964-05-10',birthTime:'02:20',
   birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',name:'testing',
   readerDecision:repeatedInput.readerDecision};
  const checked=precharge.inspect(input);
  assert.equal(checked.eligible,true);assert.equal(checked.wholeNatalHourRoleNotRepeated,true);
  // The natal hour source genuinely exists, yet the user's question has
  // no focus recognized by this exact post-provider reader gate. No order
  // or simulated merchant call is permitted, even with all sales flags.
  const unreadableQuestion=await post('/api/checkout/start',{
   analysisInput:{status:'ready',calculationInput:{
    ...input,readerDecision:'자격이 고민입니다.'
   }}
  });
  assert.equal(unreadableQuestion.code,422);
  assert.equal(unreadableQuestion.data.code,'FIRST_CHAPTER_VALUE_NOT_READY');
  assert.equal(unreadableQuestion.data.reason,'buyer-question-needs-clarification');
  assert(unreadableQuestion.data.message.includes('주문과 결제는 진행되지 않았습니다.'));
  assert.equal(chargeAttempts,0);
  assert.equal(modelAttempts,0);
  const invalidBuyerContext={...input,
   readerDecision:'새로운 기술을 배우고 싶습니다.',
   decisionContext:{currentWork:'출하 전 품질 검수',targetSkill:'지게차 실습'}};
  const beforeCharge=await post('/api/checkout/start',
   {analysisInput:{status:'ready',calculationInput:invalidBuyerContext}});
  assert.equal(beforeCharge.code,422,
   'an unsupportable customer two-way explanation must fail before any order');
  assert.equal(beforeCharge.data.code,'FIRST_CHAPTER_VALUE_NOT_READY');
  assert.equal(chargeAttempts,0);
  const identicalBuyerContext={...input,decisionContext:{
   currentWork:'출하 검수',targetSkill:'출하 검수'}};
  const sameInput=await post('/api/checkout/start',
   {analysisInput:{status:'ready',calculationInput:identicalBuyerContext}});
  assert.equal(sameInput.code,422);
  assert.equal(chargeAttempts,0);
  const validBuyerContext={...input,decisionContext:{
   currentWork:'출하 전 품질 검수',targetSkill:'지게차 실습'}};
  assert.equal(require('./report-paid-core-precharge-value')
   .inspect(validBuyerContext).eligible,true,
   'different, grounded customer work/skill inputs may enter the normal path');
  const repeatedFreePair={...require('./qa-launch-g1-money-preflight').INPUT,
   birthDate:'1982-01-02'};
  const repeatedPairCheckout=await post('/api/checkout/start',
   {analysisInput:{status:'ready',calculationInput:repeatedFreePair}});
  assert.equal(repeatedPairCheckout.code,422);
  assert.equal(repeatedPairCheckout.data.code,'FIRST_CHAPTER_VALUE_NOT_READY');
  assert.equal(repeatedPairCheckout.data.orderId,undefined);
  assert.equal(chargeAttempts,0);
  const startPayload={analysisInput:{status:'ready',calculationInput:input}};
  const missingOffer=await post('/api/checkout/start',{});
  assert.equal(missingOffer.code,422);
  assert.equal(chargeAttempts,0);
  for(const key of ['TOSS_CLIENT_KEY','TOSS_SECRET_KEY','TOSS_LOOKUP_SECRET_KEY']){
   process.env[key]=env[key].replace(/^test_/,'live_');
   try{
    const mixed=await nativeFetch(base+'/api/checkout/config').then(r=>r.json());
    assert.equal(mixed.enabled,false);
    assert.equal(mixed.clientKey,undefined);
    assert.equal((await post('/api/checkout/start',startPayload)).code,403);
    assert.equal((await post('/api/checkout/confirm',{})).code,403);
    assert.equal(chargeAttempts,0);
   }finally{process.env[key]=env[key];}
  }
  for(const [key,wrongKey] of [
   ['TOSS_CLIENT_KEY','test_ck_offline_individual_client'],
   ['TOSS_SECRET_KEY','test_sk_offline_individual_confirm'],
   ['TOSS_LOOKUP_SECRET_KEY','test_gsk_offline_widget_lookup']
  ]){
   process.env[key]=wrongKey;
   try{
    const config=await nativeFetch(base+'/api/checkout/config').then(r=>r.json());
    assert.equal(config.enabled,false);
    assert.equal((await post('/api/checkout/start',startPayload)).code,403);
   }finally{process.env[key]=env[key];}
  }
  const liveConfig=await nativeFetch(base+'/api/checkout/config').then(r=>r.json());
  assert.equal(liveConfig.enabled,true);
  assert.equal(liveConfig.clientKey,env.TOSS_CLIENT_KEY);
  assert.equal(liveConfig.amount,9900);
  assert(!JSON.stringify(liveConfig).includes(env.TOSS_SECRET_KEY));
  // Actual reserve endpoint uses a supported Korean birth city close to
  // a solar-term boundary; this older synthetic adult is precharge eligible.
  const koreanBoundary={calendar:'solar',birthDate:'1989-02-04',birthTime:'04:57',
   gender:'male',mbti:'ISFP',birthplace:'평택',
   readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.'};
  const koreanScope=require('./report-product-coverage').calculate(koreanBoundary).estimate;
  assert.equal(koreanScope.evidenceEligibleTopicUpperBound,18);
  const koreanOrder=await post('/api/checkout/start',
   {analysisInput:{status:'ready',calculationInput:koreanBoundary}});
  // Exact calculation/offer at this boundary remains unchanged, but this
  // buyer two-choice route has no approved paired answer. It must not reserve.
  const koreanOffer=require('./report-checkout-offer').build(koreanBoundary);
  assert.equal(koreanOffer.candidateTopicUpperBound,koreanScope.evidenceEligibleTopicUpperBound);
  assert.deepEqual(koreanOffer.plannedChapterIds,koreanScope.chapters.filter(c=>c.includedInPlan).map(c=>c.id));
  assert.equal(koreanOrder.code,422);
  assert.equal(koreanOrder.data.reason,'buyer-work-skill-comparison-route-unavailable');
  assert.equal(koreanOrder.data.orderId,undefined);
  assert.equal((await post('/api/calculate',koreanBoundary)).code,200);
  const blockedKorean=await post('/api/checkout/start',
   {analysisInput:{status:'ready',calculationInput:{...koreanBoundary,birthTime:'05:27'}}});
  assert.equal(blockedKorean.code,422);
  assert.equal(blockedKorean.data.orderId,undefined);
  assert.equal(chargeAttempts,0);
  assert.equal(modelAttempts,0);
  const request=await post('/api/checkout/start',startPayload);
  assert.equal(request.code,201);
  const {orderId,ownerToken,amount}=request.data;
  assert.match(orderId,/^[a-f0-9-]{36}$/);
  assert.match(ownerToken,/^[a-f0-9]{64}$/);
  assert.equal(amount,9900);
  assert.equal(request.data.productId,'saju-mbti-adaptive-report-v1');
  assert.equal(request.data.scope.productMode,'adaptive-v1');
  assert.equal(request.data.scope.countsAreUpperBounds,true);
  assert.equal(request.data.scope.freeBaselineTopicCount,1);
  assert.equal(request.data.scope.additionalTopicCandidateUpperBound,
   request.data.scope.candidateTopicUpperBound-1,
   'checkout must not promise the FREE month recap as a new paid paragraph');
  assert.equal(request.data.scope.fixed12ChaptersPromised,false);
  assert.equal(request.data.scope.fixed35TopicsPromised,false);
  const trueScope=require('./report-product-coverage').calculate(input).estimate;
  assert.equal(request.data.scope.additionalTopicCandidateUpperBound,
   trueScope.additionalTopicCandidateUpperBound);
  assert.equal(request.data.scope.freeBaselineTopicCount,
   trueScope.freeBaselineTopicCount);
  assert.equal(request.data.scope.plannedChapters,trueScope.plannedChapters,
   'checkout promise must match real selected chapter scope for this buyer');
  assert(request.data.scope.plannedChapterIds.includes('saju_core'));
  assert(request.data.scope.plannedChapterIds.includes('career'));
  assert(request.data.scope.plannedChapterIds.includes('mbti_contradiction'));
  assert(!request.data.scope.plannedChapterIds.includes('decision'));
  assert(!request.data.scope.plannedChapterIds.includes('integrated_judgment'));
  // A specific learning choice belongs to the first chapter and the
  // source-qualified career chapter. The checkout scope cannot promise
  // two extra generic paraphrases of the exact same A/B dilemma.
  assert(!request.data.scope.plannedChapterIds.includes('stress'));
  const pending=await post('/api/checkout/status',{orderId,ownerToken});
  assert.equal(pending.code,200);
  assert.equal(pending.data.state,'awaiting-provider-confirmation',
   'owner must see an unconfirmed reserved order without provider approval');
  const pendingImpostor=await post('/api/checkout/status',{
   orderId,ownerToken:'f'.repeat(64)});
  assert.equal(pendingImpostor.code,403,
   'an order ID alone must not disclose pending payment state');
  const wrongAmount=await post('/api/checkout/confirm',{
   orderId,ownerToken,paymentKey:'fake-payment-key',amount:1});
  assert.equal(wrongAmount.code,409);
  assert.equal(chargeAttempts,0);
  const paid=await post('/api/checkout/confirm',{
   orderId,ownerToken,paymentKey:'fake-payment-key',amount});
  assert.equal(paid.code,200);
  assert.equal(paid.data.status,'verified-paid');
  assert.equal(chargeAttempts,1);
  const falseOwner=await post('/api/checkout/status',{
   orderId,ownerToken:'f'.repeat(64)});
  assert.equal(falseOwner.code,403);
  const mismatched=await post('/api/report',{
   purchase:{orderId,ownerToken},requestId:'test-paid-offer-mismatch-01',
   analysisInput:{status:'ready',calculationInput:{...input,birthTime:'20:20'}}});
  assert.equal(mismatched.code,409,'paid offer MUST match birth hour + actual chart');
  assert.equal(mismatched.data.code,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH');
  assert.equal(modelAttempts,0);
  const invalidOwner=await post('/api/report',{
   purchase:{orderId,ownerToken:'f'.repeat(64)},
   requestId:'test-unauthorized-uuid-01',
   analysisInput:{status:'ready',calculationInput:input}});
  assert.equal(invalidOwner.code,403);
  assert.equal(modelAttempts,0);
  const created=await post('/api/report',{
   purchase:{orderId,ownerToken},
   requestId:'test-paid-report-one-shot-01',
   analysisInput:{status:'ready',calculationInput:input}});
  assert.equal(created.code,202,JSON.stringify(created.data));
  assert.equal(created.data.status,'processing');
  assert.equal(created.data.accessToken,ownerToken,
   'purchase owner token must recover the same delivery job after restart');
  const jobId=created.data.jobId;
  const recover=await post('/api/checkout/status',{orderId,ownerToken});
  assert.equal(recover.code,200);
  assert.equal(recover.data.state,'delivery-bound');
  assert.equal(recover.data.jobId,jobId);
  assert.deepEqual(recover.data.scope,request.data.scope);
  const status=async token=>{const r=await nativeFetch(base+'/api/report-status?id='+jobId,{
   headers:token?{'x-report-access-token':token}:{}});return {code:r.status,data:await r.json()}};
  const anon=await status(null),wrong=await status('f'.repeat(64));
  assert.equal(anon.code,403);assert.equal(wrong.code,403);
  const replay=await post('/api/report',{
   purchase:{orderId,ownerToken},
   requestId:'test-paid-report-another-attempt-02',
   analysisInput:{status:'ready',calculationInput:input}});
  assert.equal(replay.code,409,'one paid order must never fund another job');
  let final;
  for(let i=0;i<80;i++){
   const r=await status(ownerToken);
   if(r.data.status!=='processing'){final=r;break}
   await new Promise(resolve=>setTimeout(resolve,35));
  }
  assert(final,'an existing customer must retrieve the bound job result');
  assert.equal(final.code,422,'simulated model failure may not claim delivery succeeded');
  assert.equal(final.data.status,'unavailable');
  assert.equal(final.data.code,'PAID_REPORT_GENERATION_UNAVAILABLE');
  assert.equal(final.data.jobId,jobId);assert.equal(final.data.canRetryExisting,true);
  assert.deepEqual(Object.keys(final.data).sort(),['status','code','jobId','canRetryExisting','message','supportEmail','orderId'].sort());
  // One paid order can be delivery-bound while its model report FAILED.
  // Buyer-facing status must never claim successful delivery or refund.
  const failedOrder=await post('/api/checkout/status',{orderId,ownerToken});
  assert.equal(failedOrder.code,200);
  assert.equal(failedOrder.data.state,'delivery-bound');
  assert.equal(failedOrder.data.supportEmail,support);assert.equal(final.data.supportEmail,support);assert.equal(final.data.orderId,orderId);
  assert.equal(failedOrder.data.deliveryStatus,'failed');
  assert.equal(failedOrder.data.humanSupportRequired,true);
  assert.equal(failedOrder.data.automaticRetryAllowed,false);
  assert.equal(failedOrder.data.refundCompleted,false);
  assert(!JSON.stringify(failedOrder.data).includes(env.TOSS_SECRET_KEY));
  const failedOtherOwner=await post('/api/checkout/status',{
   orderId,ownerToken:'f'.repeat(64)});
  assert.equal(failedOtherOwner.code,403);
  assert.equal(failedOtherOwner.data.deliveryStatus,undefined);assert.equal(failedOtherOwner.data.supportEmail,undefined);
  assert(modelAttempts<=1,
    'no automatic second billable attempt; the evidence gate may reject before a model request');
  // The second buyer pays before new sales are deliberately paused, but
  // chooses to start delivery only after the switch has been turned off.
  const prepaid=await post('/api/checkout/start',startPayload);
  assert.equal(prepaid.code,201);
  const prepaidInfo=prepaid.data;
  const prepaidApproval=await post('/api/checkout/confirm',{
   orderId:prepaidInfo.orderId,ownerToken:prepaidInfo.ownerToken,
   paymentKey:'offline-prepaid-before-pause',amount:prepaidInfo.amount});
  assert.equal(prepaidApproval.code,200);
  assert.equal(chargeAttempts,2);
  process.env.PREMIUM_SALES_APPROVED='false';
  const afterClose=await status(ownerToken);
  assert.equal(afterClose.data.status,'unavailable',
   'previous purchase owner remains authorized after sales are disabled');
  assert.equal(afterClose.data.code,'PAID_REPORT_GENERATION_UNAVAILABLE');
  assert.equal(afterClose.data.jobId,jobId);assert.equal(afterClose.data.canRetryExisting,true);
  const blockedNew=await post('/api/checkout/start',{});
  assert.equal(blockedNew.code,403);
  const preSalePaidStatus=await post('/api/checkout/status',{
   orderId:prepaidInfo.orderId,ownerToken:prepaidInfo.ownerToken});
  assert.equal(preSalePaidStatus.code,200);
  assert.equal(preSalePaidStatus.data.state,'verified-paid');
  const pausedSalesMismatch=await post('/api/report',{
   purchase:{orderId:prepaidInfo.orderId,ownerToken:prepaidInfo.ownerToken},
   requestId:'test-paused-sales-wrong-chart-001',
   analysisInput:{status:'ready',calculationInput:{...input,birthTime:'20:20'}}});
  assert.equal(pausedSalesMismatch.code,409);
  assert.equal(pausedSalesMismatch.data.code,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH');
  const pausedSalesNoOwner=await post('/api/report',{
   purchase:{orderId:prepaidInfo.orderId,ownerToken:'f'.repeat(64)},
   requestId:'test-paused-sales-invalid-owner-01',
   analysisInput:{status:'ready',calculationInput:input}});
  assert.equal(pausedSalesNoOwner.code,403);
  const paidFulfillment=await post('/api/report',{
   purchase:{orderId:prepaidInfo.orderId,ownerToken:prepaidInfo.ownerToken},
   requestId:'test-paid-fulfillment-after-pause',
   analysisInput:{status:'ready',calculationInput:input}});
  assert.equal(paidFulfillment.code,202,
   'closing new checkout must not strand a verified-paid customer');
  assert.equal(paidFulfillment.data.accessToken,prepaidInfo.ownerToken);
  const existingAfterPause=await post('/api/checkout/status',{
   orderId:prepaidInfo.orderId,ownerToken:prepaidInfo.ownerToken});
  assert.equal(existingAfterPause.data.state,'delivery-bound');
  assert.equal(existingAfterPause.data.jobId,paidFulfillment.data.jobId);
  const noSecondJobAfterPause=await post('/api/report',{
   purchase:{orderId:prepaidInfo.orderId,ownerToken:prepaidInfo.ownerToken},
   requestId:'test-paid-fulfillment-after-pause-2',
   analysisInput:{status:'ready',calculationInput:input}});
  assert.equal(noSecondJobAfterPause.code,409,
   'previously paid order still buys only one report after sales stop');
  let fulfillmentOutcome=null;
  for(let i=0;i<80;i++){
   const r=await nativeFetch(base+'/api/report-status?id='+paidFulfillment.data.jobId,{
    headers:{'x-report-access-token':prepaidInfo.ownerToken}});
   const data=await r.json();
   if(data.status!=='processing'){fulfillmentOutcome={code:r.status,data};break}
   await new Promise(resolve=>setTimeout(resolve,35));
  }
  assert(fulfillmentOutcome,'paused-sales paid fulfillment must have a retrievable outcome');
  assert.equal(fulfillmentOutcome.code,422,
   'offline model failure is not a completed report or grounds for another charge');
  assert.equal(fulfillmentOutcome.data.status,'unavailable');
  assert.equal(fulfillmentOutcome.data.code,'PAID_REPORT_GENERATION_UNAVAILABLE');
  assert.equal(fulfillmentOutcome.data.jobId,paidFulfillment.data.jobId);
  assert.equal(fulfillmentOutcome.data.canRetryExisting,true);
  assert.deepEqual(Object.keys(fulfillmentOutcome.data).sort(),['status','code','jobId','canRetryExisting','message','supportEmail','orderId'].sort());
  const failedAfterSalesClose=await post('/api/checkout/status',{
   orderId:prepaidInfo.orderId,ownerToken:prepaidInfo.ownerToken});
  assert.equal(failedAfterSalesClose.data.state,'delivery-bound');
  assert.equal(failedAfterSalesClose.data.deliveryStatus,'failed');assert.equal(failedAfterSalesClose.data.supportEmail,support);
  assert.equal(failedAfterSalesClose.data.humanSupportRequired,true,
   'buyers still need operator help after new checkout closes');
  assert(modelAttempts<=2,'no automatic provider retry after paused-sales fulfillment');
  // The owner must retain refund/uncertain-state visibility after closing sales.
  const refundFile=path.join(dir,'purchases','purchase-'+orderId+'.refunded.json');
  fs.writeFileSync(refundFile,JSON.stringify({
   orderId,status:'refund-verified',amount}));
  const refunded=await post('/api/checkout/status',{orderId,ownerToken});
  assert.equal(refunded.code,200);
  assert.equal(refunded.data.state,'refunded');
  assert.equal(refunded.data.deliveryStatus,undefined,
   'refunded status must take priority over the previous failed delivery');
  const refundedDelivery=await status(ownerToken);
  assert.equal(refundedDelivery.code,403,
   'a refunded order must not expose a report even with the right owner token');
  process.env.PREMIUM_SALES_APPROVED='true';
  const uncertainOrder=await post('/api/checkout/start',startPayload);
  assert.equal(uncertainOrder.code,201);
  const uncertainArgs={orderId:uncertainOrder.data.orderId,
   ownerToken:uncertainOrder.data.ownerToken,
   paymentKey:'offline-uncertain-test',amount:9900};
  const uncertainResult=await post('/api/checkout/confirm',uncertainArgs);
  assert.equal(uncertainResult.code,409);
  const uncertainStatus=await post('/api/checkout/status',uncertainArgs);
  assert.equal(uncertainStatus.code,200);
  assert.equal(uncertainStatus.data.state,'confirmation-uncertain');
  const callsBeforeRetry=chargeAttempts;
  const uncertainRepeat=await post('/api/checkout/confirm',uncertainArgs);
  assert.equal(uncertainRepeat.code,409);
  assert.equal(chargeAttempts,callsBeforeRetry,
   'no second provider confirmation after a lost response');
  process.env.PREMIUM_SALES_APPROVED='false';
  const uncertainAfterClose=await post('/api/checkout/status',uncertainArgs);
  assert.equal(uncertainAfterClose.code,200);
  assert.equal(uncertainAfterClose.data.state,'confirmation-uncertain');
  const receiptDisk=JSON.stringify(fs.readdirSync(path.join(dir,'purchases'))
   .map(file=>fs.readFileSync(path.join(dir,'purchases',file),'utf8')));
  assert(!receiptDisk.includes(ownerToken),'purchase credential is stored as hash only');
  assert.equal(chargeAttempts,3);
  assert(modelPrompts.length>0,'the approved mock checkout must reach the model transport');
  for(const prompt of modelPrompts){
   assert.equal(prompt.paidWholeNatalContext,true);
   const writer=require('./report-generation-request');
   const compiled=writer.compile(prompt);
   const audit=require('./report-instruction-audit');
   assert.deepEqual(audit.inspectTransport(prompt,compiled),[]);
   const core=compiled.task.chapters.saju_core;
   const altered=structuredClone(compiled);
   altered.task.chapters.saju_core.wholeNatalContext.positions.day='乙亥';
   assert(audit.inspectTransport(prompt,altered)
    .includes('paid-whole-natal-context-dropped-or-changed'));
   const missing=structuredClone(compiled);
   delete missing.task.chapters.saju_core.wholeNatalContext;
   assert(audit.inspectTransport(prompt,missing)
    .includes('paid-whole-natal-context-dropped-or-changed'));
   assert.deepEqual(core.wholeNatalContext.positions,prompt.facts.chart);
   assert.equal(core.wholeNatalContext.interpretivePriorityEstablished,false);
   const oldPrompt={...prompt};
   delete oldPrompt.paidWholeNatalContext;
   const archived=writer.compile(oldPrompt).task.chapters.saju_core;
   assert(!Object.hasOwn(archived,'wholeNatalContext'));
   const citationIds=core.topics.strength.citableFacts.map(row=>row.id);
   const extra=core.topics.strength.wholeNatalSupplementRefs;
   const deferral=core.topics.strength.sourceOwnedDayClashDeferral;
   if(deferral){
    assert.deepEqual(extra,[]);
    assert.equal(core.topics.strength.calculatedOpening,null);
    const expected=require('./report-paid-core-day-clash-ownership').candidate(prompt,compiled.source,require('./report-core-evidence-graph').firstChapterOpening(prompt.facts));
    assert.deepEqual(deferral,expected);
   }else assert.deepEqual(extra,['natal.year.stem','natal.day.stem','natal.hour.stem']);
   assert(extra.every(ref=>citationIds.includes(ref)&&Object.hasOwn(compiled.source,ref)));
   const {calculatedOpening,...legacyTemperament}=core.topics.temperament;
   assert.deepEqual(legacyTemperament,archived.topics.temperament);
   assert.equal(Boolean(calculatedOpening),Boolean(legacyTemperament.sourceOwnedHourPairMeaning));
   const schema=writer.schema(prompt,require('./report-wire').schemaFor(prompt,
    require('./report-schema.json')));
   const strength=schema.properties.chapters.properties.saju_core.properties
    .paragraphs.properties.strength;
   const strengthSlot=strength.anyOf?.find(item=>item.type==='object')||strength;
   assert.deepEqual(strengthSlot.properties.basis.properties.refs.items.enum,deferral?core.topics.strength.sourceOwnedDeferredMonthReader.basis.refs:citationIds);
  }
  // A historical wrong-clock offer is indistinguishable from the same
  // old no-city offer. Simulate that stored scope; never silently migrate
  // or regenerate a paid order with the corrected, different input clock.
  const currentLegacy=require('./report-checkout-offer').build({...koreanBoundary,birthplace:undefined});
  assert.equal(currentLegacy.candidateTopicUpperBound,16);
  const {digest:legacyCurrentDigest,...oldFields}=currentLegacy;
  oldFields.candidateTopicUpperBound++;oldFields.additionalTopicCandidateUpperBound++;
  const oldOffer={...oldFields,digest:require('node:crypto').createHash('sha256').update(JSON.stringify(oldFields)).digest('hex')};
  assert.equal(oldOffer.candidateTopicUpperBound,17);assert.notEqual(oldOffer.digest,legacyCurrentDigest);
  const oldLedger=require('./report-purchase-ledger').create({
   dir:path.join(dir,'purchases'),priceKRW:9900,salesApproved:true,
   secretKey:env.TOSS_SECRET_KEY});
  const oldOrder=oldLedger.reserve({offer:oldOffer});
  process.env.PREMIUM_SALES_APPROVED='true';
  const oldPaid=await post('/api/checkout/confirm',{
   ...oldOrder,paymentKey:'offline-legacy-clock-test',amount:9900});
  assert.equal(oldPaid.code,200);
  const beforeModels=modelAttempts,beforeCharges=chargeAttempts;
  const wrongClock=await post('/api/report',{
   purchase:{orderId:oldOrder.orderId,ownerToken:oldOrder.ownerToken},
   requestId:'test-legacy-clock-mismatch-01',
   analysisInput:{status:'ready',calculationInput:koreanBoundary}});
  assert.equal(wrongClock.code,409);
  assert.equal(wrongClock.data.code,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH');
  const oldStatus=await post('/api/checkout/status',oldOrder);
  assert.equal(oldStatus.code,200);
  assert.equal(oldStatus.data.state,'verified-paid');
  assert.equal(oldStatus.data.scope.candidateTopicUpperBound,17);
  assert.equal(oldStatus.data.jobId,null);
  assert.equal(modelAttempts,beforeModels);
  assert.equal(chargeAttempts,beforeCharges);
  // An old KST paid order can have the same 19-topic offer, but its
  // decade evidence is no longer verified. The old owner remains paid;
  // a new report cannot silently be bound to a changed source policy.
  const changedKst={calendar:'solar',birthDate:'1990-01-11',birthTime:'12:15',
   gender:'female',mbti:'ISFP',birthplace:'서울',birthCountry:'KR'};
  const currentKst=require('./report-checkout-offer').build(changedKst);
  const {digest:currentDigest,...oldKstFields}=currentKst;
  assert.equal(currentKst.candidateTopicUpperBound,18);
  oldKstFields.candidateTopicUpperBound++;oldKstFields.additionalTopicCandidateUpperBound++;
  oldKstFields.inputFingerprint='caa932443ed08d4d3716ba578c249f8c7f3f078908ba2eae5f4c89cf1f73450c';
  const oldKstDigest=require('node:crypto').createHash('sha256').update(JSON.stringify(oldKstFields)).digest('hex');
  assert.equal(oldKstDigest,'167fe91c40d9a13973befd0fc8bb135eb7d281c2511d3000da8bd90f6096057c');
  assert.notEqual(currentDigest,oldKstDigest);
  const oldKstOrder=oldLedger.reserve({offer:{...oldKstFields,digest:oldKstDigest}});
  assert.equal((await post('/api/checkout/confirm',{
   ...oldKstOrder,paymentKey:'offline-old-kst-policy',amount:9900})).code,200);
  const callsAtKst=modelAttempts,chargesAtKst=chargeAttempts;
  const oldKstMismatch=await post('/api/report',{
   purchase:{orderId:oldKstOrder.orderId,ownerToken:oldKstOrder.ownerToken},
   requestId:'test-old-kst-policy-mismatch',
   analysisInput:{status:'ready',calculationInput:changedKst}});
  assert.equal(oldKstMismatch.code,409);
  assert.equal(oldKstMismatch.data.code,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH');
  const preservedKst=await post('/api/checkout/status',oldKstOrder);
  assert.equal(preservedKst.data.state,'verified-paid');
  assert.equal(preservedKst.data.scope.candidateTopicUpperBound,19);
  assert.equal(preservedKst.data.jobId,null);
  assert.equal(modelAttempts,callsAtKst);
  assert.equal(chargeAttempts,chargesAtKst);
  // Clear mixed pressure choices were previously accepted by checkout
  // even though the ordinary paid writer has no route to deliver them.
  const pressureBase={calendar:'solar',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'ISFP'};
  const questions=['업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.',
   '업무 압박 때문에 업무 요청을 거절할지 마감 일정을 조정할지 고민입니다.'];
  const beforePressureModels=modelAttempts,beforePressureCharges=chargeAttempts;
  for(const geography of [{},{birthCountry:'KR',birthplace:'천안'}]){
   for(const readerDecision of questions){
    const pressure={...pressureBase,...geography,readerDecision};
    const free=await post('/api/calculate',pressure);
    assert.equal(free.code,200);
    const preview=await post('/api/report-coverage',pressure);
    assert.equal(preview.code,200);
    assert.equal(preview.data.estimate.canAttemptGeneration,false);
    assert.match(preview.data.firstChapterFeasibility.message,/두 선택의 답변을 현재 검증할 수 없어/);
    const rejected=await post('/api/checkout/start',{analysisInput:{status:'ready',calculationInput:pressure}});
    assert.equal(rejected.code,422);
    assert.equal(rejected.data.code,'FIRST_CHAPTER_VALUE_NOT_READY');
    assert.equal(rejected.data.reason,'buyer-pressure-comparison-route-unavailable');
    assert.match(rejected.data.message,/주문과 결제는 진행되지 않았습니다/);
    assert.equal(rejected.data.orderId,undefined);
   }
  }
  assert.equal(modelAttempts,beforePressureModels);
  assert.equal(chargeAttempts,beforePressureCharges);
  // Manufacture an old verified-paid entitlement solely in the isolated
  // mock test ledger, then exercise the actual direct report route.
  const pressureInput={...pressureBase,birthCountry:'KR',birthplace:'천안',readerDecision:questions[0]};
  const oldPressure=oldLedger.reserve({offer:require('./report-checkout-offer').build(pressureInput)});
  assert.equal((await post('/api/checkout/confirm',{...oldPressure,
   paymentKey:'offline-old-pressure-route',amount:9900})).code,200);
  const atPressureModels=modelAttempts,atPressureCharges=chargeAttempts;
  const refused=await post('/api/report',{purchase:oldPressure,requestId:'test-old-pressure-route-no-job',
   analysisInput:{status:'ready',calculationInput:pressureInput}});
  assert.equal(refused.code,422);
  assert.equal(refused.data.code,'BUYER_PRESSURE_ROUTE_UNAVAILABLE');
  const preserved=await post('/api/checkout/status',oldPressure);
  assert.equal(preserved.data.state,'verified-paid');
  assert.equal(preserved.data.jobId,null);
  assert.equal(modelAttempts,atPressureModels);
  assert.equal(chargeAttempts,atPressureCharges);
  // An already bound entitlement still returns its original job id rather
  // than being reclassified or offered a second generation.
  const boundId=require('crypto').randomUUID();
  oldLedger.bindDelivery({...oldPressure,jobId:boundId});
  const bound=await post('/api/report',{purchase:oldPressure,requestId:'test-old-pressure-bound-reopen',
   analysisInput:{status:'ready',calculationInput:pressureInput}});
  assert.equal(bound.code,409);
  assert.equal(bound.data.code,'PAYMENT_ALREADY_USED_FOR_ANOTHER_REPORT');
  assert.equal(bound.data.jobId,boundId);
  assert.equal(modelAttempts,atPressureModels);
  assert.equal(chargeAttempts,atPressureCharges);
  // Three choices must not become a two-choice sale. Test actual server
  // routes with synthetic verified paid order in the same isolated ledger.
  const multiplyBase={calendar:'solar',birthDate:'1994-10-15',birthTime:'02:20',gender:'male',mbti:'ISFP'};
  const atMultiModels=modelAttempts,atMultiCharges=chargeAttempts;
  const extraQuestions=[
   '적금을 유지할지 대출을 상환할지 투자할지 고민입니다.',
   '적금을 유지할지 대출을 상환할지 투자할지요?',
   '적금을 유지할지 대출을 상환할지 아니면 투자할까요?',
   '적금을 유지할지 대출을 상환할지 고민입니다. 투자도 생각하고 있습니다.'
  ];
  for(const geography of [{},{birthCountry:'KR',birthplace:'서울'}]){
   for(const readerDecision of extraQuestions){
    const input={...multiplyBase,...geography,readerDecision};
    const free=await post('/api/calculate',input);
    assert.equal(free.code,200);
    assert.equal(free.data.person.readerDecision,readerDecision);
    const preview=await post('/api/report-coverage',input);
    assert.equal(preview.code,200);
    assert.equal(preview.data.estimate.canAttemptGeneration,false);
    assert.equal(preview.data.firstChapterFeasibility.buyerQuestionRouteAvailable,false);
    const reject=await post('/api/checkout/start',{analysisInput:{status:'ready',calculationInput:input}});
    assert.equal(reject.code,422);
    assert.equal(reject.data.code,'FIRST_CHAPTER_VALUE_NOT_READY');
    assert.match(reject.data.reason,/buyer-question-(?:more-than-two-options-unavailable|two-option-tail-unreviewed)/);
    assert.match(reject.data.message,/주문과 결제는 진행되지 않았습니다/);
    assert.equal(reject.data.orderId,undefined);
   }
  }
  assert.equal(modelAttempts,atMultiModels);assert.equal(chargeAttempts,atMultiCharges);
  const multiInput={...multiplyBase,readerDecision:extraQuestions[0]};
  const oldMulti=oldLedger.reserve({offer:require('./report-checkout-offer').build(multiInput)});
  assert.equal((await post('/api/checkout/confirm',{...oldMulti,paymentKey:'offline-old-multi-route',amount:9900})).code,200);
  const afterOldCharges=chargeAttempts;
  const noNew=await post('/api/report',{purchase:oldMulti,requestId:'test-old-multi-route-no-job',analysisInput:{status:'ready',calculationInput:multiInput}});
  assert.equal(noNew.code,422);assert.equal(noNew.data.code,'BUYER_QUESTION_ROUTE_UNAVAILABLE');
  const stillPaid=await post('/api/checkout/status',oldMulti);
  assert.equal(stillPaid.data.state,'verified-paid');assert.equal(stillPaid.data.jobId,null);
  const originalJob=require('crypto').randomUUID();
  oldLedger.bindDelivery({...oldMulti,jobId:originalJob});
  const oldBound=await post('/api/report',{purchase:oldMulti,requestId:'test-old-multi-route-bound',analysisInput:{status:'ready',calculationInput:multiInput}});
  assert.equal(oldBound.code,409);assert.equal(oldBound.data.jobId,originalJob);
  assert.equal(modelAttempts,atMultiModels);assert.equal(chargeAttempts,afterOldCharges);
  // The new stress route HOLD must not turn free preview into 500 or
  // spend/reserve a payment. Both question orders use the same reason.
  const stressBase={calendar:'solar',birthDate:'1982-01-05',birthTime:'02:20',gender:'male',mbti:'ISFP',birthCountry:'KR',birthplace:'서울'};
  const atStressModels=modelAttempts,atStressCharges=chargeAttempts;
  const stressQuestions=['스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.','스트레스가 쌓여 계속할지 잠시 휴식을 취할지 고민입니다.'];
  for(const readerDecision of stressQuestions){
   const input={...stressBase,readerDecision};
   assert.equal((await post('/api/calculate',input)).code,200);
   const preview=await post('/api/report-coverage',input);assert.equal(preview.code,200);
   assert.equal(preview.data.firstChapterFeasibility.buyerQuestionRouteAvailable,false);
   assert.equal(preview.data.estimate.canAttemptGeneration,false);
   assert.match(preview.data.firstChapterFeasibility.message,/현재 화면에서는 계산에 따른 구성안만 확인할 수 있습니다/);
   const rejected=await post('/api/checkout/start',{analysisInput:{status:'ready',calculationInput:input}});
   assert.equal(rejected.code,422);assert.equal(rejected.data.reason,'buyer-stress-comparison-route-unavailable');assert.equal(rejected.data.orderId,undefined);
  }
  assert.equal(modelAttempts,atStressModels);assert.equal(chargeAttempts,atStressCharges);
  const stressInput={...stressBase,readerDecision:stressQuestions[0]};
  const oldStress=oldLedger.reserve({offer:require('./report-checkout-offer').build(stressInput)});
  assert.equal((await post('/api/checkout/confirm',{...oldStress,paymentKey:'offline-old-stress-route',amount:9900})).code,200);
  const afterStressCharge=chargeAttempts;
  const refusedStress=await post('/api/report',{purchase:oldStress,requestId:'test-old-stress-route-no-job',analysisInput:{status:'ready',calculationInput:stressInput}});
  assert.equal(refusedStress.code,422);assert.equal(refusedStress.data.code,'BUYER_STRESS_ROUTE_UNAVAILABLE');
  const stillStress=await post('/api/checkout/status',oldStress);assert.equal(stillStress.data.state,'verified-paid');assert.equal(stillStress.data.jobId,null);
  assert.equal(modelAttempts,atStressModels);assert.equal(chargeAttempts,afterStressCharge);
  console.log('PASS rest/continue actual HTTP free/preview/checkout and old paid entitlement, no new model or merchant charge');
  console.log('PASS multi-choice actual HTTP free/preview/checkout 8 cases, old paid entitlement remains intact, no new provider or charge');
  console.log('PASS pressure precharge and actual checkout/prepaid report no-route hold; existing entitlement and free calculation preserved');
  console.log('PASS real adaptive offer checkout offline: server-calculated chapters, persisted order scope, changed birth hour rejected before paid model, one charge per order, owner-only recovery, fulfill already-paid order after closing new sales; zero external requests');
 }finally{
  await new Promise(resolve=>server.close(resolve));
  global.fetch=nativeFetch;
  realReadiness.assessAdaptive=realAssessAdaptive;
  for(const [key,value] of Object.entries(prior))
   if(value===undefined)delete process.env[key];else process.env[key]=value;
  fs.rmSync(dir,{recursive:true,force:true});
 }
})().catch(err=>{console.error(err);process.exitCode=1});
