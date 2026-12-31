'use strict';
// Exact synthetic already-paid owner HTTP and actual client API/UI VM.
// No real provider, merchant or charge; only temporary ledger and loopback HTTP.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),vm=require('node:vm');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-reconcile-other-owner-'));
assert.equal(process.env.NODE_ENV,'test');
for(const k of ['RENDER','REPORT_STORAGE_DIR','TOSS_SECRET_KEY','REPORT_MODEL_URL','OPENAI_API_KEY','PREMIUM_SALES_APPROVED'])assert(!Object.hasOwn(process.env,k));
let externalCalls=0;global.fetch=async()=>{externalCalls++;throw Error('external fetch blocked')};
async function main(){
 process.env.REPORT_STORAGE_DIR=dir;process.env.RENDER='true';process.env.TOSS_SECRET_KEY='test_gsk_offline_reconcile_only';
 const contact='support@example.invalid';
 process.env.PREMIUM_SUPPORT_CONTACT_APPROVED='true';process.env.PREMIUM_SUPPORT_EMAIL=contact;
 const access=require('./report-job-access');
 const ledger=require('./report-purchase-ledger').create({dir:path.join(dir,'purchases'),priceKRW:9900,salesApproved:true,secretKey:process.env.TOSS_SECRET_KEY});
 const offer=require('./report-checkout-offer').build(require('./qa-authored-money94entp-full-rehearsal').INPUT),store=require('./report-job-store').create(dir);
 const states={
  corruptedReady:{status:'ready',result:{report:{sections:[{id:'saju_core',body:['corrupted old manuscript']} ]},qa:{releaseGate:{technicalChecks:'incomplete',releaseVerdict:'not-approved'}}}},
  failed:{status:'failed',code:'SYNTHETIC_INTERNAL_FAILURE_CODE',progress:{stage:'body',internal:'synthetic internal progress'},message:'synthetic failed body'},
  interrupted:{status:'processing',progress:{stage:'body',completed:1,total:6}},
  missing:null,
  quality:{status:'rejected',result:{report:{sections:[{id:'saju_core',body:['synthetic rejected draft']}]},qa:{pass:false,issues:[{path:'internal.qa',text:'synthetic internal quality'}]}}},
  ready:{status:'ready',result:{report:{meta:{name:'이전 검수 원고'},sections:[{id:'saju_core',body:['기존 원고']}]},qa:{releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}}}}
 };
 const seed=(state)=>{
  const order=ledger.reserve({offer});
  fs.writeFileSync(path.join(dir,'purchases','purchase-'+order.orderId+'.paid.json'),JSON.stringify({status:'verified-paid',simulated:true}),{mode:0o600,flag:'wx'});
  const jobId=crypto.randomUUID();ledger.bindDelivery({orderId:order.orderId,ownerToken:order.ownerToken,jobId});
  if(state)store.save(jobId,{...state,createdAt:Date.now(),accessHash:access.digest(order.ownerToken),paidOrderId:order.orderId});
  return {order,jobId};
 };
 const seeded=Object.fromEntries(Object.entries(states).map(([n,s])=>[n,seed(s)]));
 const server=http.createServer(require('./server').handler),out=[];
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 function get(jobId,token){
  return new Promise((resolve,reject)=>{http.get({hostname:'127.0.0.1',port:server.address().port,path:'/api/report-status?id='+jobId,headers:token?{'x-report-access-token':token}:{}},r=>{let b='';r.on('data',c=>b+=c);r.on('end',()=>resolve({status:r.statusCode,body:JSON.parse(b)}));}).on('error',reject);});
 }
 function checkout(orderId,ownerToken){
  return new Promise((resolve,reject)=>{const payload=JSON.stringify({orderId,ownerToken});
   const req=http.request({hostname:'127.0.0.1',port:server.address().port,path:'/api/checkout/status',method:'POST',headers:{'content-type':'application/json','content-length':Buffer.byteLength(payload)}},r=>{let b='';r.on('data',c=>b+=c);r.on('end',()=>resolve({status:r.statusCode,body:JSON.parse(b)}));});req.on('error',reject);req.end(payload);
  });
 }
 for(const [name,x] of Object.entries(seeded)){
  const priorRecord=JSON.stringify(store.load(x.jobId));
  const owner=await get(x.jobId,x.order.ownerToken);
  const wrong=await get(x.jobId,'f'.repeat(64));
  const again=await get(x.jobId,x.order.ownerToken);assert.deepEqual(again,owner);
  if(name==='ready'){
   assert.equal(owner.status,200);assert.equal(wrong.status,403);assert.deepEqual(owner.body.report,states.ready.result.report);
   assert.equal(owner.body.customerSaleApproved,false);
   continue;
  }
  if(['corruptedReady','failed','quality'].includes(name)){
   assert.equal(owner.status,422);assert.equal(owner.body.status,'unavailable');
   assert.equal(owner.body.code,{corruptedReady:'PAID_REPORT_STORED_UNAVAILABLE',failed:'PAID_REPORT_GENERATION_UNAVAILABLE',quality:'PAID_REPORT_QUALITY_UNAVAILABLE'}[name]);
   assert.equal(owner.body.jobId,x.jobId);assert.equal(owner.body.canRetryExisting,true);
   assert.deepEqual(Object.keys(owner.body).sort(),['status','code','jobId','canRetryExisting','message','supportEmail','orderId'].sort());
   assert.equal(owner.body.supportEmail,contact);assert.equal(owner.body.orderId,x.order.orderId);
   assert.equal(wrong.status,403);assert(!wrong.body.supportEmail);
   assert.equal((await get(x.jobId,null)).status,403);
   for(const forbidden of ['synthetic failed body','SYNTHETIC_INTERNAL_FAILURE_CODE','synthetic internal progress','synthetic rejected draft','synthetic internal quality','corrupted old manuscript'])assert(!JSON.stringify(owner).includes(forbidden));
   // An authenticated owner with a different order still cannot retrieve this job.
   assert.equal((await get(x.jobId,seeded.ready.order.ownerToken)).status,403);
   assert.equal(JSON.stringify(store.load(x.jobId)),priorRecord);
  }
  // UI context uses exact response from the real loopback server.
  const entries=new Map([['reportJobId',x.jobId],['reportJobAccessToken',x.order.ownerToken],
   ['sajuAdaptiveCheckoutPendingV1',JSON.stringify({orderId:x.order.orderId,ownerToken:x.order.ownerToken,confirmed:true,amount:9900})]]);
  const calls=[],listeners={},body={innerHTML:'',querySelector(){return null},querySelectorAll(){return []},replaceChildren(){},append(){}};
  let switchDuringBody=false,switchDuringStatus=false,choiceOverride=null;
  const document={querySelector:s=>s==='#reportBody'?body:s[0]==='#'&&body.innerHTML.includes('id="'+s.slice(1)+'"')?{addEventListener:(e,f)=>listeners[s]=f}:null,
   querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement(){return {addEventListener(){}}}};
  const ctx={window:null,document,console,Date,JSON,Promise,Map,Set,Array,Object,Math,Number,setTimeout:f=>{f();return 1},setInterval:()=>1,clearInterval(){},clearTimeout(){},
   CHARACTER_ASSETS:{state:()=>'<span>상태</span>'},REPORT_RENDERER:{render(){throw Error('not ready')}},
   sessionStorage:{getItem:k=>entries.get(k)||null,setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)},
   fetch:async(u,o)=>{calls.push({u,method:o?.method||'GET',token:o?.headers?.['x-report-access-token']});
    let reply=owner;
    if(u==='/api/checkout/status'){
      assert.equal(name,'missing');assert.equal(o.method,'POST');
      const request=JSON.parse(o.body);reply=choiceOverride||await checkout(request.orderId,request.ownerToken);
    }else{assert(u.startsWith('/api/report-status?id='));assert.equal(o?.method||'GET','GET');}
    return {status:reply.status,ok:reply.status>=200&&reply.status<300,json:async()=>{
      if(switchDuringBody||(switchDuringStatus&&u==='/api/checkout/status')){entries.set('reportJobId',seeded.ready.jobId);entries.set('reportJobAccessToken',seeded.ready.order.ownerToken);entries.set('reportCompleted','new owner cache');body.innerHTML='<section>new owner screen</section>';}
      return reply.body;},clone(){return this}}}};
  ctx.window=ctx;vm.createContext(ctx);
  for(const f of ['report-api-contract.js','live-report-ui.js'])vm.runInContext(fs.readFileSync(require.resolve('./'+f),'utf8'),ctx);
  await ctx.LIVE_REPORT_UI.resume();
  const bound=ledger.status({orderId:x.order.orderId,ownerToken:x.order.ownerToken});
  assert.equal(bound.state,'delivery-bound');assert.equal(bound.jobId,x.jobId);
  assert.equal(calls.length,name==='missing'?2:1);assert.equal(calls[0].method,'GET');
  if(['corruptedReady','failed','quality'].includes(name)){
   const msg={corruptedReady:'저장된 보고서를 확인하는 과정에서 문제가 발견됐습니다.',failed:'보고서 작성 과정에서 문제가 발생해 완료하지 못했습니다.',quality:'보고서의 품질 확인을 통과하지 못했습니다.'}[name];
   assert(body.innerHTML.includes(msg));assert(body.innerHTML.includes('추가 결제나 새 보고서 생성은 하지 않습니다.'));
   assert(body.innerHTML.includes('고객 문의 이메일: '+contact));assert(body.innerHTML.includes('주문 번호: '+x.order.orderId));assert(!body.innerHTML.includes(x.order.ownerToken));
   assert(body.innerHTML.includes('기존 보고서 다시 조회'));assert(!body.innerHTML.includes('retryReport'));assert(!body.innerHTML.includes('saveReviewDraft'));assert(!body.innerHTML.includes('returnToInput'));
   assert(entries.get('reportJobId')===x.jobId);assert(entries.get('reportJobAccessToken')===x.order.ownerToken);
   await listeners['#retryExistingReport']();assert.equal(calls.length,2);assert(calls.every(c=>c.method==='GET'&&c.token===x.order.ownerToken));
   const artifact=process.env.PAID_TERMINAL_VM_DIR;
   if(artifact&&name!=='quality')fs.writeFileSync(path.join(artifact,'OWNER_TERMINAL_1050_'+name+'.html'),body.innerHTML);
  }
  assert(!Object.hasOwn(owner.body,'report'));
  const snap={name,http:owner.status,serverState:owner.body.status,serverCode:owner.body.code||null,wrongOwnerHTTP:wrong.status,
   retainedClientJob:entries.get('reportJobId')===x.jobId,retainedClientToken:entries.get('reportJobAccessToken')===x.order.ownerToken,
   checkoutRecordStillPresent:entries.has('sajuAdaptiveCheckoutPendingV1'),ledgerState:bound.state,
   retryExistingShown:body.innerHTML.includes('retryExistingReport'),inputReturnShown:body.innerHTML.includes('returnToInput'),
   markup:body.innerHTML};
  if(['corruptedReady','failed','quality'].includes(name)){
   switchDuringBody=true;await listeners['#retryExistingReport']();
   assert.equal(entries.get('reportJobId'),seeded.ready.jobId);assert.equal(entries.get('reportJobAccessToken'),seeded.ready.order.ownerToken);
   assert.equal(entries.get('reportCompleted'),'new owner cache');assert.equal(body.innerHTML,'<section>new owner screen</section>');
   assert.equal(calls.length,3);assert(calls.every(c=>c.method==='GET'&&c.token===x.order.ownerToken));
   assert.equal(JSON.stringify(store.load(x.jobId)),priorRecord);snap.ownerSwitchPreserved=true;
  }
  if(name==='missing'){
   assert(body.innerHTML.includes('주문 번호: '+x.order.orderId));
   assert(body.innerHTML.includes('고객 문의 이메일: '+contact));
   assert(body.innerHTML.includes('다시 결제하거나 새 보고서를 생성하지 마세요.'));
   assert(!body.innerHTML.includes(x.order.ownerToken));
   assert(!body.innerHTML.includes('returnToInput'));assert(body.innerHTML.includes('retryExistingReport'));
   assert.equal(calls[1].u,'/api/checkout/status');
   const existing=JSON.stringify({orderId:x.order.orderId,ownerToken:x.order.ownerToken,confirmed:true,amount:9900});
   await listeners['#retryExistingReport']();assert.equal(calls.length,4);
   // Invalid owner hints, unknown job/response binding, refund state, missing flags:
   // no paid-support claim, no new order/confirm/generate.
   const reset=()=>{entries.set('reportJobId',x.jobId);entries.set('reportJobAccessToken',x.order.ownerToken);entries.set('sajuAdaptiveCheckoutPendingV1',existing);};
   const real=await checkout(x.order.orderId,x.order.ownerToken);assert.equal(real.status,200);assert.equal(real.body.deliveryStatus,'missing');assert.equal(real.body.supportEmail,contact);
   const wrongOrder=await checkout(seeded.ready.order.orderId,x.order.ownerToken);assert.equal(wrongOrder.status,403);
   for(const reply of [wrongOrder,...[
    {orderId:seeded.ready.order.orderId},{jobId:seeded.ready.jobId},{state:'refunded'},
    {deliveryStatus:'ready'},{humanSupportRequired:false},{automaticRetryAllowed:true},{refundCompleted:true}
   ].map(delta=>({status:200,body:{...real.body,...delta}}))]){
    reset();choiceOverride=reply;await ctx.LIVE_REPORT_UI.resume();
    assert(body.innerHTML.includes('이전 분석 작업이 만료됐습니다.'));assert(!body.innerHTML.includes('주문 번호:'));
   }
   // Invalid contact cannot become an HTML fragment or forged recipient.
   reset();choiceOverride={status:200,body:{...real.body,supportEmail:'<img src=x onerror=alert(1)>'}};
   await ctx.LIVE_REPORT_UI.resume();assert(body.innerHTML.includes('주문 번호: '+x.order.orderId));assert(!body.innerHTML.includes('고객 문의 이메일:'));assert(!body.innerHTML.includes('<img'));
   // Unverified local hint (no order, wrong owner or unconfirmed) remains old path.
   choiceOverride=null;
   for(const hint of [null,{orderId:x.order.orderId,ownerToken:seeded.ready.order.ownerToken,confirmed:true},{orderId:x.order.orderId,ownerToken:x.order.ownerToken,confirmed:false}]){
    reset();if(hint)entries.set('sajuAdaptiveCheckoutPendingV1',JSON.stringify(hint));else entries.delete('sajuAdaptiveCheckoutPendingV1');
    const n=calls.length;await ctx.LIVE_REPORT_UI.resume();assert.equal(calls.length,n+1);
    assert(body.innerHTML.includes('이전 분석 작업이 만료됐습니다.'));
   }
   // Transient checkout failure preserves exact current job without claiming ownership.
   reset();choiceOverride={status:503,body:{status:'blocked'}};await ctx.LIVE_REPORT_UI.resume();
   assert.equal(entries.get('reportJobId'),x.jobId);assert(body.innerHTML.includes('기존 보고서 상태를 확인하지 못했습니다.'));
   choiceOverride=null;reset();switchDuringStatus=true;await ctx.LIVE_REPORT_UI.resume();
   assert.equal(entries.get('reportJobId'),seeded.ready.jobId);assert.equal(entries.get('reportJobAccessToken'),seeded.ready.order.ownerToken);assert.equal(entries.get('reportCompleted'),'new owner cache');assert.equal(body.innerHTML,'<section>new owner screen</section>');
   assert(calls.every(c=>c.method==='GET'||(c.method==='POST'&&c.u==='/api/checkout/status')));
   snap.ownerSwitchPreserved=true;snap.checkoutVerified=true;
  }
  out.push(snap);
 }
 assert.deepEqual(out.map(x=>x.http),[422,422,503,404,422]);
 assert.deepEqual(out.map(x=>x.wrongOwnerHTTP),[403,403,403,404,403]);
 assert.deepEqual(out.map(x=>x.retainedClientJob),[true,true,true,true,true]);
 assert.deepEqual(out.map(x=>x.retainedClientToken),[true,true,true,true,true]);
 assert.equal(out[2].retryExistingShown,true);assert.equal(out[3].inputReturnShown,false);
 // Removing contact approval must strip public contact without disabling prior valid ownership.
 process.env.PREMIUM_SUPPORT_CONTACT_APPROVED='false';
 const stillOwner=await get(seeded.failed.jobId,seeded.failed.order.ownerToken);
 assert.equal(stillOwner.status,422);assert.equal(stillOwner.body.supportEmail,undefined);
 const stillMissing=await checkout(seeded.missing.order.orderId,seeded.missing.order.ownerToken);
 assert.equal(stillMissing.status,200);assert.equal(stillMissing.body.deliveryStatus,'missing');assert.equal(stillMissing.body.supportEmail,undefined);
 // Explicit local non-production loopback retains prior diagnostics exactly.
 process.env.REPORT_MODEL_URL='http://127.0.0.1:12345/never-called';
 assert.equal((await get(seeded.failed.jobId,seeded.failed.order.ownerToken)).body.code,'PAID_REPORT_GENERATION_UNAVAILABLE');
 process.env.RENDER='false';
 const localFailed=await get(seeded.failed.jobId,seeded.failed.order.ownerToken),localStored=await get(seeded.corruptedReady.jobId,seeded.corruptedReady.order.ownerToken);
 assert.equal(localFailed.status,422);assert.equal(localFailed.body.status,'failed');
 assert.equal(localFailed.body.code,'SYNTHETIC_INTERNAL_FAILURE_CODE');assert.deepEqual(localFailed.body.progress,states.failed.progress);
 assert.equal(localStored.status,422);assert.equal(localStored.body.status,'rejected');assert.equal(localStored.body.code,'REPORT_TECHNICAL_GATE_INCOMPLETE');
 assert.equal((await get(seeded.failed.jobId,'f'.repeat(64))).status,403);
 assert.equal(externalCalls,0);
 console.log(JSON.stringify({status:'PASS-paid-terminal-unavailable',externalCalls:0,actualPayment:0,states:out},null,2));
 }finally{await new Promise(r=>server.close(r));}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(dir,{recursive:true,force:true}));
