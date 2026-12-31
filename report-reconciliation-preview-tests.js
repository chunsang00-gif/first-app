'use strict';
// Exact temporary synthetic payment ledger via actual source; only loopback HTTP.
// Reconciliation is separate from refund eligibility, no merchant/model network.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http');
const M=require('./report-reconciliation-preview'),{inspect:oldInspect}=require('./report-refund-operator');
A.equal(process.env.NODE_ENV,'test');
for(const k of ['RENDER','REPORT_STORAGE_DIR','TOSS_SECRET_KEY','TOSS_CLIENT_KEY','TOSS_LOOKUP_SECRET_KEY','REPORT_MODEL_URL','OPENAI_API_KEY','PREMIUM_SALES_APPROVED','PREMIUM_SUPPORT_CONTACT_APPROVED','PREMIUM_SUPPORT_EMAIL'])A(!Object.hasOwn(process.env,k));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'saju-reconcile-preview-'));
const nativeFetch=global.fetch;let external=0;global.fetch=async()=>{external++;throw Error('provider network prohibited');};
process.env.REPORT_STORAGE_DIR=root;process.env.RENDER='true';process.env.TOSS_SECRET_KEY='test_gsk_synthetic_reconciliation';
const key='synthetic-payment-key-private',sha=x=>crypto.createHash('sha256').update(x).digest('hex'),store=require('./report-job-store').create(root);
const ledger=require('./report-purchase-ledger').create({dir:path.join(root,'purchases'),priceKRW:9900,salesApproved:true,secretKey:process.env.TOSS_SECRET_KEY});
const paths=o=>path.join(root,'purchases','purchase-'+o.orderId);
const write=(file,value)=>fs.writeFileSync(file,JSON.stringify(value),{mode:0o600});
function seed(status){
 const order=ledger.reserve();const base=paths(order);
 write(base+'.confirming.json',{startedAt:'2026-12-31T00:00:00Z',paymentKeyHash:sha(key)});
 write(base+'.paid.json',{provider:'toss-payments',orderId:order.orderId,amount:order.amount,currency:'KRW',paymentKeyHash:sha(key),status:'verified-paid'});
 const jobId=crypto.randomUUID();
 if(status!=='unbound'){
  ledger.bindDelivery({...order,jobId});
  if(status!=='missing')store.save(jobId,{status:status==='incomplete-ready'?'ready':status,paidOrderId:order.orderId,
   accessHash:sha(order.ownerToken),createdAt:Date.now(),result:{private:'synthetic private manuscript',qa:{releaseGate:{technicalChecks:status==='ready'?'passed':'incomplete',releaseVerdict:'not-approved'}}}});
 }
 return {order,base,jobId};
}
function snapshot(){
 return fs.readdirSync(root,{recursive:true}).filter(x=>{
  const st=fs.lstatSync(path.join(root,x));return st.isFile();
 }).sort().map(x=>[x,sha(fs.readFileSync(path.join(root,x)))]);
}
function check(o,expected){
 const before=snapshot(),r=M.inspectDelivery({storageDir:root,orderId:o.order.orderId});
 A.equal(r.observedState,expected);A.equal(r.refundAuthorized,false);A.equal(r.automaticRetryAllowed,false);
 A.equal(r.merchantLookupPerformed,false);A.equal(r.operationalApprovalRequired,true);
 const json=JSON.stringify(r);
 for(const privateValue of [key,sha(key),o.order.ownerToken,sha(o.order.ownerToken),'synthetic private manuscript',root])A(!json.includes(privateValue));
 A.deepEqual(snapshot(),before);
 return r;
}
async function main(){
 const cases={unbound:seed('unbound'),missing:seed('missing'),processing:seed('processing'),
  incomplete:seed('incomplete-ready'),ready:seed('ready'),failed:seed('failed'),rejected:seed('rejected')};
 for(const [name,expected] of Object.entries({unbound:'VERIFIED_PAID_UNBOUND',missing:'BOUND_JOB_FILE_ABSENT',processing:'PROCESSING_ACTIVITY_UNVERIFIED',incomplete:'STORED_REPORT_REVIEW_REQUIRED',ready:'STORED_REPORT_TECHNICAL_GATE_PRESENT',failed:'DELIVERY_FAILED_RECORD',rejected:'DELIVERY_REJECTED_RECORD'}))check(cases[name],expected);
 for(const n of ['missing','processing','incomplete','ready','unbound'])A.throws(()=>oldInspect({storageDir:root,orderId:cases[n].order.orderId}));
 // Forged order binding, wrong job owner/access hash, invalid paid receipt,
 // conflicting refund markers, corrupted JSON and filesystem escape.
 for(const [label,mutate] of [
  ['bound order mismatch',x=>write(x.base+'.delivery.json',{orderId:crypto.randomUUID(),jobId:x.jobId})],
  ['wrong job order',x=>store.save(x.jobId,{status:'failed',paidOrderId:crypto.randomUUID(),accessHash:sha(x.order.ownerToken)})],
  ['wrong job owner',x=>store.save(x.jobId,{status:'failed',paidOrderId:x.order.orderId,accessHash:'1'.repeat(64)})],
  ['wrong merchant mode',x=>{const f=x.base+'.json';write(f,{...JSON.parse(fs.readFileSync(f)),paymentMode:'unknown'})}],
  ['wrong paid amount',x=>{const f=x.base+'.paid.json';write(f,{...JSON.parse(fs.readFileSync(f)),amount:1})}],
  ['wrong paid provider',x=>{const f=x.base+'.paid.json';write(f,{...JSON.parse(fs.readFileSync(f)),provider:'other'})}],
  ['missing confirming',x=>fs.unlinkSync(x.base+'.confirming.json')],
  ['wrong confirming hash',x=>write(x.base+'.confirming.json',{paymentKeyHash:'2'.repeat(64)})],
  ['bad paid receipt',x=>write(x.base+'.paid.json',{status:'verified-paid',amount:9900})],
  ['corrupt job',x=>fs.writeFileSync(path.join(root,x.jobId+'.json'),'{')],
  ['forged refund',x=>write(x.base+'.refunded.json',{status:'refund-verified',orderId:crypto.randomUUID(),amount:9900,currency:'KRW'})],
  ['symlink job',x=>{const f=path.join(root,x.jobId+'.json');fs.unlinkSync(f);fs.symlinkSync(path.join(root,cases.failed.jobId+'.json'),f)}]
 ]){const x=seed('failed');mutate(x);check(x,'UNKNOWN_RECORDS');}
 const uncertain=seed('failed');
 write(uncertain.base+'.refund-started.json',{orderId:uncertain.order.orderId,amount:9900,idempotency:crypto.randomUUID(),reasonCode:'paid-report-delivery-failure'});
 check(uncertain,'REFUND_ATTEMPT_OUTCOME_UNVERIFIED');
 write(uncertain.base+'.refunded.json',{orderId:uncertain.order.orderId,amount:9900,currency:'KRW',status:'refund-verified'});
 check(uncertain,'REFUND_VERIFIED_RECORD_PRESENT');
 const pending=seed('unbound');fs.unlinkSync(pending.base+'.paid.json');check(pending,'CONFIRMATION_OUTCOME_UNVERIFIED');
 fs.unlinkSync(pending.base+'.confirming.json');check(pending,'AWAITING_PROVIDER_CONFIRMATION');
 const absent={order:{orderId:crypto.randomUUID(),ownerToken:'f'.repeat(64)}};check(absent,'UNKNOWN_RECORDS');
 for(const input of [{storageDir:root,orderId:'../private'},{storageDir:root,orderId:null},{storageDir:path.join(root,'nonexistent'),orderId:cases.failed.order.orderId}]){
  A.equal(M.inspectDelivery(input).observedState,'UNKNOWN_RECORDS');
 }
 const symlink=path.join(root,'symlink-root');fs.symlinkSync(root,symlink);
 A.equal(M.inspectDelivery({storageDir:symlink,orderId:cases.failed.order.orderId}).observedState,'UNKNOWN_RECORDS');
 fs.unlinkSync(symlink);
 const cli=require('node:child_process').spawnSync(process.execPath,[path.join(__dirname,'report-reconciliation-preview.js'),'--inspect-one-order',cases.missing.order.orderId],{env:{PATH:process.env.PATH,REPORT_STORAGE_DIR:root},encoding:'utf8',timeout:5000});
 A.equal(cli.status,0);A.equal(cli.stderr,'');A.deepEqual(JSON.parse(cli.stdout),M.inspectDelivery({storageDir:root,orderId:cases.missing.order.orderId}));
 const invalidCLI=require('node:child_process').spawnSync(process.execPath,[path.join(__dirname,'report-reconciliation-preview.js'),'--refund',cases.missing.order.orderId],{env:{PATH:process.env.PATH,REPORT_STORAGE_DIR:root},encoding:'utf8',timeout:5000});
 A.equal(invalidCLI.status,2);A.equal(invalidCLI.stdout,'');A.equal(invalidCLI.stderr.trim(),'RECONCILIATION_ONE_ORDER_REQUIRED');
 const server=http.createServer(require('./server').handler);
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
  async function status(o,token){const r=await nativeFetch(base+'/api/checkout/status',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orderId:o.order.orderId,ownerToken:token})});return {status:r.status,body:await r.json()}}
  for(const [n,state,delivery] of [['unbound','verified-paid',undefined],['missing','delivery-bound','missing'],['processing','delivery-bound','interrupted'],['incomplete','delivery-bound','review-required']]){
   const o=cases[n],ok=await status(o,o.order.ownerToken),bad=await status(o,'f'.repeat(64));A.equal(ok.status,200);A.equal(ok.body.state,state);A.equal(ok.body.deliveryStatus,delivery);A.equal(bad.status,403);
  }
  A.equal((await nativeFetch(base+'/report-reconciliation-preview.js')).status,404);
  A.equal((await nativeFetch(base+'/api/reconciliation',{method:'POST',body:'{}'})).status,405);
 }finally{await new Promise(r=>server.close(r));}
 A.equal(external,0);
 console.log('PASS local reconciliation 7 observations + 12 integrity rejects + 9 payment marker/input/unknown controls + 2 CLI controls; no inspection mutation, no refund authorization, no credential/output leak; loopback owner-only 4 cases, private CLI source denied; external=0');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>{global.fetch=nativeFetch;fs.rmSync(root,{recursive:true,force:true});});
