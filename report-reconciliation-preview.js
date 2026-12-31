'use strict';
// Local operator-only observation, not refund authorization. No public route,
// provider transport, credential input, or mutation. Offline disk state is
// NOT proof that a payment/refund is currently valid at the merchant.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const HASH=/^[a-f0-9]{64}$/;
const MAX_RECORD=16*1024*1024;
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const fail=()=>{throw Error('UNKNOWN_RECORDS')};
function exactDir(dir){
 if(typeof dir!=='string'||!path.isAbsolute(dir)||fs.realpathSync(dir)!==path.resolve(dir)||
    !fs.lstatSync(dir).isDirectory())fail();
 return path.resolve(dir);
}
function readRecord(file,marks){
 let fd;
 try{
  // O_NOFOLLOW prevents reading a symlink; O_NONBLOCK avoids hanging on a FIFO.
  // If either safety flag is unavailable, do not inspect on this platform.
  if(typeof fs.constants.O_NOFOLLOW!=='number'||typeof fs.constants.O_NONBLOCK!=='number')fail();
  try{fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK)}
  catch(e){if(e.code==='ENOENT'){marks.push([file,'absent']);return null}throw e}
  const before=fs.fstatSync(fd);
  if(!before.isFile()||before.size>MAX_RECORD||before.size===0)fail();
  const bytes=Buffer.alloc(before.size);
  let n=0;
  while(n<bytes.length){const count=fs.readSync(fd,bytes,n,bytes.length-n,n);if(!count)fail();n+=count}
  const after=fs.fstatSync(fd),entry=fs.lstatSync(file);
  if(before.dev!==after.dev||before.ino!==after.ino||before.size!==after.size||
    before.mtimeMs!==after.mtimeMs||before.ctimeMs!==after.ctimeMs||
    !entry.isFile()||entry.dev!==after.dev||entry.ino!==after.ino||entry.size!==after.size||
    entry.mtimeMs!==after.mtimeMs||entry.ctimeMs!==after.ctimeMs)fail();
  const record=JSON.parse(bytes.toString('utf8'));
  if(!record||typeof record!=='object'||Array.isArray(record))fail();
  // Never emit this private hash or source path. Compare two local read passes.
  marks.push([file,entry.dev,entry.ino,entry.mtimeMs,entry.ctimeMs,sha(bytes)]);
  return record;
 }finally{if(fd!==undefined)fs.closeSync(fd)}
}
function scan(storageDir,orderId){
 const root=exactDir(storageDir),purchases=exactDir(path.join(root,'purchases')),marks=[];
 const base=path.join(purchases,'purchase-'+orderId),read=s=>readRecord(base+s,marks);
 const order=read('.json'),paid=read('.paid.json'),confirming=read('.confirming.json'),
  bound=read('.delivery.json'),attempt=read('.refund-started.json'),refunded=read('.refunded.json');
 if(!order||order.orderId!==orderId||!HASH.test(order.ownerHash||'')||!['test','live'].includes(order.paymentMode))fail();
 require('./report-toss-payment').checkOrder(order); // pure local shape validation only
 if(confirming&&!HASH.test(confirming.paymentKeyHash||''))fail();
 const finish=state=>{
  exactDir(root);exactDir(purchases);
  return {state,marks};
 };
 if(!paid){
  if(bound||attempt||refunded)fail();
  return finish(confirming?'CONFIRMATION_OUTCOME_UNVERIFIED':'AWAITING_PROVIDER_CONFIRMATION');
 }
 if(!confirming||paid.provider!=='toss-payments'||paid.orderId!==orderId||paid.status!=='verified-paid'||
    paid.amount!==order.amount||paid.currency!==order.currency||!HASH.test(paid.paymentKeyHash||'')||
    paid.paymentKeyHash!==confirming.paymentKeyHash)fail();
 if(!bound){
  if(attempt||refunded)fail();
  return finish('VERIFIED_PAID_UNBOUND');
 }
 if(bound.orderId!==orderId||!UUID.test(bound.jobId||''))fail();
 const job=readRecord(path.join(root,bound.jobId+'.json'),marks);
 if(job&&(job.paidOrderId!==orderId||job.accessHash!==order.ownerHash))fail();
 if(attempt&&(attempt.orderId!==orderId||attempt.amount!==order.amount||
    !UUID.test(attempt.idempotency||'')||attempt.reasonCode!=='paid-report-delivery-failure'))fail();
 if(refunded){
  if(!attempt||refunded.orderId!==orderId||refunded.amount!==order.amount||
     refunded.currency!==order.currency||refunded.status!=='refund-verified')fail();
  return finish('REFUND_VERIFIED_RECORD_PRESENT');
 }
 if(attempt)return finish('REFUND_ATTEMPT_OUTCOME_UNVERIFIED');
 if(!job)return finish('BOUND_JOB_FILE_ABSENT');
 if(job.status==='processing')return finish('PROCESSING_ACTIVITY_UNVERIFIED');
 if(job.status==='failed')return finish('DELIVERY_FAILED_RECORD');
 if(job.status==='rejected')return finish('DELIVERY_REJECTED_RECORD');
 if(job.status==='ready'){
  const gate=job.result?.qa?.releaseGate;
  return finish(gate?.technicalChecks==='passed'&&gate.releaseVerdict==='not-approved'?
   'STORED_REPORT_TECHNICAL_GATE_PRESENT':'STORED_REPORT_REVIEW_REQUIRED');
 }
 fail();
}
function inspectDelivery({storageDir,orderId}={}){
 let observedState='UNKNOWN_RECORDS';
 try{
  if(typeof orderId!=='string'||!UUID.test(orderId))fail();
  const first=scan(storageDir,orderId),second=scan(storageDir,orderId);
  // This is not an exclusive lock or proof of worker quiescence. A later
  // authorized action must recheck under separate operational controls.
  if(first.state!==second.state||JSON.stringify(first.marks)!==JSON.stringify(second.marks))fail();
  observedState=first.state;
 }catch{/* Fixed, redacted unknown classification; no path/credentials/raw errors. */}
 return Object.freeze({observedState,observationOnly:true,refundAuthorized:false,
  automaticRetryAllowed:false,merchantLookupPerformed:false,operationalApprovalRequired:true});
}
module.exports={inspectDelivery};
if(require.main===module){
 const [command,orderId,...rest]=process.argv.slice(2);
 if(command!=='--inspect-one-order'||!UUID.test(orderId||'')||rest.length){
  console.error('RECONCILIATION_ONE_ORDER_REQUIRED');process.exitCode=2;
 }else{
  const result=inspectDelivery({storageDir:process.env.REPORT_STORAGE_DIR,orderId});
  console.log(JSON.stringify(result));
  if(result.observedState==='UNKNOWN_RECORDS')process.exitCode=2;
 }
}
