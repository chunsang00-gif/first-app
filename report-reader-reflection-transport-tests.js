'use strict';
// Stage1 keyless/merchant-free transport: new optional typed context is
// validated at real normal routes but cannot change scope or buy/generate.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http');
const sha=value=>require('node:crypto').createHash('sha256').update(JSON.stringify(value)).digest('hex');
const baseInput=require('./qa-female1965-ready-reader.json').input;
const context={kind:'reader-reflection-v1',mbtiTraining:{commonTiming:'fixed',first:{procedure:'known',understanding:'own'},second:{procedure:'unclear',understanding:'help'}},annualGoal:{kind:'annual-career-instruction-clarification-v1',goal:'work-instruction-clarification',guidanceStatus:'unknown'}};
const input={...baseInput,readerReflection:context};
const o=require('./report-checkout-offer'),p=require('./report-facts-node'),free=require('./free-calculation-state'),ck=require('./report-checkpoint-identity'),cover=require('./report-product-coverage');
const baseline=p.build(baseInput,2027),marked=p.build(input,2027);
A.equal(marked.status,'ready');A.deepEqual(marked.chart,baseline.chart);A.deepEqual(marked.facts,baseline.facts);A.deepEqual(marked.calculationInput.readerReflection,context);A.deepEqual(marked.person.readerReflection,context);A(!Object.hasOwn(baseline.person,'readerReflection'));A(require('./report-calculation-integrity').verify(marked).pass);
A.deepEqual(require('./report-fact-bindings').build(marked),require('./report-fact-bindings').build(baseline));
const oldOffer=o.build(baseInput);A.equal(o.inputFingerprint(baseInput),oldOffer.inputFingerprint);A.notEqual(o.inputFingerprint(input),oldOffer.inputFingerprint);A.throws(()=>o.build(input),/READER_REFLECTION_PREVIEW_ONLY/);
// Exact pre-marker historical synthetic packet, offer, public coverage
// and input identity bytes. Generation-material checkpoint signatures
// intentionally change with a changed engine and old pending resumes fail
// closed; never pin old executable-material hashes.
A.equal(sha(baseline),'c33d17c90063f8dd9b6d032acc1c31e7673a97a8f5f167da15b5cf5ddfcecb0c');
A.equal(sha(oldOffer),'625748b0711bbc5c4bbe304586806b35089155fee30fbc5a10f05450d62cb3a4');
A.equal(oldOffer.inputFingerprint,'124fb0420212d843d02bdc47c14daad83474a89326fee9a51aacb5c6884acc2a');
A.equal(ck.requestFingerprint(baseInput),'5875854cb1457943d77da3a694d01a354a881bfd7be118bdf7f88ac1bde9f730');
A.equal(sha(free.key(baseInput)),'ffa6fd584d55e4df635c3099cf9dfecabec3effc85ecb947990e0f9323c073ac');
A.notEqual(ck.requestFingerprint(input),ck.requestFingerprint(baseInput));A.notEqual(free.key(input),free.key(baseInput));A(free.matchesReady(marked,input));A(!free.matchesReady(marked,baseInput));
const oldCheckpointSignature='e60e20849336302a8374ecfb9c964871e04edf6d9c08f991cf5f4ec4705c588a',checkpointEnv={REPORT_MODEL:'offline-reflection'};
A.notEqual(ck.signature(baseInput,checkpointEnv),oldCheckpointSignature,'changed engine material must not reuse old signature');
A.throws(()=>ck.resumeBatches({loadCheckpoint:()=>({identity:oldCheckpointSignature,batches:[]})},'unused',baseInput,checkpointEnv),/no paid resume/);
const pre=cover.calculate(baseInput),next=cover.calculate(input);A.equal(sha(cover.purchasePreview(pre)),'2fd579b1979db38672a52ccbdf23d719dec805b16baa77be15e476fb4e5a59c8');A.deepEqual(next.productProposal,pre.productProposal);A.equal(next.estimate.evidenceEligibleTopicUpperBound,pre.estimate.evidenceEligibleTopicUpperBound);A.equal(next.estimate.canAttemptGeneration,false);A.equal(next.readerReflectionPreview.additionalPaidTopicCount,0);
(async()=>{
 let modelAttempts=0,merchantAttempts=0;
 await A.rejects(()=>require('./report-server-contract').generate(input,async()=>{modelAttempts++}),/READER_REFLECTION_PREVIEW_ONLY/);A.equal(modelAttempts,0);
 // All fake approvals are local to this test. Never load actual configured
 // keys/provider endpoints; no external fetch is permitted.
 A.equal(process.env.NODE_ENV,'test');A(!Object.keys(process.env).some(k=>/^(?:RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(?:_|$)/.test(k)));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-reader-reflection-'));
 const env={PREMIUM_SUPPORT_CONTACT_APPROVED:'true',PREMIUM_SUPPORT_EMAIL:'support@example.invalid',REPORT_STORAGE_DIR:dir,PREMIUM_REPORT_PRICE_KRW:'9900',PREMIUM_SALES_APPROVED:'true',PREMIUM_EDITORIAL_REVIEW_APPROVED:'true',PREMIUM_PRODUCT_MODE:'adaptive-v1',PREMIUM_ADAPTIVE_CONTRACT_APPROVED:'true',TOSS_SECRET_KEY:'test_gsk_offline_confirm_123456',TOSS_CLIENT_KEY:'test_gck_offline_checkout_123456',TOSS_LOOKUP_SECRET_KEY:'test_sk_offline_lookup_123456',RENDER:'true',REPORT_MODEL_URL:'https://offline-model.invalid/report'};
 Object.assign(process.env,env);
 const realFetch=global.fetch;
 global.fetch=async(url)=>{if(String(url).startsWith('https://api.tosspayments.com/'))merchantAttempts++;else modelAttempts++;throw Error('TEST_EXTERNAL_NETWORK_BLOCKED');};
 const readiness=require('./report-commercial-readiness'),realAssess=readiness.assessAdaptive;
 A.equal(realAssess().independentlyReviewedPaidManuscript,false);
 readiness.assessAdaptive=()=>Object.freeze({...realAssess(),independentlyReviewedPaidManuscript:true,humanEditorialReviewStillRequired:false});
 const adapter=require('./server'),server=http.createServer(adapter.handler);
 for(const prompt of [{readerReflection:null},{facts:{readerReflection:undefined}},{facts:{person:{readerReflection:context}}},{facts:marked},Object.create({readerReflection:true})])
  await A.rejects(()=>adapter.callOpenAI(prompt),/READER_REFLECTION_PREVIEW_ONLY/);
 A.equal(modelAttempts,0);A.equal(merchantAttempts,0);
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port;
  const post=async(endpoint,data)=>{const res=await realFetch(url+endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});return {status:res.status,body:await res.json()};};
  const config=await realFetch(url+'/api/checkout/config').then(x=>x.json());A.equal(config.enabled,true);
  const old=await post('/api/calculate',baseInput),actual=await post('/api/calculate',input);A.equal(old.status,200);A.equal(actual.status,200);A.deepEqual(old.body,baseline);A.deepEqual(actual.body,marked);
  const scope=await post('/api/report-coverage',input);A.equal(scope.status,200);A.equal(scope.body.readerReflectionPreview.additionalPaidTopicCount,0);A.equal(scope.body.readerReflectionPreview.annualGuidanceObservationProvided,false);A.equal(scope.body.estimate.canAttemptGeneration,false);A.equal(scope.body.purchaseEnabled,false);A(!JSON.stringify(scope.body).includes('"procedure"'));
  const blocked=await post('/api/checkout/start',{analysisInput:actual.body});A.equal(blocked.status,422);A.equal(blocked.body.code,'READER_REFLECTION_PREVIEW_ONLY');A(!blocked.body.orderId);
  const invalid={...input,readerReflection:{kind:'reader-reflection-v1',mbtiTraining:{}}};
  for(const endpoint of ['/api/calculate','/api/report-coverage'])A.equal((await post(endpoint,invalid)).status,422);
  A.equal((await post('/api/checkout/start',{analysisInput:{calculationInput:invalid}})).body.code,'READER_REFLECTION_INVALID');
  // An actual normal local mock route is also blocked before model and job storage.
  process.env.RENDER='false';process.env.REPORT_MODEL_URL='http://127.0.0.1:1/never-call';
  const report=await post('/api/report',{analysisInput:actual.body});A.equal(report.status,422);A.equal(report.body.code,'READER_REFLECTION_PREVIEW_ONLY');
  const id='12345678-1234-1234-1234-123456789abc',token='a'.repeat(64),reportFixture=require('./qa-female1965-ready-reader.json');
  const stored={status:'ready',result:{report:reportFixture.report,qa:{releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}}},createdAt:Date.now(),accessHash:require('./report-job-access').digest(token)};
  const store=require('./report-job-store').create(dir);store.save(id,stored);
  const snap=JSON.stringify(store.load(id));
  const readOwner=async offered=>{const res=await realFetch(url+'/api/report-status?id='+id,{headers:{'x-report-access-token':offered}});return {status:res.status,body:await res.json()};};
  const owner=await readOwner(token);A.equal(owner.status,200);A.equal(sha(owner.body.report),reportFixture.reportSha256);A.equal(owner.body.customerSaleApproved,false);
  A.equal((await readOwner('b'.repeat(64))).status,403);A.equal(JSON.stringify(store.load(id)),snap);

  A.equal(modelAttempts,0);A.equal(merchantAttempts,0);
 }finally{
  await new Promise(resolve=>server.close(resolve));readiness.assessAdaptive=realAssess;global.fetch=realFetch;
  for(const k of Object.keys(env))delete process.env[k];fs.rmSync(dir,{recursive:true,force:true});
 }
 console.log(JSON.stringify({stage:'preview-only',scopeNoGrowth:true,legacyInputUnchanged:true,modelAttempts,merchantAttempts,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
