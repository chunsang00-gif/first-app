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
 require('./qa-native-domain-overlap-proof').assertCareerHeader(packet,x,'기존 지침과 완성된 결과물','정인|식신');
 assert(r.qa.warnings.every(w=>w.startsWith('cross-chapter motif review (logic-and-proof)')));assert.equal(x.mockedProviderAttempts,6);
 assert.equal(x.checkpoints.length,5);assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 assert.equal(x.providerGenerated,false);assert.equal(x.saleApproved,false);
 assert.equal(r.qa.releaseGate.releaseVerdict,'not-approved');
 const contract=r.report.meta.deliveryContract;
 assert.equal(contract.actualChapterCount,7);assert.equal(contract.actualTopicCount,14);assert.equal(contract.evidenceEligibleTopicUpperBound,18);
 assert.deepEqual(r.report.finalJudgment,x.authoredSummary);
 const kst=x.requests.find(q=>q.stage==='synthesis').nativeKstSynthesis;
 assert(kst?.kstHeadlines);assert.equal(r.report.cover.headline,kst.kstHeadlines.coverHeadline);
 assert.equal(r.report.finalJudgment.headline,kst.kstHeadlines.finalHeadline);
 assert.equal(r.report.cover.description,kst.coverDescription);
 assert.deepEqual(r.report.finalJudgment.body,kst.body);
 assert.equal(r.report.finalJudgment.closingQuestion,kst.closingQuestion);
 assert.equal(x.requests[0].buyerQuestionInWire,false);
 assert.deepEqual(x.requests[0].buyerQuestionChapters,[]);assert.equal(x.requests[1].buyerQuestionInWire,false);
 const moneyWire=x.requests.find(a=>a.chapters.includes('money'));assert(moneyWire.buyerQuestionInWire);assert.deepEqual(moneyWire.buyerQuestionChapters,['money']);
 const money=r.report.sections.find(s=>s.id==='money');
 assert.deepEqual(usedPaths(money,'spending'),['natal.year.hidden.戊','natal.hour.hidden.己']);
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
 const rel=x.requests.find(a=>a.chapters.includes('relationship')),expression=require('./qa-native-domain-overlap-proof').expressionProof(packet,rel.expressionTask);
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
 const report=await reopen(r),storedBefore=JSON.stringify(report);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const c={window,document,console,requestAnimationFrame:f=>f()};
 for(const file of ['report-validator.js','report-renderer.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
 const gate=window.REPORT_RENDERER.render(report,target);assert(gate.pass,JSON.stringify(gate.errors));
 assert.equal(gate.scopeVerification,'verified-delivery-contract');
 const reopenedRelationship=report.sections.find(s=>s.id==='relationship');
 assert.equal(reopenedRelationship.body[j],expression.text);assert.equal(reopenedRelationship.bodyLabels[j],expression.label);assert.equal(reopenedRelationship.evidence[j],section.evidence[j]);
 const expectedExpression=[
  '내가 원하는 것을 말하는 일과 함께 결정하는 방식을 바꿔 달라고 부탁하는 일은 다릅니다. 전통 사주에서는 두 가지 모두 뜻을 표현하는 것으로 읽지만, 어느 쪽이 다른 쪽을 돕거나 막는다고 보지는 않습니다.',
  '예를 들어 가족 단체 대화방에서 식사 약속을 잡는다고 해 볼까요. “이번에는 집 근처에서 식사하면 좋겠어요”는 내가 원하는 내용을 전한 말입니다. 반면 “날짜를 정하기 전에 각자 가능한 시간을 먼저 확인했으면 좋겠어요”는 약속을 정하는 방식을 바꿔 달라는 부탁입니다.',
  '원하는 장소만 말하면 약속을 어떻게 정할지에 관한 부탁이 빠질 수 있습니다. 반대로 날짜를 정하는 방법만 바꾸자고 하면 어디에서 만나고 싶은지 알 수 없습니다.',
  '실제 말투나 상대의 반응, 관계의 변화는 이 풀이만으로 알 수 없습니다.'
 ].join('\n\n');
 const expressionView=window.REPORT_READER_EXPORT.relationshipExpressionFamilyProjection(reopenedRelationship,report,gate);
 assert(expressionView);assert.equal(expressionView.index,j);assert.equal(expressionView.label,'내 의견을 전할 때 빠지기 쉬운 것');assert.equal(expressionView.text,expectedExpression);
 for(const output of [target.innerHTML,window.REPORT_READER_EXPORT.build(report)]){
  assert(output.includes('7개 장 · 세부 풀이 14개'));
  const html=window.REPORT_READER_EXPORT.readerParagraphHtml(expectedExpression,expressionView.label,true);
  assert.equal(output.split(html).length-1,1);assert(!output.includes(expression.text));
  const revised={"N": ["정보 사이의 연결 살피기", "새 정보를 받아들일 때 서로 어떻게 연결되고 어떤 가능성이 있는지를 먼저 떠올리는 방식을 선호한다는 뜻입니다. 여러 가능성을 생각하더라도 확인된 정보와 아직 가정인 부분을 나눠 볼 수 있습니다. 실제 창의력이나 판단의 정확성을 측정한 것은 아닙니다."], "T": ["같은 기준으로 선택하기", "선택할 때 앞뒤가 맞는지, 같은 기준으로 비교할 수 있는지를 먼저 살피는 방식을 선호한다는 뜻입니다. 상황이 다르면 어느 경우에 예외를 둘 수 있는지도 따져볼 수 있습니다. 실제 지능이나 공감 능력, 판단의 우열을 평가한 것은 아닙니다."], "E": ["이야기를 나누며 생각 정리하기", "다른 사람과 대화하거나 같이 활동하면서 생각을 정리하는 편을 선호한다는 뜻입니다. 대화 중 새 질문이나 관점을 발견할 수도 있습니다. 실제 말수나 사회성을 평가한 것은 아닙니다."], "P": ["새 상황에 맞춰 바꿀 여유", "새로운 정보가 들어올 때 계획을 바꿀 여지를 남겨 두는 쪽을 선호한다는 뜻입니다. 바꿀 수 있는 일정과 기다리면 선택할 기회가 사라지는 일을 나눠 생각할 수 있습니다. 일을 미루거나 마감을 어기는 사람이라는 뜻은 아닙니다."]};
  const notice='아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.';
  assert.equal(require('./report-native-mbti-header-view').verified(report.sections.find(s=>s.id==='mbti_contradiction'),report),true);
  assert.equal(output.split(notice).length-1,1);
  for(const [i,code] of [[1,'N'],[2,'T'],[3,'E'],[4,'P']]){
   const [label,text]=revised[code],paragraphs=i===1?[notice,text]:[text];
   assert(output.includes('<strong>'+label+'</strong><br><br>'+paragraphs.join('<br><br>')),'reviewed reader display missing '+code);
   assert(!output.includes(mbti.body[i]),'old text leaked into visible reader '+code);
   const rawSection=report.sections.find(s=>s.id==='mbti_contradiction');
   assert.equal(rawSection.body[i],mbti.body[i]);
   assert.equal(rawSection.evidence[i],mbti.evidence[i]);
  }
  // Only the exact Q1 money context now changes the visible agreement
  // companion. Preserve and verify the original archived body/evidence.
  const rawSection=report.sections.find(s=>s.id==='mbti_contradiction'),context=require('./report-native-mbti-money-context-view').project(rawSection,report);
  assert(context);assert.equal(context.title,'함께 쓰는 돈이라면 누구와 상의할까');
  assert.equal(context.keyJudgment,'내 돈을 비교하는 기준과 함께 내기로 한 비용은 별개의 문제입니다.');
  assert.equal(context.projection.index,0);assert.equal(context.projection.label,'내가 비교할 돈과 함께 쓰기로 한 돈');
  assert.equal(rawSection.body[0],mbti.body[0]);assert.equal(rawSection.evidence[0],mbti.evidence[0]);
  const paragraphs=context.projection.text.split('\n\n');assert.equal(paragraphs.length,3);
  assert(paragraphs[0].startsWith('적금을 유지할지 대출을 상환할지 고민이라고 하셨지요. 입력하신 ENTP는 여러 가능성을 연결해 떠올리고, 같은 기준으로 비교하는 방식을 선호한다는 뜻입니다.'));
  assert(output.includes('<h3 class="report-chapter-subtitle">'+context.title+'</h3>'));
  assert(output.includes(context.keyJudgment));assert(output.includes('<strong>'+context.projection.label+'</strong><br><br>'+paragraphs.join('<br><br>')));
  assert(!output.includes(mbti.body[0]),'old comparison leaked into projected reader');
 }
 assert.equal(JSON.stringify(report),storedBefore,'stored report mutated during presentation');
 console.log('PASS eighth normal authored full report: 7 chapters/14 delivered of 18; expression and standalone N/T retained, owner 200/other 403, client/UI/export render, provider 0; sale HOLD');
})().catch(e=>{console.error(e);process.exitCode=1});
