'use strict';
// Exact local authored rehearsal; ordinary generation path and source-owned
// annual topics, not an actual provider manuscript or sale approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),{spawn}=require('node:child_process'),vm=require('node:vm');
const {INPUT,rehearse}=require('./qa-authored-money90-full-rehearsal');
const facts=require('./report-facts-node'),{usedPaths}=require('./report-source-ledger');
async function reopen(result){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'authored-money90-reopen-')),id=crypto.randomUUID(),token='c'.repeat(64);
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
 require('./qa-native-domain-overlap-proof').assertCareerHeader(packet,x,'기존 지침과 새 작업 방법',null);
 assert(r.qa.warnings.every(w=>w.startsWith('cross-chapter motif review (responsibility-and-rules)')));assert.equal(x.mockedProviderAttempts,7);
 assert.equal(x.checkpoints.length,6);assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 assert.equal(x.providerGenerated,false);assert.equal(x.saleApproved,false);
 assert.equal(r.qa.releaseGate.releaseVerdict,'not-approved');
 const core=r.report.sections.find(s=>s.id==='saju_core');
 assert.doesNotMatch(core.body[core.bodyTopics.indexOf('strength')],/태어난 달과 날의 아랫글자는 서로 맞서는 관계/);
 assert.deepEqual(usedPaths(core,'strength'),['natal.month.stem','natal.month.hidden.癸']);
 const annualRel=r.report.sections.find(s=>s.id==='year_2027_relationship');
 assert.match(annualRel.body[0],/태어난 시간의 아래 글자에도 양이 있습니다/);
 assert.match(annualRel.body[0],/새로운 종류의 관계가 생겼다고 보지 않습니다/);
 const contract=r.report.meta.deliveryContract;
 assert.equal(contract.actualChapterCount,8);assert.equal(contract.actualTopicCount,13);assert.equal(contract.evidenceEligibleTopicUpperBound,19);
 assert.deepEqual(r.report.finalJudgment,x.authoredSummary);
 assert.equal(x.requests[0].buyerQuestionInWire,false);
 assert(x.requests.some(a=>a.chapters.includes('money')&&a.buyerQuestionInWire));
 const money=r.report.sections.find(s=>s.id==='money');
 assert.deepEqual(usedPaths(money,'spending'),['natal.hour.hidden.乙']);
 const spending=money.body[money.bodyTopics.indexOf('spending')];
 assert(spending.includes('적금을 유지하려면')&&spending.includes('긴급 지출'));
 assert(spending.includes('대출을 상환하려면')&&spending.includes('절약 이자')&&spending.includes('상환한 뒤의 남은 현금'));
 assert(r.report.finalJudgment.body[0].includes('적금을 유지하려면')&&r.report.finalJudgment.body[0].includes('대출을 상환할 경우'));
 assert.deepEqual(r.qa.buyerChoiceFinalReview.blockingCodes,[]);
 assert.equal(r.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 assert.deepEqual(r.report.sections.map(s=>s.id),['saju_core','mbti_contradiction','money','career','relationship','year_2027','year_2027_career','year_2027_relationship']);
 const writer=require('./report-generation-request'),guidance=require('./report-analysis-guidance');
 const ids=['relationship','year_2027_career','year_2027_relationship'];
 const prompt={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...guidance.forRequest(ids,'ISFP'),editorialBlueprint:guidance.preflight(packet)}};
 const chapters=writer.compile(prompt).task.chapters,read=require('./report-paid-annual-reading');
 const natal=chapters.relationship.topics.conflict.sourceOwnedNatalDayClash;
 const career=chapters.year_2027_career.topics.change.sourceOwnedAnnualReading;
 const relationship=chapters.year_2027_relationship.topics.change.sourceOwnedAnnualRelationship;
 const expected=[
  ['relationship','conflict',require('./report-paid-natal-day-clash').canonicalReader(packet,natal),['facts.natalClashes']],
  ['year_2027_career','change',require('./qa-native-domain-overlap-proof').annualDomainProof(packet,'year_2027_career',x.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027_career')).chapters),career.sourceRefs],
  ['year_2027_relationship','change',read.canonicalRelationshipReader(relationship),[relationship.sourceRef]]
 ];
 for(const [id,topic,fixed,refs] of expected){
  assert(fixed);const section=r.report.sections.find(s=>s.id===id),i=section.bodyTopics.indexOf(topic);
  assert(i>=0);assert.equal(section.body[i],fixed.text);assert.equal(section.bodyLabels[i],fixed.label);
  assert.deepEqual(usedPaths(section,topic),refs);
 }
 for(const variant of ['one-sided','generic-both']){
  const bad=await rehearse(variant);
  assert.equal(bad.result.status,'rejected');
  assert(bad.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-delivered-two-choice-contrast-not-explained'));
  assert.deepEqual(bad.result.report.finalJudgment,bad.authoredSummary);
 }
 const view=require('./report-full-manuscript-human-review').inspect(r);
 assert.equal(view.chapterCount,8);assert.equal(view.topicCount,13);assert.equal(view.saleApproved,false);
 const report=await reopen(r);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const c={window,document,console,requestAnimationFrame:f=>f()};
 for(const file of ['report-validator.js','report-renderer.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
 const archiveSnapshot=JSON.stringify(report);
 const gate=window.REPORT_RENDERER.render(report,target);assert(gate.pass,JSON.stringify(gate.errors));
 assert.equal(gate.scopeVerification,'verified-delivery-contract');
 // The raw canonical clash evidence above and owner archive remain exact.
 // The separately reviewed reader projection is presentation only.
 const relSection=report.sections.find(s=>s.id==='relationship'),clashIndex=relSection.bodyTopics.indexOf('conflict');
 const projected=window.REPORT_READER_EXPORT.natalClashReaderProjection(relSection,report,gate);
 assert(projected);assert.equal(projected.index,clashIndex);assert.equal(projected.pairCount,1);
 assert.equal(projected.label,'서로 다른 요구를 받아들일 때');
 const clashReaderParagraphs=[
  '전통 사주에서는 태어난 날의 말과 태어난 달의 쥐가 서로 반대편에 있는 배치로 풀이됩니다.',
  '가령 함께 쓰는 물건을 한 사람은 남겨 두고 싶고 다른 사람은 정리하고 싶다면, 두 사람이 원하는 대로 동시에 할 수는 없겠지요. 누가 결정할 수 있는 물건인지, 서로 왜 그렇게 생각하는지 먼저 이야기해 볼 수 있습니다.',
  '이 풀이에서 확인한 것은 태어난 날과 달의 글자 배치입니다. 실제로 다투거나 헤어질 일을 예측한 것은 아닙니다.'
 ];
 assert.equal(projected.text,clashReaderParagraphs.join('\n\n'));
 // Keep the exact old canonical rows/refs in the owner's reopened report;
 // the separately reviewed repeated-year prose is a presentation-only view.
 const annualExpected={
 "year_2027_career": {
  "subtitle": "2027년에 다시 보는 정해진 업무",
  "keyJudgment": "정해진 일과 갑작스러운 부탁은 맡을 범위와 확인할 절차가 다릅니다.",
  "label": "정해진 역할과 예외적인 요청",
  "text": "출생 때의 사주 풀이에서는 예상하지 못한 요청에 대응하는 뜻을, 2027년 풀이에서는 이미 정해진 역할과 절차에 따르는 뜻을 살핍니다. 두 뜻은 태어난 때에도 함께 나옵니다. 올해 새로 생긴 주제는 아닙니다.\n\n가령 업무가 이미 정해져 있다면 맡은 범위와 따를 절차부터 확인할 수 있습니다. 원래 범위를 벗어난 부탁이라면 누구에게 승인받고 어디까지 맡을지 따로 확인하는 문제입니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
 },
 "year_2027_relationship": {
  "subtitle": "2027년에도 나타나는 출생 때의 글자 배치",
  "keyJudgment": "같은 짝 관계가 반복된 것이므로 새 만남을 뜻하지는 않습니다.",
  "label": "말과 양의 짝 관계",
  "text": "태어난 날의 말과 2027년의 양은 전통 사주에서 서로 짝을 이루는 배치입니다. 태어난 시간에도 양이 있어 이 짝 관계는 출생 때에도 확인됩니다. 다른 글자 배치도 함께 있으므로 이 짝만으로 어느 관계가 더 중요하다고 판단하지는 않습니다.\n\n가령 두 사람이 만나기로 했어도 가능한 시간이 다르다면 서로 동의할 시간을 다시 의논해야 합니다. 이 예는 함께할 약속의 조건을 살펴보는 경우입니다.\n\n실제 만남이나 이별이 생길지, 상대와 잘 맞을지는 이 풀이로 알 수 없습니다."
 }
};
 for(const [id,topic,fixed,refs] of expected){
  if(!annualExpected[id])continue;
  const s=report.sections.find(z=>z.id===id),original=r.report.sections.find(z=>z.id===id),i=s.bodyTopics.indexOf(topic);
  assert.equal(s.body[i],fixed.text);assert.equal(s.bodyLabels[i],fixed.label);assert.equal(s.evidence[i],original.evidence[i]);assert.deepEqual(usedPaths(s,topic),refs);
  const v=window.REPORT_READER_EXPORT.annualRepeatFamilyProjection(s,report,gate);
  assert.deepEqual(JSON.parse(JSON.stringify(v)),{index:i,...annualExpected[id]});
 }
 for(const output of [target.innerHTML,window.REPORT_READER_EXPORT.build(report)]){
  assert(output.includes('8개 장 · 세부 풀이 13개'));
  for(const [id,topic,fixed] of expected){
   if(id==='relationship'&&topic==='conflict'){
    assert(!output.includes(fixed.text));assert(output.includes(projected.label));
    for(const paragraph of clashReaderParagraphs)assert(output.includes(paragraph));
   }else if(annualExpected[id]){
    const v=annualExpected[id],html=window.REPORT_READER_EXPORT.readerParagraphHtml(v.text,v.label,true);
    assert.equal(output.split(html).length-1,1);assert(!output.includes(fixed.text));
    assert(output.includes('<h3 class="report-chapter-subtitle">'+v.subtitle+'</h3>'));assert(output.includes(v.keyJudgment));
   }else assert(output.includes(fixed.text));
  }
 }
 assert.equal(JSON.stringify(report),archiveSnapshot);
 console.log('PASS fourth normal authored full report: 8 chapters/13 delivered of 19; three new distinct source topics retained, owner 200/other 403, client/UI/export render, provider 0; sale HOLD');
})().catch(e=>{console.error(e);process.exitCode=1});
