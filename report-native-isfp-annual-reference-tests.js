'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const code=fs.readFileSync(__dirname+'/report-readable-export.js','utf8');
const before=code.replace('const view=isCurrentReference?current.view:match.view;','const view=match.view;');assert.notEqual(before,code);
function api(content){const ctx={window:{},console};vm.runInNewContext(content,ctx);return ctx.window.REPORT_READER_EXPORT;}
const a=api(code),b=api(before),equal=(x,y)=>assert.equal(JSON.stringify(x),JSON.stringify(y));
(async()=>{
 let reports=0,positive=0,negative=0;
 for(const kst of [false,true])for(const reverse of [false,true])for(const baseline of [false,true]){
  const run=await require('./qa-normal-native-mbti-comparison-rehearsal').run(reverse,kst,baseline,[]);assert.equal(run.network,0);assert.equal(run.result.status,'ready');
  const r=run.result.report,sec=r.sections.find(x=>x.id==='year_2027'),old=b.annualDayReaderProjection(sec,r),now=a.annualDayReaderProjection(sec,r),raw=JSON.stringify(r);
  if(now?.label==='계산 참고: 태어난 날과 2027년'){
   assert(!reverse);assert.equal(now.index,old.index);assert(now.text.includes('두 가지 세부 분류')&&now.text.includes('서로 마주 보는 조합이나 짝이 되는 조합은 아닙니다.')&&now.text.includes('실제 일이 두 번 일어난다는 뜻도 아닙니다.')&&now.text.includes('구체적인 사건 풀이가 아니라 계산 참고입니다.'));positive++;
   for(const mutate of [x=>x.meta.mbti='ENTP',x=>x.meta.readerDecision+='!',x=>x.meta.deliveryContract.actualTopicCount++,x=>x.meta.deliveryContract.saleApproved=true,x=>x.meta.chart.day='甲子',x=>x.sections.find(s=>s.id==='year_2027').body[1]+='!',x=>x.sections.find(s=>s.id==='year_2027').evidence[1]+='!',x=>x.sections.find(s=>s.id==='year_2027').title+='!']){
    const x=structuredClone(r);mutate(x);const s=x.sections.find(s=>s.id==='year_2027');equal(a.annualDayReaderProjection(s,x),b.annualDayReaderProjection(s,x));negative++;
   }
  }else equal(now,old);
  assert.equal(JSON.stringify(r),raw);reports++;
 }
 assert(positive>0&&positive<reports);
 console.log(JSON.stringify({reports,positive,negative,rawImmutable:true,oldFallbackExact:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
