'use strict';
// Proposed reader-only labels for exact verified native recap. No tracked
// edit and no broad archive label change. Normal source proofs are captured
// from actual ordinary generation and independently recomputed.
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),{createHash}=require('crypto'),eq=require('util').isDeepStrictEqual;
const req=require,W=req('./report-generation-request'),D=req('./report-response-decoder'),S=req('./report-paid-native-buyer-synthesis'),L=req('./report-source-ledger');
const label={strengths:'살려 볼 점',watchouts:'주의할 점',note:'실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.'};
function select(x){return {id:x.id,title:x.title,keyJudgment:x.keyJudgment,mood:x.mood,bodyTopics:x.bodyTopics,bodyLabels:x.bodyLabels,body:x.body,evidence:x.evidence};}
function match(report,r){
 const meta=report?.meta;
 return meta&&eq(meta,r.meta)&&eq(report.cover,r.cover)&&eq(report.finalJudgment,r.finalJudgment)&&
 Array.isArray(report.sections)&&eq(report.sections.map(s=>s.id),r.ids)&&
 r.sourceSections.every(s=>eq(select(report.sections.find(x=>x.id===s.id)||{}),s));
}
function runtime(enabled){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const f of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js']){
  let code=fs.readFileSync(f,'utf8');
  if(!enabled&&f==='report-readable-export.js'){
   // Test-only historical presentation: remove exactly the added label
   // branch, leaving all existing source and body rendering unchanged.
   const variants=['(matched||answeredWorkCoreProjection(report,gate))','(matched||answeredWorkCoreProjection(report,gate)||genericLearningScopeProjection(report,gate))'].map(pred=>"return "+pred+"?{strengths:'살려 볼 점',watchouts:'주의할 점',note:'실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.'}:null;");
   const matched=variants.filter(old=>code.includes(old));
   assert.equal(matched.length,1);assert.equal(code.split(matched[0]).length,2);code=code.replace(matched[0],'return null;');
  }
  vm.runInNewContext(code,ctx,{filename:f});
 }
 const reader=window.REPORT_READER_EXPORT;
 function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
 function render(report){const raw=JSON.stringify(report);freeze(report);const gate=window.REPORT_RENDERER.render(report,target),html=reader.build(report);assert(gate.pass&&gate.structuralPass&&!gate.customerSaleApproved);assert.equal(gate.scopeVerification,'verified-delivery-contract');assert.equal(raw,JSON.stringify(report));return {gate,live:target.innerHTML,html};}
 return {reader,render};
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));const regs=[],oldView=runtime(false),newView=runtime(true);let negatives=0,oldProfiles=0,gateNeg=0;
 for(const n of ['entp','isfp','work62','stress86']){
  const old=D.decode;let capture;
  D.decode=function(raw,q){const out=old(raw,q);if(q.stage==='synthesis')capture={raw:structuredClone(raw),q:structuredClone(q),decoded:structuredClone(out)};return out;};
  let run;try{run=n==='isfp'?await req('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await req('./qa-authored-'+(n==='entp'?'money94entp':n)+'-full-rehearsal').rehearse();}finally{D.decode=old;}
  assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls??run.network,0);
  const r=run.result.report,snapshot=JSON.stringify(r),q=capture.q,compiled=W.compile(q),proof=compiled.task.sourceOwnedBuyerSynthesis;
  assert(proof);assert.deepEqual(proof,S.build(q));S.assertResponse(capture.raw,proof);
  assert.deepEqual(D.decode(capture.raw,q),capture.decoded);assert(proof.saleApproved===false&&proof.independentPaidValueApproved===false&&!proof.additionalPaidTopic&&!proof.observedCustomerChoice);
  const recap=proof.recap??(proof.kind==='source-owned-native-work-stress-synthesis-v1'?proof:null);assert(recap,'no independently verified conditional recap');
  assert.deepEqual(r.finalJudgment.strengths,recap.strengths);assert.deepEqual(r.finalJudgment.watchouts,recap.watchouts);
  assert.equal(r.cover.headline,proof.coverHeadline);assert.equal(r.cover.description,proof.coverDescription);
  assert.equal(r.finalJudgment.headline,proof.finalHeadline);assert.deepEqual(r.finalJudgment.body,proof.body);assert.equal(r.finalJudgment.closingQuestion,proof.closingQuestion);
  const ids=n==='work62'?['career']:n==='stress86'?['stress']:['money','career','relationship'];
  const sourceSections=ids.map(id=>select(r.sections.find(s=>s.id===id)));for(const s of sourceSections)assert.deepEqual(s,select(q.completedReport.sections.find(x=>x.id===s.id)));
  const scope={name:n,meta:r.meta,cover:r.cover,finalJudgment:r.finalJudgment,ids:r.sections.map(s=>s.id),sourceSections,labels:label,proof};
  assert(match(r,scope));const before=oldView.render(r),after=newView.render(r);
  assert.equal(JSON.stringify(newView.reader.verifiedConditionalRecapLabels(r,after.gate)),JSON.stringify(label));
  const revert=x=>x.replace('<p class="conditional-recap-note">'+label.note+'</p>','').replace('<strong>'+label.strengths+'</strong>','<strong>강점</strong>').replace('<strong>'+label.watchouts+'</strong>','<strong>주의점</strong>');
  for(const [a,b] of [[before.live,after.live],[before.html,after.html]]){
   assert.equal([...b.matchAll(/class="conditional-recap-note"/g)].length,1);assert(b.includes('<strong>살려 볼 점</strong>')&&b.includes('<strong>주의할 점</strong>'));assert.equal(revert(b),a);
  }
  for(const gate of [null,{pass:false,structuralPass:true,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:false,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:true,scopeVerification:'unverified'}]){
   assert.equal(newView.reader.verifiedConditionalRecapLabels(r,gate),null);gateNeg++;
  }
  for(const mutate of [
   p=>p.meta.chart.day='甲子',p=>p.meta.targetYear=2028,p=>p.meta.mbti='INTJ',p=>p.meta.readerDecision+='!',p=>p.meta.deliveryContract.actualTopicCount++,
   p=>p.cover.description+='!',p=>p.finalJudgment.headline+='!',p=>p.finalJudgment.body[0]+='!',p=>p.finalJudgment.strengths[0]+='!',p=>p.finalJudgment.watchouts[0]+='!',p=>p.finalJudgment.closingQuestion+='!',
   p=>p.sections.find(s=>s.id===ids[0]).title+='!',p=>p.sections.find(s=>s.id===ids[0]).keyJudgment+='!',p=>p.sections.find(s=>s.id===ids[0]).body[0]+='!',p=>p.sections.find(s=>s.id===ids[0]).bodyLabels[0]+='!',p=>p.sections.find(s=>s.id===ids[0]).evidence[0]+='!',p=>p.sections.reverse()
  ]){const p=structuredClone(r);mutate(p);assert(!match(p,scope));assert.equal(newView.reader.verifiedConditionalRecapLabels(p,after.gate),null);negatives++;}
  assert.equal(JSON.stringify(r),snapshot);regs.push(scope);
 }
 // Four other actual ordinary/legacy profiles do not receive a blanket
 // relabel. Pressure must stay old even if its stored recap is valid.
 for(const n of ['money00','money64','money90','pressure']){
  const run=await req('./qa-authored-'+n+'-full-rehearsal').rehearse(),r=run.result.report;
  assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls,0);
  const a=oldView.render(r),b=newView.render(r);
  assert.equal(newView.reader.verifiedConditionalRecapLabels(r,b.gate),null);
  assert.equal(a.live,b.live);assert.equal(a.html,b.html);oldProfiles++;
 }
 assert.equal(regs.length,4);assert.equal(negatives,68);assert.equal(gateNeg,16);assert.equal(oldProfiles,4);
 console.log(JSON.stringify({status:'pass',profiles:regs.length,negatives,gateNeg,oldProfiles,rawImmutable:true,sourceProofRecomputed:true,onlyVisibleLabelsAndNoteChanged:true,actualModelCalls:0,merchantCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
