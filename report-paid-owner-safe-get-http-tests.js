'use strict';
// Exact loopback paid owner HTTP read only. Synthetic durable records; no
// actual provider, payment or refund. Local-only QA compatibility separate.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http');
A.equal(process.env.NODE_ENV,'test');
for(const k of ['RENDER','REPORT_STORAGE_DIR','TOSS_SECRET_KEY','TOSS_CLIENT_KEY','TOSS_LOOKUP_SECRET_KEY','REPORT_MODEL_URL','OPENAI_API_KEY','PREMIUM_SALES_APPROVED'])A(!Object.hasOwn(process.env,k));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'paid-safe-owner-get-')),sha=v=>crypto.createHash('sha256').update(v).digest('hex'),key='synthetic-private-payment-key';
const nativeFetch=global.fetch;let external=0;global.fetch=async()=>{external++;throw Error('external transport forbidden')};
process.env.REPORT_STORAGE_DIR=root;process.env.RENDER='true';process.env.TOSS_SECRET_KEY='test_gsk_safe_owner_get_1234';
const store=require('./report-job-store').create(root),ledger=require('./report-purchase-ledger').create({dir:path.join(root,'purchases'),priceKRW:9900,salesApproved:true,secretKey:process.env.TOSS_SECRET_KEY});
const write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x),{mode:0o600});
const report={meta:{name:'synthetic private paid report'},sections:[{id:'saju_core',body:['private fixture report text']}]};
function seed(status='ready'){
 const order=ledger.reserve(),jobId=crypto.randomUUID(),base=path.join(root,'purchases','purchase-'+order.orderId),jobFile=path.join(root,jobId+'.json');
 write(base+'.confirming.json',{startedAt:'2026-12-31T00:00:00Z',paymentKeyHash:sha(key)});
 write(base+'.paid.json',{status:'verified-paid',provider:'toss-payments',orderId:order.orderId,amount:order.amount,currency:'KRW',paymentKeyHash:sha(key)});
 ledger.bindDelivery({...order,jobId});
 const record={paidOrderId:order.orderId,status,createdAt:Date.now(),accessHash:sha(order.ownerToken),
  result:{qa:{releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}},report}};
 if(status!=='missing')store.save(jobId,record);
 return {order,jobId,base,jobFile,record};
}
const snapshot=()=>fs.readdirSync(root,{recursive:true}).sort().map(x=>{
 const file=path.join(root,x),type=fs.lstatSync(file);
 return [x,type.isFile()?'file:'+sha(fs.readFileSync(file)):type.isSymbolicLink()?'link:'+fs.readlinkSync(file):type.isDirectory()?'dir':type.isFIFO()?'fifo':'other'];
});
(async()=>{const server=http.createServer(require('./server').handler);try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const host='http://127.0.0.1:'+server.address().port;
 async function get(x,token=x.order.ownerToken,id=x.jobId){const r=await nativeFetch(host+'/api/report-status?id='+encodeURIComponent(id),{headers:{'x-report-access-token':token}});return {code:r.status,data:await r.json()}}
 async function status(x){const r=await nativeFetch(host+'/api/checkout/status',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orderId:x.order.orderId,ownerToken:x.order.ownerToken})});return {code:r.status,data:await r.json()}}
 const other=seed();
 const symlinked=seed(),target=symlinked.jobFile+'.target';
 fs.renameSync(symlinked.jobFile,target);fs.symlinkSync(target,symlinked.jobFile);
 const rejected=[['same owner ready via symlink',symlinked]];
 for(const [name,mutate] of [
  ['dangling symlink',x=>{fs.unlinkSync(x.jobFile);fs.symlinkSync(path.join(root,'missing-target'),x.jobFile)}],
  ['corrupt JSON',x=>fs.writeFileSync(x.jobFile,'{')],
  ['null JSON',x=>write(x.jobFile,null)],
  ['array JSON',x=>write(x.jobFile,[])],
  ['directory entry',x=>{fs.unlinkSync(x.jobFile);fs.mkdirSync(x.jobFile)}],
  ['FIFO entry',x=>{fs.unlinkSync(x.jobFile);require('node:child_process').execFileSync('mkfifo',[x.jobFile])}],

  ['wrong owner hash',x=>write(x.jobFile,{...x.record,accessHash:sha(other.order.ownerToken)})],
  ['wrong order',x=>write(x.jobFile,{...x.record,paidOrderId:other.order.orderId})]
 ]){const x=seed();mutate(x);rejected.push([name,x]);}
 for(const [name,x] of rejected){
  const before=snapshot(),s=await status(x),actual=await get(x),wrong=await get(x,other.order.ownerToken);
  A.equal(s.code,200);A.equal(s.data.deliveryStatus,'review-required',name);A.equal(s.data.jobId,null);
  A.equal(actual.code,403,name);A.equal(wrong.code,403,name);
  for(const r of [actual,wrong]){A.equal(r.data.status,'blocked');A(!Object.hasOwn(r.data,'report'));A(!JSON.stringify(r.data).includes('private fixture'))}
  A.deepEqual(snapshot(),before);
 }
 for(const [state,code,delivery] of [['ready',200,'ready'],['failed',422,'failed'],['rejected',422,'rejected'],['processing',503,'interrupted'],['missing',404,'missing']]){
  const x=seed(state),before=snapshot(),r=await get(x),s=await status(x);
  A.equal(r.code,code,state);A.equal(s.data.deliveryStatus,delivery);A.equal(s.data.jobId,x.jobId);
  if(state==='ready')A.deepEqual(r.data.report,report);
  A.equal((await get(x,other.order.ownerToken)).code,state==='missing'?404:403);
  A.deepEqual(snapshot(),before);
 }
 A.equal((await get(other,other.order.ownerToken,'not-a-job-id')).code,404);
 A.equal((await get(other,'invalid')).code,403);
 const refunded=seed();write(refunded.base+'.refunded.json',{status:'refund-verified',orderId:refunded.order.orderId,amount:9900,currency:'KRW'});A.equal((await get(refunded)).code,403);
 // Explicit local loopback mock retains historical raw QA read path, even
 // though production-like owner lookup now rejects that same symlink.
 process.env.RENDER='false';process.env.REPORT_MODEL_URL='http://127.0.0.1:1/never-called';
 const local=await get(symlinked);A.equal(local.code,200);A.deepEqual(local.data.report,report);
 A.equal(external,0);
 console.log('PASS paid owner persisted safe GET: 9 unsafe/mismatch records denied, 8 historical/missing/refunded/token controls, local mock legacy retained, external=0, no read mutation');
}finally{await new Promise(r=>server.close(r));global.fetch=nativeFetch;fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message);process.exitCode=1});
