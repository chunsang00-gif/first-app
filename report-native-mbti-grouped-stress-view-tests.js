'use strict';
const A=require('node:assert/strict'),V=require('./report-native-mbti-grouped-stress-view');
(async()=>{
 let positive=0,negative=0,nonTarget=0;const ID='mbti_contradiction',section=r=>r.sections.find(s=>s.id===ID);
 for(const reverse of [false,true]){
 const x=await require('./qa-authored-stress86-full-rehearsal').rehearse('authored',reverse),r=x.result.report,s=section(r),before=JSON.stringify(r);A.equal(x.result.status,'ready');A.equal(x.actualModelCalls,0);
 const v=V.project(s,r);A(v);A.equal(v.projection.index,0);A(v.projection.text.includes('같은 모임에서 여러 사람이 물품을 빌려 쓴다면'));A(v.projection.text.includes('실제로 어떻게 행동할지'));A(!v.projection.text.includes('태어난 달의 안쪽 글자'));A.equal(JSON.stringify(r),before);positive++;
 for(const mutate of [
  (r,s)=>delete r.meta.deliveryContract,(r,s)=>r.meta.deliveryContract.saleApproved=true,(r,s)=>r.meta.deliveryContract.actualTopicCount++,
  (r,s)=>r.meta.deliveryContract.chapters.find(q=>q.id===ID).deliveredTopicIds.reverse(),(r,s)=>r.meta.deliveryContract.valueDisclosure.frameworkComparisonTopicIds.push('stress.trigger'),
  (r,s)=>s.body[0]+=' 추가',(r,s)=>s.bodyLabels[0]+=' 추가',(r,s)=>s.evidence[0]+=' 추가',
  (r,s)=>s.title+='!',(r,s)=>s.keyJudgment+='!',(r,s)=>s.bodyTopics.reverse(),
  (r,s)=>r.sections.find(s=>s.id==='stress').body[0]+=' 추가',(r,s)=>r.sections.find(s=>s.id==='stress').evidence[1]+=' 추가',
  (r,s)=>r.meta.chart.month='甲子',(r,s)=>r.meta.readerDecision='다른 질문',(r,s)=>r.meta.mbti='INTJ',
  (r,s)=>r.sections.push(structuredClone(s)),(r,s)=>r.sections.reverse(),
  (r,s)=>Object.defineProperty(s,'body',{get(){throw Error('unexpected getter')}})
 ]){const q=structuredClone(r),s=section(q);mutate(q,s);A.equal(V.project(s,q),null);negative++}
 A.equal(V.project(structuredClone(s),r),null);negative++;
 }
 for(const name of ['money','money94entp','work62','pressure']){
 const x=await require('./qa-authored-'+name+'-full-rehearsal').rehearse();A.equal(x.actualModelCalls,0);A.equal(V.project(section(x.result.report),x.result.report),null);nonTarget++;
 }
 console.log(JSON.stringify({positive,negative,nonTarget,actualProviderCalls:0,rawImmutable:true,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
