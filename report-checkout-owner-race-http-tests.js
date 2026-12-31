'use strict';
// Normal refresh of a paid order A overlaps a deliberate recovery-code
// lookup of paid order B. Real loopback owner status, delayed actual response,
// actual checkout UI VM. Synthetic records only, no provider or merchant.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),vm=require('node:vm');
A.equal(process.env.NODE_ENV,'test');
for(const k of ['RENDER','REPORT_STORAGE_DIR','TOSS_SECRET_KEY','TOSS_CLIENT_KEY','TOSS_LOOKUP_SECRET_KEY','REPORT_MODEL_URL','OPENAI_API_KEY','PREMIUM_SALES_APPROVED','PREMIUM_SUPPORT_CONTACT_APPROVED','PREMIUM_SUPPORT_EMAIL'])A(!Object.hasOwn(process.env,k));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'checkout-owner-race-')),sha=v=>crypto.createHash('sha256').update(v).digest('hex'),key='synthetic-private-payment-key';
const nativeFetch=global.fetch;let external=0;global.fetch=async()=>{external++;throw Error('external transport forbidden')};
process.env.REPORT_STORAGE_DIR=root;process.env.RENDER='true';process.env.TOSS_SECRET_KEY='test_gsk_owner_race_1234';
const store=require('./report-job-store').create(root),ledger=require('./report-purchase-ledger').create({dir:path.join(root,'purchases'),priceKRW:9900,salesApproved:true,secretKey:process.env.TOSS_SECRET_KEY});
const write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x),{mode:0o600});
const CHECKOUT='sajuAdaptiveCheckoutPendingV1';
function seed(status='ready'){
 const order=ledger.reserve(),jobId=crypto.randomUUID(),base=path.join(root,'purchases','purchase-'+order.orderId);
 write(base+'.confirming.json',{startedAt:'2026-12-31T00:00:00Z',paymentKeyHash:sha(key)});
 write(base+'.paid.json',{status:'verified-paid',provider:'toss-payments',orderId:order.orderId,amount:order.amount,currency:'KRW',paymentKeyHash:sha(key)});
 ledger.bindDelivery({...order,jobId});
 const record={paidOrderId:order.orderId,status,createdAt:Date.now(),accessHash:sha(order.ownerToken),
  result:{qa:{releaseGate:{technicalChecks:'passed',releaseVerdict:'not-approved'}},report:{private:'synthetic private report'}}};
 if(status!=='missing')store.save(jobId,record);
 return {order,jobId};
}
const snapshot=()=>fs.readdirSync(root,{recursive:true}).filter(x=>fs.lstatSync(path.join(root,x)).isFile()).sort().map(x=>[x,sha(fs.readFileSync(path.join(root,x)))]);
const code=x=>'SMB1:'+x.order.orderId+':'+x.order.ownerToken;
function deferred(){let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}
function browser(host,a,{confirmed=true,holdOrder=null,holdBody=false,wrongResponseOrder=null}={}){
 const pending={...a.order,analysisInput:{status:'ready',calculationInput:{synthetic:true}},confirmed,confirmAttempted:true,generationStarted:true};
 const entries=new Map([[CHECKOUT,JSON.stringify(pending)],['reportJobId',a.jobId],['reportJobAccessToken',a.order.ownerToken],
  ['reportCompleted','synthetic old report cache'],['reportQualityDraft','synthetic old review draft'],['reportPendingRequest','synthetic old request']]);
 const body={children:[],replaceChildren(){this.children=[]},append(...x){this.children.push(...x)}},home={children:[],append(...x){this.children.push(...x)}};
 const doc={getElementById(id){return id==='reportBody'?body:null},querySelector(){return home},addEventListener(name,cb){if(name==='DOMContentLoaded')cb()},
  createElement(tag){return {tagName:tag,textContent:'',children:[],handlers:{},append(...parts){this.children.push(...parts)},setAttribute(){},addEventListener(event,fn){this.handlers[event]=fn}}}};
 const statusSeen=deferred(),release=deferred();let held=false;const calls=[];
 const fetch=async(url,init)=>{
  A.equal(url,'/api/checkout/status','no confirm/start/report/new provider paths');
  const lookup=JSON.parse(init.body);calls.push({url,orderId:lookup.orderId});
  const real=await nativeFetch(host+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(lookup)});
  const data=await real.json();
  if(wrongResponseOrder&&lookup.orderId===a.order.orderId)data.orderId=wrongResponseOrder;
  const delay=async()=>{if(!held&&lookup.orderId===holdOrder){held=true;statusSeen.resolve();await release.promise;}};
  if(!holdBody)await delay();
  return {ok:real.ok,status:real.status,json:async()=>{if(holdBody)await delay();return data;}};
 };
 let invalidations=0;const window={location:{href:'http://127.0.0.1/'},history:{replaceState(){}},LIVE_REPORT_UI:{openResult(){},resume(){},invalidateFreeView(){invalidations++}}};
 const sessionStorage={getItem:k=>entries.get(k)||null,setItem(k,v){entries.set(k,v)},removeItem(k){entries.delete(k)}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'report-checkout-ui.js'),'utf8'),{window,document:doc,sessionStorage,fetch,URL,console});
 return {ui:window.REPORT_CHECKOUT_UI,entries,body,home,statusSeen,release,calls,getInvalidations:()=>invalidations};
}
const textOf=n=>[n.textContent||'',...(n.children||[]).map(textOf)].join(' ');
function assertCurrent(t,which){
 A.equal(JSON.parse(t.entries.get(CHECKOUT)).orderId,which.order.orderId);
 A.equal(t.entries.get('reportJobId'),which.jobId);
 A.equal(t.entries.get('reportJobAccessToken'),which.order.ownerToken);
 A(textOf(t.body).includes(which.order.orderId));
 A(!textOf(t.body).includes(which.order.ownerToken));
}
(async()=>{const server=http.createServer(require('./server').handler);try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const host='http://127.0.0.1:'+server.address().port;
 const a=seed(),b=seed(),failed=seed('failed'),before=snapshot();
 // Actual normal browser refresh is delayed while buyer explicitly recovers
 // another valid order from the home recovery form.
 for(const confirmed of [true,false]){
  const t=browser(host,a,{confirmed,holdOrder:a.order.orderId});
  const restoring=t.ui.restore();await t.statusSeen.promise;
  const form=t.home.children[0].children[1],secret=form.children[1];secret.value=code(b);
  await form.children[2].handlers.click();assertCurrent(t,b);
  t.release.resolve();A.equal(await restoring,true);
  assertCurrent(t,b);A.equal(secret.value,'');A.equal(t.calls.length,2);
  A(!t.entries.has('reportCompleted'));A(!t.entries.has('reportQualityDraft'));
 }
 // Two deliberate valid recovery lookups out of order: newer selection wins.
 {
  const t=browser(host,a,{holdOrder:a.order.orderId});
  const slow=t.ui.recoverWithCode(code(a));await t.statusSeen.promise;
  A.equal((await t.ui.recoverWithCode(code(b))).ok,true);assertCurrent(t,b);
  t.release.resolve();const stale=await slow;A.equal(stale.reason,'superseded');assertCurrent(t,b);
 }
 // Selecting a terminal bound purchase must stop an old report poll/cache
 // from ever replacing the new owner screen. No new report or payment.
 {
  const t=browser(host,a,{holdOrder:a.order.orderId});
  const restoring=t.ui.restore();await t.statusSeen.promise;
  A.equal((await t.ui.recoverWithCode(code(failed))).ok,true);
  A.equal(JSON.parse(t.entries.get(CHECKOUT)).orderId,failed.order.orderId);
  A(textOf(t.body).includes(failed.order.orderId));A(textOf(t.body).includes('보고서 작성에 실패했습니다.'));A.equal(t.getInvalidations(),1);
  for(const k of ['reportJobId','reportJobAccessToken','reportCompleted','reportQualityDraft','reportPendingRequest'])A(!t.entries.has(k),k);
  t.release.resolve();A.equal(await restoring,true);
  A(textOf(t.body).includes(failed.order.orderId));A(!t.entries.has('reportJobId'));
 }
 // A status response whose body parsing, rather than headers, is delayed.
 {
  const t=browser(host,a,{holdOrder:a.order.orderId,holdBody:true}),stale=t.ui.restore();await t.statusSeen.promise;
  A.equal((await t.ui.recoverWithCode(code(b))).ok,true);assertCurrent(t,b);t.release.resolve();A.equal(await stale,true);assertCurrent(t,b);
 }
 // No newer epoch required: a synchronous durable pending-order change
 // invalidates the delayed operation before it can write any state.
 {
  const t=browser(host,a,{holdOrder:a.order.orderId}),stale=t.ui.restore();await t.statusSeen.promise;
  const p=JSON.parse(t.entries.get(CHECKOUT));p.orderId=b.order.orderId;p.ownerToken=b.order.ownerToken;t.entries.set(CHECKOUT,JSON.stringify(p));t.entries.set('reportJobId',b.jobId);t.entries.set('reportJobAccessToken',b.order.ownerToken);
  const before=[...t.entries];t.release.resolve();A.equal(await stale,true);A.deepEqual([...t.entries],before);A(!textOf(t.body).includes(a.order.orderId));
 }
 // A valid HTTP response with the wrong returned order ID is not owner
 // proof; it must not mark payment confirmed or restore another job.
 {
  const t=browser(host,a,{confirmed:false,wrongResponseOrder:b.order.orderId});const initial=t.entries.get(CHECKOUT),snapshot=[...t.entries];
  A.equal(await t.ui.restore(),true);A.equal(t.entries.get(CHECKOUT),initial);A.deepEqual([...t.entries],snapshot);A(textOf(t.body).includes('주문 상태를 확인할 수 없습니다.'));
 }
 A.equal(external,0);A.deepEqual(snapshot(),before);
 console.log('PASS paid owner selection: actual out-of-order refresh/recovery 2, competing recovery 1, terminal owner switch1, delayed body/pending drift/wrong order3; latest valid selection remains, old cache cleared, 0 confirm/start/generate/merchant/provider/reads mutation');
}finally{await new Promise(r=>server.close(r));global.fetch=nativeFetch;fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message);process.exitCode=1});
