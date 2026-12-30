'use strict';
const assert=require('node:assert/strict'),reader=require('./report-native-mbti-comparison');
const files=['money-full','money00-full','money64-full','money90-full','money94entp-full','pressure-full','stress86-full','work62-full'];
async function run(file,old){const original=reader.qualify;if(old)reader.qualify=()=>false;try{return await require('./qa-authored-'+file+'-rehearsal').rehearse(file==='money-full'?'all-dimensions':'authored');}finally{reader.qualify=original;}}
(async()=>{
 let unchanged=0,changed=0;const rows=[];
 for(const f of files){
  const a=await run(f,true),b=await run(f,false);
  assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready');
  assert.equal(a.actualModelCalls,0);assert.equal(b.actualModelCalls,0);
  const prior=a.result.report.sections.find(x=>x.id==='mbti_contradiction'),next=b.result.report.sections.find(x=>x.id==='mbti_contradiction');
  const i=prior?.bodyTopics?.indexOf('agreement')??-1;
  assert.equal(i,next?.bodyTopics?.indexOf('agreement')??-1);
  const diff=i>=0&&prior.body[i]!==next.body[i];if(diff)changed++;else unchanged++;
  rows.push({fixture:f,changed:diff,warningsBefore:a.result.qa.warnings,warningsAfter:b.result.qa.warnings});
  assert.deepEqual(a.result.qa,b.result.qa, f+' QA warning drift');
  assert.deepEqual(a.result.coverage,b.result.coverage,f+' coverage drift');
  const expected=structuredClone(a.result.report);
  if(diff){let s=expected.sections.find(x=>x.id==='mbti_contradiction'),e=s.evidence.findIndex(x=>x.startsWith('agreement: '));assert(e>=0);s.body[i]=next.body[i];s.bodyLabels[i]=next.bodyLabels[i];s.evidence[e]=next.evidence[e];}
  assert.deepEqual(expected,b.result.report,f+' report drift');
 }
 console.log(JSON.stringify({status:'pass',profiles:files.length,changed,unchanged,rows,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
