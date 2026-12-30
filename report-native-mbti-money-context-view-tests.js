'use strict';
// Exact native agreement + exact existing savings/loan proof, no new topic.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('./report-native-mbti-money-context-view');
const window={document:{}};
for(const file of ['report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),{window},{filename:file});
const B=window.REPORT_NATIVE_MBTI_MONEY_CONTEXT_VIEW;
const names=['money','money00','money64','money90','money94entp','pressure','stress86','work62'];
(async()=>{
 let negative=0,archived=0;const matched=[];
 for(const name of names){
  const run=await require('./qa-authored-'+name+'-full-rehearsal').rehearse(),r=run.result.report,s=r.sections.find(x=>x.id==='mbti_contradiction'),snapshot=JSON.stringify(r),expect=['money','money94entp'].includes(name),proof=D.project(s,r);
  A.equal(run.result.status,'ready');A.equal(run.actualModelCalls,0);
  A.equal(!!proof,expect,name);A.equal(JSON.stringify(B.project(s,r)),JSON.stringify(proof));
  if(expect){
   A.equal(proof.projection.index,0);A(proof.projection.text.includes(r.meta.mbti));A(proof.projection.text.includes('함께 쓰는 돈이 없다면 이 예가 적용되는 상황은 아닙니다.'));
   matched.push(name);
   const money=r=>r.sections.find(x=>x.id==='money'),scope=r=>r.meta.deliveryContract.chapters.find(x=>x.id==='money');
   const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),H=require('./report-native-buyer-spending');
   const p=F.build(require('./qa-authored-'+name+'-full-rehearsal').INPUT,2027),ids=['money'];
   const q={stage:'body',facts:p,requestedSections:ids,paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(ids,p.person.mbti),editorialBlueprint:{money:G.preflight(p).money}}};
   const c=W.compile(q),task=c.task.chapters.money.topics.spending,prior=H.buildPrior(p,task,c.source),current=H.build(p,task,c.source);
   A(prior&&current);A.notEqual(prior.text,current.text);A.equal(current.text,money(r).body[1]);A.deepEqual({...prior,text:current.text},current);
   const old=structuredClone(r);money(old).body[1]=prior.text;
   const historicSummary={"money":{"body":["앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다."},"money94entp":{"body":["앞선 수입 풀이에서는 결과물을 완성해도 다음 일을 계속하려면 반복되는 비용을 마련해야 한다는 관계를 살폈습니다. 실제로 그런 일을 하고 있다면 지금 남겨 둘 현금을 정할 때 다음 작업에 계속 들어갈 교통비나 소모품 비용도 따로 잡아 두는 편이 좋습니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다."}}[name];
   A.notDeepEqual(r.finalJudgment.body,historicSummary.body);A.notEqual(r.finalJudgment.closingQuestion,historicSummary.closingQuestion);
   Object.assign(old.finalJudgment,historicSummary);
   // Source version and complete summary version must agree. Cross-mixes
   // are rejected independently, including either direction of body/closing.
   for(const mix of [z=>{money(z).body[1]=prior.text;},z=>Object.assign(z.finalJudgment,historicSummary),z=>{z.finalJudgment.body=historicSummary.body;},z=>{z.finalJudgment.closingQuestion=historicSummary.closingQuestion;},z=>{money(z).body[1]=prior.text;z.finalJudgment.body=historicSummary.body;},z=>{money(z).body[1]=prior.text;z.finalJudgment.closingQuestion=historicSummary.closingQuestion;}]){
    const z=structuredClone(r);mix(z);const y=z.sections.find(z=>z.id==='mbti_contradiction');A.equal(D.project(y,z),null);A.equal(B.project(y,z),null);negative++;
   }
   const archiveView=D.project(old.sections.find(x=>x.id==='mbti_contradiction'),old),phrases={
    ISFP:['입력하신 ISFP의 S와 F는 구체적인 사실과 사람에게 미칠 영향을 먼저 살피는 선호를 뜻합니다.','입력하신 ISFP는 실제 조건을 먼저 확인하고, 결정이 다른 사람에게 미칠 영향도 고려하는 방식을 선호한다는 뜻입니다.'],
    ENTP:['입력하신 ENTP의 N과 T는 정보 사이의 연결과 같은 판단 기준을 먼저 살피는 선호를 뜻합니다.','입력하신 ENTP는 여러 가능성을 연결해 떠올리고, 같은 기준으로 비교하는 방식을 선호한다는 뜻입니다.']
   }[r.meta.mbti];
   A.equal(archiveView.keyJudgment,'돈을 비교하는 관점과 함께 부담하기로 한 비용은 따로 살펴볼 수 있습니다.');
   A.equal(archiveView.projection.label,'돈을 비교하는 선호와 함께 정한 몫');
   A.equal(proof.keyJudgment,'내 돈을 비교하는 기준과 함께 내기로 한 비용은 별개의 문제입니다.');
   A.equal(proof.projection.label,'내가 비교할 돈과 함께 쓰기로 한 돈');
   A.equal(archiveView.projection.text.split(phrases[0]).length,2);
   A.equal(proof.projection.text,archiveView.projection.text.replace(...phrases));
   A.deepEqual({...proof,keyJudgment:archiveView.keyJudgment,projection:{...proof.projection,label:archiveView.projection.label,text:archiveView.projection.text}},archiveView);
   A.equal(JSON.stringify(B.project(old.sections.find(x=>x.id==='mbti_contradiction'),old)),JSON.stringify(archiveView));archived++;
   const edits=[
    (r,s)=>r.meta.readerDecision='대출을 상환할지 적금을 유지할지 고민입니다.',
    (r,s)=>r.meta.chart.hour='甲子',(r,s)=>r.meta.mbti='INTP',(r,s)=>r.meta.targetYear=2026,
    (r,s)=>s.title+='!',(r,s)=>s.keyJudgment+='!',(r,s)=>s.body[0]+='!',(r,s)=>s.bodyLabels[0]+='!',(r,s)=>s.evidence[0]+='!',
    (r,s)=>money(r).body[1]+='!',(r,s)=>money(r).bodyLabels[1]+='!',(r,s)=>money(r).evidence[1]+='!',
    (r,s)=>money(r).evidence[1]=money(r).evidence[1].replace('natal.hour.hidden.己','natal.day.hidden.己'),
    (r,s)=>scope(r).allowedTopicIds.push('risk'),(r,s)=>scope(r).deliveredTopicIds.reverse(),(r,s)=>money(r).bodyTopics.reverse(),
    (r,s)=>r.finalJudgment.body[0]+='!',(r,s)=>r.finalJudgment.closingQuestion+='!',
    (r,s)=>r.meta.deliveryContract.saleApproved=true,
    (r,s)=>r.sections.push(structuredClone(money(r)))
   ];
   for(const mutate of edits){const x=structuredClone(r),y=x.sections.find(x=>x.id==='mbti_contradiction');mutate(x,y);A.equal(D.project(y,x),null,name+' '+mutate);A.equal(B.project(y,x),null);negative++;}
  }
  A.equal(JSON.stringify(r),snapshot);
 }
 A.deepEqual(matched,['money','money94entp']);A.equal(negative,52);A.equal(archived,2);
 console.log(JSON.stringify({status:'pass',actualRehearsals:8,matched,negative,archived,actualModelCalls:0,additionalPaidTopicCount:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
