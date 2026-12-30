'use strict';
// Exact native agreement + exact existing savings/loan proof, no new topic.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('./report-native-mbti-money-context-view');
const window={document:{}};
for(const file of ['report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),{window},{filename:file});
const B=window.REPORT_NATIVE_MBTI_MONEY_CONTEXT_VIEW;
const names=['money','money00','money64','money90','money94entp','pressure','stress86','work62'];
(async()=>{
 let negative=0;const matched=[];
 for(const name of names){
  const run=await require('./qa-authored-'+name+'-full-rehearsal').rehearse(),r=run.result.report,s=r.sections.find(x=>x.id==='mbti_contradiction'),snapshot=JSON.stringify(r),expect=['money','money94entp'].includes(name),proof=D.project(s,r);
  A.equal(run.result.status,'ready');A.equal(run.actualModelCalls,0);
  A.equal(!!proof,expect,name);A.equal(JSON.stringify(B.project(s,r)),JSON.stringify(proof));
  if(expect){
   A.equal(proof.projection.index,0);A(proof.projection.text.includes(r.meta.mbti));A(proof.projection.text.includes('함께 쓰는 돈이 없다면 이 예가 적용되는 상황은 아닙니다.'));
   matched.push(name);
   const money=r=>r.sections.find(x=>x.id==='money'),scope=r=>r.meta.deliveryContract.chapters.find(x=>x.id==='money');
   const edits=[
    (r,s)=>r.meta.readerDecision='대출을 상환할지 적금을 유지할지 고민입니다.',
    (r,s)=>r.meta.chart.hour='甲子',(r,s)=>r.meta.mbti='INTP',(r,s)=>r.meta.targetYear=2026,
    (r,s)=>s.title+='!',(r,s)=>s.keyJudgment+='!',(r,s)=>s.body[0]+='!',(r,s)=>s.bodyLabels[0]+='!',(r,s)=>s.evidence[0]+='!',
    (r,s)=>money(r).body[1]+='!',(r,s)=>money(r).bodyLabels[1]+='!',(r,s)=>money(r).evidence[1]+='!',
    (r,s)=>money(r).evidence[1]=money(r).evidence[1].replace('natal.hour.hidden.己','natal.day.hidden.己'),
    (r,s)=>scope(r).allowedTopicIds.push('risk'),(r,s)=>scope(r).deliveredTopicIds.reverse(),(r,s)=>money(r).bodyTopics.reverse(),
    (r,s)=>r.finalJudgment.body[0]+='!',(r,s)=>r.finalJudgment.closingQuestion+='!',
    (r,s)=>r.meta.deliveryContract.saleApproved=true,
    (r,s)=>r.sections.push(structuredClone(money(r)))
   ];
   for(const mutate of edits){const x=structuredClone(r),y=x.sections.find(x=>x.id==='mbti_contradiction');mutate(x,y);A.equal(D.project(y,x),null,name+' '+mutate);A.equal(B.project(y,x),null);negative++;}
  }
  A.equal(JSON.stringify(r),snapshot);
 }
 A.deepEqual(matched,['money','money94entp']);A.equal(negative,40);
 console.log(JSON.stringify({status:'pass',actualRehearsals:8,matched,negative,actualModelCalls:0,additionalPaidTopicCount:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
