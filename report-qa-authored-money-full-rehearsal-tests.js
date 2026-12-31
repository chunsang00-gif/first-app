'use strict';
// Actual normal whole-report path with manually authored synthetic Responses
// replies, independent buyer-summary gate, mock saved result and client renderer.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),
 crypto=require('node:crypto'),vm=require('node:vm'),http=require('node:http'),{spawn}=require('node:child_process');
const {rehearse}=require('./qa-authored-money-full-rehearsal');
const scope=require('./qa-current-report-scope-rehearsal');
const workbench=require('./report-full-manuscript-human-review');
const id=crypto.randomUUID(),token='c'.repeat(64);
// Raw source snapshot stays approved; only the guarded money94 reader
// projection shortens the display relationship example and watchout.
const oldPromise='반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.';
const revisedPromise='반환 약속 자체를 바꾸고 싶다면 다시 합의해야 합니다.';
const oldWatchout='함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.';
const revisedWatchout='책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.';
async function reopen(result){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'authored-money-reopen-'));
 const {digest}=require('./report-job-access');
 const store=require('./report-job-store').create(dir);
 store.save(id,{status:'ready',result,createdAt:Date.now(),startedAt:Date.now(),accessHash:digest(token)});
 const portServer=http.createServer();
 let child;
 try{
  await new Promise((resolve,reject)=>{portServer.once('error',reject);portServer.listen(0,'127.0.0.1',resolve);});
  const port=portServer.address().port;
  await new Promise(resolve=>portServer.close(resolve));
  child=spawn(process.execPath,['server.js'],{env:{PATH:process.env.PATH,HOME:os.tmpdir(),NODE_ENV:'test',
   RENDER:'false',PORT:String(port),REPORT_STORAGE_DIR:dir,REPORT_MODEL_URL:'http://127.0.0.1:1/never-use',REPORT_MODEL:'local-mock-reopen'},stdio:['ignore','pipe','pipe']});
  const base='http://127.0.0.1:'+port;
  for(let i=0;i<80;i++){
   try{if((await fetch(base+'/api/health')).ok)break;}catch{}
   if(i===79)throw Error('mock reopen process did not start');
   await new Promise(r=>setTimeout(r,30));
  }
  const url=base+'/api/report-status?id='+id;
  const denied=await fetch(url,{headers:{'x-report-access-token':'d'.repeat(64)}});
  assert.equal(denied.status,403);
  const ok=await fetch(url,{headers:{'x-report-access-token':token}});
  assert.equal(ok.status,200);const reopened=await ok.json();
  assert.deepEqual(reopened.report,result.report);
  assert.equal(reopened.customerSaleApproved,false);
  assert.equal(reopened.releaseVerdict,'not-approved');
  assert.equal(reopened.humanReviewRequired,true);
  return reopened.report;
 }finally{
  if(child){child.kill();if(child.exitCode===null&&child.signalCode===null)await new Promise(r=>child.once('exit',r));}
  fs.rmSync(dir,{recursive:true,force:true});
 }
}
function clientRender(report){
 const window={CHARACTER_ASSETS:{badge:()=>'<span></span>',hero:()=>'<span></span>',detail:()=>'<span></span>'},
  LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const warnings=[];
 const sandbox={window,document,console:{warn:(...x)=>warnings.push(x)},requestAnimationFrame:fn=>fn()};
 for(const filename of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js'])
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),sandbox,{filename});
 const gate=window.REPORT_RENDERER.render(report,target);
 for(const s of report.sections)assert(target.innerHTML.includes('id="detail-'+s.id+'"'));
 assert(target.innerHTML.includes(report.finalJudgment.headline));
 assert(target.innerHTML.includes(report.finalJudgment.strengths[0]));
 assert.deepEqual(report.finalJudgment.watchouts,[oldWatchout]);
 const promise=window.REPORT_READER_EXPORT.relationshipPromiseProjection(report.sections.find(s=>s.id==='relationship'),report,gate);
 const summary=window.REPORT_READER_EXPORT.promiseSummaryProjection(report,gate);
 assert(promise&&promise.text.includes(revisedPromise));assert.equal(JSON.stringify(summary.watchouts),JSON.stringify([revisedWatchout]));
 const verifiedSaved=window.REPORT_READER_EXPORT.build(report);
 for(const output of [target.innerHTML,verifiedSaved]){
  assert(output.includes(revisedWatchout));assert(!output.includes(oldWatchout));
  assert(output.includes(revisedPromise));assert(!output.includes(oldPromise));
 }
 return {gate,warnings,html:target.innerHTML,verifiedSaved};
}
(async()=>{
 const m=scope.examine();
 assert.equal(m.definedTopicCount,35);assert.equal(m.selectedUnionCount,27);
 assert.equal(m.firstGateEligibleUnionCount,16);
 assert.equal(m.rows.filter(r=>r.firstChapterEligible).length,1);
 assert(m.rows.every(r=>r.priorFreeSamePair.length===2&&r.publicPreviewScopeOnly));
 for(const reverse of [false,true]){
  const missing=await rehearse('missing-buyer-answer',reverse);
  assert.equal(missing.mockedProviderAttempts,3);assert.equal(missing.actualModelCalls,0);
  assert.equal(missing.checkpoints.length,2);assert(missing.requests.every(r=>r.stage==='body'));
 }
 const code=require('./report-diagnostics').failureCode('PAID_MONEY_SAVINGS_LOAN_RESPONSE_REQUIRED');
 assert.equal(code,'REPORT_CONTENT_REJECTED');
 assert.match(require('./report-diagnostics').messageFor(code),/자동 재생성하지 않습니다/);
 for(const [variant,category] of [['cover-money-guarantee','money'],['cover-career-guarantee','career'],['cover-relationship-guarantee','relationship'],['cover-split-year-guarantee','money']]){
  const rejected=await rehearse(variant);
  assert.equal(rejected.result.status,'rejected','deterministic 2027 outcome in visible cover keyword: '+category);
  assert(rejected.result.qa.errors.includes('cover: deterministic 2027 real-world outcome ('+category+')'));
  assert.equal(rejected.mockedProviderAttempts,6);assert.equal(rejected.actualModelCalls,0);assert.equal(rejected.merchantCalls,0);
 }
 const safeCover=await rehearse('cover-safe-annual-keyword');
 assert.equal(safeCover.result.status,'ready');
 assert(safeCover.result.report.cover.keywords.includes('2027년 수입 확인 기준'));
 const splitSafeCover=await rehearse('cover-split-year-safe');
 assert.equal(splitSafeCover.result.status,'ready');
 assert(splitSafeCover.result.report.cover.keywords.includes('2027년. 수입 확인 기준'));
 const a=await rehearse();
 const reversed=await rehearse('authored',true);
 assert.equal(reversed.result.status,'ready');
 for(const whole of [a,reversed]){
  const saved=structuredClone(whole.checkpoints.slice(0,3));
  const money=saved[2].sections.find(s=>s.id==='money');
  const index=money.bodyTopics.indexOf('spending');assert(index>=0);
  for(const key of ['body','bodyTopics','bodyLabels'])money[key].splice(index,1);
  money.evidence=money.evidence.filter(e=>!e.startsWith('spending:'));
  let calls=0;
  await assert.rejects(()=>require('./report-server-contract').generate(whole.fixture,
   async()=>{calls++;throw Error('must not call')},()=>{},()=>{},saved,
   {paidWholeNatalContext:true,enforceBuyerRoute:true}),/PAID_MONEY_SAVINGS_LOAN_RESPONSE_REQUIRED/);
  assert.equal(calls,0);
 }
 assert.equal(a.result.status,'ready');assert(a.result.qa.pass);
 assert.deepEqual(a.result.qa.warnings,[]);
 for(const whole of [a,reversed])require('./qa-native-domain-overlap-proof').assertCareerHeader(require('./report-facts-node').build(whole.fixture,2027),whole,'기존 지침과 새 작업 방법','정인|상관');
 const career=a.result.report.sections.find(s=>s.id==='career');
 const teamwork=career.body[career.bodyTopics.indexOf('teamwork')];
 assert.match(teamwork,/미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계/);
 assert.match(teamwork,/마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다/);
 assert.match(teamwork,/결과를 확인할 책임을 바꾸는 합의는 별개/);
 assert.deepEqual(require('./report-source-ledger').usedPaths(career,'teamwork'),['natal.year.stem','natal.year.hidden.辛']);
 const delivered=a.result.qa.releaseGate.deliveryScope;
 assert.equal(delivered.actualDeliveredChapters,6);
 assert.equal(delivered.actualDeliveredTopics,12);
 assert.equal(a.result.report.meta.deliveryContract.evidenceEligibleTopicUpperBound,16);
 assert.equal(delivered.omittedEligibleTopicCount,4);
 assert.equal(a.result.qa.releaseGate.releaseVerdict,'not-approved');
 assert.equal(a.result.qa.releaseGate.technicalChecks,'passed');
 assert.deepEqual(a.result.report.finalJudgment,a.authoredSummary,
  'Actual synthesis must not overwrite authored balance and both buyer conditions');
 const all=await rehearse('all-dimensions');
 assert.equal(all.result.status,'ready');assert.equal(all.actualModelCalls,0);assert.equal(all.merchantCalls,0);
 assert.equal(all.mockedProviderAttempts,6);assert.equal(all.checkpoints.length,5);
 assert.equal(all.result.report.meta.deliveryContract.actualChapterCount,6);
 assert.equal(all.result.report.meta.deliveryContract.actualTopicCount,14);
 assert.deepEqual(all.result.report.finalJudgment,all.authoredSummary);
 assert.equal(all.result.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 assert.deepEqual(all.result.qa.buyerChoiceFinalReview.blockingCodes,[]);
 const expanded=all.result.report.sections.find(s=>s.id==='mbti_contradiction');
 assert.deepEqual(expanded.bodyTopics,['agreement','information','judgment','energy','planning']);
 const dimensionWire=all.requests.find(x=>x.dimensionTasks);
 for(const [topic,code] of [['information','S'],['judgment','F']]){
  const i=expanded.bodyTopics.indexOf(topic),task=dimensionWire.dimensionTasks[topic],slot=dimensionWire.dimensionSlots[topic];
  const leaf=slot.anyOf?.[0]||slot,basis=leaf.properties.basis.properties;
  assert.equal(task.sourceOwnedMbtiAppliedReader,'mb-applied-v1');
  assert.equal(task.sourceOwnedMbtiDimension.selectedCode,code);
  assert.equal(task.sourceOwnedMbtiDimension.inputType,'ISFP');
  assert.equal(task.sourceOwnedMbtiDimension.actualBehaviorObserved,false);
  assert.equal(task.sourceOwnedMbtiDimension.relativeAbilityVerified,false);
  assert.equal(task.sourceOwnedMbtiDimension.sajuAgreementVerified,false);
  assert.deepEqual(require('./report-source-ledger').usedPaths(expanded,topic),['person.mbti']);
  assert.deepEqual(leaf.properties.text.enum,[expanded.body[i]]);
  assert.deepEqual(leaf.properties.label.enum,[expanded.bodyLabels[i]]);
  assert(expanded.evidence.some(e=>['interpretation','condition','limit'].every(k=>e.includes(basis[k].enum[0]))));
 }
 for(const s of a.result.report.sections.filter(s=>s.id!=='mbti_contradiction'))
  assert.deepEqual(all.result.report.sections.find(x=>x.id===s.id),s);
 for(const variant of ['one-sided','generic-both']){
  const bad=await rehearse(variant);
  assert.equal(bad.result.status,'rejected');
  assert(bad.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-delivered-two-choice-contrast-not-explained'));
  assert.deepEqual(bad.result.report.finalJudgment,bad.authoredSummary,'reject instead of inventing a new final response');
 }
 const view=workbench.inspect(a.result),html=workbench.render(view);
 assert.equal(view.chapterCount,6);assert.equal(view.topicCount,12);
 assert(!view.saleApproved&&!view.providerProvenanceVerified);
 assert(html.includes(a.authoredSummary.headline));
 const report=await reopen(a.result),storedBefore=JSON.stringify(report),client=clientRender(report);
 // Actual client renderer must agree with the exact verified server scope.
 assert(client.gate.pass,JSON.stringify(client.gate.errors));
 assert.equal(client.gate.scopeVerification,'verified-delivery-contract');
 assert.equal(report.meta.deliveryContract.actualChapterCount,6);
 assert.equal(report.meta.deliveryContract.actualTopicCount,12);
 assert.deepEqual(report.meta.deliveryContract.plannedIds,report.sections.map(s=>s.id));
 const exportContext={window:{},console};
 for(const file of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js'])
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),exportContext,{filename:file});
 const annual=report.sections.find(s=>s.id==='year_2027');
 const impactIndex=annual.bodyTopics.indexOf('impact');
 const companionIndex=annual.bodyTopics.indexOf('change');
 assert(impactIndex>=0&&companionIndex>=0&&impactIndex!==companionIndex);
 assert(annual.body[impactIndex].startsWith('태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양'));
 // The intentionally validator-free export retains the old archival
 // fallback. The actual saved view above loads the same validator as live.
 const exported=exportContext.window.REPORT_READER_EXPORT.build(report);
 assert(report.sections.find(s=>s.id==='relationship').body.some(text=>text.includes(oldPromise)));
 assert(exported.includes(oldWatchout));assert(!exported.includes(revisedWatchout));
 assert.equal(JSON.stringify(report),storedBefore,'the stored report must remain unchanged');
 for(const output of [client.html,client.verifiedSaved,exported]){
  assert(output.includes('6개 장 · 세부 풀이 12개 · 그중 출생월 복습 1개'));
  assert(!output.includes('추가 세부 풀이'));
  if(output!==exported){assert(output.includes('별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.'));assert(output.includes('풀이 범위와 겹치는 항목 자세히 보기'));}else assert(output.includes('위 숫자는 전체 풀이 항목 수입니다. 무료 풀이와 일부 내용이 겹치므로 모두 새로운 유료 해석이라는 뜻은 아닙니다.'));
  assert(output.includes('전통 사주에서 태어난 날을 표시하는 동물은 개이고, 2027년을 표시하는 동물은 양입니다. 이 두 글자의 조합은 관계표의 세부 분류 두 가지에 해당합니다. 다만 글자가 마주 서는 조합이나 짝을 이루는 조합에는 해당하지 않습니다. 이 숫자는 실제로 생길 일의 횟수가 아닙니다.'));
  assert(output.includes('출생 당시의 시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.'));
  assert(output.includes('이 표만으로는 어느 조합의 영향이 더 큰지, 실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다.'));
  assert(!output.includes(annual.body[impactIndex]));
  assert(output.includes(annual.body[companionIndex]));
  assert(output.includes(output===exported?oldPromise:revisedPromise));
 }

 console.log('PASS authored normal full rehearsal: 6 chapters, 12 delivered paragraphs, positive/one-sided/generic synthesis, owner-only mock HTTP reopen 200/403, real renderer DOM VM, no paid calls or sale approval');
})().catch(e=>{console.error(e);process.exitCode=1});
