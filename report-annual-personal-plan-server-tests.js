'use strict';
// Actual loopback handlers, synthetic disk-only order fixtures; transport is
// denied and no reserve/confirm/bind/old owner mutation may occur.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'personal-plan-preview-'));
const originalFetch=global.fetch;
const env={PREMIUM_SUPPORT_CONTACT_APPROVED:'true',PREMIUM_SUPPORT_EMAIL:'support@example.invalid',REPORT_STORAGE_DIR:dir,PREMIUM_REPORT_PRICE_KRW:'9900',PREMIUM_SALES_APPROVED:'true',PREMIUM_EDITORIAL_REVIEW_APPROVED:'true',PREMIUM_PRODUCT_MODE:'adaptive-v1',PREMIUM_ADAPTIVE_CONTRACT_APPROVED:'true',TOSS_SECRET_KEY:'test_gsk_offline_confirm_123456',TOSS_CLIENT_KEY:'test_gck_offline_checkout_123456',TOSS_LOOKUP_SECRET_KEY:'test_sk_offline_lookup_123456',RENDER:'true',REPORT_MODEL_URL:'https://offline-model.invalid/report'};
const prev=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));Object.assign(process.env,env);
let transport=0,reserve=0,bind=0,confirm=0,callback=0;
global.fetch=()=>{transport++;throw Error('Unexpected provider or merchant transport')};
const readiness=require('./report-commercial-readiness'),assess=readiness.assessAdaptive;
assert.equal(assess().independentlyReviewedPaidManuscript,false);
readiness.assessAdaptive=()=>({...assess(),independentlyReviewedPaidManuscript:true,humanEditorialReviewStillRequired:false});
const ledger=require('./report-purchase-ledger'),create=ledger.create;
ledger.create=(...args)=>{const l=create(...args);return {...l,reserve(){reserve++;throw Error('unexpected reserve')},bindDelivery(){bind++;throw Error('unexpected binding')},confirm(){confirm++;throw Error('unexpected confirm')}}};
const access=require('./report-job-access'),offer=require('./report-checkout-offer'),checkpoint=require('./report-checkpoint-identity');
const serverModule=require('./server'),server=http.createServer(serverModule.handler);
const contract=require('./report-server-contract'),facts=require('./report-facts-node');
const baseInput=require('./qa-authored-money94entp-full-rehearsal').INPUT;
const {birthCountry,birthplace,...legacy}=baseInput;
const context={project:'photo-album',targetDate:'2027-07-15',oneTimeCostWon:30000,monthlyCostWon:15000,months:4,budgetCapWon:100000};
const a={...baseInput,annualPersonalPlan:context},b={...baseInput,annualPersonalPlan:{...context,monthlyCostWon:25000}};
const reversed={annualPersonalPlan:Object.fromEntries(Object.entries(context).reverse()),...baseInput};
const bad=[null,{}, {...context,targetDate:'2027-02-04'}, {...context,monthlyCostWon:'15000'}, {...context,budgetCapWon:-1}, {...context,extra:'x'}];
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function fixture(id,scope,token,bound=null){
 const name=path.join(dir,'purchases','purchase-'+id);
 fs.writeFileSync(name+'.json',JSON.stringify({orderId:id,productId:'saju-mbti-adaptive-report-v1',currency:'KRW',amount:9900,ownerHash:access.digest(token),createdAt:'2026-12-31T00:00:00Z',paymentMode:'test',offer:scope}));
 fs.writeFileSync(name+'.paid.json',JSON.stringify({status:'offline-synthetic-paid-fixture'}));
 if(bound)fs.writeFileSync(name+'.delivery.json',JSON.stringify({jobId:bound,orderId:id,createdAt:'2026-12-31T00:00:00Z'}));
 return name;
}
(async()=>{
 try{
 const old=offer.build(baseInput),oldLegacy=offer.build(legacy),ao=offer.build(a),bo=offer.build(b);
 assert.equal(old.inputFingerprint,'decdd5dc8cdb0eeea18c4a13e64c2d3a4d1708133acb1ef76ea28fc7fceab709');
 assert.equal(old.digest,'aff03e6a79c59626dd379c364a889cc33ea28fd96b16b38784565ec10891be04');
 assert.equal(oldLegacy.inputFingerprint,'ad212392de0b95a4f79a9bf04f5ded5227a6fbe735cb6a4067fcdbe364e0300c');
 assert.equal(oldLegacy.digest,'081b326439f148c18105a345fcb0f99ee2cfebb85acfa9419d5fcdfbcceaba00');
 // Exact pre-v9 scope had one unsubstantiated MBTI comparison candidate.
 // Keep input fingerprints byte-identical but reject the different offer.
 const priorOffer=current=>{const {digest,...scope}=current;scope.candidateTopicUpperBound++;scope.additionalTopicCandidateUpperBound++;return {...scope,digest:hash(scope)};};
 const prior=priorOffer(old),priorLegacy=priorOffer(oldLegacy);
 assert.equal(prior.digest,'da82c00b690dada2d71adc07b07fd6b7868b4eff738f2ba2cc43910257274df9');
 assert.equal(priorLegacy.digest,'e1ef918737dd1196bed30d12403ad1e761215a2602953f3363372cb337f50186');
 assert.equal(prior.inputFingerprint,old.inputFingerprint);assert.equal(priorLegacy.inputFingerprint,oldLegacy.inputFingerprint);
 assert.equal(checkpoint.requestFingerprint(baseInput),hash(baseInput));assert.equal(checkpoint.requestFingerprint(legacy),hash(legacy));
 for(const key of ['inputFingerprint','digest']){assert.notEqual(ao[key],old[key]);assert.notEqual(ao[key],bo[key]);assert.equal(ao[key],offer.build(reversed)[key]);}
 assert.deepEqual(offer.customerSummary(ao),offer.customerSummary(old));
 assert(!JSON.stringify(ao).includes('30000'));assert(!JSON.stringify(ao).includes('photo-album'));
 assert.notEqual(checkpoint.requestFingerprint(a),checkpoint.requestFingerprint(b));assert.notEqual(checkpoint.requestFingerprint(a),checkpoint.requestFingerprint(baseInput));
 assert.equal(checkpoint.requestFingerprint(a),checkpoint.requestFingerprint(reversed));
 assert.notEqual(checkpoint.signature(a),checkpoint.signature(b));assert.notEqual(checkpoint.signature(a),checkpoint.signature(baseInput));assert.equal(checkpoint.signature(a),checkpoint.signature(reversed));
 assert.throws(()=>checkpoint.resumeBatches({loadCheckpoint:()=>({identity:checkpoint.signature(a),batches:[]})},'x',b),/contract changed/);
 const direct=()=>{callback++;throw Error('unexpected generation callback')};
 for(const inp of [a,b,reversed,...bad.map(annualPersonalPlan=>({...baseInput,annualPersonalPlan})),Object.assign(Object.create({annualPersonalPlan:context}),baseInput),{...baseInput,annualPersonalPlan:undefined}]){
  await assert.rejects(()=>contract.generate(inp,direct,direct,direct),/ANNUAL_PERSONAL_PLAN/);
 }
 await assert.rejects(()=>serverModule.callOpenAI({facts:facts.build(a)}),/ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY/);
 await assert.rejects(()=>serverModule.callOpenAI({facts:{person:{annualPersonalPlan:context}}}),/ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY/);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port;
 const get=async(p,headers={})=>{const r=await originalFetch(url+p,{headers});return [r.status,await r.json()]};
 const post=async(p,data)=>{const r=await originalFetch(url+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});return [r.status,await r.json()]};
 const request=input=>({analysisInput:{status:'ready',calculationInput:input},requestId:'offline-context-request-001'});
 assert.equal((await get('/api/checkout/config'))[1].enabled,true,'synthetic enabled flags must exercise actual guard');
 for(const inp of [a,b,reversed]){
  const [status,packet]=await post('/api/calculate',inp);assert.equal(status,200);
  assert.deepEqual(packet.calculationInput.annualPersonalPlan,inp.annualPersonalPlan);assert.deepEqual(packet.chart,facts.build(baseInput).chart);
  const [coverageStatus,coverage]=await post('/api/report-coverage',inp);assert.equal(coverageStatus,200);
  assert.deepEqual(coverage,(await post('/api/report-coverage',baseInput))[1]);
  const [checkoutStatus,blocked]=await post('/api/checkout/start',request(inp));assert.equal(checkoutStatus,422);assert.equal(blocked.code,'ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY');
 }
 for(const badContext of bad){
  const inp={...baseInput,annualPersonalPlan:badContext};
  for(const p of ['/api/calculate','/api/report-coverage'])assert.equal((await post(p,inp))[0],422);
  const [status,error]=await post('/api/checkout/start',request(inp));assert.equal(status,422);assert.equal(error.code,'ANNUAL_PERSONAL_PLAN_INVALID');
 }
 const oldId=crypto.randomUUID(),newId=crypto.randomUUID(),boundId=crypto.randomUUID(),jobId=crypto.randomUUID(),priorId=crypto.randomUUID(),priorLegacyId=crypto.randomUUID(),token='a'.repeat(64);
 const oldFile=fixture(oldId,old,token),newFile=fixture(newId,ao,token),boundFile=fixture(boundId,prior,token,jobId);
 const priorFile=fixture(priorId,prior,token),priorLegacyFile=fixture(priorLegacyId,priorLegacy,token);
 // The old fixture shape was never a valid durable binding: explicitly
 // verify it stays occupied but is denied, rather than weakening owner GET.
 const corruptId=crypto.randomUUID(),corruptJobId=crypto.randomUUID(),corruptFile=fixture(corruptId,prior,token,corruptJobId);
 fs.writeFileSync(corruptFile+'.delivery.json',JSON.stringify({jobId:corruptJobId}));
 const report={meta:{mock:true},sections:[],finalJudgment:{}};
 require('./report-job-store').create(dir).save(jobId,{status:'ready',createdAt:Date.now(),accessHash:access.digest(token),paidOrderId:boundId,result:{report,qa:{releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}}}});
 require('./report-job-store').create(dir).save(corruptJobId,{status:'ready',createdAt:Date.now(),accessHash:access.digest(token),paidOrderId:corruptId,result:{report,qa:{releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}}}});
 const snapshot=()=>fs.readdirSync(dir,{recursive:true}).filter(n=>fs.lstatSync(path.join(dir,n)).isFile()).sort().map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,n))).digest('hex')]);
 const before=snapshot();
 for(const [id,inp,expected,code] of [[priorId,baseInput,409,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH'],[priorLegacyId,legacy,409,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH'],[oldId,a,409,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH'],[newId,b,409,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH'],[newId,baseInput,409,'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH'],[newId,a,422,'ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY'],[newId,reversed,422,'ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY']]){
  const [status,data]=await post('/api/report',{...request(inp),purchase:{orderId:id,ownerToken:token}});
  assert.equal(status,expected);assert.equal(data.code,code);
 }
 const own=await get('/api/report-status?id='+jobId,{'x-report-access-token':token});assert.equal(own[0],200);assert.deepEqual(own[1].report,report);
 assert.equal((await get('/api/report-status?id='+jobId,{'x-report-access-token':'b'.repeat(64)}))[0],403);
 for(const owner of [token,'b'.repeat(64)])assert.equal((await get('/api/report-status?id='+corruptJobId,{'x-report-access-token':owner}))[0],403);
 const [corruptStatus,corruptOrder]=await post('/api/checkout/status',{orderId:corruptId,ownerToken:token});
 assert.equal(corruptStatus,200);assert.equal(corruptOrder.state,'delivery-bound');assert.equal(corruptOrder.jobId,null);assert.equal(corruptOrder.deliveryStatus,'review-required');assert.equal(corruptOrder.automaticRetryAllowed,false);assert.equal(corruptOrder.humanSupportRequired,true);
 assert.equal((await post('/api/checkout/status',{orderId:corruptId,ownerToken:'b'.repeat(64)}))[0],403);
 const [duplicateStatus,duplicate]=await post('/api/report',{...request(a),purchase:{orderId:corruptId,ownerToken:token}});assert.equal(duplicateStatus,409);assert.equal(duplicate.code,'PAYMENT_ALREADY_USED_FOR_ANOTHER_REPORT');assert.equal(duplicate.jobId,null);

 process.env.RENDER='false';process.env.REPORT_MODEL_URL='http://127.0.0.1:1/report';
 const [status,blocked]=await post('/api/report',request(a));assert.equal(status,422);assert.equal(blocked.code,'ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY');
 assert.deepEqual(snapshot(),before);assert.equal(fs.existsSync(oldFile+'.delivery.json'),false);assert.equal(fs.existsSync(newFile+'.delivery.json'),false);assert.equal(fs.existsSync(priorFile+'.delivery.json'),false);assert.equal(fs.existsSync(priorLegacyFile+'.delivery.json'),false);assert.equal(fs.existsSync(boundFile+'.delivery.json'),true);
 assert.deepEqual([transport,reserve,bind,confirm,callback],[0,0,0,0,0]);
 console.log(JSON.stringify({status:'PASS',validContext:3,invalidContext:6,offerScopeCases:7,ownerReadCases:4,corruptBindingStatusCases:3,legacyFingerprints:4,preV9OfferDigestControls:2,requestCheckpointBinding:true,merchantCalls:0,providerCalls:0,reservations:0,deliveryBindings:0,paidTopics:0}));
 }finally{await new Promise(resolve=>server.close(resolve));global.fetch=originalFetch;ledger.create=create;readiness.assessAdaptive=assess;for(const [k,v] of Object.entries(prev))if(v===undefined)delete process.env[k];else process.env[k]=v;fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
