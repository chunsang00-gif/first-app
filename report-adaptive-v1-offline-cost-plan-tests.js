'use strict';
const assert=require('node:assert/strict');
const plan=require('./report-adaptive-v1-offline-cost-plan');
(async()=>{
 const before={key:process.env.OPENAI_API_KEY,url:process.env.REPORT_MODEL_URL};
 const report=await plan.inspect();
 assert.equal(report.kind,'adaptive-v1-offline-cost-plan-v1');
 assert.equal(report.providerCalls,0);
 assert.equal(report.operatorApprovalGranted,false);
 assert.equal(report.salesApproved,false);
 assert.equal(report.realMeasuredTokenCount,null);
 assert.equal(report.guaranteedBillingCapUSD,null);
 assert.equal(report.totalCalls,report.bodyCalls+1);
 assert.equal(report.totalCalls,6,'adaptive-v1 omits three buyer-neutral repeated chapters: five body + one final');
 assert.equal(report.rows.length,report.bodyCalls);
 assert.deepEqual(report.rows[0].chapters,['saju_core']);
 assert.equal(report.rows[0].kind,'actual-first-envelope');
 assert.match(report.firstBodyRequestSha256,/^[a-f0-9]{64}$/);
 assert.equal(report.rows[0].requestSha256,report.firstBodyRequestSha256,
  'the published first paid request digest must be the actual request body digest');
 assert(report.rows.slice(1).every(row=>!Object.hasOwn(row,'requestSha256')),
  'unwritten later paid chapters may never be labeled as exact provider requests');
 assert.equal(report.modelShutdownDate,'2027-01-14');
 assert.equal(report.modelMigrationBeforeLaunchRequired,true);
 const candidate=await require('./qa-current-core-preflight').prepare();
 assert.equal(report.firstBodyRequestSha256,candidate.sha256,
  'the planned first-charge envelope must equal the locked strict first-call preflight');
 assert.equal(report.rows[0].requestUtf8Bytes,candidate.requestBytes,
  'the cost forecast and provider preflight must measure identical request bytes');
 assert.equal(candidate.approvalToCharge,false);
 assert(report.rows[0].requestUtf8Bytes>20000,'real writer+schema must be serialized');
 assert(report.rows.slice(1).every(row=>
  row.kind==='later-batch-no-prior-prose-projection'&&
  row.requestUtf8Bytes>1000),'later batches are unbilled envelope projections');
 assert.equal(report.rows[0].outputTokenCeiling,18000);
 assert.equal(report.totalOutputTokenCeiling,78000);
 assert.equal(report.outputIfAllLimitsReachedUSD,0.624);
 assert(report.illustrativeFullRunUSD>0.624);
 assert(report.illustrativeInputPlanningTokens>report.rows[0].requestUtf8Bytes);
 assert(report.rateUSDPerMillion.input===2&&report.rateUSDPerMillion.output===8);
 assert.equal(report.chosenChapters.includes('saju_core'),true);
 assert.equal(report.chosenChapters.includes('year_2027'),true);
 assert.equal(process.env.OPENAI_API_KEY,before.key);
 assert.equal(process.env.REPORT_MODEL_URL,before.url);
 // A forecast may not count a comparison chapter the customer cannot receive.
 const capturedModule=require('./report-core-paid-full-prompt-capture');
 const savedCapture=capturedModule.capture;
 try{
  for(const mbti of ['ISFP','모름',undefined]){
   const input={...plan.sample};
   if(mbti===undefined)delete input.mbti;else input.mbti=mbti;
   capturedModule.capture=async()=>savedCapture(input);
   const actual=await plan.inspect();
   const expected=require('./report-product-coverage').calculate(input);
   assert.equal(actual.chosenChapters.includes('mbti_contradiction'),mbti==='ISFP');
   assert.equal(actual.chosenChapters.length,expected.estimate.plannedChapters);
   assert.deepEqual([...actual.chosenChapters].sort(),
    expected.estimate.chapters.filter(x=>x.includedInPlan).map(x=>x.id).sort());
   assert.equal(actual.totalCalls,mbti==='ISFP'?6:5);
   assert.equal(actual.providerCalls,0);
   assert.equal(actual.salesApproved,false);
  }
 }finally{capturedModule.capture=savedCapture;}
 // Test the real OpenAI success-envelope callback without internet or paid
 // calls. Stop deliberately inside the private observer before the decoder.
 const captured=await require('./report-core-paid-full-prompt-capture')
  .capture(plan.sample);
 assert.equal(captured.providerCalls,0);
 const original={fetch:global.fetch,key:process.env.OPENAI_API_KEY,
  model:process.env.REPORT_MODEL,url:process.env.REPORT_MODEL_URL};
 let fakeCalls=0,receiptSeen=false;
 try{
  process.env.OPENAI_API_KEY='offline-fake-key-not-a-credential';
  process.env.REPORT_MODEL='gpt-4.1';
  delete process.env.REPORT_MODEL_URL;
  global.fetch=async(url)=>{
   assert.equal(String(url),'https://api.openai.com/v1/responses');
   fakeCalls++;
   return {ok:true,json:async()=>({status:'completed',
    output_text:'{"chapters":{}}',
    usage:{input_tokens:1234,output_tokens:567}})};
  };
  await assert.rejects(require('./server').callOpenAI(captured.prompt,
   (_response,receipt)=>{
    assert.deepEqual(receipt.usage,{input_tokens:1234,output_tokens:567});
    assert.equal(receipt.model,'gpt-4.1');
    receiptSeen=true;
    throw Error('OFFLINE_STOP_BEFORE_DECODE');
   }),/OFFLINE_STOP_BEFORE_DECODE/);
  assert.equal(fakeCalls,1);
  assert(receiptSeen,'private cost observer must receive real provider token usage');
 }finally{
  global.fetch=original.fetch;
  for(const [name,value] of [['OPENAI_API_KEY',original.key],
   ['REPORT_MODEL',original.model],['REPORT_MODEL_URL',original.url]]){
   if(value===undefined)delete process.env[name];else process.env[name]=value;
  }
 }
 console.log('ADAPTIVE_V1_OFFLINE_COST_PLAN='+JSON.stringify(report));
})().catch(e=>{console.error(e);process.exitCode=1});
