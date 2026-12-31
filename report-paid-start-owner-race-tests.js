'use strict';
// Mock-only accepted report start response. Never calls actual /api/report,
// provider or merchant. Actual REPORT_API code and deterministic delay slots.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const key='sajuAdaptiveCheckoutPendingV1',requestKey='reportPendingRequest';
const ownerA='a'.repeat(64),ownerB='b'.repeat(64),orderA=crypto.randomUUID(),orderB=crypto.randomUUID(),jobA=crypto.randomUUID(),jobB=crypto.randomUUID();
const paidA={orderId:orderA,ownerToken:ownerA},paidB={orderId:orderB,ownerToken:ownerB};
const input={status:'ready',calculationInput:{synthetic:true}};
const pending=p=>JSON.stringify({...p,confirmed:true,generationStarted:true});
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}};
function fixture({pause='headers',result='accepted',token=ownerA,checkout=true,initialJob=false}={}){
 const entries=new Map(checkout?[[key,pending(paidA)]]:[]);
 if(initialJob){entries.set('reportJobId',jobA);entries.set('reportJobAccessToken',ownerA)}
 const calls=[],seen=deferred(),release=deferred();
 const storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,String(v)),removeItem:k=>entries.delete(k)};
 const fetch=async(url,opts)=>{
  calls.push({url,method:opts.method||'GET',token:opts.headers?.['x-report-access-token']});
  if(url.startsWith('/api/report-status?'))return {ok:false,status:403,json:async()=>({status:'blocked'})};
  A.equal(url,'/api/report');A.deepEqual(JSON.parse(opts.body).purchase,paidA);
  if(pause==='headers'){seen.resolve();await release.promise;}
  if(result==='header-reject')throw new TypeError('synthetic start connection drop');
  const body=async()=>{
   if(pause==='body'){seen.resolve();await release.promise;}
   if(result==='body-reject')throw new TypeError('synthetic body connection drop');
   if(result==='http-error')return {message:'synthetic HTTP refusal'};
   if(result==='malformed')return {status:'processing',accessToken:token};
   return {status:'processing',jobId:jobA,...(token!==null?{accessToken:token}:{})};
  };
  return {ok:result!=='http-error',status:result==='http-error'?409:202,json:body};
 };
 const window={};vm.runInNewContext(fs.readFileSync(require.resolve('./report-api-contract.js'),'utf8'),{window,sessionStorage:storage,fetch,crypto,setTimeout:f=>{queueMicrotask(f);return 0},clearTimeout(){},URL,console});
 return {api:window.REPORT_API,entries,calls,seen,release};
}
function switchOwner(t){
 t.entries.set(key,pending(paidB));t.entries.set('reportJobId',jobB);t.entries.set('reportJobAccessToken',ownerB);
 t.entries.set('reportCompleted','new owner synthetic cache');t.entries.set('reportQualityDraft','new owner synthetic draft');
 t.entries.set(requestKey,JSON.stringify({orderId:orderB,requestId:'new-request',inputKey:'new'}));
}
function snapshot(t){return [...t.entries.entries()]}
(async()=>{
 let stale=0;
 for(const params of [
  {pause:'headers',result:'accepted'},{pause:'body',result:'accepted'},
  {pause:'headers',result:'header-reject'},{pause:'body',result:'body-reject'},
  {pause:'body',result:'http-error'},{pause:'body',result:'malformed'}
 ]){
  const t=fixture(params),a=t.api.generate({analysisInput:input,purchase:paidA});await t.seen.promise;
  switchOwner(t);const before=snapshot(t);t.release.resolve();const out=await a;
  A.equal(out.status,'superseded',params.pause+' '+params.result);A.deepEqual(snapshot(t),before);
  A.equal(t.calls.length,1);A.equal(t.calls[0].method,'POST');stale++;
 }
 // A changed pending request identity, even under same purchase, must not
 // let an old accepted POST erase the newer request.
 for(const change of ['request','pending','token','job']){
  const t=fixture({pause:'body'}),a=t.api.generate({analysisInput:input,purchase:paidA});await t.seen.promise;
  if(change==='request')t.entries.set(requestKey,JSON.stringify({orderId:orderA,requestId:'another-request',inputKey:'new'}));
  if(change==='pending')t.entries.set(key,JSON.stringify({...paidA,confirmed:true,generationStarted:true,changed:true}));
  if(change==='token')t.entries.set('reportJobAccessToken',ownerB);
  if(change==='job')t.entries.set('reportJobId',jobB);
  const before=snapshot(t);t.release.resolve();A.equal((await a).status,'superseded');A.deepEqual(snapshot(t),before);A.equal(t.calls.length,1);stale++;
 }
 // Explicitly stale passed purchase while another selected checkout is
 // already present: do not clear new owner caches or submit even a mock POST.
 {
  const t=fixture();switchOwner(t);const before=snapshot(t);
  const out=await t.api.generate({analysisInput:input,purchase:paidA});
  A.equal(out.status,'superseded');A.deepEqual(snapshot(t),before);A.equal(t.calls.length,0);
 }
 // Stable actual paid context takes one accepted POST and owner GET only.
 // Old direct/mock paid context with no pending checkout remains supported.
 for(const checkout of [true,false]){
  const t=fixture({pause:'body',checkout}),a=t.api.generate({analysisInput:input,purchase:paidA});await t.seen.promise;t.release.resolve();await a;
  A.deepEqual(t.calls.map(c=>c.method),['POST','GET']);A.equal(t.calls[1].url,'/api/report-status?id='+jobA);A.equal(t.calls[1].token,ownerA);
  A.equal(t.entries.get('reportJobId'),jobA);A.equal(t.entries.get('reportJobAccessToken'),ownerA);A(!t.entries.has(requestKey));
 }
 // Historical acknowledged owner token can still be used when an older
 // same-owner response omits accessToken; it cannot adopt another token.
 {
  const t=fixture({pause:'body',initialJob:true,token:null}),a=t.api.generate({analysisInput:input,purchase:paidA});
  await t.seen.promise;t.release.resolve();await a;
  A.deepEqual(t.calls.map(c=>c.method),['POST','GET']);A.equal(t.calls[1].token,ownerA);A.equal(t.entries.get('reportJobAccessToken'),ownerA);
 }
 // A malicious/malformed returned access token must not become the paid owner's credential.
 for(const token of [ownerB,'invalid',null]){
  const t=fixture({pause:'body',token}),a=t.api.generate({analysisInput:input,purchase:paidA});await t.seen.promise;t.release.resolve();const out=await a;
  A.equal(out.status,'error');A.equal(t.calls.length,1);A(!t.entries.has('reportJobId'));A(!t.entries.has('reportJobAccessToken'));
 }
 // Actual live UI ignores a detached old purchase action before touching
 // the selected new owner's cache, and stops a stale loading timer while
 // its accepted POST response is still pending.
 for(const staleResult of ['superseded','ready','rejected','error','throw']){
  const entries=new Map([[key,pending(paidA)]]),storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,String(v)),removeItem:k=>entries.delete(k)};
  const startSeen=deferred(),startRelease=deferred();let apiStarts=0,callback=null,timerCleared=false;
  const body={innerHTML:'',querySelector(){return null}};
  const doc={querySelector:s=>s==='#reportBody'?body:null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){}};
  const api={generate:async()=>{apiStarts++;startSeen.resolve();await startRelease.promise;if(staleResult==='throw')throw Error('old synthetic error');return {status:staleResult,report:{sections:[{title:'old synthetic title',body:['old owner private body']}]},message:'old synthetic response'}}};
  const window={REPORT_API:api,CHARACTER_ASSETS:{state:()=>'<span>loading</span>'}};
  const ctx={window,REPORT_API:api,document:doc,sessionStorage:storage,setInterval:f=>{callback=f;return 7},clearInterval:id=>{if(id===7)timerCleared=true},console};
  vm.runInNewContext(fs.readFileSync(require.resolve('./live-report-ui.js'),'utf8'),ctx);
  const a=window.LIVE_REPORT_UI.generatePurchased(input,paidA);await startSeen.promise;
  entries.set(key,pending(paidB));entries.set('reportJobId',jobB);entries.set('reportJobAccessToken',ownerB);entries.set('reportCompleted','new owner cache');
  body.innerHTML='<section>new selected report</section>';const before=[...entries.entries()];
  callback();A(timerCleared);A.equal(body.innerHTML,'<section>new selected report</section>');
  const detached=await window.LIVE_REPORT_UI.generatePurchased(input,paidA);
  A.equal(detached.status,'superseded');A.deepEqual([...entries.entries()],before);A.equal(apiStarts,1);
  startRelease.resolve();await a;
  A.deepEqual([...entries.entries()],before);A.equal(body.innerHTML,'<section>new selected report</section>');
 }
 // Same owner, same live screen: an actual successful or rejected result
 // still renders. A currently selected owner's error still shows its message.
 for(const result of ['ready','rejected','throw']){
  const entries=new Map([[key,pending(paidA)]]),storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,String(v)),removeItem:k=>entries.delete(k)};
  const body={innerHTML:'',querySelector(){return null}};
  const doc={querySelector:s=>s==='#reportBody'?body:null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){}};
  let renders=0;
  const api={generate:async()=>{if(result==='throw')throw Error('current synthetic error');return {status:result,report:{sections:[{title:'current synthetic',body:['correct current report']}]},errors:['current synthetic rejection']}}};
  const window={REPORT_API:api,REPORT_RENDERER:{render(report,node){renders++;node.innerHTML=report.sections[0].body[0]}},CHARACTER_ASSETS:{state:()=>'<span>loading</span>'}};
  vm.runInNewContext(fs.readFileSync(require.resolve('./live-report-ui.js'),'utf8'),{window,REPORT_API:api,document:doc,sessionStorage:storage,setInterval:()=>7,clearInterval(){},console});
  await window.LIVE_REPORT_UI.generatePurchased(input,paidA);
  if(result==='ready'){A.equal(renders,1);A.equal(body.innerHTML,'correct current report')}
  else {A.equal(renders,0);A.match(body.innerHTML,result==='throw'?/current synthetic error/:/풀이에서 수정할 문장이 발견됐습니다./)}
 }
 console.log('PASS mock paid start race: '+stale+' stale response/request controls + explicit stale pre-start deny +3 stable accepted owner/local +3 mismatched/missing token controls + actual live UI 5 stale outcomes/timer/action and 3 stable outcomes; 0 real POST/provider/merchant/refund');
})().catch(e=>{console.error(e.message);process.exitCode=1});
