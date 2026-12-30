'use strict';
// Full normal first-chapter candidate vs fixed legacy callback. No network,
// persistence, actual payment or provider-generated quality claim.
const assert=require('node:assert/strict');
const {rehearse,compare}=require('./qa-core-hour-reader-v2-full-rehearsal');
const options={version:'core-hour-reader-v2',resumeBatches:[]};
async function main(){
 const {baseline,candidate,intercepted}=await compare();
 const old=baseline.result.report,next=candidate.result.report;
 assert.equal(old.sections.length,6);assert.equal(next.sections.length,6);
 assert.equal(next.sections.reduce((n,s)=>n+s.bodyTopics.length,0),12);
 assert.equal(JSON.stringify(old),JSON.stringify(intercepted.result.report));
 assert.equal(candidate.mockCallbacks,6);assert.equal(candidate.checkpoints.length,5);
 assert(candidate.requests[0].marked);
 assert.deepEqual(candidate.requests[0].chapters,['saju_core']);
 assert(candidate.requests.slice(1).every(r=>!r.marked));
 assert(baseline.requests.every(r=>!r.marked));
 for(const run of [baseline,candidate]){
  assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);assert.equal(run.networkAttempts,0);
  assert.equal(run.providerGenerated,false);assert.equal(run.saleApproved,false);
 }
 const first=next.sections[0];assert.equal(first.id,'saju_core');
 assert.equal(first.bodyTopics.indexOf('strength'),1);
 for(const field of ['body','bodyLabels','evidence'])assert.equal(first[field][1],old.sections[0][field][1]);
 let negative=0;
 for(const invalid of [null,[],{}, {version:'unknown',resumeBatches:[]},
  {version:'core-hour-reader-v2'}, {...options,resumeBatches:[candidate.checkpoints[0]]},
  {...options,force:true},{...options,qaCoreHourReaderPreview:'core-hour-reader-v2'}]){
   await assert.rejects(()=>rehearse(invalid));negative++;
 }
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL_URL','RENDER','TOSS_SECRET_KEY']){
  process.env[k]='not-a-credential-test-value';
  try{await assert.rejects(()=>rehearse(options),/keyless environment required/);negative++;}
  finally{delete process.env[k];}
 }
 console.log(JSON.stringify({status:'pass',fullReports:2,chapters:6,topicCount:12,legacyExactBytes:true,changedRows:1,changedCheckpoints:1,negative,actualProviderCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
