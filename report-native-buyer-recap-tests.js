'use strict';
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,{run}=require('./qa-normal-native-annual-rehearsal'),recap=require('./report-native-buyer-recap'),synth=require('./report-paid-native-buyer-synthesis'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),{compile}=require('./qa-normal-spending-summary-rehearsal');
const strengths=['새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다.'];
const watchouts=['함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.'];
async function baseline(reverse,kst){
 assert.equal(process.env.NODE_ENV,'test');const old=recap.qualify;recap.qualify=()=>null;
 try{return await run(reverse,kst,false);}finally{recap.qualify=old;}
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');
 let comparisons=0,negative=0;
 for(const kst of [false,true])for(const reverse of [false,true]){
  const a=await baseline(reverse,kst),b=await run(reverse,kst,false),expected=structuredClone(a.result.report);
  for(const x of [a,b]){assert.equal(x.result.status,'ready',JSON.stringify(x.result.qa));assert.equal(x.requests.length,6);assert.equal(x.checkpoints.length,5);assert.equal(x.network,0);}
  assert.deepEqual(b.result.report.finalJudgment.strengths,strengths);assert.deepEqual(b.result.report.finalJudgment.watchouts,watchouts);
  for(const field of ['strengths','watchouts']){assert(!eq(expected.finalJudgment[field],b.result.report.finalJudgment[field]));expected.finalJudgment[field]=b.result.report.finalJudgment[field];}
  assert.deepEqual(expected,b.result.report);assert.deepEqual(a.checkpoints,b.checkpoints);assert.deepEqual(a.result.qa,b.result.qa);assert.deepEqual(a.result.coverage,b.result.coverage);
  assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);
  const request=b.requests.find(x=>x.q.stage==='synthesis'),q=request.q,c=request.p.task.sourceOwnedBuyerSynthesis;
  assert(c.recap);assert.deepEqual(c.recap,recap.build(q,c));assert.equal(c.recap.additionalPaidTopic,false);
  assert.deepEqual(request.s.properties.finalJudgment.properties.strengths.enum,[strengths]);assert.deepEqual(request.s.properties.finalJudgment.properties.watchouts.enum,[watchouts]);
  for(const mutate of [r=>r.finalJudgment.strengths.push('변조'),r=>r.finalJudgment.watchouts=['변조'],r=>r.finalJudgment.strengths=[],r=>r.finalJudgment.watchouts.push('변조')]){
   const bad=structuredClone(request.raw);mutate(bad);assert.throws(()=>decoder.decode(bad,q));negative++;
  }
  for(const [id,topic] of [['career','workstyle'],['relationship','closeness']]){
   for(const mutate of [s=>s.body[s.bodyTopics.indexOf(topic)]+='변조',s=>s.bodyLabels[s.bodyTopics.indexOf(topic)]+='변조',s=>s.evidence[s.evidence.findIndex(x=>x.startsWith(topic+': '))]+='변조',s=>s.evidence.push(s.evidence.find(x=>x.startsWith(topic+': '))),s=>s.keyJudgment+='변조']){
    const bad=structuredClone(q);mutate(bad.completedReport.sections.find(x=>x.id===id));
    assert.throws(()=>recap.build(bad,c));assert.equal(recap.qualify(bad,c),null);
    assert.equal(synth.build(bad)?.recap,undefined);assert(preflight.inspect(bad,request.p,request.s).length);negative++;
   }
  }
  for(const id of ['career','relationship']){
   const bad=structuredClone(q);bad.completedReport.sections=bad.completedReport.sections.filter(s=>s.id!==id);
   assert.equal(recap.qualify(bad,c),null);assert.equal(synth.build(bad)?.recap,undefined);negative++;
  }
  for(const mutate of [
   x=>x.task.sourceOwnedBuyerSynthesis.recap.strengths.push('변조'),
   x=>x.task.sourceOwnedBuyerSynthesis.recap.relationshipSourceRefs.reverse(),
   x=>delete x.task.sourceOwnedBuyerSynthesis.recap,
   x=>x.source[c.recap.careerSourceRefs[0]].tenGod='변조',
   x=>x.source[c.recap.relationshipSourceRefs[0]].tenGod='변조']){
   const bad=structuredClone(request.p);mutate(bad);assert(preflight.inspect(q,bad,request.s).length);negative++;
  }
  for(const mutate of [x=>delete x.properties.finalJudgment.properties.strengths.enum,x=>x.properties.finalJudgment.properties.watchouts.enum=[['변조']]]){
   const bad=structuredClone(request.s);mutate(bad);assert(preflight.inspect(q,request.p,bad).length);negative++;
  }
  const badBinding=structuredClone(q);badBinding.factBindings??=require('./report-fact-bindings').build(badBinding.facts);const row=badBinding.factBindings.find(x=>x.id===c.recap.relationshipSourceRefs[0]);assert(row);row.tenGod='변조';
  assert.equal(recap.qualify(badBinding,c),null);assert(preflight.inspect(badBinding,request.p,request.s).length);negative++;
  if(!reverse){
   const resumed=await run(reverse,kst,false,b.checkpoints);
   assert.deepEqual(resumed.result,b.result);assert.equal(resumed.requests.length,1);assert.equal(resumed.network,0);
   await require('./report-native-fixed-normal-tests').reopen([a.result,b.result]);
  }
  comparisons++;
 }
 console.log(JSON.stringify({ordinaryReports:comparisons*2,comparisons,changedSynthesisFields:2,negative,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
