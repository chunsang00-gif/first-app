'use strict';
// Actual loopback paid owner interrupted status; synthetic job/checkpoint
// records only, no provider or merchant network, no automatic resume.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http');
A.equal(process.env.NODE_ENV,'test');
for(const k of ['RENDER','REPORT_STORAGE_DIR','TOSS_SECRET_KEY','TOSS_CLIENT_KEY','TOSS_LOOKUP_SECRET_KEY','REPORT_MODEL_URL','OPENAI_API_KEY','PREMIUM_SALES_APPROVED'])A(!Object.hasOwn(process.env,k));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'checkpoint-owner-count-')),sha=v=>crypto.createHash('sha256').update(v).digest('hex'),key='synthetic-private-payment-key';
const nativeFetch=global.fetch;let external=0;global.fetch=async()=>{external++;throw Error('external transport forbidden')};
process.env.REPORT_STORAGE_DIR=root;process.env.RENDER='true';process.env.TOSS_SECRET_KEY='test_gsk_checkpoint_owner_count_1234';
const store=require('./report-job-store').create(root),ledger=require('./report-purchase-ledger').create({dir:path.join(root,'purchases'),priceKRW:9900,salesApproved:true,secretKey:process.env.TOSS_SECRET_KEY});
const write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x),{mode:0o600});
function seed(){
 const order=ledger.reserve(),jobId=crypto.randomUUID(),base=path.join(root,'purchases','purchase-'+order.orderId),checkpoint=path.join(root,'checkpoint-'+jobId+'.json');
 write(base+'.confirming.json',{startedAt:'2026-12-31T00:00:00Z',paymentKeyHash:sha(key)});
 write(base+'.paid.json',{status:'verified-paid',provider:'toss-payments',orderId:order.orderId,amount:order.amount,currency:'KRW',paymentKeyHash:sha(key)});
 ledger.bindDelivery({...order,jobId});
 store.save(jobId,{paidOrderId:order.orderId,status:'processing',createdAt:Date.now(),accessHash:sha(order.ownerToken)});
 return {order,jobId,base,checkpoint,identity:sha(jobId+' synthetic contract')};
}
function saved(x,count=2){
 const batches=[];
 for(let n=1;n<=count;n++){
  const id=['saju_core','career'][n-1],ids=[id],sections=[{id,body:['synthetic private manuscript '+n]}];
  store.startProviderCall(x.jobId,n,{stage:'body',requestedSections:ids,identity:x.identity});
  store.saveProviderResponse(x.jobId,n,{private:'synthetic private provider response '+n});
  batches.push({ids,sections,completedSections:n});
  store.saveCheckpoint(x.jobId,{identity:x.identity,batches:structuredClone(batches)});
 }
 return batches;
}
const provider=(x,n)=>path.join(root,'provider-'+x.jobId+'-'+String(n).padStart(2,'0')+'.json');
const snapshot=()=>fs.readdirSync(root,{recursive:true}).sort().map(x=>{
 const file=path.join(root,x),type=fs.lstatSync(file);
 return [x,type.isFile()?'file:'+sha(fs.readFileSync(file)):type.isSymbolicLink()?'link:'+fs.readlinkSync(file):type.isDirectory()?'dir':type.isFIFO()?'fifo':'other'];
});
(async()=>{const server=http.createServer(require('./server').handler);try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const host='http://127.0.0.1:'+server.address().port;
 async function get(x,token=x.order.ownerToken){const r=await nativeFetch(host+'/api/report-status?id='+x.jobId,{headers:{'x-report-access-token':token}});return {code:r.status,data:await r.json()}}
 async function state(x){const r=await nativeFetch(host+'/api/checkout/status',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orderId:x.order.orderId,ownerToken:x.order.ownerToken})});return {code:r.status,data:await r.json()}}
 const other=seed();saved(other);
 const symlinked=seed();fs.symlinkSync(other.checkpoint,symlinked.checkpoint);
 const before=snapshot(),bad=await get(symlinked);
 A.equal(bad.code,503);A.equal(bad.data.code,'REPORT_INTERRUPTED');
 A.equal(bad.data.validatedBatches,0,'unsafe unrelated checkpoint must not assert validated work');
 A.equal(bad.data.checkpointCountStatus,'unavailable');A.deepEqual(snapshot(),before);
 // Later cases run only after initial RED correction; preserve independent
 // positive real stored checkpoint and existing local-mock compatibility.
 for(const [label,mutate] of [
  ['dangling checkpoint',x=>fs.symlinkSync(path.join(root,'absent'),x.checkpoint)],
  ['malformed JSON',x=>fs.writeFileSync(x.checkpoint,'{')],
  ['JSON null',x=>write(x.checkpoint,null)],
  ['malformed batches',x=>write(x.checkpoint,{identity:x.identity,batches:[{},{}]})],
  ['regular copied checkpoint from different job',x=>fs.copyFileSync(other.checkpoint,x.checkpoint)],
  ['entire copied checkpoint and provider receipt bundle',x=>{
   fs.copyFileSync(other.checkpoint,x.checkpoint);
   for(const n of [1,2])fs.copyFileSync(provider(other,n),provider(x,n));
  }],

  ['directory checkpoint',x=>fs.mkdirSync(x.checkpoint)],
  ['FIFO checkpoint',x=>require('node:child_process').execFileSync('mkfifo',[x.checkpoint])],
  ['oversized checkpoint',x=>{fs.closeSync(fs.openSync(x.checkpoint,'w'));fs.truncateSync(x.checkpoint,16*1024*1024+1)}],
  ['duplicate checkpoint batch',x=>{saved(x);const r=JSON.parse(fs.readFileSync(x.checkpoint));r.batches.push(r.batches[0]);write(x.checkpoint,r)}],
  ['completion count mismatch',x=>{saved(x);const r=JSON.parse(fs.readFileSync(x.checkpoint));r.batches[1].completedSections=7;write(x.checkpoint,r)}],
  ['identity mismatch',x=>{saved(x);const f=provider(x,1),r=JSON.parse(fs.readFileSync(f));write(f,{...r,identity:'f'.repeat(64)})}],
  ['provider scope mismatch',x=>{saved(x);const f=provider(x,2),r=JSON.parse(fs.readFileSync(f));write(f,{...r,requestedSections:['money']})}],
  ['provider not received',x=>{saved(x);const f=provider(x,1),r=JSON.parse(fs.readFileSync(f));write(f,{...r,state:'started'})}],
  ['provider symlink',x=>{saved(x);const f=provider(x,1);fs.unlinkSync(f);fs.symlinkSync(provider(other,1),f)}],
  ['provider missing',x=>{saved(x);fs.unlinkSync(provider(x,1))}],
  ['provider FIFO',x=>{saved(x);const f=provider(x,1);fs.unlinkSync(f);require('node:child_process').execFileSync('mkfifo',[f])}],
  ['legacy checkpoint missing intrinsic job',x=>{saved(x);const r=JSON.parse(fs.readFileSync(x.checkpoint));delete r.jobId;write(x.checkpoint,r)}],
  ['legacy provider missing intrinsic job',x=>{saved(x);const f=provider(x,1),r=JSON.parse(fs.readFileSync(f));delete r.jobId;write(f,r)}],
  ['wrong stamped checkpoint job',x=>{saved(x);const r=JSON.parse(fs.readFileSync(x.checkpoint));write(x.checkpoint,{...r,jobId:other.jobId})}],
  ['wrong stamped provider job',x=>{saved(x);const f=provider(x,2),r=JSON.parse(fs.readFileSync(f));write(f,{...r,jobId:other.jobId})}]


 ]){
  const x=seed();mutate(x);const snap=snapshot(),r=await get(x),s=await state(x);A.equal(r.code,503,label);A.equal(r.data.code,'REPORT_INTERRUPTED');A.equal(r.data.validatedBatches,0,label);A.equal(r.data.checkpointCountStatus,'unavailable');A(r.data.message.includes('저장된 작업 수를 확인하지 못했습니다.'));A.equal(s.data.deliveryStatus,'interrupted');A.equal(s.data.jobId,x.jobId);A.equal(s.data.automaticRetryAllowed,false);A.equal(s.data.refundCompleted,false);A.equal((await get(x,other.order.ownerToken)).code,403);A.deepEqual(snapshot(),snap);
 }
 const missing=seed(),miss=await get(missing);A.equal(miss.code,503);A.equal(miss.data.validatedBatches,0);A.equal(miss.data.checkpointCountStatus,'absent');
 const legacy=seed();const oldBatches=saved(legacy,1);const oldCheckpoint=JSON.parse(fs.readFileSync(legacy.checkpoint));delete oldCheckpoint.jobId;write(legacy.checkpoint,oldCheckpoint);
 const oldProvider=provider(legacy,1),oldReceipt=JSON.parse(fs.readFileSync(oldProvider));delete oldReceipt.jobId;write(oldProvider,oldReceipt);
 A.deepEqual(store.loadCheckpoint(legacy.jobId).batches,oldBatches);A.equal(store.loadProviderCall(legacy.jobId,1).state,'received');
 // A later append may preserve replay shape but cannot attest old work.
 const next={ids:['career'],sections:[{id:'career',body:['synthetic legacy append']}],completedSections:2};
 store.startProviderCall(legacy.jobId,2,{stage:'body',requestedSections:next.ids,identity:legacy.identity});
 A.equal(JSON.parse(fs.readFileSync(provider(legacy,2))).jobId,legacy.jobId);
 store.saveProviderResponse(legacy.jobId,2,{private:'synthetic legacy append response'});
 store.saveCheckpoint(legacy.jobId,{identity:legacy.identity,batches:[...oldBatches,next]});
 A(!Object.hasOwn(JSON.parse(fs.readFileSync(legacy.checkpoint)),'jobId'));A.equal(store.loadCheckpoint(legacy.jobId).batches.length,2);
 const legacyStatus=await get(legacy);A.equal(legacyStatus.data.validatedBatches,0);A.equal(legacyStatus.data.checkpointCountStatus,'unavailable');
 // Reject writes that would extend another explicitly stamped job's
 // records. A legacy unstamped prior marker may be loaded and completed
 // without retroactively stamping or changing raw response semantics.
 const wrongStamp=seed(),wrongRecords=saved(wrongStamp,1);
 const wrongCp=JSON.parse(fs.readFileSync(wrongStamp.checkpoint));write(wrongStamp.checkpoint,{...wrongCp,jobId:other.jobId});
 const wrongCall=JSON.parse(fs.readFileSync(provider(wrongStamp,1)));write(provider(wrongStamp,1),{...wrongCall,jobId:other.jobId,state:'started'});
 const wrongBefore=snapshot();
 A.throws(()=>store.saveCheckpoint(wrongStamp.jobId,{identity:wrongStamp.identity,batches:[...wrongRecords,next]}),/job binding mismatch/);
 A.throws(()=>store.startProviderCall(wrongStamp.jobId,2,{stage:'body',requestedSections:next.ids,identity:wrongStamp.identity}),/job binding mismatch/);
 A.throws(()=>store.saveProviderResponse(wrongStamp.jobId,1,{private:'must not overwrite'}),/job binding mismatch/);
 A.deepEqual(snapshot(),wrongBefore);
 const oldMarker=seed();store.startProviderCall(oldMarker.jobId,1,{stage:'body',requestedSections:['saju_core'],identity:oldMarker.identity});
 const marker=JSON.parse(fs.readFileSync(provider(oldMarker,1)));delete marker.jobId;write(provider(oldMarker,1),marker);
 const rawResponse={private:'synthetic historical response'};store.saveProviderResponse(oldMarker.jobId,1,rawResponse);
 A(!Object.hasOwn(store.loadProviderCall(oldMarker.jobId,1),'jobId'));A.deepEqual(store.loadProviderCall(oldMarker.jobId,1).response,rawResponse);
 const valid=seed();saved(valid);A.equal(JSON.parse(fs.readFileSync(valid.checkpoint)).jobId,valid.jobId);
 for(const n of [1,2])A.equal(JSON.parse(fs.readFileSync(provider(valid,n))).jobId,valid.jobId);
 const snap=snapshot(),ok=await get(valid);A.equal(ok.code,503);A.equal(ok.data.validatedBatches,2);A.equal(ok.data.checkpointCountStatus,'verified-local-record');
 for(const text of [valid.identity,valid.order.ownerToken,'synthetic private manuscript','synthetic private provider response',root])A(!JSON.stringify(ok.data).includes(text));
 A.deepEqual(snapshot(),snap);A.equal((await get(valid,other.order.ownerToken)).code,403);
 process.env.RENDER='false';process.env.REPORT_MODEL_URL='http://127.0.0.1:1/never-called';
 const local=await get(symlinked);A.equal(local.code,503);A.equal(local.data.validatedBatches,2);A.equal(local.data.checkpointCountStatus,undefined);
 A.equal(external,0);console.log('PASS owner interrupted checkpoint count: 22 unsafe/unproven controls zero+unavailable, true missing zero+absent, valid two batches verified-local, legacy unstamped append/response retained, 3 foreign write attempts denied, local mock unchanged; 0 external/regen/refund/read mutations');
}finally{await new Promise(r=>server.close(r));global.fetch=nativeFetch;fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message);process.exitCode=1});
