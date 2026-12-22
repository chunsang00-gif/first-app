'use strict';
const assert=require('node:assert/strict');
const {rehearse,INPUT,TEXT}=require('./qa-authored-pressure-full-rehearsal');
(async()=>{
 const positive=await rehearse();
 assert.equal(positive.result.status,'ready');assert.equal(positive.result.qa.pass,true);
 assert.deepEqual(positive.result.qa.warnings,[],'actual authored pressure must avoid the repeated career learning explanation in annual change');
 assert.equal(positive.requests.length,6);assert.equal(positive.checkpoints.length,5);
 assert.equal(positive.requests.filter(r=>r.pressurePreview).length,1);
 assert.equal(positive.normalRouteBlocked,true);assert.equal(positive.normalCallbacks,0);
 assert.equal(positive.networkAttempts,0);assert.equal(positive.actualModelCalls,0);assert.equal(positive.merchantCalls,0);
 assert.equal(positive.saleApproved,false);assert.equal(positive.result.qa.releaseGate.releaseVerdict,'not-approved');
 const report=positive.result.report;
 assert.equal(report.sections.length,6);
 assert.equal(report.sections.flatMap(x=>x.body).length,11);
 assert(report.sections[0].body.includes(TEXT));
 assert.deepEqual(report.finalJudgment,positive.authoredSummary);
 for(const variant of ['one-sided','generic-both','same-condition','same-checklist','closing-rescue','reversed-conditions','guaranteed-outcome','conditional-guarantee','conditional-stress','conditional-conflict','unsupported-preference','unsupported-promotion','conditional-problem','cover-guarantee','highlight-guarantee','highlight-title-guarantee','keyword-guarantee','disclaimer-mask']){
  const x=await rehearse(variant);
  assert.equal(x.result.status,'rejected',variant+' must be rejected by the actual paid report gate');
  assert(x.result.qa.buyerChoiceFinalReview.blockingCodes.some(code=>code.startsWith('paid-final-pressure-')),variant);
  assert.deepEqual(x.result.report.finalJudgment,x.authoredSummary,'never rewrite the rejected authored text');
  assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 }
 const bodyGuarantee=await rehearse('body-guarantee');
 assert.equal(bodyGuarantee.result.status,'rejected');
 assert.equal(bodyGuarantee.result.stoppedBeforeSynthesis,true);
 assert(!bodyGuarantee.requests.some(r=>r.stage==='synthesis'));
 assert.equal(bodyGuarantee.result.qa.errors.includes('paid-final-pressure-guaranteed-outcome'),true);
 const conditions=require('./report-paid-pressure-choice-conditions');
 assert.equal(conditions.guaranteedOutcome(['업무 압박이 반드시 사라진다고 단정할 수 없습니다.']),false);
 assert.equal(conditions.guaranteedOutcome(['마감 일정 조정과 업무 요청 거절의 판단 조건을 비교합니다.']),false);
 console.log('PASS 6-chapter 11-topic pressure QA-only full rehearsal, false summaries and covers rejected, normal checkout route blocked, no network/provider/payment');
})().catch(e=>{console.error(e);process.exitCode=1;});
