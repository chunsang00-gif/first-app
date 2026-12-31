'use strict';
// Exact local authored rehearsal; ordinary generation path and source-owned
// annual topics, not an actual provider manuscript or sale approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),{spawn}=require('node:child_process'),vm=require('node:vm');
const {INPUT,rehearse}=require('./qa-authored-money00-full-rehearsal');
const facts=require('./report-facts-node'),{usedPaths}=require('./report-source-ledger');
async function reopen(result){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'authored-money00-reopen-')),id=crypto.randomUUID(),token='c'.repeat(64);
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
 require('./qa-native-domain-overlap-proof').assertCareerHeader(packet,x,'기존 지침과 완성된 결과물',null);
 assert.deepEqual(r.qa.warnings,[]);assert.equal(x.mockedProviderAttempts,6);
 assert.equal(x.checkpoints.length,5);assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 assert.equal(x.providerGenerated,false);assert.equal(x.saleApproved,false);
 assert.equal(r.qa.releaseGate.releaseVerdict,'not-approved');
 const contract=r.report.meta.deliveryContract;
 assert.equal(contract.actualChapterCount,7);assert.equal(contract.actualTopicCount,12);assert.equal(contract.evidenceEligibleTopicUpperBound,18);
 assert.deepEqual(r.report.finalJudgment,x.authoredSummary);
 const kst=x.requests.find(q=>q.stage==='synthesis').nativeKstSynthesis;
 assert(kst?.kstHeadlines);assert.equal(r.report.cover.headline,kst.kstHeadlines.coverHeadline);
 assert.equal(r.report.finalJudgment.headline,kst.kstHeadlines.finalHeadline);
 assert.equal(r.report.cover.description,kst.coverDescription);
 assert.deepEqual(r.report.finalJudgment.body,kst.body);
 assert.equal(r.report.finalJudgment.closingQuestion,kst.closingQuestion);
 assert.equal(x.requests[0].buyerQuestionInWire,false);
 assert(x.requests.some(a=>a.chapters.includes('money')&&a.buyerQuestionInWire));
 const money=r.report.sections.find(s=>s.id==='money');
 assert.deepEqual(usedPaths(money,'spending'),['natal.month.hidden.丙','natal.hour.hidden.丁']);
 const spending=money.body[money.bodyTopics.indexOf('spending')];
 // Ordinary source-owned native spending now uses exact canonical text;
 // verify actual chart-derived ordered source proof rather than old free prose.
 const spendingPrompt={stage:'body',facts:packet,requestedSections:['money'],
  analysisGuidance:{editorialBlueprint:{money:require('./report-analysis-guidance').preflight(packet).money}}};
 const compiledSpending=require('./report-generation-request').compile(spendingPrompt);
 const spendingProof=require('./report-native-buyer-spending').build(packet,compiledSpending.task.chapters.money.topics.spending,compiledSpending.source);
 assert(spendingProof);assert.equal(spending,spendingProof.text);
 assert.equal(money.bodyLabels[money.bodyTopics.indexOf('spending')],spendingProof.label);
 assert.deepEqual(usedPaths(money,'spending'),spendingProof.sourceRefs);
 assert(spending.includes('적금을 유지하는 경우에는')&&spending.includes('생활비와 비상금'));
 assert(spending.includes('대출을 상환하는 경우에는')&&spending.includes('중도상환 수수료')&&spending.includes('이자 절감액')&&spending.includes('생활에 필요한 현금'));
 // Exact independently reviewed current concise source-bound summary.
 assert.deepEqual(r.report.finalJudgment.body,["결과물을 만들어 대가를 받는 일을 하고 계신다면, 다음 작업에 들 교통비나 소모품 비용도 남겨 둘 돈에 포함해 생각할 수 있습니다. 적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요. 대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요. 내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다."]);
 assert.deepEqual(r.qa.buyerChoiceFinalReview.blockingCodes,[]);
 assert.equal(r.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 assert.deepEqual(r.report.sections.map(s=>s.id),['saju_core','mbti_contradiction','money','career','relationship','year_2027','year_2027_money']);
 const writer=require('./report-generation-request'),guidance=require('./report-analysis-guidance');
 const ids=['relationship','year_2027_money'];
 const prompt={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...guidance.forRequest(ids,'ISFP'),editorialBlueprint:guidance.preflight(packet)}};
 const chapters=writer.compile(prompt).task.chapters,read=require('./report-paid-annual-reading');
 const harmony=require('./report-paid-natal-day-harmony'),proof=harmony.candidate(packet);
 assert.equal(proof.dayBranch,'酉');assert.equal(proof.otherPosition,'year');assert.equal(proof.otherBranch,'辰');
 const section=r.report.sections.find(s=>s.id==='relationship'),j=section.bodyTopics.indexOf('coordination');
 assert(j>=0);assert.deepEqual(usedPaths(section,'coordination'),proof.sourceRefs);
 const coordinationText=section.body[j];
 const priorHarmony=harmony.canonicalReader(packet,proof),singleton=require('./qa-authored-money00-full-rehearsal').singletonProof(x),native=singleton.rows.coordination;
 assert(priorHarmony.text.includes('닭')&&priorHarmony.text.includes('용')&&priorHarmony.text.includes('짝'));
 assert.notEqual(coordinationText,priorHarmony.text);assert.equal(coordinationText,native.text);
 assert.deepEqual(native.sourceRefs,proof.sourceRefs);
 for(const k of ['interpretation','condition','limit'])assert.equal(native[k],priorHarmony[k]);
 assert(coordinationText.includes('짝 관계')&&coordinationText.includes('사진')&&coordinationText.includes('나누는 일'));
 assert(!/[\u3400-\u9fff]/.test(coordinationText));
 const moneyProof=chapters.year_2027_money.topics.change.sourceOwnedAnnualReading;
 const fixed=require('./qa-native-domain-overlap-proof').annualDomainProof(packet,'year_2027_money',x.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027_money')).chapters);
 assert.equal(fixed.label,read.canonicalMoneyReader(moneyProof).label);assert.deepEqual(fixed.sourceRefs,moneyProof.sourceRefs);
 assert(fixed);const annual=r.report.sections.find(s=>s.id==='year_2027_money'),i=annual.bodyTopics.indexOf('change');
 assert.equal(annual.body[i],fixed.text);assert.equal(annual.bodyLabels[i],fixed.label);
 assert.deepEqual(usedPaths(annual,'change'),moneyProof.sourceRefs);
 for(const variant of ['one-sided','generic-both']){
  const bad=await rehearse(variant);
  assert.equal(bad.result.status,'rejected');
  assert(bad.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-delivered-two-choice-contrast-not-explained'));
  assert.deepEqual(bad.result.report.finalJudgment,bad.authoredSummary);
 }
 const view=require('./report-full-manuscript-human-review').inspect(r);
 assert.equal(view.chapterCount,7);assert.equal(view.topicCount,12);assert.equal(view.saleApproved,false);
 const report=await reopen(r);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const c={window,document,console,requestAnimationFrame:f=>f()};
 for(const file of ['report-validator.js','report-renderer.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
 const gate=window.REPORT_RENDERER.render(report,target);assert(gate.pass,JSON.stringify(gate.errors));
 assert.equal(gate.scopeVerification,'verified-delivery-contract');
 for(const output of [target.innerHTML,window.REPORT_READER_EXPORT.build(report)]){
  assert(output.includes('7개 장 · 세부 풀이 12개'));for(const paragraph of coordinationText.split('\n\n'))assert(output.includes(paragraph));assert(output.includes(fixed.text));
 }
 console.log('PASS fifth normal authored full report: 7 chapters/12 delivered of 18; isolated harmony and annual money retained, owner 200/other 403, client/UI/export render, provider 0; sale HOLD');
})().catch(e=>{console.error(e);process.exitCode=1});
