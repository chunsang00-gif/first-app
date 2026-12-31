'use strict';
// Exact four reviewed existing recap navigation entries, not new strengths,
// weaknesses or additional paid topics. Real normal-flow mock reports only.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),V=require('./report-native-balanced-recap-view'),F=require('./report-facts-node'),D=require('./report-delivery-scope'),L=require('./report-source-ledger'),B=require('./report-fact-bindings');
const configs={money94entp:{id:'money',topic:'earning',roles:['식신','정재'],refs:['natal.year.hidden.丁','natal.year.hidden.戊']},isfp:{id:'money',topic:'earning',roles:['상관','편재'],refs:['natal.year.hidden.丁','natal.year.hidden.戊']},work62:{id:'career',topic:'growth',roles:['정인','편인'],refs:['natal.hour.hidden.丁','natal.year.hidden.丙']},stress86:{id:'stress',topic:'trigger',roles:['정관','편관'],refs:['natal.year.stem','natal.hour.hidden.丁']}};
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('./report-native-balanced-recap-view'),'utf8'),ctx);const browser=ctx.window.REPORT_NATIVE_BALANCED_RECAP_VIEW;
(async()=>{let actual=0,positive=0,negative=0,nonTarget=0;
for(const name of ['money','money00','money64','money90','money94entp','work62','stress86','pressure','isfp','stress86-reverse']){
 const special=name==='isfp',rev=name==='stress86-reverse',f=special?null:require('./qa-authored-'+(rev?'stress86':name)+'-full-rehearsal'),x=special?await require('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await f.rehearse('authored',rev),input=special?x.input:rev?f.REVERSE_INPUT:f.INPUT,r=x.result.report,raw=JSON.stringify(r);
 A.equal(x.result.status,'ready');A.equal(x.actualModelCalls??x.network,0);actual++;
 const v=V.project(r),c=configs[name];
 if(!c){A.equal(v,null);A.equal(browser.project(r),null);nonTarget++;continue;}
 A(v);A.equal(JSON.stringify(v),JSON.stringify(browser.project(r)));positive++;
 const packet=F.build(input,2027),bindings=B.build(packet),s=r.sections[v.chapterIndex];
 A.deepEqual(D.clientContract({report:r,packet,coverage:x.result.coverage,qa:x.result.qa}),r.meta.deliveryContract);
 A.equal(s.id,c.id);A.equal(s.bodyTopics[v.topicIndex],c.topic);A.equal(v.topicId,c.topic);A.equal(v.chapterId,c.id);
 A.deepEqual(L.usedPaths(s,c.topic),c.refs);
 A.deepEqual(c.refs.map(ref=>bindings.find(b=>b.id===ref)?.tenGod),c.roles);
 A.equal(v.heading,'앞선 풀이에서 다시 볼 점');A.equal(v.linkText,'도움이 될 조건과 주의할 점: '+s.bodyLabels[v.topicIndex]);
 A.deepEqual(v.originalStrengths,r.finalJudgment.strengths);A.deepEqual(v.originalWatchouts,r.finalJudgment.watchouts);
 A.equal(v.additionalPaidTopic,false);A.equal(v.saleApproved,false);A(Object.isFrozen(v));A(Object.isFrozen(v.originalStrengths));A(Object.isFrozen(v.originalWatchouts));
 for(const mutate of [
  q=>delete q.meta.deliveryContract,q=>q.meta.deliveryContract.saleApproved=true,q=>q.meta.deliveryContract.actualTopicCount++,q=>q.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true,
  q=>q.meta.chart.month='甲子',q=>q.meta.mbti='INTJ',q=>q.meta.readerDecision='다른 질문',q=>q.cover.description+='!',q=>q.finalJudgment.body[0]+='!',
  q=>q.finalJudgment.strengths[0]+='!',q=>q.finalJudgment.watchouts[0]+='!',q=>q.finalJudgment.closingQuestion+='!',
  q=>q.sections[v.chapterIndex].body[v.topicIndex]+='!',q=>q.sections[v.chapterIndex].bodyLabels[v.topicIndex]+='!',q=>q.sections[v.chapterIndex].evidence[v.topicIndex]+='!',
  q=>q.sections[v.chapterIndex].bodyTopics.push('unknown'),q=>q.sections.reverse(),q=>q.sections.push(structuredClone(q.sections[v.chapterIndex])),
  q=>Object.defineProperty(q.sections[v.chapterIndex],'body',{get(){throw Error('getter must not run')}})
 ]){const q=structuredClone(r);mutate(q);A.equal(V.project(q),null);A.equal(browser.project(q),null);negative++;}
 A.equal(JSON.stringify(r),raw);
}
A.equal(actual,10);A.equal(positive,4);A.equal(nonTarget,6);A.equal(negative,76);
console.log(JSON.stringify({actual,positive,nonTarget,negative,actualProviderCalls:0,rawImmutable:true,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
