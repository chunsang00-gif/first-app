'use strict';
const assert=require('node:assert/strict');
const full=require('./qa-relationship-annual-v2-full-rehearsal');
const options={reverse:false,resumeBatches:[],includeSummary:true};
async function main(){
 assert.equal(process.env.NODE_ENV,'test');
 let fullReports=0,negative=0;
 for(const reverse of [false,true]){
  const {baseline,candidate,legacy,intercepted}=await full.compare(reverse);
  for(const r of [legacy,baseline,candidate]){
   assert.equal(r.result.status,'ready');assert.equal(r.result.report.sections.length,6);
   assert.equal(r.result.report.sections.flatMap(c=>c.body).length,14);
   assert.equal(r.mockCallbacks,6);assert.equal(r.checkpoints.length,5);assert.equal(r.networkAttempts,0);
   assert.equal(r.actualModelCalls,0);assert.equal(r.merchantCalls,0);assert.equal(r.providerGenerated,false);assert.equal(r.saleApproved,false);
   assert.deepEqual(r.checkpoints.map(c=>c.completedSections),[1,2,4,5,6]);
   fullReports++;
  }
  assert.equal(JSON.stringify(legacy.result.report),JSON.stringify(intercepted.result.report));
  assert.equal(candidate.summaryCandidateProof.question,reverse?'대출을 상환할지 적금을 유지할지 고민입니다.':'적금을 유지할지 대출을 상환할지 고민입니다.');
  assert.deepEqual(candidate.relationshipCandidateProof.sourceRefs,['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁']);
  assert.equal(candidate.relationshipCandidateProof.legacyTriadRetained,true);
  assert.deepEqual(candidate.annualCandidateProof.sourceRefs,['facts.annualTenGods']);
  assert.equal(candidate.annualCandidateProof.noEventPrediction,true);
  assert.deepEqual(candidate.summaryCandidateProof,baseline.summaryCandidateProof);
 }
 for(const bad of [null,[],{}, {...options,reverse:'true'},{...options,includeSummary:1},{...options,resumeBatches:[{}]}, {...options,includeRelationship:'true'},{...options,includeAnnual:'true'},{...options,qaRelationshipClosenessReaderPreview:'relationship-closeness-reader-v2'},{...options,qaAnnualChangeReaderPreview:'annual-change-reader-v2'},{...options,qaMoneySpendingReaderPreview:'money-spending-reader-v2'},{...options,qaMoneySpendingSummaryPreview:'money-spending-summary-v2'}]){
  await assert.rejects(()=>full.rehearse(bad));negative++;
 }
 for(const [name,value] of [['NODE_ENV','production'],['RENDER','true'],['OPENAI_API_KEY','test-not-a-key'],['REPORT_MODEL_URL','https://invalid.example'],['REPORT_MODEL_KEY','test-not-a-key'],['TOSS_SECRET_KEY','test-not-a-key']]){
  const prev=process.env[name];try{process.env[name]=value;await assert.rejects(()=>full.rehearse(options));negative++}finally{if(prev===undefined)delete process.env[name];else process.env[name]=prev;}
 }
 console.log(JSON.stringify({status:'pass',fullReports,questionOrders:2,chapters:6,topics:14,relationshipRowsChanged:1,annualRowsChanged:1,summaryFieldsChanged:0,changedCheckpoints:2,negative,actualProviderCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
