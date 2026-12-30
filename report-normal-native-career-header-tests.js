'use strict';
// Independent actual normal whole comparison; only the new career
// header selector is disabled in the legacy controls. Current annual
// header, fixed readers, synthesis and all other writer gates stay active.
const assert=require('node:assert/strict'),H=require('./report-native-career-header'),old=require('./report-paid-career-decade-reading');
const save={build:H.build,effective:H.effective,assertSection:H.assertSection};
function baseline(on){
 H.build=on?()=>null:save.build;
 H.effective=on?(q,ch)=>old.canonicalCareerChapterHeader(q.facts,ch):save.effective;
 H.assertSection=on?()=>{}:save.assertSection;
}
function compare(a,b,expectedChange){
 assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready');
 const before=structuredClone(a.result.report),source=before.sections.find(x=>x.id==='career'),next=b.result.report.sections.find(x=>x.id==='career');
 const changed=source.title!==next.title||source.keyJudgment!==next.keyJudgment;
 assert.equal(changed,expectedChange);assert.equal(a.result.report.meta.deliveryContract.saleApproved,false);assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);
 if(changed){assert.notEqual(source.title,next.title);assert.notEqual(source.keyJudgment,next.keyJudgment);source.title=next.title;source.keyJudgment=next.keyJudgment;}
 assert.deepEqual(before,b.result.report);assert.deepEqual(a.result.qa,b.result.qa);assert.deepEqual(a.result.coverage,b.result.coverage);
 const cps=structuredClone(a.checkpoints);if(changed){const x=cps.flatMap(r=>r.sections).find(s=>s.id==='career');x.title=next.title;x.keyJudgment=next.keyJudgment;}assert.deepEqual(cps,b.checkpoints);
 return changed;
}
(async()=>{
 const rows=[],controls=[];try{
 for(const [name,changed] of Object.entries({'money-full':true,'money00-full':false,'money64-full':true,'money90-full':false,'money94entp-full':true,'pressure-full':false,'stress86-full':true,'work62-full':true})){
  const m=require('./qa-authored-'+name+'-rehearsal'),v=name==='money-full'?'all-dimensions':'authored';
  baseline(true);const a=await m.rehearse(v);baseline(false);const b=await m.rehearse(v);
  assert.equal(a.actualModelCalls+b.actualModelCalls+a.merchantCalls+b.merchantCalls,0);
  rows.push({name,changed:compare(a,b,changed),warnings:b.result.qa.warnings});
 }
 for(const kst of [false,true])for(const reverse of [false,true]){
  const h=require('./qa-normal-domain-kst-rehearsal');
  baseline(true);const a=await h.run(reverse,kst,false);baseline(false);const b=await h.run(reverse,kst,false);
  assert.equal(a.network+b.network,0);assert(compare(a,b,true));
  const resumed=await h.run(reverse,kst,false,b.checkpoints.slice(0,4));assert.deepEqual(resumed.result,b.result);assert.equal(resumed.network,0);
  controls.push({kst,reverse,resumeExact:true});
 }
 console.log(JSON.stringify({rows,controls,actualProviderCalls:0,saleApproved:false}));
 }finally{baseline(false);}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
