'use strict';
// Independent acceptance of the private dual-reader full normal pipeline.
const assert=require('node:assert/strict');
const full=require('./qa-career-workstyle-v2-full-rehearsal');
const expected=[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027']];
const MODE='workstyle-money-reader-v2';
const json=x=>JSON.stringify(x);
async function main(){
 assert.equal(process.env.NODE_ENV,'test');
 for(const [variant,topics] of [['authored',12],['all-dimensions',14]]){
  const {baseline,candidate,intercepted}=await full.compareDual(variant);
  assert.equal(json(baseline.result.report),json(intercepted.result.report));
  for(const r of [baseline,candidate]){
   assert.equal(r.result.status,'ready');
   assert.equal(r.mockCallbacks,6);
   assert.equal(r.checkpoints.length,5);
   assert.equal(r.networkAttempts,0);
   assert.equal(r.actualModelCalls,0);
   assert.equal(r.merchantCalls,0);
   assert.equal(r.providerGenerated,false);
   assert.equal(r.saleApproved,false);
   assert.deepEqual(r.checkpoints.map(c=>c.ids),expected);
   assert.deepEqual(r.requests.map(c=>[c.stage,c.chapters]),[...expected.map(ids=>['body',ids]),['synthesis',[]]]);
   assert.deepEqual(r.requests.map(c=>c.marked),[false,false,r===candidate,false,false,false]);
   assert.deepEqual(r.checkpoints.map(c=>c.completedSections),[1,2,4,5,6]);
   assert.equal(r.result.report.sections.length,6);
   assert.equal(r.result.report.sections.flatMap(s=>s.bodyTopics).length,topics);
  }
  const restored=structuredClone(candidate.result.report), checkpoints=structuredClone(candidate.checkpoints);
  for(const [id,topic,proof] of [['money','earning',candidate.moneyCandidateProof],['career','workstyle',candidate.candidateProof]]){
   const a=baseline.result.report.sections.find(s=>s.id===id),b=restored.sections.find(s=>s.id===id);
   const i=a.bodyTopics.indexOf(topic);
   assert(i>=0);assert.equal(b.bodyTopics.indexOf(topic),i);
   assert(proof);assert.equal(b.body[i],proof.text);assert.equal(b.bodyLabels[i],proof.label);
   assert.deepEqual(require('./report-source-ledger').usedPaths(b,topic),proof.sourceRefs);
   for(const field of ['body','bodyLabels','evidence']){
    assert.notEqual(a[field][i],b[field][i]);
    b[field][i]=a[field][i];
    checkpoints[2].sections.find(s=>s.id===id)[field][i]=baseline.checkpoints[2].sections.find(s=>s.id===id)[field][i];
   }
  }
  assert.equal(json(restored),json(baseline.result.report));
  assert.equal(json(checkpoints),json(baseline.checkpoints));
  assert.deepEqual(candidate.result.qa,baseline.result.qa);
  assert.deepEqual(candidate.result.coverage,baseline.result.coverage);
  assert.equal(baseline.moneyCandidateProof,null);
 }
 let negatives=0;
 for(const o of [{version:MODE},{version:MODE,resumeBatches:null},{version:MODE,resumeBatches:[{}]},{version:MODE,resumeBatches:[],qaMoneyEarningReaderPreview:'money-earning-reader-v2'},{version:'money-earning-reader-v2',resumeBatches:[]}]){
  await assert.rejects(()=>full.rehearse(o));negatives++;
 }
 for(const [key,value] of [['NODE_ENV','production'],['RENDER','true'],['OPENAI_API_KEY','synthetic-do-not-use'],['REPORT_MODEL_URL','https://invalid.example'],['REPORT_MODEL_KEY','synthetic-do-not-use'],['REPORT_MODEL','synthetic-do-not-use']]){
  const old=process.env[key];
  try{process.env[key]=value;await assert.rejects(()=>full.rehearse({version:MODE,resumeBatches:[]}));negatives++;}
  finally{if(old===undefined)delete process.env[key];else process.env[key]=old;}
 }
 console.log(JSON.stringify({status:'pass',fullReports:4,authoredTopicCount:12,allDimensionsTopicCount:14,exactLegacyByteEquality:true,changedRows:2,changedCheckpoints:1,negative:negatives,actualProviderCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
