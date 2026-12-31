'use strict';
// Rejected report delivery distinguishes verified paid owners from explicit
// local-only QA. All orders and receipts are fabricated in a private temporary
// directory. No provider/merchant/network I/O beyond this loopback server.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const clean=['RENDER','OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL','TOSS_SECRET_KEY','REPORT_STORAGE_DIR','PREMIUM_SALES_APPROVED','PREMIUM_EDITORIAL_REVIEW_APPROVED','PREMIUM_SUPPORT_CONTACT_APPROVED','PREMIUM_SUPPORT_EMAIL'];
assert.equal(process.env.NODE_ENV,'test');for(const v of clean)assert(!Object.hasOwn(process.env,v));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-paid-quality-owner-'));
let externalCalls=0;
global.fetch=async()=>{externalCalls++;throw Error('All fetch disabled in offline owner rejection test');};
async function main(){
 process.env.REPORT_STORAGE_DIR=dir;process.env.RENDER='true';
 process.env.TOSS_SECRET_KEY='test_gsk_offline_reconcile_only';
 const access=require('./report-job-access');
 const ledger=require('./report-purchase-ledger').create({dir:path.join(dir,'purchases'),priceKRW:9900,salesApproved:true,secretKey:process.env.TOSS_SECRET_KEY});
 const offer=require('./report-checkout-offer').build(require('./qa-authored-money94entp-full-rehearsal').INPUT);
 const store=require('./report-job-store').create(dir);
 const privateSentinel='모의 내부 검수 표식 natal.hour.stem',draftSentinel='모의 불합격 원고 표시';
 const rejected={status:'rejected',result:{report:{sections:[{id:'saju_core',body:[draftSentinel],evidence:[privateSentinel]}]},qa:{pass:false,errors:['synthetic editorial rejection'],issues:[{path:'saju_core.evidence',text:privateSentinel}]},headingRepairs:['synthetic internal correction']}};
 const ready={status:'ready',result:{report:{meta:{name:'가상 보관 원고'},sections:[{id:'saju_core',body:['이전에 저장한 합격한 가상 원고입니다.']}]},qa:{pass:true,releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}}}};
 const makePaid=(job)=>{
  // Deliberately simulate an already-paid order using only fake persisted
  // state. No merchant confirm transport is called, and no sales enabled.
  const order=ledger.reserve({offer});
  const receipt=path.join(dir,'purchases','purchase-'+order.orderId+'.paid.json');
  fs.writeFileSync(receipt,JSON.stringify({status:'verified-paid',simulated:true}),{mode:0o600,flag:'wx'});
  const jobId=crypto.randomUUID();ledger.bindDelivery({orderId:order.orderId,ownerToken:order.ownerToken,jobId});
  const record={...structuredClone(job),createdAt:Date.now(),accessHash:access.digest(order.ownerToken),paidOrderId:order.orderId};
  store.save(jobId,record);return {order,jobId,record};
 };
 const bad=makePaid(rejected),good=makePaid(ready),refunded=makePaid(rejected);
 fs.writeFileSync(path.join(dir,'purchases','purchase-'+refunded.order.orderId+'.refunded.json'),JSON.stringify({status:'refund-verified',simulated:true}),{mode:0o600,flag:'wx'});
 const conflictId=crypto.randomUUID();store.save(conflictId,bad.record);
 const original=JSON.stringify(store.load(bad.jobId));
 const server=http.createServer(require('./server').handler);
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  async function request(jobId,token){
   const headers=token?{'x-report-access-token':token}:{};
   return new Promise((resolve,reject)=>{http.get({hostname:'127.0.0.1',port:server.address().port,path:'/api/report-status?id='+jobId,headers},r=>{
    let b='';r.on('data',c=>b+=c);r.on('end',()=>resolve({code:r.statusCode,body:JSON.parse(b),serialized:b}));
   }).on('error',reject);});
  }
  const hidden=(response)=>{for(const field of ['report','qa','headingRepairs'])assert(!Object.hasOwn(response.body,field));assert(!response.serialized.includes(privateSentinel));assert(!response.serialized.includes(draftSentinel));};
  const owner=await request(bad.jobId,bad.order.ownerToken);
  assert.equal(owner.code,422);
  assert.deepEqual(Object.keys(owner.body).sort(),['status','code','jobId','canRetryExisting','message'].sort());
  assert.equal(owner.body.status,'unavailable');assert.equal(owner.body.code,'PAID_REPORT_QUALITY_UNAVAILABLE');
  assert.equal(owner.body.jobId,bad.jobId);assert.equal(owner.body.canRetryExisting,true);hidden(owner);
  const again=await request(bad.jobId,bad.order.ownerToken);assert.deepEqual(again.body,owner.body);
  for(const response of [await request(bad.jobId,null),await request(bad.jobId,'f'.repeat(64)),
   await request(bad.jobId,good.order.ownerToken),await request(conflictId,bad.order.ownerToken),
   await request(refunded.jobId,refunded.order.ownerToken)]){
   assert.equal(response.code,403);hidden(response);
  }
  // Setting a loopback model address alone cannot bypass production owner QA.
  process.env.REPORT_MODEL_URL='http://127.0.0.1:12345/never-called';
  const prodLoopback=await request(bad.jobId,bad.order.ownerToken);assert.deepEqual(prodLoopback.body,owner.body);
  // Only explicit local development mode preserves raw diagnostic recovery.
  process.env.RENDER='false';
  const local=await request(bad.jobId,bad.order.ownerToken);
  assert.equal(local.code,422);assert.equal(local.body.status,'rejected');
  assert.equal(local.body.code,'REPORT_QUALITY_REJECTED');
  assert.deepEqual(local.body.report,rejected.result.report);
  assert.deepEqual(local.body.qa,rejected.result.qa);
  assert.deepEqual(local.body.headingRepairs,rejected.result.headingRepairs);
  assert.equal((await request(bad.jobId,'f'.repeat(64))).code,403);
  // Existing paid ready archives remain retrievable, with previous content
  // byte-equivalent and no assertion of editorial/commercial approval.
  process.env.RENDER='true';
  const prior=await request(good.jobId,good.order.ownerToken);
  assert.equal(prior.code,200);assert.deepEqual(prior.body.report,ready.result.report);
  assert.equal(prior.body.customerSaleApproved,false);
  const state=ledger.status({orderId:bad.order.orderId,ownerToken:bad.order.ownerToken});
  assert.equal(state.state,'delivery-bound');assert.equal(state.jobId,bad.jobId);
  assert.equal(JSON.stringify(store.load(bad.jobId)),original);
  assert.equal(externalCalls,0);
  console.log('PASS paid owner unavailable/GET-only requery, missing/wrong/other owner, order/job mismatch, refund already verified, production loopback denial, explicit local raw QA, old ready archive, unchanged persisted job & ledger; 0 provider/merchant calls');
 }finally{await new Promise(r=>server.close(r));}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(dir,{recursive:true,force:true}));
