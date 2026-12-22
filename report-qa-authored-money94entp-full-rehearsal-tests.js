'use strict';
// Exact local authored rehearsal; ordinary generation path and source-owned
// annual topics, not an actual provider manuscript or sale approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),{spawn}=require('node:child_process'),vm=require('node:vm');
const {INPUT,rehearse}=require('./qa-authored-money94entp-full-rehearsal');
const facts=require('./report-facts-node'),{usedPaths}=require('./report-source-ledger');
async function reopen(result){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'authored-money94entp-reopen-')),id=crypto.randomUUID(),token='c'.repeat(64);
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
 assert.equal(r.report.sections.find(s=>s.id==='career').title,'기존 지침과 완성된 결과물');
 assert(r.qa.warnings.every(w=>w.startsWith('cross-chapter motif review (logic-and-proof)')));assert.equal(x.mockedProviderAttempts,6);
 assert.equal(x.checkpoints.length,5);assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 assert.equal(x.providerGenerated,false);assert.equal(x.saleApproved,false);
 assert.equal(r.qa.releaseGate.releaseVerdict,'not-approved');
 const contract=r.report.meta.deliveryContract;
 assert.equal(contract.actualChapterCount,7);assert.equal(contract.actualTopicCount,14);assert.equal(contract.evidenceEligibleTopicUpperBound,19);
 assert.deepEqual(r.report.finalJudgment,x.authoredSummary);
 assert.equal(x.requests[0].buyerQuestionInWire,false);
 assert.deepEqual(x.requests[0].buyerQuestionChapters,[]);assert.equal(x.requests[1].buyerQuestionInWire,false);
 const moneyWire=x.requests.find(a=>a.chapters.includes('money'));assert(moneyWire.buyerQuestionInWire);assert.deepEqual(moneyWire.buyerQuestionChapters,['money']);
 const money=r.report.sections.find(s=>s.id==='money');
 assert.deepEqual(usedPaths(money,'spending'),['natal.year.hidden.戊','natal.hour.hidden.己']);
 const spending=money.body[money.bodyTopics.indexOf('spending')];
 assert(spending.includes('적금을 유지하려면')&&spending.includes('긴급 지출'));
 assert(spending.includes('대출을 상환하려면')&&spending.includes('절약 이자')&&spending.includes('상환 뒤 남는 돈'));
 assert(r.report.finalJudgment.body[0].includes('적금을 유지하려면')&&r.report.finalJudgment.body[0].includes('대출을 상환할 경우'));
 assert.deepEqual(r.qa.buyerChoiceFinalReview.blockingCodes,[]);
 assert.equal(r.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 assert.deepEqual(r.report.sections.map(s=>s.id),['saju_core','mbti_contradiction','money','career','relationship','year_2027','year_2027_money']);
 const mbti=r.report.sections.find(s=>s.id==='mbti_contradiction');
 assert.deepEqual(mbti.bodyTopics,['agreement','information','judgment','energy','planning']);
 const wire=x.requests.find(a=>a.chapters.includes('mbti_contradiction'));
 for(const topic of ['information','judgment']){
  const i=mbti.bodyTopics.indexOf(topic);assert.deepEqual(usedPaths(mbti,topic),['person.mbti']);
  const slot=wire.mbtiSlots[topic].anyOf?.[0]||wire.mbtiSlots[topic];
  const task=wire.mbtiTasks[topic],proof=task.sourceOwnedMbtiDimension;
  assert.equal(task.sourceOwnedMbtiAppliedReader,'nt-applied-v1');
  assert.equal(proof.kind,'self-reported-mbti-dimension-question-v1');
  assert.equal(proof.inputType,'ENTP');assert.equal(proof.selectedCode,topic==='information'?'N':'T');
  assert.deepEqual(proof.sourceRefs,['person.mbti']);assert.deepEqual(slot.properties.basis.properties.refs.items.enum,['person.mbti']);
  assert.deepEqual(slot.properties.text.enum,[mbti.body[i]]);assert.deepEqual(slot.properties.label.enum,[mbti.bodyLabels[i]]);
  const basis=slot.properties.basis.properties;
  for(const key of ['interpretation','condition','limit'])assert.equal(basis[key].enum.length,1);
  assert.deepEqual(basis.condition.enum,[proof.computedCondition]);
  assert(mbti.evidence.some(e=>['interpretation','condition','limit'].every(k=>e.includes(basis[k].enum[0]))));
  assert.equal(proof.actualBehaviorObserved,false);assert.equal(proof.relativeAbilityVerified,false);
  assert.equal(proof.sajuAgreementVerified,false);assert.equal(proof.customerApproved,false);
 }
 const rel=x.requests.find(a=>a.chapters.includes('relationship')),expression=rel.expressionTask.sourceOwnedExpressionReader;
 assert(expression);assert.deepEqual(expression.sourceRefs,['natal.year.hidden.丁','natal.day.hidden.丙']);
 const section=r.report.sections.find(s=>s.id==='relationship'),j=section.bodyTopics.indexOf('expression');
 assert(j>=0);assert.deepEqual(usedPaths(section,'expression'),expression.sourceRefs);
 assert.equal(section.body[j],expression.text);assert.equal(section.bodyLabels[j],expression.label);
 assert(section.evidence.some(e=>e.includes(expression.interpretation)&&e.includes(expression.condition)&&e.includes(expression.limit)));
 assert.equal(expression.independentPaidValueApproved,false);assert(!/[\u3400-\u9fff]/.test(expression.text));
 for(const variant of ['one-sided','generic-both']){
  const bad=await rehearse(variant);
  assert.equal(bad.result.status,'rejected');
  assert(bad.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-delivered-two-choice-contrast-not-explained'));
  assert.deepEqual(bad.result.report.finalJudgment,bad.authoredSummary);
 }
 const view=require('./report-full-manuscript-human-review').inspect(r);
 assert.equal(view.chapterCount,7);assert.equal(view.topicCount,14);assert.equal(view.saleApproved,false);
 const report=await reopen(r);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const c={window,document,console,requestAnimationFrame:f=>f()};
 for(const file of ['report-validator.js','report-renderer.js','report-readable-export.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
 const gate=window.REPORT_RENDERER.render(report,target);assert(gate.pass,JSON.stringify(gate.errors));
 assert.equal(gate.scopeVerification,'verified-delivery-contract');
 for(const output of [target.innerHTML,window.REPORT_READER_EXPORT.build(report)]){
  assert(output.includes('7개 장 · 세부 풀이 14개'));assert(output.includes(expression.text));assert(output.includes(mbti.body[1]));assert(output.includes(mbti.body[2]));
 }
 console.log('PASS eighth normal authored full report: 7 chapters/14 delivered of 19; expression and standalone N/T retained, owner 200/other 403, client/UI/export render, provider 0; sale HOLD');
})().catch(e=>{console.error(e);process.exitCode=1});
