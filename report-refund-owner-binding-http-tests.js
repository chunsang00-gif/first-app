'use strict';
// Actual synthetic loopback owner retrieval + operator inspection. No actual
// merchant/model request, charge, cancellation or ledger mutation by inspector.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http');
A.equal(process.env.NODE_ENV,'test');
for(const k of ['RENDER','REPORT_STORAGE_DIR','TOSS_SECRET_KEY','TOSS_CLIENT_KEY','TOSS_LOOKUP_SECRET_KEY','REPORT_MODEL_URL','OPENAI_API_KEY','PREMIUM_SALES_APPROVED'])A(!Object.hasOwn(process.env,k));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'paid-refund-owner-binding-'));
const key='synthetic-payment-key-only',sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const secret='test_gsk_offline_owner_binding_1234',lookup='test_sk_offline_owner_binding_1234';
const nativeFetch=global.fetch;let external=0;
global.fetch=async()=>{external++;throw Error('external transport forbidden')};
process.env.REPORT_STORAGE_DIR=root;process.env.TOSS_SECRET_KEY=secret;process.env.RENDER='true';
const store=require('./report-job-store').create(root),ledger=require('./report-purchase-ledger').create({dir:path.join(root,'purchases'),priceKRW:9900,salesApproved:true,secretKey:secret}),
 {inspect,refund}=require('./report-refund-operator');
const write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x),{mode:0o600});
function seed(status='failed'){
 const order=ledger.reserve(),jobId=crypto.randomUUID(),base=path.join(root,'purchases','purchase-'+order.orderId),jobFile=path.join(root,jobId+'.json');
 write(base+'.confirming.json',{startedAt:'2026-12-31T00:00:00Z',paymentKeyHash:sha(key)});
 write(base+'.paid.json',{status:'verified-paid',provider:'toss-payments',orderId:order.orderId,amount:order.amount,currency:'KRW',paymentKeyHash:sha(key)});
 ledger.bindDelivery({...order,jobId});
 const record={paidOrderId:order.orderId,status,createdAt:Date.now(),accessHash:sha(order.ownerToken)};
 store.save(jobId,record);
 return {order,jobId,base,jobFile,record};
}
const snapshot=()=>fs.readdirSync(root,{recursive:true}).filter(x=>fs.lstatSync(path.join(root,x)).isFile()).sort().map(x=>[x,sha(fs.readFileSync(path.join(root,x)))]);
(async()=>{const server=http.createServer(require('./server').handler);try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const host='http://127.0.0.1:'+server.address().port;
 async function report(x,owner){const r=await nativeFetch(host+'/api/report-status?id='+x.jobId,{headers:{'x-report-access-token':owner}});return {code:r.status,data:await r.json()}}
 const foreign=seed();
 const good=seed(),goodRejected=seed('rejected');
 for(const x of [good,goodRejected]){
  const before=snapshot();A.equal((await report(x,x.order.ownerToken)).code,422);A.equal((await report(x,foreign.order.ownerToken)).code,403);
  A.equal(inspect({storageDir:root,orderId:x.order.orderId}).order.orderId,x.order.orderId);
  A.deepEqual(snapshot(),before);
 }
 for(const [label,mutate] of [
  ['wrong job owner',x=>write(x.jobFile,{...x.record,accessHash:sha(foreign.order.ownerToken)})],
  ['missing job owner',x=>{const {accessHash,...rest}=x.record;write(x.jobFile,rest)}],
  ['malformed job owner',x=>write(x.jobFile,{...x.record,accessHash:'bad'})],
  ['missing order owner',x=>{const f=x.base+'.json',r=JSON.parse(fs.readFileSync(f));delete r.ownerHash;write(f,r)}],
  ['malformed order owner',x=>{const f=x.base+'.json',r=JSON.parse(fs.readFileSync(f));write(f,{...r,ownerHash:'bad'})}],
  ['wrong order owner',x=>{const f=x.base+'.json',r=JSON.parse(fs.readFileSync(f));write(f,{...r,ownerHash:sha(foreign.order.ownerToken)})}]
 ]){
  const x=seed();mutate(x);const before=snapshot();
  A.equal((await report(x,x.order.ownerToken)).code,403,label+' should deny buyer');
  A.equal((await report(x,foreign.order.ownerToken)).code,403,label+' should deny other owner');
  // Same paidOrderId/jobId alone cannot make invalid owner binding refundable.
  A.throws(()=>inspect({storageDir:root,orderId:x.order.orderId}),/REFUND_DELIVERY_OWNER_MISMATCH/,label);
  let transportAttempts=0;
  await A.rejects(refund({storageDir:root,orderId:x.order.orderId,operatorApproved:true,
   reason:'보고서 작성 실패로 전액 환불',lookupSecretKey:lookup,secretKey:secret,
   transport:async()=>{transportAttempts++;throw Error('MUST_NOT_CALL');}}),/REFUND_DELIVERY_OWNER_MISMATCH/);
  A.equal(transportAttempts,0);A(!fs.existsSync(x.base+'.refund-started.json'));A(!fs.existsSync(x.base+'.refunded.json'));
  A.deepEqual(snapshot(),before);
 }
 A.equal(external,0);
 console.log('PASS exact refund owner binding: 2 valid inspection-only, 6 invalid owner records rejected by HTTP and operator before transport; 0 external calls/actual refunds/inspection writes');
}finally{await new Promise(r=>server.close(r));global.fetch=nativeFetch;fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message);process.exitCode=1});
