'use strict';
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const run=require('./qa-normal-native-mbti-comparison-rehearsal').run;
const options={paidWholeNatalContext:true,enforceBuyerRoute:true};
(async()=>{
 let neg=0,calls=0,reads=0;
 const poison=new Proxy({},{get(){reads++;throw Error('unexpected input access')}});
 for(const opt of [
  {paidNativeMbtiComparisonReader:false},{paidNativeMbtiComparisonReader:undefined},
  {paidNativeMbtiComparisonReader:true},Object.create({paidNativeMbtiComparisonReader:true}),
  Object.defineProperty({},'paidNativeMbtiComparisonReader',{get(){throw Error('getter must not run')}})
 ]){
  await assert.rejects(generate(poison,()=>{calls++},()=>{calls++},()=>{calls++},poison,opt),/NATIVE_MBTI_COMPARISON_WRITER_NOT_GENERATION_OPTION/);neg++;
 }
 assert.equal(reads,0);assert.equal(calls,0);
 for(const reverse of [false,true]){
  const result=await run(reverse,false,false);
  assert.equal(result.result.status,'ready');
  assert.equal(result.network,0);assert.equal(result.requests.length,6);
  const flagged=result.requests.filter(x=>Object.hasOwn(x.q,'paidNativeMbtiComparisonReader'));
  assert.equal(flagged.length,1);assert.deepEqual(flagged[0].q.requestedSections,['mbti_contradiction']);
  assert.equal(flagged[0].q.paidNativeMbtiComparisonReader,true);
  const resumed=await run(reverse,false,false,result.checkpoints);
  assert.equal(resumed.requests.length,1);assert.deepEqual(resumed.result,result.result);
  for(const mutate of [
   s=>s.body[s.bodyTopics.indexOf('agreement')]+=' 다른 문장',
   s=>s.bodyLabels[s.bodyTopics.indexOf('agreement')]+=' 다른 제목',
   s=>{const i=s.evidence.findIndex(x=>x.startsWith('agreement: '));s.evidence[i]+=' 다른 한계';},
   s=>s.evidence.push(s.evidence.find(x=>x.startsWith('agreement: ')))
  ]){
   const bad=structuredClone(result.checkpoints);mutate(bad.flatMap(b=>b.sections).find(s=>s.id==='mbti_contradiction'));
   let billable=0;
   await assert.rejects(generate(result.input,()=>{billable++;throw Error('unexpected provider')},()=>{},()=>{},bad,options),/NATIVE_MBTI_COMPARISON_CHECKPOINT_ROW_DRIFT|QA resume factual mismatch/);
   assert.equal(billable,0);neg++;
  }
 }
 console.log(JSON.stringify({status:'PASS',actualOrdinaryReports:2,resume:2,negative:neg,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
