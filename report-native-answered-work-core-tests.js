'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const {rehearse}=require('./qa-authored-career-decade-full-rehearsal'),oldReports=require('./qa-career-decade-legacy-old9.json'),V=require('./report-native-answered-work-core-view'),T=require('./report-native-career-decade-view'),A=require('./report-native-annual-continuation-view'),F=require('./report-facts-node'),B=require('./report-fact-bindings'),L=require('./report-source-ledger');
const files=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(r,next){
 const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ENTJ',readerDecision:'다른 화면에서 입력한 고민',name:''})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{...console,warn(){}},requestAnimationFrame:f=>f()};
 for(const n of files){if(!next&&n==='report-native-answered-work-core-view.js')continue;let code=fs.readFileSync(path.join(__dirname,n),'utf8');
  // Keep independent general date localization in both versions. Disable only the reviewed career projection under test.
  if(!next&&n==='report-native-career-decade-view.js'){const marker='function project(section,report){';assert.equal(code.split(marker).length,2);code=code.replace(marker,marker+'return null;');}
  if(!next&&n==='report-native-annual-continuation-view.js'){const marker='function project(section,report){';assert.equal(code.split(marker).length,2);code=code.replace(marker,marker+'if(report?.meta?.chart?.year==="甲辰"&&report?.meta?.chart?.month==="己巳")return null;');}
  vm.runInNewContext(code,ctx);
 }
 const raw=JSON.stringify(r),gate=win.REPORT_RENDERER.render(r,target),html=win.REPORT_READER_EXPORT.build(r);assert.equal(JSON.stringify(r),raw);return {live:target.innerHTML,html,gate,reader:win.REPORT_READER_EXPORT,locate:win.REPORT_BUYER_QUESTION_LINKS.locateDelivered(r)};
}
function assertLocalDates(r,views,iso,localized){
 const career=r.sections.find(s=>s.id==='career'),i=career.bodyTopics.indexOf('change');
 assert(i>=0);assert(career.body[i].includes(iso));assert(career.evidence[i].includes(iso));
 for(const v of views)for(const k of ['live','html']){
  assert(v[k].includes(esc(localized)));assert(!v[k].includes(esc(iso)));
 }
}
(async()=>{
 let actual=0,old=0,other=0,negative=0,ownerLinks=0;
 for(const reverse of [false,true]){
  const run=await rehearse(reverse),r=run.result.report,v=V.project(r),core=r.sections[0],career=r.sections.find(s=>s.id==='career'),temporal=T.project(career,r);
  assert.equal(run.result.status,'ready');assert.equal(run.actualProviderCalls,0);assert(v&&temporal);assert.equal(r.meta.deliveryContract.actualChapterCount,7);assert.equal(r.meta.deliveryContract.actualTopicCount,10);
  const packet=F.build(run.input,2027),bindings=B.build(packet),originalCore=run.checkpoints[0].sections[0];assert.deepEqual(packet.chart,r.meta.chart);assert.deepEqual(originalCore,core);
  for(const [sec,topic] of [[core,'temperament'],[core,'strength'],[career,'growth']]){
   const capture=run.requests.find(x=>x.raw?.chapters?.[sec.id]?.paragraphs?.[topic]?.text),raw=capture.raw.chapters[sec.id].paragraphs[topic],i=sec.bodyTopics.indexOf(topic),refs=L.usedPaths(sec,topic);
   assert.equal(raw.text,sec.body[i]);assert.equal(raw.label,sec.bodyLabels[i]);assert.deepEqual(raw.basis.refs,refs);
   for(const ref of refs)assert.deepEqual(capture.p.source[ref],bindings.find(b=>b.id===ref));
  }
  const a=render(r,false),b=render(r,true);assert(a.gate.pass&&b.gate.pass&&!b.gate.customerSaleApproved);assert.deepEqual(JSON.parse(JSON.stringify(b.locate.related)),v.answer);assert.equal(v.answer.topicId,'growth');assert.equal(v.answer.topicIndex,1);
  const annual=r.sections.map(s=>A.project(s,r)).filter(Boolean);assert.equal(annual.length,reverse?0:1);
  for(const k of ['live','html']){
   assert(b[k].includes(esc(v.question))&&!b[k].includes('다른 화면에서 입력한 고민'));assert(b[k].includes(v.core.title)&&!a[k].includes(v.core.title));
   for(const [i,text] of v.core.body.entries())assert(b[k].includes(b.reader.readerParagraphHtml(text,v.core.bodyLabels[i],true)));
   assert(b[k].includes(b.reader.readerParagraphHtml(temporal.text,temporal.label,true)));
   const href=k==='live'?'#topic-career-1':'#part-4-topic-2';assert(b[k].includes('href="'+href+'"')&&b[k].includes('id="'+href.slice(1)+'"'));
   assert(b[k].includes('고민에 대한 자세한 풀이'));assert(!b[k].includes('이 보고서에서는 두 선택을 직접 비교하는 풀이가 제공되지 않았습니다.'));
   assert(b[k].includes('별도 유료 가치로 보지 않음')&&b[k].includes('<strong>살려 볼 점</strong>')&&b[k].includes('<strong>주의할 점</strong>'));
   assert(b[k].includes('실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.'));
   for(const z of annual){assert(b[k].includes(esc(z.readerEvidence))&&!b[k].includes(esc(z.originalEvidence)));assert.doesNotMatch(z.readerEvidence,/[A-Za-z\p{Script=Han}]/u);assert(b[k].includes(b.reader.readerParagraphHtml(z.originalText,z.originalLabel,true)));assert(b[k].includes(z.linkText));assert.equal(z.priorTopicId,'growth');ownerLinks++;}
  }
  for(const mutate of [x=>x.meta.readerDecision+='!',x=>x.meta.deliveryContract.saleApproved=true,x=>x.meta.deliveryContract.actualTopicCount++,x=>x.meta.chart.hour='甲子',x=>x.meta.mbti='ENTP',x=>x.meta.readerDecisionContext={currentWork:'가상 작업',targetSkill:'가상 배움'},x=>x.sections[0].body[0]+='!',x=>x.sections[0].evidence[0]+='!',x=>x.sections[0].bodyLabels[1]+='!',x=>x.sections.find(s=>s.id==='career').body[1]+='!',x=>x.sections.find(s=>s.id==='career').evidence[1]+='!',x=>x.sections.find(s=>s.id==='career').bodyTopics[1]='other',x=>x.sections.reverse(),x=>x.cover.description+='!',x=>x.finalJudgment.body[0]+='!']){
   const bad=structuredClone(r);mutate(bad);assert.equal(V.project(bad),null);const x=render(bad,true);assert(!x.live.includes(v.core.title));assert(!x.html.includes(v.core.title));negative++;
  }
  const hostile=structuredClone(r);Object.defineProperty(hostile.meta,'readerDecision',{enumerable:true,get(){throw Error('getter');}});assert.equal(V.project(hostile),null);negative++;
  actual++;
 }
 for(const r of oldReports){assert.equal(V.project(r),null);assert.equal(T.project(r.sections.find(s=>s.id==='career'),r),null);assert(!r.sections.some(s=>A.project(s,r)));const a=render(r,false),b=render(r,true);assert.equal(a.live,b.live);assert.equal(a.html,b.html);assert(!b.locate);const dates=[
 ['2023-05-10 02:20부터 2033-05-10 02:20 직전까지','2023년 5월 10일 오전 2시 20분부터 2033년 5월 10일 오전 2시 20분 직전까지'],
 ['2020-05-25 08:20부터 2030-05-25 08:20 직전까지','2020년 5월 25일 오전 8시 20분부터 2030년 5월 25일 오전 8시 20분 직전까지']
 ];assertLocalDates(r,[a,b],...dates[old]);old++;}
 for(const n of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){
  const x=await require('./qa-authored-'+n+'-full-rehearsal').rehearse(),r=x.result.report;assert.equal(x.actualModelCalls,0);assert.equal(V.project(r),null);const a=render(r,false),b=render(r,true);assert.equal(a.live,b.live);assert.equal(a.html,b.html);if(n==='pressure')assertLocalDates(r,[a,b],'2025-03-15 14:20부터 2035-03-15 14:20 직전까지','2025년 3월 15일 오후 2시 20분부터 2035년 3월 15일 오후 2시 20분 직전까지');if(n==='work62')assert.equal(b.locate.related.topicId,'growth');other++;
 }
 assert.equal(ownerLinks,2);
 console.log(JSON.stringify({actual,old,other,negative,ownerLinks,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
