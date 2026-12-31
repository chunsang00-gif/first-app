'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),V=require('./report-native-annual-continuation-view'),F=require('./report-facts-node'),overlap=require('./report-annual-pair-overlap'),D=require('./report-delivery-scope'),L=require('./report-source-ledger');
const expected={
 money94entp:{annual:'year_2027_money',prior:'relationship',topic:'expression',priorRefs:['natal.year.hidden.丁','natal.day.hidden.丙'],annualRefs:['annual.stem','natal.day.hidden.丙']},
 work62:{annual:'year_2027_career',prior:'career',topic:'growth',priorRefs:['natal.hour.hidden.丁','natal.year.hidden.丙'],annualRefs:['annual.stem','natal.year.hidden.丙']},
 stress86:{annual:'year_2027_career',prior:'stress',topic:'trigger',priorRefs:['natal.year.stem','natal.hour.hidden.丁'],annualRefs:['annual.stem','natal.year.stem']}
};
const find=(r,id)=>r.sections.find(s=>s.id===id),clone=structuredClone;
const vmContext={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('./report-native-annual-continuation-view'),'utf8'),vmContext);const browser=vmContext.window.REPORT_NATIVE_ANNUAL_CONTINUATION_VIEW;
(async()=>{
 let actual=0,positive=0,negative=0,nonTarget=0;
 for(const name of ['money','money00','money64','money90','money94entp','work62','stress86','pressure','isfp','stress86-reverse']){
  const special=name==='isfp',reverse=name==='stress86-reverse',f=special?null:require('./qa-authored-'+(reverse?'stress86':name)+'-full-rehearsal');
  const x=special?await require('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await f.rehearse('authored',reverse),input=special?x.input:reverse?f.REVERSE_INPUT:f.INPUT,r=x.result.report;
  A.equal(x.result.status,'ready');A.equal(x.actualModelCalls??x.network,0);actual++;
  const snapshot=JSON.stringify(r),receipt=r.meta.deliveryContract,entries=r.sections.map(s=>[s.id,V.project(s,r)]).filter(x=>x[1]),target=expected[name];
  if(!target){A.equal(entries.length,0);nonTarget++;A.equal(JSON.stringify(r),snapshot);continue;}
  A.equal(entries.length,1);A.equal(entries[0][0],target.annual);const [id,v]=entries[0],s=find(r,id),p=find(r,target.prior),g=find(r,'year_2027');
  A.equal(JSON.stringify(browser.project(s,r)),JSON.stringify(v));positive++;
  const packet=F.build(input,2027),map=overlap.inspect({packet,report:r}),key=id+'.change';A.deepEqual(map,{[key]:[target.prior+'.'+target.topic]});A.deepEqual(receipt.valueDisclosure.sameNatalPairPriorTopics,map);
  A.deepEqual(D.clientContract({report:r,packet,coverage:x.result.coverage,qa:x.result.qa}),receipt);
  A.deepEqual(L.usedPaths(p,target.topic),target.priorRefs);A.deepEqual(L.usedPaths(s,'change'),target.annualRefs);
  A.equal(v.priorChapterId,target.prior);A.equal(v.priorTopicId,target.topic);A.equal(r.sections[v.priorSectionIndex],p);A.equal(p.bodyTopics[v.priorTopicIndex],target.topic);
  A.equal(v.priorLabel,p.bodyLabels[v.priorTopicIndex]);A(v.linkText.endsWith(v.priorLabel));A.equal(v.originalLabel,s.bodyLabels[0]);A.equal(v.originalText,s.body[0]);A.equal(v.originalEvidence,s.evidence[0]);A.equal(typeof v.readerEvidence,'string');A(v.readerEvidence.length>100);A(!/[A-Za-z\u3400-\u9fff]|식신|상관|정인|편인|정관|편관|천간|지장간/.test(v.readerEvidence));A(v.readerEvidence.includes('예측하지 않습니다.'));A(v.readerEvidence.includes('같은 종류에 속하지만'));A(v.readerEvidence.includes('출생 때에도'));A.notEqual(v.readerEvidence,v.originalEvidence);A(g.body[0].includes(v.periodText));A.equal(v.additionalPaidTopic,false);A.equal(v.saleApproved,false);
  // exact row/receipt/sections from same current report only; no inferred
  // role family or approximate body match even if a receipt looks plausible.
  for(const mutate of [
   r=>delete r.meta.deliveryContract,r=>r.meta.deliveryContract.kind='legacy',r=>r.meta.deliveryContract.saleApproved=true,r=>r.meta.deliveryContract.actualTopicCount++,
   r=>r.meta.deliveryContract.plannedIds.reverse(),r=>r.meta.deliveryContract.chapters.find(x=>x.id===target.prior).deliveredTopicIds.reverse(),
   r=>r.meta.deliveryContract.valueDisclosure.kind='report-value-disclosure-v1',r=>r.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true,
   r=>delete r.meta.deliveryContract.valueDisclosure.sameNatalPairPriorTopics,r=>r.meta.deliveryContract.valueDisclosure.sameNatalPairPriorTopics[key]=['saju_core.temperament'],
   r=>r.meta.deliveryContract.valueDisclosure.sameNatalPairAlreadyDeliveredTopicCount=0,r=>r.meta.deliveryContract.valueDisclosure.sameNatalPairAlreadyDeliveredTopicIds.push('year_2027.change'),
   r=>r.meta.chart.month='甲子',r=>r.meta.mbti='INTJ',r=>r.meta.readerDecision='다른 질문',r=>r.meta.targetYear=2028,
   r=>find(r,id).body[0]+=' 다른 문장',r=>find(r,id).bodyLabels[0]+=' 다른 제목',r=>find(r,id).evidence[0]+=' 다른 근거',
   r=>find(r,id).evidence[0]=find(r,id).evidence[0].replace('annual.stem','natal.hour.stem'),r=>find(r,id).title+='!',r=>find(r,id).keyJudgment+='!',
   r=>find(r,target.prior).body[v.priorTopicIndex]+=' 다른 문장',r=>find(r,target.prior).bodyLabels[v.priorTopicIndex]+=' 다른 제목',
   r=>find(r,target.prior).evidence[v.priorTopicIndex]+=' 다른 근거',r=>find(r,target.prior).bodyTopics.reverse(),
   r=>find(r,'year_2027').body[0]=find(r,'year_2027').body[0].replace('2028년 2월 4일','2028년 2월 5일'),
   r=>r.sections.reverse(),r=>r.sections.push(clone(find(r,id))),r=>Object.defineProperty(find(r,target.prior),'body',{get(){throw Error('getter must not run')}})
  ]){
   const q=clone(r);mutate(q);A.equal(V.project(find(q,id),q),null);A.equal(browser.project(find(q,id),q),null);negative++;
  }
  A.equal(V.project(clone(s),r),null);negative++;
  A.equal(JSON.stringify(r),snapshot);A(Object.isFrozen(v));
 }
 A.equal(actual,10);A.equal(positive,3);A.equal(nonTarget,7);console.log(JSON.stringify({actual,positive,nonTarget,negative,actualProviderCalls:0,rawImmutable:true,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
