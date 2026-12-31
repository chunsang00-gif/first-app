'use strict';
// Actual loopback owner status + duplicate report POST, synthetic stored ledger only.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http');
A.equal(process.env.NODE_ENV,'test');
for(const k of ['RENDER','REPORT_STORAGE_DIR','TOSS_SECRET_KEY','TOSS_CLIENT_KEY','TOSS_LOOKUP_SECRET_KEY','REPORT_MODEL_URL','OPENAI_API_KEY','PREMIUM_SALES_APPROVED','PREMIUM_SUPPORT_CONTACT_APPROVED','PREMIUM_SUPPORT_EMAIL'])A(!Object.hasOwn(process.env,k));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'checkout-owner-binding-')),sha=v=>crypto.createHash('sha256').update(v).digest('hex'),key='synthetic-payment-key-only';
const nativeFetch=global.fetch;let external=0;global.fetch=async()=>{external++;throw Error('external transport forbidden')};
process.env.REPORT_STORAGE_DIR=root;process.env.RENDER='true';process.env.TOSS_SECRET_KEY='test_gsk_offline_owner_binding_1234';
const store=require('./report-job-store').create(root),ledger=require('./report-purchase-ledger').create({dir:path.join(root,'purchases'),priceKRW:9900,salesApproved:true,secretKey:process.env.TOSS_SECRET_KEY});
const write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x),{mode:0o600});
function seed(status='failed'){
 const order=ledger.reserve(),jobId=crypto.randomUUID(),base=path.join(root,'purchases','purchase-'+order.orderId),jobFile=path.join(root,jobId+'.json');
 write(base+'.confirming.json',{startedAt:'2026-12-31T00:00:00Z',paymentKeyHash:sha(key)});
 write(base+'.paid.json',{status:'verified-paid',provider:'toss-payments',orderId:order.orderId,amount:order.amount,currency:'KRW',paymentKeyHash:sha(key)});
 if(status!=='unbound')ledger.bindDelivery({...order,jobId});
 const record={paidOrderId:order.orderId,status,createdAt:Date.now(),accessHash:sha(order.ownerToken),
  result:{qa:{releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}},report:{private:'synthetic unpublished report'}}};
 if(!['unbound','missing'].includes(status))store.save(jobId,record);
 return {order,jobId,base,jobFile,record};
}
const snapshot=()=>fs.readdirSync(root,{recursive:true}).sort().map(x=>{
 const file=path.join(root,x),type=fs.lstatSync(file);
 return [x,type.isFile()?'file:'+sha(fs.readFileSync(file)):type.isSymbolicLink()?'link:'+fs.readlinkSync(file):type.isDirectory()?'dir':type.isFIFO()?'fifo':'other'];
});
(async()=>{const server=http.createServer(require('./server').handler);try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const host='http://127.0.0.1:'+server.address().port;
 async function post(route,body){const r=await nativeFetch(host+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});return {code:r.status,data:await r.json()}}
 async function status(x,token=x.order.ownerToken){return post('/api/checkout/status',{orderId:x.order.orderId,ownerToken:token})}
 async function duplicate(x){return post('/api/report',{purchase:{orderId:x.order.orderId,ownerToken:x.order.ownerToken}})}
 async function getReport(x,token=x.order.ownerToken){const r=await nativeFetch(host+'/api/report-status?id='+x.jobId,{headers:{'x-report-access-token':token}});return {code:r.status,data:await r.json()}}
 // If a regular entry disappears or is replaced with a symlink after
 // lstat, the read must throw unknown rather than reinterpret as missing.
 const readOwner=require('./report-owner-status-record').readOwnerStatusRecord;
 const race=path.join(root,'race-fixture.json'),target=path.join(root,'race-target.json'),open=fs.openSync;
 write(target,{private:'must not follow'});A.equal(readOwner(race),null);
 for(const replace of [false,true]){
  write(race,{state:'valid'});
  fs.openSync=function(f,...args){if(f===race){fs.unlinkSync(race);if(replace)fs.symlinkSync(target,race);}return open.call(fs,f,...args)};
  try{A.throws(()=>readOwner(race));}finally{fs.openSync=open}
  if(replace)fs.unlinkSync(race);
 }
 A.equal((await nativeFetch(host+'/report-owner-status-record.js')).status,404);
 const other=seed('ready');
 for(const [label,mutate] of [
  ['wrong job owner',x=>write(x.jobFile,{...x.record,accessHash:sha(other.order.ownerToken),status:'ready'})],
  ['wrong order',x=>write(x.jobFile,{...x.record,paidOrderId:other.order.orderId,status:'ready'})],
  ['missing job owner',x=>{const {accessHash,...rest}=x.record;write(x.jobFile,rest)}],
  ['missing job order',x=>{const {paidOrderId,...rest}=x.record;write(x.jobFile,rest)}],
  ['bad job JSON',x=>fs.writeFileSync(x.jobFile,'{')],
  ['null job JSON',x=>write(x.jobFile,null)],
  ['foreign bound job',x=>write(x.base+'.delivery.json',{orderId:x.order.orderId,jobId:other.jobId})],
  ['wrong binding order',x=>write(x.base+'.delivery.json',{orderId:other.order.orderId,jobId:x.jobId})],
  ['malformed binding id',x=>write(x.base+'.delivery.json',{orderId:x.order.orderId,jobId:'synthetic private bogus ID'})],
  ['bad binding JSON',x=>fs.writeFileSync(x.base+'.delivery.json','{')],
  ['null binding JSON',x=>write(x.base+'.delivery.json',null)],
  ['dangling binding symlink',x=>{const f=x.base+'.delivery.json';fs.unlinkSync(f);fs.symlinkSync(path.join(root,'absent-binding'),f)}],
  ['dangling job symlink',x=>{fs.unlinkSync(x.jobFile);fs.symlinkSync(path.join(root,'absent-job'),x.jobFile)}],
  ['valid-content binding symlink',x=>{const f=x.base+'.delivery.json',target=f+'.target';fs.renameSync(f,target);fs.symlinkSync(target,f)}],
  ['valid-content job symlink',x=>{const target=x.jobFile+'.target';fs.renameSync(x.jobFile,target);fs.symlinkSync(target,x.jobFile)}],
  ['binding directory',x=>{const f=x.base+'.delivery.json';fs.unlinkSync(f);fs.mkdirSync(f)}],
  ['job directory',x=>{fs.unlinkSync(x.jobFile);fs.mkdirSync(x.jobFile)}],
  ['binding FIFO',x=>{const f=x.base+'.delivery.json';fs.unlinkSync(f);require('node:child_process').execFileSync('mkfifo',[f])}],
  ['job FIFO',x=>{fs.unlinkSync(x.jobFile);require('node:child_process').execFileSync('mkfifo',[x.jobFile])}]

 ]){
  const x=seed();mutate(x);const before=snapshot(),r=await status(x),wrong=await status(x,other.order.ownerToken);
  A.equal(wrong.code,403);A.equal(r.code,200,label);A.equal(r.data.state,'delivery-bound',label);
  A.equal(r.data.orderId,x.order.orderId);A.equal(r.data.deliveryStatus,'review-required',label);A.equal(r.data.jobId,null,label);
  A.equal(r.data.humanSupportRequired,true);A.equal(r.data.automaticRetryAllowed,false);A.equal(r.data.refundCompleted,false);
  const text=JSON.stringify(r.data);
  for(const value of [x.jobId,other.jobId,other.order.orderId,x.order.ownerToken,other.order.ownerToken,sha(x.order.ownerToken),'synthetic unpublished report','synthetic private bogus ID'])A(!text.includes(value),label);
  const d=await duplicate(x);A.equal(d.code,409);A.equal(d.data.code,'PAYMENT_ALREADY_USED_FOR_ANOTHER_REPORT');A.equal(d.data.jobId,null,label);
  A.deepEqual(snapshot(),before);
 }
 // Historical exact owner deliveries including a legitimate missing file
 // remain distinct. Only a correctly ordered durable binding can reveal ID.
 for(const [label,expected] of [['failed','failed'],['rejected','rejected'],['processing','interrupted'],['ready','ready'],['missing','missing']]){
  const x=seed(label),before=snapshot(),r=await status(x);A.equal(r.code,200);A.equal(r.data.state,'delivery-bound');A.equal(r.data.jobId,x.jobId);A.equal(r.data.deliveryStatus,expected);
  A.equal(r.data.automaticRetryAllowed,false);A.equal(r.data.refundCompleted,false);A.equal((await duplicate(x)).data.jobId,x.jobId);
  const actual=await getReport(x);A.equal(actual.code,{failed:422,rejected:422,processing:503,ready:200,missing:404}[label]);
  A.equal((await status(x,other.order.ownerToken)).code,403);A.deepEqual(snapshot(),before);
 }
 const x=seed('unbound');const r=await status(x);A.equal(r.data.state,'verified-paid');A.equal(r.data.jobId,null);A.equal(r.data.deliveryStatus,undefined);
 for(const terminal of ['refunded','confirmation-uncertain','awaiting-provider-confirmation']){
  const x=seed();
  if(terminal==='refunded')write(x.base+'.refunded.json',{orderId:x.order.orderId,status:'refund-verified',amount:9900,currency:'KRW'});
  else {fs.unlinkSync(x.base+'.paid.json');if(terminal==='awaiting-provider-confirmation')fs.unlinkSync(x.base+'.confirming.json');}
  // Even an exact order marker referencing a foreign job cannot disclose its ID.
  write(x.base+'.delivery.json',{orderId:x.order.orderId,jobId:other.jobId});
  const before=snapshot(),r=await status(x);A.equal(r.code,200);A.equal(r.data.state,terminal);A.equal(r.data.jobId,null);A.equal(r.data.deliveryStatus,undefined);A.equal((await duplicate(x)).code,403);A.deepEqual(snapshot(),before);
 }

 A.equal(external,0);console.log('PASS owner checkout integrity: 19 corrupt/stale bindings mask jobId and state while retaining verified paid order; duplicate POST cannot expose ID or start generation; 9 valid/terminal historical controls, 2 entry-switch controls and private source denied, external=0, no ledger mutation');
}finally{await new Promise(r=>server.close(r));global.fetch=nativeFetch;fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message);process.exitCode=1});
