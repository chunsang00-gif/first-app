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
 assert(r.report.finalJudgment.body[0].includes('적금을 계속 납입할 경우')&&r.report.finalJudgment.body[0].includes('대출을 먼저 상환할 경우')&&r.report.finalJudgment.body[0].includes('세후 이자')&&r.report.finalJudgment.body[0].includes('중도상환 수수료')&&r.report.finalJudgment.body[0].includes('생활비·비상금'));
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
 for(const output of [target.innerHTML,window.REPORT_READER_EXPORT.build(report)]){
  assert(output.includes('7개 장 · 세부 풀이 14개'));assert(output.includes(expression.text));
  const revised={"N":["입력하신 ENTP에서 N은 새 정보를 읽을 때 서로 다른 자료가 어떻게 연결되는지, 어떤 해석이 가능한지부터 생각하는 쪽을 뜻합니다.","처음 가는 장소의 안내문에 건물 이름과 버스 정류장 정보가 따로 나와 있다고 해봅시다. 두 정보를 연결해 보면 몇 가지 길을 떠올릴 수 있습니다. 하지만 실제로 그 길을 이용하려면 지도에서 걸어갈 수 있는 길이 있는지, 지금 열려 있는 출입구가 어디인지 따로 확인해야 합니다. 길을 떠올리는 것과 실제로 갈 수 있는지는 별개의 문제입니다.","입력하신 유형만으로 실제로 길을 얼마나 잘 찾는지, 정보를 얼마나 정확하게 판단하는지는 알 수 없습니다."],"T":["입력하신 ENTP에서 T는 판단할 때 앞뒤가 맞는지, 같은 원칙을 적용할 수 있는지부터 살피는 쪽을 뜻합니다.","모임에서 두 사람의 제안서를 받아 하나를 고른다고 해봅시다. 제출된 자료를 살펴보고 두 제안이 모두 충족해야 할 조건을 먼저 정할 수 있습니다. 한쪽에만 예외를 두려면 다른 쪽에도 그 예외를 적용할 수 있는지 따져 봐야 합니다. 다만 자료가 충분하지 않다면 같은 기준을 적용해도 어느 제안이 더 적합한지는 아직 알 수 없습니다.","이 유형만으로 다른 사람보다 판단을 더 잘하는지, 공감 능력이나 지능이 어느 정도인지는 알 수 없습니다."]};
  Object.assign(revised,{"E": ["입력하신 ENTP에서 E는 다른 사람과 이야기하거나 활동을 함께하면서 생각을 정리하는 쪽을 선호한다는 뜻입니다.", "친구들과 같은 책을 읽고 모인다고 해봅시다. 처음부터 의견을 완성해 가기보다 서로 인상 깊었던 부분을 이야기하는 중에 궁금한 점이나 다른 해석을 발견할 수 있습니다. 하지만 대화에서 떠오른 생각을 모두 결론으로 삼기보다 필요한 내용은 책을 다시 읽으며 확인할 수 있습니다.", "이 설명은 대화를 시작하는 방식의 차이를 다룹니다. 실제 말수나 사람을 사귀는 능력에 대한 평가는 아닙니다."], "P": ["입력하신 ENTP에서 P는 새 정보가 들어올 때 계획을 바꿀 수 있도록 결정의 여지를 남겨 두는 쪽을 선호한다는 뜻입니다.", "친구와 주말에 전시를 보기로 했지만 아직 장소가 확정되지 않았다고 해봅시다. 이동 순서를 미리 확정하지 않으면 장소 공지에 맞춰 일정을 조정하기 쉽습니다. 다만 예매 마감처럼 기다리면 선택 자체가 사라지는 일은 먼저 정해야 합니다. 바꿀 수 있는 일정과 결정해야 할 시점을 나누는 것이 도움이 됩니다.", "일정을 정하는 방식에 관한 선호이며, 일을 미루거나 마감을 어긴다는 뜻은 아닙니다."]});
  for(const [i,code] of [[1,'N'],[2,'T'],[3,'E'],[4,'P']]){
   assert(output.includes(revised[code].join('<br><br>')),'reviewed reader display missing '+code);
   assert(!output.includes(mbti.body[i]),'old text leaked into visible reader '+code);
   const rawSection=report.sections.find(s=>s.id==='mbti_contradiction');
   assert.equal(rawSection.body[i],mbti.body[i]);
   assert.equal(rawSection.evidence[i],mbti.evidence[i]);
  }
  // Only the exact Q1 money context now changes the visible agreement
  // companion. Preserve and verify the original archived body/evidence.
  const rawSection=report.sections.find(s=>s.id==='mbti_contradiction'),context=require('./report-native-mbti-money-context-view').project(rawSection,report);
  assert(context);assert.equal(context.title,'함께 쓰는 돈이라면 누구와 상의할까');
  assert.equal(context.keyJudgment,'돈을 비교하는 관점과 함께 부담하기로 한 비용은 따로 살펴볼 수 있습니다.');
  assert.equal(context.projection.index,0);assert.equal(context.projection.label,'돈을 비교하는 선호와 함께 정한 몫');
  assert.equal(rawSection.body[0],mbti.body[0]);assert.equal(rawSection.evidence[0],mbti.evidence[0]);
  const paragraphs=context.projection.text.split('\n\n');assert.equal(paragraphs.length,3);
  assert(paragraphs[0].startsWith('적금을 유지할지 대출을 상환할지 고민이라고 하셨지요. 입력하신 ENTP의 N과 T는'));
  assert(output.includes('<h3 class="report-chapter-subtitle">'+context.title+'</h3>'));
  assert(output.includes(context.keyJudgment));assert(output.includes('<strong>'+context.projection.label+'</strong><br><br>'+paragraphs.join('<br><br>')));
  assert(!output.includes(mbti.body[0]),'old comparison leaked into projected reader');
 }
 assert.equal(JSON.stringify(report),storedBefore,'stored report mutated during presentation');
 console.log('PASS eighth normal authored full report: 7 chapters/14 delivered of 18; expression and standalone N/T retained, owner 200/other 403, client/UI/export render, provider 0; sale HOLD');
})().catch(e=>{console.error(e);process.exitCode=1});
