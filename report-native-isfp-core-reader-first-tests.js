'use strict';
// Review-only copy bound to complete prior source section, chart, type, year and question.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const original=fs.readFileSync(__dirname+'/report-readable-export.js','utf8');
const marker='const reviewedWorkStressCore=[';
const start=original.indexOf(marker)+marker.length; // locate entry via brace scanner, not string matching
function firstEntryEnd(code,pos){let depth=0,string=false,escape=false;for(let i=pos;i<code.length;i++){const c=code[i];if(string){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')string=false;continue;} if(c==='"'){string=true;continue;}if(c==='{')depth++;if(c==='}'&&--depth===0)return i+1;}throw Error('entry end');}
const first=original.indexOf('{',start),stop=firstEntryEnd(original,first);const e=JSON.parse(original.slice(first,stop));assert.equal(e.mbti,'ISFP');assert.equal(e.view.title,'함께 내기로 한 돈, 내가 쓸 수 있는 돈');
assert(e.view.body[0].includes('수입과 다른 지출이 그대로라면 내게 남는 돈은 줄어들겠지요.'));
assert(e.view.body[1].includes('앞의 풀이는 함께 내는 비용에서 내 몫을, 여기서는 맡은 돈이나 물건을 어디까지 쓸 수 있는지를 설명합니다.'));
const old=original.slice(0,first)+original.slice(stop+1);
function api(code){const c={window:{},console};vm.runInNewContext(code,c);return c.window.REPORT_READER_EXPORT;}
const a=api(original),b=api(old);const equal=(x,y)=>assert.equal(JSON.stringify(x),JSON.stringify(y));
(async()=>{
 const r=(await require('./qa-authored-money-full-rehearsal').rehearse()).result.report,sec=r.sections[0],raw=JSON.stringify(r);
 const v=a.coreReaderProjection(sec,r);for(const k of ['title','keyJudgment','bodyLabels','body'])equal(v[k],e.view[k]);assert.equal(JSON.stringify(r),raw);
 for(const field of ['title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence','id']){
  const x=structuredClone(r),s=x.sections[0];if(Array.isArray(s[field]))s[field][0]+='!';else s[field]+='!';equal(a.coreReaderProjection(s,x),b.coreReaderProjection(s,x));
 }
 for(const field of ['mbti','readerDecision','targetYear','chart']){const x=structuredClone(r);if(field==='chart')x.meta.chart.hour='甲子';else x.meta[field]='!';equal(a.coreReaderProjection(x.sections[0],x),b.coreReaderProjection(x.sections[0],x));}
 for(const id of ['money94entp','work62','stress86','money00','money64','money90','pressure']){const x=(await require('./qa-authored-'+id+'-full-rehearsal').rehearse()).result.report;equal(a.coreReaderProjection(x.sections[0],x),b.coreReaderProjection(x.sections[0],x));}
 console.log(JSON.stringify({actual:1,otherActual:7,negative:12,rawImmutable:true,oldFallbackExact:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
