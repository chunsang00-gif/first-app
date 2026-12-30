'use strict';
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,recap=require('./report-native-buyer-earning-recap'),synth=require('./report-paid-native-buyer-synthesis'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight');
const isfp='앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다.';
const entp='앞선 수입 풀이에서는 결과물을 완성해도 다음 일을 계속하려면 반복되는 비용을 마련해야 한다는 관계를 살폈습니다. 실제로 그런 일을 하고 있다면 지금 남겨 둘 현금을 정할 때 다음 작업에 계속 들어갈 교통비나 소모품 비용도 따로 잡아 두는 편이 좋습니다.';
let negative=0;
async function baseline(run){assert.equal(process.env.NODE_ENV,'test');const old=recap.qualify;recap.qualify=()=>null;try{return await run();}finally{recap.qualify=old;}}
async function compare(run,intro){
 const a=await baseline(run),b=await run(),expected=structuredClone(a.result.report);
 assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready',JSON.stringify(b.result.qa));
 const lead=intro===isfp?'새 거래를 준비하고 계신다면, 첫 거래에 필요한 자금과 재료비를 따로 고려할 필요가 있습니다.':'결과물을 만들어 대가를 받는 일을 하고 계신다면, 다음 작업에 들 교통비나 소모품 비용도 남겨 둘 돈에 포함해 생각할 수 있습니다.';
 const save='적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요.';
 const loan='대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요.';
 const reverse=b.result.report.meta.readerDecision===require('./report-money-spending-reader-v2').Q2;
 const tail='내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다.';
 const close='실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.';
 assert.deepEqual(b.result.report.finalJudgment.body,[lead+' '+(reverse?loan+' '+save:save+' '+loan)+' '+tail]);
 assert.equal(b.result.report.finalJudgment.closingQuestion,close);
 expected.finalJudgment.body=b.result.report.finalJudgment.body;expected.finalJudgment.closingQuestion=close;
 assert.deepEqual(expected,b.result.report);assert.deepEqual(a.checkpoints,b.checkpoints);assert.deepEqual(a.result.qa,b.result.qa);assert.deepEqual(a.result.coverage,b.result.coverage);
 assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);
 if(b.requests.some(x=>x.q?.stage==='synthesis')){
  const z=b.requests.find(x=>x.q.stage==='synthesis'),q=z.q,c=z.p.task.sourceOwnedBuyerSynthesis,x=c.earningRecap;
  assert(x);assert.deepEqual(x,recap.build(q,c));assert.equal(x.additionalPaidTopic,false);assert.equal(x.actualPlanObserved,false);
  assert.deepEqual(z.s.properties.finalJudgment.properties.body.enum,[b.result.report.finalJudgment.body]);
  assert.deepEqual(z.s.properties.finalJudgment.properties.closingQuestion.enum,[close]);
  // Exact historical native spending remains eligible for its original
  // summary (no new short recap derived from the historical body).
  const archived=structuredClone(q),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),prior=W.compile({stage:'body',facts:q.facts,requestedSections:['money'],analysisGuidance:{editorialBlueprint:{money:G.preflight(q.facts).money}}}),historical=require('./report-native-buyer-spending').buildPrior(q.facts,prior.task.chapters.money.topics.spending,prior.source),ms=archived.completedReport.sections.find(s=>s.id==='money');
  ms.body[ms.bodyTopics.indexOf('spending')]=historical.text;
  const old=synth.build(archived);assert.deepEqual(old.body,[intro+' '+a.result.report.finalJudgment.body[0]]);assert.equal(old.closingQuestion,a.result.report.finalJudgment.closingQuestion);
  ms.body[ms.bodyTopics.indexOf('spending')]+=' 변조';assert.throws(()=>synth.build(archived));negative++;
  const badClosing=structuredClone(z.raw);badClosing.finalJudgment.closingQuestion=a.result.report.finalJudgment.closingQuestion;assert.throws(()=>decoder.decode(badClosing,q));negative++;
  for(const edit of [s=>s.body[s.bodyTopics.indexOf('earning')]+='변조',s=>s.bodyLabels[s.bodyTopics.indexOf('earning')]+='변조',s=>s.evidence[s.evidence.findIndex(e=>e.startsWith('earning: '))]+='변조',s=>s.evidence.push(s.evidence.find(e=>e.startsWith('earning: ')))]){
   const bad=structuredClone(q);edit(bad.completedReport.sections.find(s=>s.id==='money'));assert.equal(recap.qualify(bad,c),null);assert.equal(synth.build(bad)?.earningRecap,undefined);assert(preflight.inspect(bad,z.p,z.s).length);negative++;
  }
  const bad=structuredClone(q);bad.factBindings??=require('./report-fact-bindings').build(bad.facts);bad.factBindings.find(v=>v.id===x.earningSourceRefs[0]).tenGod='변조';assert.equal(recap.qualify(bad,c),null);assert(preflight.inspect(bad,z.p,z.s).length);negative++;
  for(const edit of [r=>r.finalJudgment.body[0]+='변조',r=>r.finalJudgment.body=a.result.report.finalJudgment.body,r=>r.finalJudgment.body.push('변조')]){
   const raw=structuredClone(z.raw);edit(raw);assert.throws(()=>decoder.decode(raw,q));negative++;
  }
  for(const edit of [r=>r.task.sourceOwnedBuyerSynthesis.earningRecap.earningSourceRefs.reverse(),r=>r.task.sourceOwnedBuyerSynthesis.earningRecap.intro+='변조',r=>r.source[x.earningSourceRefs[0]].tenGod='변조',r=>delete r.task.sourceOwnedBuyerSynthesis.earningRecap]){
   const forged=structuredClone(z.p);edit(forged);assert(preflight.inspect(q,forged,z.s).length);negative++;
  }
  const schema=structuredClone(z.s);delete schema.properties.finalJudgment.properties.body.enum;assert(preflight.inspect(q,z.p,schema).length);negative++;
 }
 return b;
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');
 const m=require('./qa-normal-native-mbti-comparison-rehearsal');
 for(const kst of [false,true])for(const rev of [false,true]){
  const b=await compare(()=>m.run(rev,kst,false),isfp);
  if(!rev){const resumed=await m.run(rev,kst,false,b.checkpoints);assert.deepEqual(resumed.result,b.result);assert.equal(resumed.requests.length,1);}
 }
 const entpFixture=require('./qa-authored-money94entp-full-rehearsal');await compare(()=>entpFixture.rehearse(),entp);
 console.log(JSON.stringify({comparisons:5,ordinaryReports:10,changedSynthesisFields:2,negative,resumed:2,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
