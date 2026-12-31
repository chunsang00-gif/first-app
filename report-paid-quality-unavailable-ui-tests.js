'use strict';
// Real client API and UI executed in an isolated fake browser. Actual
// browser/physical device verification is separate. Only mock report GET/POST
// below; no model, merchant, charge, or external request.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const job='11111111-1111-4111-8111-111111111111',otherJob='22222222-2222-4222-8222-222222222222';
const owner='a'.repeat(64),otherOwner='b'.repeat(64),order='33333333-3333-4333-8333-333333333333';
const unavailable={status:'unavailable',code:'PAID_REPORT_QUALITY_UNAVAILABLE',jobId:job,canRetryExisting:true,
 message:'untrusted body text',report:{secret:'forged internal draft'},qa:{issues:['forged internal issue']}};
const archive={meta:{name:'가상 이전 보고서'},sections:[{id:'saju_core',body:['보관 원고']}]};
const oldDraft={status:'rejected',code:'REPORT_QUALITY_REJECTED',report:{sections:[{id:'saju_core',body:['local QA only']}]},qa:{issues:[{path:'local.path',text:'검사용 문장'}]}};
function context({initial=[],responses=[]}={}){
 const entries=new Map(initial),calls=[],listeners={},renders=[];
 const body={innerHTML:'',querySelector(){return null},querySelectorAll(){return []},replaceChildren(){this.innerHTML=''},append(){}};
 const document={
  querySelector(selector){
   if(selector==='#reportBody')return body;
   if(selector[0]==='#'&&body.innerHTML.includes('id="'+selector.slice(1)+'"'))return {addEventListener(event,handler,opts){listeners[selector]={handler,opts}},classList:{add(){}}};
   return null;
  },
  querySelectorAll(){return []},getElementById(){return null},addEventListener(){},
  createElement(){return {addEventListener(){},classList:{add(){}},textContent:'',append(){}}}
 };
 const ctx={window:null,console,document,Date,JSON,Promise,Map,Set,Array,Object,Number,Math,
  sessionStorage:{getItem:k=>entries.get(k)||null,setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)},
  setTimeout:fn=>{fn();return 1},setInterval:()=>1,clearTimeout(){},clearInterval(){},
  CHARACTER_ASSETS:{state:()=>'<span>상태 안내</span>'},
  REPORT_VALIDATOR:{validate:()=>({pass:true,structuralPass:true,scopeVerification:'verified-delivery-contract'})},
  REPORT_RENDERER:{render:report=>{renders.push(report);body.innerHTML='<section>이전 원고 표시</section>'}},
  fetch:async(url,options={})=>{
   calls.push({url,method:options.method||'GET',token:options.headers?.['x-report-access-token']||null});
   assert(url==='/api/report'||url.startsWith('/api/report-status?id='),'unrelated request forbidden');
   assert(responses.length,'unexpected request');
   const next=responses.shift();
   if(next.before)next.before(entries);
   const res={status:next.status,ok:next.status>=200&&next.status<300,json:async()=>{if(next.onJson)next.onJson(entries);return next.body;},clone(){return this}};
   return res;
  }
 };
 ctx.window=ctx;vm.createContext(ctx);
 for(const file of ['report-api-contract.js','live-report-ui.js'])
  vm.runInContext(fs.readFileSync(require.resolve('./'+file),'utf8'),ctx,{filename:file});
 return {ctx,entries,calls,listeners,renders,body};
}
const ownerState=[['reportJobId',job],['reportJobAccessToken',owner]];
const response=body=>({status:422,body});
function safeScreen(env){
 const h=env.body.innerHTML;
 assert(h.includes('보고서를 아직 제공할 수 없습니다.'));
 assert(h.includes('기존 결제 내역과 보고서 작업은 유지됩니다.'));
 assert(h.includes('추가 결제나 새 보고서 생성은 하지 않습니다.'));
 assert(h.includes('수정 또는 환불 가능 여부'));
 assert(h.includes('기존 보고서 다시 조회'));
 for(const forbidden of ['saveReviewDraft','retryReport','검토용 원문','forged internal','local.path','untrusted body text','PAID_REPORT_QUALITY_UNAVAILABLE','환불이 완료'])assert(!h.includes(forbidden),forbidden);
 assert.equal(env.renders.length,0);
 assert(env.listeners['#retryExistingReport']?.opts?.once===true);
}
(async()=>{
 // Matching paid response owns active job even when stale ready and QA caches
 // coexist. Keep the job/token, not old/current raw review blobs.
 const e=context({initial:[...ownerState,['reportQualityDraft',JSON.stringify(oldDraft)],['reportCompleted',JSON.stringify({status:'ready',report:archive})]],
  responses:[response(unavailable),response(unavailable)]});
 await e.ctx.LIVE_REPORT_UI.resume();safeScreen(e);
 const actualHtml=e.body.innerHTML;
 assert.equal(e.entries.get('reportJobId'),job);assert.equal(e.entries.get('reportJobAccessToken'),owner);
 assert(!e.entries.has('reportQualityDraft'));assert(!e.entries.has('reportCompleted'));
 await e.listeners['#retryExistingReport'].handler();safeScreen(e);
 assert.equal(e.calls.length,2);assert(e.calls.every(c=>c.method==='GET'&&c.url==='/api/report-status?id='+job&&c.token===owner));
 // Initial paid generation: exactly one mock POST and an owner GET, then
 // retry existing lookup only. No second POST, no payment URL.
 const g=context({responses:[{status:202,body:{status:'processing',jobId:job,accessToken:owner}},response(unavailable),response(unavailable)]});
 await g.ctx.LIVE_REPORT_UI.generatePurchased({status:'ready',calculationInput:{calendar:'solar',birthDate:'1994-11-15'}},{orderId:order,ownerToken:owner});
 safeScreen(g);await g.listeners['#retryExistingReport'].handler();safeScreen(g);
 assert.deepEqual(g.calls.map(c=>c.method),['POST','GET','GET']);
 assert(g.calls.slice(1).every(c=>c.token===owner&&c.url==='/api/report-status?id='+job));
 // Malformed/mismatched response cannot enable an old job retry or alter
 // unrelated owner state, and it cannot export even injected raw data.
 for(const mutate of [x=>x.jobId=otherJob,x=>x.status='rejected',x=>x.canRetryExisting=false]){
  const bad=structuredClone(unavailable);mutate(bad);
  const m=context({initial:ownerState,responses:[response(bad)]});
  const out=await m.ctx.REPORT_API.resume();
  assert.equal(out.status,'error');assert(!out.canRetryExisting);assert(!out.report);
  assert.equal(m.entries.get('reportJobId'),job);assert.equal(m.entries.get('reportJobAccessToken'),owner);
 }
 const changed=context({initial:ownerState,responses:[{...response(unavailable),before:m=>{m.set('reportJobId',otherJob);m.set('reportJobAccessToken',otherOwner);m.set('reportQualityDraft','different owner cache');}}]});
 const stale=await changed.ctx.REPORT_API.resume();
 assert.equal(stale.status,'superseded');assert(!stale.canRetryExisting);assert(!stale.report);
 assert.equal(changed.entries.get('reportJobId'),otherJob);assert.equal(changed.entries.get('reportJobAccessToken'),otherOwner);
 assert.equal(changed.entries.get('reportQualityDraft'),'different owner cache');
 // A corrected same-owner result may be retrieved with GET only and cached.
 const correction=context({initial:ownerState,responses:[response(unavailable),{status:200,body:{status:'ready',report:archive,deliveryContractRequired:true}}]});
 await correction.ctx.LIVE_REPORT_UI.resume();safeScreen(correction);
 await correction.listeners['#retryExistingReport'].handler();
 assert.equal(correction.renders.length,1);assert.equal(correction.renders[0].meta.name,'가상 이전 보고서');
 assert.deepEqual(correction.calls.map(x=>x.method),['GET','GET']);
 assert(!correction.entries.has('reportJobId'));assert.equal(JSON.parse(correction.entries.get('reportCompleted')).status,'ready');
 // A requery can race a different purchase at either the HTTP header or
 // the asynchronous body read. Never cache/render the old ready/rejected
 // response, clear the new owner, or replace its loading/result screen.
 const oldResponses=[
  {status:200,body:{status:'ready',report:{meta:{name:'old owner must not display'}},deliveryContractRequired:true}},
  {status:404,body:{status:'missing'}},
  {status:422,body:oldDraft},
  {status:422,body:{status:'failed',code:'TEST_OTHER_ERROR'}},
  {status:503,body:{status:'failed',code:'TEST_NETWORK_ERROR'}}
 ];
 for(const oldResponse of oldResponses)for(const phase of ['before','onJson']){
  if(oldResponse.status===404&&phase==='onJson')continue; // no 404 body read
  let race;
  const switchOwner=m=>{
   m.set('reportJobId',otherJob);m.set('reportJobAccessToken',otherOwner);
   m.set('reportQualityDraft','new owner cache');m.set('reportCompleted','new owner completed');
   race.body.innerHTML='<section>new owner screen</section>';
  };
  race=context({initial:ownerState,responses:[response(unavailable),{...oldResponse,[phase]:switchOwner}]});
  await race.ctx.LIVE_REPORT_UI.resume();safeScreen(race);
  await race.listeners['#retryExistingReport'].handler();
  assert.equal(race.body.innerHTML,'<section>new owner screen</section>');
  assert.equal(race.entries.get('reportJobId'),otherJob);assert.equal(race.entries.get('reportJobAccessToken'),otherOwner);
  assert.equal(race.entries.get('reportQualityDraft'),'new owner cache');assert.equal(race.entries.get('reportCompleted'),'new owner completed');
  assert.equal(race.renders.length,0);assert.deepEqual(race.calls.map(x=>x.method),['GET','GET']);
 }
 // Old explicit local QA review remains available without active job, and
 // raw draft from explicit legacy 422 may still be saved by developer.
 const q=context({initial:ownerState,responses:[response(oldDraft)]});
 await q.ctx.LIVE_REPORT_UI.resume();assert(q.body.innerHTML.includes('검토용 원문과 오류 저장'));
 assert.equal(JSON.parse(q.entries.get('reportQualityDraft')).report.sections.length,1);
 assert(!q.entries.has('reportJobId'));
 await q.ctx.LIVE_REPORT_UI.resume();assert.equal(q.calls.length,1);
 const prior=context({initial:[['reportCompleted',JSON.stringify({status:'ready',report:archive})]]});
 await prior.ctx.LIVE_REPORT_UI.resume();assert.equal(prior.renders.length,1);assert.equal(prior.renders[0].meta.name,'가상 이전 보고서');assert.equal(prior.calls.length,0);
 // Existing paid 403/404 and other 422 remain separate; unavailable does
 // not imply those states can retry or are finished.
 for(const status of [403,404,422]){
  const x=context({initial:ownerState,responses:[{status,body:{status:'blocked',code:'TEST_OTHER_ERROR'}}]});
  const out=await x.ctx.REPORT_API.resume();
  assert.notEqual(out.status,'unavailable');assert(!out.canRetryExisting);
 }
 if(process.env.PAID_UNAVAILABLE_VM_ARTIFACT)fs.writeFileSync(process.env.PAID_UNAVAILABLE_VM_ARTIFACT,actualHtml);
 console.log('PASS paid unavailable UI (new purchase and resume), stale cache cannot preempt active owner, GET-only retry, exact job/token checks, forged response and route mismatch, legacy raw QA, old ready archive, unrelated 403/404/422 unchanged; no model/merchant');
})().catch(e=>{console.error(e);process.exitCode=1});
