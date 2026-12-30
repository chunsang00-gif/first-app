'use strict';
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,recap=require('./report-native-buyer-earning-recap'),synth=require('./report-paid-native-buyer-synthesis'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight');
const isfp='앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다.';
const entp='앞선 수입 풀이에서는 결과물을 완성해도 다음 일을 계속하려면 반복되는 비용을 마련해야 한다는 관계를 살폈습니다. 실제로 그런 일을 하고 있다면 지금 남겨 둘 현금을 정할 때 다음 작업에 계속 들어갈 교통비나 소모품 비용도 따로 잡아 두는 편이 좋습니다.';
let negative=0;
async function baseline(run){assert.equal(process.env.NODE_ENV,'test');const old=recap.qualify;recap.qualify=()=>null;try{return await run();}finally{recap.qualify=old;}}
async function compare(run,intro){
 const a=await baseline(run),b=await run(),expected=structuredClone(a.result.report);
 assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready',JSON.stringify(b.result.qa));
 assert.deepEqual(b.result.report.finalJudgment.body,[intro+' '+a.result.report.finalJudgment.body[0]]);
 expected.finalJudgment.body=b.result.report.finalJudgment.body;
 assert.deepEqual(expected,b.result.report);assert.deepEqual(a.checkpoints,b.checkpoints);assert.deepEqual(a.result.qa,b.result.qa);assert.deepEqual(a.result.coverage,b.result.coverage);
 assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);
 if(b.requests.some(x=>x.q?.stage==='synthesis')){
  const z=b.requests.find(x=>x.q.stage==='synthesis'),q=z.q,c=z.p.task.sourceOwnedBuyerSynthesis,x=c.earningRecap;
  assert(x);assert.deepEqual(x,recap.build(q,c));assert.equal(x.additionalPaidTopic,false);assert.equal(x.actualPlanObserved,false);
  assert.deepEqual(z.s.properties.finalJudgment.properties.body.enum,[b.result.report.finalJudgment.body]);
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
 console.log(JSON.stringify({comparisons:5,ordinaryReports:10,changedSynthesisFields:1,negative,resumed:2,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
