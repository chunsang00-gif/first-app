'use strict';
// Actual keyless native source proof and 8 whole reports. No paid operation.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('./report-native-mbti-work-context-view'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),H=require('./report-native-mbti-comparison'),O=require('./report-native-mbti-difference-omission'),L=require('./report-source-ledger');
const window={document:{}};const ctx={window};
for(const f of ['report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-work-context-view.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const B=window.REPORT_NATIVE_MBTI_WORK_CONTEXT_VIEW,ID='mbti_contradiction';
const p=F.build(require('./qa-authored-work62-full-rehearsal').INPUT,2027),q={stage:'body',facts:p,requestedSections:[ID],paidNativeMbtiDimensions:true,paidNativeMbtiComparisonReader:true,paidNativeMbtiDifferenceOmission:true,analysisGuidance:{...G.forRequest([ID],p.person.mbti),editorialBlueprint:O.ordinaryPlan(p,G.preflight(p))}},c=W.compile(q),t=c.task.chapters[ID].topics.agreement,x=H.build(p,t,c.source);
A.deepEqual(x,t.sourceOwnedNativeMbtiComparisonReader);A.equal(x.monthRole,'편관');A.equal(x.monthStem,'甲');A.deepEqual(x.sourceRefs,['person.mbti','natal.month.stem']);A.equal(x.actualBehaviorObserved,false);A.equal(x.additionalPaidTopic,false);
A(require('./report-calculation-integrity').verify(p).pass);
const ids=['career'],gq={stage:'body',facts:p,requestedSections:ids,paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(ids,p.person.mbti),editorialBlueprint:{career:G.preflight(p).career}}},gc=W.compile(gq),gt=gc.task.chapters.career.topics.growth,g=require('./report-paid-career-growth-reader').build(p,gt,gc.source);
A.deepEqual(g,gt.sourceOwnedCareerGrowth);A.deepEqual(g.sourceRefs,['natal.hour.hidden.丁','natal.year.hidden.丙']);A(g.sourceRefs.every(ref=>!x.sourceRefs.includes(ref)));
(async()=>{
 let negatives=0,matched=0,archived=0;
 for(const name of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){
  const run=await require('./qa-authored-'+name+'-full-rehearsal').rehearse(),r=run.result.report,s=r.sections.find(y=>y.id===ID),snap=JSON.stringify(r),v=D.project(s,r);
  A.equal(run.result.status,'ready');A.equal(run.actualModelCalls,0);A.equal(run.merchantCalls,0);A.equal(!!v,name==='work62',name);A.equal(JSON.stringify(B.project(s,r)),JSON.stringify(v));
  if(v){matched++;A.deepEqual(L.usedPaths(s,'agreement'),x.sourceRefs);A.deepEqual(L.usedPaths(r.sections.find(x=>x.id==='career'),'growth'),g.sourceRefs);
   A(v.projection.text.includes('입력하신 ISFP는 실제 상황을 먼저 확인하고, 결정이 다른 사람에게 미치는 영향도 고려하는 방식을 선호한다는 뜻입니다.'));
   A(v.projection.text.includes('이렇게 수업 시간과 맡아야 할 업무의 범위를 각각 생각해 볼 수 있습니다.'));
   A(v.projection.text.includes(x.limit));A.equal(v.projection.index,0);
   // Complete old accepted summary remains eligible. Cross-mixing its body
   // with the newly verified closing (and the reverse) must fail.
   const old=structuredClone(r),prior={"body":["기존 일을 유지할 경우에는 받은 설명과 실제 작업 기록을 함께 보세요. 같은 실수가 반복된다면 어디에서 막혔는지 찾는 데 도움이 됩니다. 새로운 기술을 배울 경우에는 시범을 따라 하는 것만으로 끝내지 마세요. 처음 보는 연습 문제도 왜 그렇게 푸는지 설명해 보고, 가르치는 사람에게 이해가 맞는지 확인받을 기회가 있는지 알아보세요. 이 풀이만으로 어느 선택이 나을지는 알 수 없습니다. 지금 일을 하면서 새 기술을 배우는 방법도 있습니다."],"closingQuestion":"실제로 어떤 업무를 하고 있고 어떤 기술을 새로 배우려는지, 배울 시간과 도움을 받을 수 있는지를 확인하면 두 선택을 더 구체적으로 비교할 수 있습니다."};
   A.notDeepEqual(r.finalJudgment.body,prior.body);A.notEqual(r.finalJudgment.closingQuestion,prior.closingQuestion);
   Object.assign(old.finalJudgment,prior);
   A.deepEqual(D.project(old.sections.find(z=>z.id===ID),old),v);
   A.equal(JSON.stringify(B.project(old.sections.find(z=>z.id===ID),old)),JSON.stringify(v));archived++;
   for(const part of ['body','closingQuestion']){const z=structuredClone(r);z.finalJudgment[part]=prior[part];const y=z.sections.find(z=>z.id===ID);A.equal(D.project(y,z),null);A.equal(B.project(y,z),null);negatives++;}
   const career=r=>r.sections.find(x=>x.id==='career'),scope=r=>r.meta.deliveryContract.chapters.find(x=>x.id==='career');
   for(const mutate of [(r,s)=>r.meta.readerDecision='새 기술을 배울지 기존 일을 유지할지 고민입니다.',(r,s)=>r.meta.chart.month='乙丑',(r,s)=>r.meta.mbti='INTP',(r,s)=>s.title+='!',(r,s)=>s.body[0]+='!',(r,s)=>s.evidence[0]+='!',(r,s)=>s.bodyLabels[0]+='!',(r,s)=>career(r).body[1]+='!',(r,s)=>career(r).evidence[1]+='!',(r,s)=>career(r).bodyTopics.reverse(),(r,s)=>scope(r).deliveredTopicIds.reverse(),(r,s)=>r.meta.deliveryContract.saleApproved=true,(r,s)=>r.finalJudgment.body[0]+='!',(r,s)=>r.finalJudgment.closingQuestion+='!',(r,s)=>r.sections.push(structuredClone(career(r)))]){
    const z=structuredClone(r),y=z.sections.find(x=>x.id===ID);mutate(z,y);A.equal(D.project(y,z),null);A.equal(B.project(y,z),null);negatives++;
   }
  }
  A.equal(JSON.stringify(r),snap);
 }
 A.equal(matched,1);A.equal(negatives,17);A.equal(archived,1);
 console.log(JSON.stringify({status:'pass',actualRehearsals:8,matched,negatives,archived,actualModelCalls:0,additionalPaidTopicCount:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
