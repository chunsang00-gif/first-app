'use strict';
const assert=require('node:assert/strict');
const {audit}=require('./qa-35-delivery-evidence-audit');
(async()=>{
 const a=await audit();
 assert.equal(a.catalogTopics,35);assert.equal(a.catalogChapters,12);
 assert.equal(a.mockProfiles,8);assert.equal(a.normalMockProfiles,7);assert.equal(a.isolatedQaOnlyProfiles,1);assert.equal(a.mockChapterUnion,10);assert.equal(a.mockParagraphs,100);assert.equal(a.mockTopicUnion,27);
 assert.equal(a.actualProviderManuscripts,0);assert.equal(a.actualPaidValueApprovedTopics,0);
 assert.deepEqual(a.profiles.map(x=>x.deliveredTopics),[12,11,12,13,12,13,13,14]);
 assert.deepEqual(a.profiles.map(x=>x.deliveredChapters),[6,6,6,8,7,8,7,7]);
 assert.equal(a.rows.length,35);
 assert.deepEqual(a.rows.filter(x=>!x.mockDeliveredProfiles.length).map(x=>x.id),[
  'mbti_contradiction.difference','decision.approach','decision.followthrough','integrated_judgment.insight','integrated_judgment.tradeoff','year_2027_money.action','year_2027_career.action','year_2027_relationship.action'
 ]);
 assert.equal(a.rows.filter(x=>x.reason==='duplicate-buyer-choice-policy').length,4);
 assert.equal(a.rows.filter(x=>x.reason==='annual-action-no-independent-evidence').length,3);
 assert.equal(a.rows.find(x=>x.id==='mbti_contradiction.difference').reason,'candidate-without-independent-delivered-comparison');
 assert.equal(a.rows.reduce((n,x)=>n+x.mockDeliveredProfiles.length,0),100);
 for(const row of a.rows){
  assert.equal(row.independentPaidValueApproved,false);
  for(const flag of ['freeOverlapProfiles','selfReportedProfiles','frameworkComparisonProfiles','annualRoleRepeatProfiles','annualBranchRepeatProfiles','annualPriorPairRepeatProfiles'])
   assert(row[flag].every(profile=>row.mockDeliveredProfiles.includes(profile)));
 }
 assert.equal(a.rows.reduce((n,x)=>n+x.freeOverlapProfiles.length,0),32);
 assert.equal(a.rows.reduce((n,x)=>n+x.selfReportedProfiles.length,0),18);
 assert.equal(a.rows.reduce((n,x)=>n+x.frameworkComparisonProfiles.length,0),8);
 assert.equal(a.rows.reduce((n,x)=>n+x.annualPriorPairRepeatProfiles.length,0),4);
 assert.equal(a.canPromise12x35,false);assert.equal(a.saleApproved,false);
 assert.equal(a.profiles.find(x=>x.id==='pressure').normalRouteAvailable,false);
 console.log('PASS actual 35-topic ledger, eight mock profiles, 27 union, eight missing, nonexclusive flags and no paid approval');
})().catch(e=>{console.error(e);process.exitCode=1;});
