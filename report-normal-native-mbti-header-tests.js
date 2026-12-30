'use strict';
// Real ordinary whole comparison; baseline only turns off the new header.
// Exact body, omitted topic, annual/career headers and stress update remain.
const assert=require('node:assert/strict'),H=require('./report-native-mbti-header'),M=require('./report-paid-mbti-information-judgment-reader');
const saved={build:H.build,effective:H.effective,assertSection:H.assertSection};
function baseline(on){H.build=on?()=>null:saved.build;H.effective=on?(_q,ch)=>M.header(ch?.topics):saved.effective;H.assertSection=on?()=>{}:saved.assertSection;}
function compare(a,b,expectedChanged){
 assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready');const before=structuredClone(a.result.report),x=before.sections.find(s=>s.id==='mbti_contradiction'),y=b.result.report.sections.find(s=>s.id==='mbti_contradiction');
 const changed=x.title!==y.title||x.keyJudgment!==y.keyJudgment;assert.equal(changed,expectedChanged);
 if(changed){assert.notEqual(x.title,y.title);assert.notEqual(x.keyJudgment,y.keyJudgment);x.title=y.title;x.keyJudgment=y.keyJudgment;}
 assert.deepEqual(before,b.result.report);assert.deepEqual(a.result.qa,b.result.qa);assert.deepEqual(a.result.coverage,b.result.coverage);
 const cp=structuredClone(a.checkpoints);if(changed){const c=cp.flatMap(r=>r.sections).find(s=>s.id==='mbti_contradiction');c.title=y.title;c.keyJudgment=y.keyJudgment;}assert.deepEqual(cp,b.checkpoints);
 assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);return changed;
}
(async()=>{const rows=[],controls=[];try{
 for(const [name,expected] of Object.entries({'money-full':true,'money00-full':true,'money64-full':true,'money90-full':true,'money94entp-full':true,'pressure-full':false,'stress86-full':false,'work62-full':true})){
  const m=require('./qa-authored-'+name+'-rehearsal'),variant=name==='money-full'?'all-dimensions':'authored';
  baseline(true);const a=await m.rehearse(variant);baseline(false);const b=await m.rehearse(variant);
  assert.equal(a.actualModelCalls+b.actualModelCalls+a.merchantCalls+b.merchantCalls,0);rows.push({name,changed:compare(a,b,expected),warnings:b.result.qa.warnings});
 }
 for(const kst of [false,true])for(const reverse of [false,true]){
  const h=require('./qa-normal-domain-kst-rehearsal');baseline(true);const a=await h.run(reverse,kst,false);baseline(false);const b=await h.run(reverse,kst,false);assert.equal(a.network+b.network,0);assert(compare(a,b,true));
  const resumed=await h.run(reverse,kst,false,b.checkpoints.slice(0,4));assert.deepEqual(resumed.result,b.result);assert.equal(resumed.network,0);controls.push({kst,reverse,resumeExact:true});
 }
 console.log(JSON.stringify({rows,controls,actualProviderCalls:0,saleApproved:false}));
}finally{baseline(false);}})().catch(e=>{console.error(e.stack);process.exitCode=1});
