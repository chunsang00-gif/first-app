'use strict';
// Exact local authored rehearsal; ordinary generation path and source-owned
// annual topics, not an actual provider manuscript or sale approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),{spawn}=require('node:child_process'),vm=require('node:vm');
const {INPUT,rehearse}=require('./qa-authored-work62-full-rehearsal');
const facts=require('./report-facts-node'),{usedPaths}=require('./report-source-ledger');
async function reopen(result){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'authored-work62-reopen-')),id=crypto.randomUUID(),token='c'.repeat(64);
 const {digest}=require('./report-job-access');
 require('./report-job-store').create(dir).save(id,{status:'ready',result,createdAt:Date.now(),startedAt:Date.now(),accessHash:digest(token)});
 const probe=http.createServer();let child;
 try{
  await new Promise((resolve,reject)=>{probe.once('error',reject);probe.listen(0,'127.0.0.1',resolve)});
  const port=probe.address().port;await new Promise(r=>probe.close(r));
  child=spawn(process.execPath,['server.js'],{env:{PATH:process.env.PATH,HOME:os.tmpdir(),NODE_ENV:'test',
    RENDER:'false',PORT:String(port),REPORT_STORAGE_DIR:dir,REPORT_MODEL_URL:'http://127.0.0.1:1/never-use',REPORT_MODEL:'offline-mock-reopen'},stdio:'ignore'});
  const base='http://127.0.0.1:'+port;
  for(let i=0;i<80;i++){try{if((await fetch(base+'/api/health')).ok)break}catch{}if(i===79)throw Error('local owner server unavailable');await new Promise(r=>setTimeout(r,30))}
  const url=base+'/api/report-status?id='+id;
  assert.equal((await fetch(url,{headers:{'x-report-access-token':'d'.repeat(64)}})).status,403);
  const response=await fetch(url,{headers:{'x-report-access-token':token}});
  assert.equal(response.status,200);const reopened=await response.json();
  assert.deepEqual(reopened.report,result.report);assert.equal(reopened.customerSaleApproved,false);
  assert.equal(reopened.releaseVerdict,'not-approved');assert.equal(reopened.humanReviewRequired,true);
  return reopened.report;
 }finally{
  if(child){child.kill();if(child.exitCode===null&&child.signalCode===null)await new Promise(r=>child.once('exit',r));}
  fs.rmSync(dir,{recursive:true,force:true});
 }
}
(async()=>{
 const x=await rehearse(),r=x.result,packet=facts.build(INPUT,2027);
 assert.equal(r.status,'ready');assert.equal(r.qa.pass,true);
 require('./qa-native-domain-overlap-proof').assertCareerHeader(packet,x,'낯선 방법과 변경 제안','편인|상관');
 assert.deepEqual(r.qa.warnings,[]);assert.equal(x.mockedProviderAttempts,7);
 assert.equal(x.checkpoints.length,6);assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 assert.equal(x.providerGenerated,false);assert.equal(x.saleApproved,false);
 assert.equal(r.qa.releaseGate.releaseVerdict,'not-approved');
 const contract=r.report.meta.deliveryContract;
 assert.equal(contract.actualChapterCount,7);assert.equal(contract.actualTopicCount,13);assert.equal(contract.evidenceEligibleTopicUpperBound,18);
 assert.deepEqual(r.report.finalJudgment,x.authoredSummary);
 assert.equal(x.requests[0].buyerQuestionInWire,false);
 const wire=x.requests.find(a=>a.chapters.includes('money'));assert(wire.buyerQuestionInWire);
 assert.deepEqual(wire.buyerQuestionChapters,['career']);
 assert.deepEqual(usedPaths(r.report.sections[0],'strength'),['natal.month.stem','natal.month.hidden.戊']);
 assert(!r.report.sections[0].body.join(' ').includes('아랫글자는 서로 맞서는'));
 assert.deepEqual(r.qa.buyerChoiceFinalReview.blockingCodes,[]);
 assert.equal(r.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 assert.deepEqual(r.report.sections.map(s=>s.id),['saju_core','mbti_contradiction','money','career','relationship','year_2027','year_2027_career']);
 const money=r.report.sections.find(s=>s.id==='money'),career=r.report.sections.find(s=>s.id==='career');
 const risk=wire.riskLock,growth=wire.growthLock;
 assert(risk&&growth);assert.equal(wire.riskTextLock,risk.text);
 const h=require('./report-native-nonbuyer-money-reader'),prior=wire.priorRiskLock;
 assert(prior);assert.equal(risk.kind,'verified-native-storage-risk-reader-v1');
 const {kind:oldKind,text:oldText,...oldProof}=prior,{kind:newKind,text:newText,...newProof}=risk;
 assert.notEqual(newText,oldText);assert.deepEqual(newProof,oldProof);
 const q=wire.nativeMoneyRequest,compiled=require('./report-generation-request').compile(q);
 assert.equal(q[h.FLAG],true);assert.deepEqual(q.facts,packet);assert.deepEqual(q.requestedSections,wire.chapters);
 assert.deepEqual(h.build(q,'risk',compiled.task.chapters.money.topics.risk,compiled.source),risk);
 assert.deepEqual(h.build(q,'spending',compiled.task.chapters.money.topics.spending,compiled.source),wire.nativeSpending);
 const spendIndex=money.bodyTopics.indexOf('spending');assert(spendIndex>=0);assert.equal(money.body[spendIndex],wire.nativeSpending.text);
 assert.deepEqual(usedPaths(money,'spending'),wire.nativeSpending.sourceRefs);
 for(const [section,topic,proof] of [[money,'risk',risk],[career,'growth',growth]]){
  const i=section.bodyTopics.indexOf(topic);assert(i>=0);assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);
  assert.deepEqual(usedPaths(section,topic),proof.sourceRefs);
  assert(section.evidence.some(e=>e.includes(proof.interpretation)&&e.includes(proof.condition)&&e.includes(proof.limit)));
 }
 assert.deepEqual(risk.sourceRefs,['natal.month.hidden.癸','facts.natalClashes']);
 assert.deepEqual(growth.sourceRefs,['natal.hour.hidden.丁','natal.year.hidden.丙']);
 const growthNative=require('./report-native-career-growth-reader'),legacyGrowth=wire.priorGrowthLock;
 assert.equal(q[growthNative.FLAG],true);
 assert.deepEqual(growthNative.build(q,compiled.task.chapters.career.topics.growth,compiled.source),growth);
 assert.deepEqual({...growth,kind:legacyGrowth.kind,text:legacyGrowth.text},legacyGrowth);
 assert.notEqual(growth.text,legacyGrowth.text);
 assert(growth.text.includes('기존 일을 유지한다면')&&growth.text.includes('새로운 기술을 배울 경우'));
 assert(!career.bodyTopics.includes('teamwork'));
 assert(r.report.finalJudgment.body[0].includes('기존 일을 유지')&&r.report.finalJudgment.body[0].includes('새로운 기술을 배울'));
 for(const variant of ['one-sided','generic-both','generic-long','closing-repair']){
  const bad=await rehearse(variant);
  assert.equal(bad.result.status,'rejected');
  assert(bad.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-delivered-two-choice-contrast-not-explained'));
  assert.deepEqual(bad.result.report.finalJudgment,bad.authoredSummary);
 }
 const guaranteed=await rehearse('guaranteed-summary');
 assert.equal(guaranteed.result.status,'rejected');
 assert(guaranteed.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-career-growth-guaranteed-outcome'));
 assert.deepEqual(guaranteed.result.report.finalJudgment,guaranteed.authoredSummary);
 const omitted=await rehearse('omit-growth');
 assert.match(omitted.error,/PAID_CAREER_GROWTH_RESPONSE_REQUIRED/);
 assert.equal(omitted.mockedProviderAttempts,3);assert.equal(omitted.checkpoints.length,2);
 assert(omitted.requests.every(r=>r.stage==='body'));assert.equal(omitted.actualModelCalls,0);assert.equal(omitted.merchantCalls,0);
 const view=require('./report-full-manuscript-human-review').inspect(r);
 assert.equal(view.chapterCount,7);assert.equal(view.topicCount,13);assert.equal(view.saleApproved,false);
 const report=await reopen(r);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const c={window,document,console,requestAnimationFrame:f=>f()};
 for(const file of ['report-validator.js','report-renderer.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
 const gate=window.REPORT_RENDERER.render(report,target);assert(gate.pass,JSON.stringify(gate.errors));
 assert.equal(gate.scopeVerification,'verified-delivery-contract');
 for(const output of [target.innerHTML,window.REPORT_READER_EXPORT.build(report)]){
  assert(output.includes('7개 장 · 세부 풀이 13개'));for(const paragraph of risk.text.split('\n\n'))assert(output.includes(paragraph));for(const paragraph of growth.text.split("\n\n"))assert(output.includes(paragraph));
 }
 console.log('PASS seventh normal authored full report: 7 chapters/13 delivered of 18; money risk and career growth retained, owner 200/other 403, client/UI/export render, provider 0; sale HOLD');
})().catch(e=>{console.error(e);process.exitCode=1});
