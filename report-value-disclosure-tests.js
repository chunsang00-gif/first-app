'use strict';
const assert=require('node:assert/strict');
const {candidate,delivered,validate}=require('./report-value-disclosure');
const {INPUT,rehearse}=require('./qa-authored-money-full-rehearsal');
const coverage=require('./report-product-coverage'),facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance');
const inputContext=input=>{
 const packet=facts.build(input,2027),summary=coverage.calculate(input),blueprint=guidance.preflight(packet);
 return {packet,blueprint,chapters:summary.estimate.chapters,readingSample:summary.readingSample,
  publicDomains:coverage.alreadyPublicDomainReadings(packet,{includeSourceRefs:true})};
};
 (async()=>{
 const ctx=inputContext(INPUT),c=candidate(ctx);
 assert.equal(c.topicCount,16);
 assert.deepEqual(c.knownPublicSourceOverlapTopicIds,['saju_core.strength','money.earning','career.workstyle','year_2027.change']);
 assert.equal(c.selfReportedOnlyTopicCount,4);assert.equal(c.frameworkComparisonTopicCount,1);assert.deepEqual(c.frameworkComparisonTopicIds,['mbti_contradiction.agreement']);
 assert.equal(c.independentPaidValueApproved,false);
 const {result}=await rehearse(),d=delivered({...ctx,report:result.report});
 assert.equal(d.kind,'report-value-disclosure-v2');
 assert.deepEqual(d.sameNatalPairPriorTopics,{});
 assert.equal(d.topicCount,12);assert.equal(d.knownPublicSourceOverlapTopicCount,4);
 assert.equal(d.selfReportedOnlyTopicCount,2);assert.equal(d.frameworkComparisonTopicCount,1);
 const topicIds=result.report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));
 assert(validate(d,{scope:'delivered',topicIds}));
 for(const change of [
 {independentPaidValueApproved:true},{topicCount:999},{knownPublicSourceOverlapTopicIds:['saju_core.strength','saju_core.strength']},
 {knownPublicSourceOverlapTopicIds:['saju_core.strength','natal.month.stem'],knownPublicSourceOverlapTopicCount:2},
 {selfReportedOnlyTopicIds:['mbti_contradiction.information'],selfReportedOnlyTopicCount:1},
 {selfReportedOnlyTopicIds:['money.earning'],selfReportedOnlyTopicCount:1},
 {knownPublicSourceOverlapTopicCount:999},
 {unexpected:true}])assert(!validate({...d,...change},{scope:'delivered',topicIds}));
 const withoutCards=candidate({...ctx,readingSample:{cards:[]},publicDomains:[]});
 assert.equal(withoutCards.knownPublicSourceOverlapTopicCount,0);
 const unknown=inputContext({...INPUT,mbti:'모름'}),u=candidate(unknown);
 assert.equal(u.selfReportedOnlyTopicCount,0);assert.equal(u.frameworkComparisonTopicCount,0);
 // Exact repeat controls from actual generator receipts (not mere matching categories).
 for(const [file,roles,pairs] of [
  ['money90',['year_2027.change','year_2027_career.change'],['year_2027_relationship.change']],
  ['money94entp',['year_2027.change','year_2027_money.change'],[]]
 ]){
  const m=require('./qa-authored-'+file+'-full-rehearsal'), x=inputContext(m.INPUT);
  const v=candidate(x), run=await m.rehearse(), actual=delivered({...x,report:run.result.report});
  for(const row of [v,actual]){
   assert.deepEqual(row.annualRoleAlreadyNatalTopicIds,roles);
   assert.deepEqual(row.annualPairAlreadyNatalTopicIds,pairs);
  }
  assert.deepEqual(actual.sameNatalPairPriorTopics,file==='money94entp'?{'year_2027_money.change':['relationship.expression']}:{});
  assert.equal(actual.sameNatalPairAlreadyDeliveredTopicCount,file==='money94entp'?1:0);
  const blankEvidence={...run.result.report,sections:run.result.report.sections.map(s=>({...s,evidence:[]}))};
  const empty=delivered({...x,report:blankEvidence});
  for(const f of ['knownPublicSourceOverlap','selfReportedOnly','frameworkComparison','annualRoleAlreadyNatal','annualPairAlreadyNatal'])assert.equal(empty[f+'TopicCount'],0);
 }
 console.log('PASS display-only disclosure, exact known public cards, actual retained verified paths and tamper checks');
 })().catch(e=>{console.error(e);process.exitCode=1});
