'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const BASE=false,NEXT=true,R=x=>require('./'+x),V=R('report-native-balanced-recap-view'),L=R('report-source-ledger'),F=R('report-facts-node');
const configs={money94entp:{name:'entp',id:'money',topic:'earning',roles:['식신','정재']},isfp:{name:'isfp',id:'money',topic:'earning',roles:['상관','편재']},work62:{name:'work62',id:'career',topic:'growth',roles:['정인','편인']},stress86:{name:'stress86',id:'stress',topic:'trigger',roles:['정관','편관']}};
const Q=(s)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const banner='<aside role="note" style="padding:16px;background:#fff2ca;color:#312000;border:2px solid #925c00;font:700 16px/1.6 sans-serif;margin:12px">가상 입력값·모의 응답으로 정상 생성 흐름을 검수한 전체 보고서입니다. 실제 유료 분석 또는 판매용이 아닙니다.</aside>';
function render(dir,r){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const n of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-readable-export.js','report-validator.js','report-renderer.js']){
  let code=fs.readFileSync(path.join(__dirname,n),'utf8');if(!dir&&n==='report-readable-export.js'){const marker='function balancedRecapProjection(report,gate){';A.equal(code.split(marker).length,2);code=code.replace(marker,marker+'return null;');}vm.runInNewContext(code,ctx,{filename:n});
 }
 const before=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass&&!gate.customerSaleApproved);let html=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),before);return {live:target.innerHTML,html,gate,view:window.REPORT_READER_EXPORT.balancedRecapProjection?.(r,gate)};
}
(async()=>{let actual=0,positive=0,negative=0,nonTarget=0;const output=[];
for(const name of ['money','money00','money64','money90','money94entp','work62','stress86','pressure','isfp','stress86-reverse']){
 const special=name==='isfp',rev=name==='stress86-reverse',f=special?null:R('qa-authored-'+(rev?'stress86':name)+'-full-rehearsal'),x=special?await R('qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await f.rehearse('authored',rev),input=special?x.input:rev?f.REVERSE_INPUT:f.INPUT,r=x.result.report,raw=JSON.stringify(r);
 A.equal(x.result.status,'ready');A.equal(x.actualModelCalls??x.network,0);actual++;
 const before=render(BASE,r),after=render(NEXT,r),v=V.project(r),c=configs[name];
 if(!c){A.equal(v,null);A.equal(after.view,null);A.equal(after.html,before.html);A.equal(after.live,before.live);nonTarget++;continue;}
 A(v);A(after.view);positive++;
 const packet=F.build(input,2027),bindings=R('report-fact-bindings').build(packet),s=r.sections[v.chapterIndex];A.equal(s.id,c.id);A.equal(s.bodyTopics[v.topicIndex],c.topic);A.equal(v.topicId,c.topic);A.equal(v.chapterId,c.id);
 const roles=L.usedPaths(s,c.topic).map(ref=>bindings.find(b=>b.id===ref)?.tenGod);A.deepEqual(roles,c.roles);
 A(v.linkText.endsWith(s.bodyLabels[v.topicIndex]));A.deepEqual(v.originalStrengths,r.finalJudgment.strengths);A.deepEqual(v.originalWatchouts,r.finalJudgment.watchouts);
 A.equal(v.additionalPaidTopic,false);A.equal(v.saleApproved,false);A.equal(JSON.stringify(r),raw);
 for(const [mode,old,now,href] of [['live',before.live,after.live,'#topic-'+v.chapterId+'-'+v.topicIndex],['html',before.html,after.html,'#part-'+(v.chapterIndex+1)+'-topic-'+(v.topicIndex+1)]]){
  const fold=now.match(/<div class="report-balanced-recap">[\s\S]*?<\/details><\/div>/);A(fold,mode);A(fold[0].includes('앞선 풀이에서 다시 볼 점'));A(fold[0].includes('href="'+href+'"'));A(fold[0].includes(Q(v.linkText)));A.equal((now.match(new RegExp('id="'+href.slice(1)+'"','g'))||[]).length,1);
  A(fold[0].includes('<details class="report-source-fold"><summary>기존 총평의 살려 볼 점·주의할 점</summary>'));A(!/<details[^>]*\bopen\b/.test(fold[0]));const closed=fold[0].slice(0,fold[0].indexOf('<details'));
  A(!closed.includes(Q(r.finalJudgment.strengths[0])));A(!closed.includes(Q(r.finalJudgment.watchouts[0])));
  // The baseline removes only this balanced allocation, not earlier
  // approved source-exact reader projections. Money94's visible watchout
  // has been shortened; the new collapsed source fold must still be raw.
  const originalPromise='함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.';
  const displayedPromise='책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.';
  if(special){A.deepEqual(r.finalJudgment.watchouts,[originalPromise]);A(old.includes(Q(displayedPromise)));A(!old.includes(Q(originalPromise)));A(!closed.includes(Q(displayedPromise)));A(!fold[0].includes(Q(displayedPromise)));}
  for(const text of [...r.finalJudgment.strengths,...r.finalJudgment.watchouts]){
   A(fold[0].includes(Q(text)));
   A(old.includes(Q(special&&text===originalPromise?displayedPromise:text)));
  }
  A(fold[0].includes('실제 성격을 확인한 결과가 아니라'));A(!/natal\.|annual\.stem|[\u3400-\u9fff]/.test(fold[0]));
  const oldRecap=old.match(mode==='live'?/<p class="conditional-recap-note">[\s\S]*?<div class="final-watchouts">[\s\S]*?<\/div>/:/<p class="conditional-recap-note">[\s\S]*?<p><strong>주의할 점<\/strong><\/p><ul>[\s\S]*?<\/ul>/);
  A(oldRecap,mode);A.equal(now.replace(fold[0],'__RECAP__'),old.replace(oldRecap[0],'__RECAP__'),mode+' outside changed');
 }
 for(const mutate of [
  q=>delete q.meta.deliveryContract,q=>q.meta.deliveryContract.saleApproved=true,q=>q.meta.deliveryContract.actualTopicCount++,q=>q.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true,
  q=>q.meta.chart.month='甲子',q=>q.meta.mbti='INTJ',q=>q.meta.readerDecision='다른 질문',q=>q.cover.description+='!',q=>q.finalJudgment.body[0]+='!',
  q=>q.finalJudgment.strengths[0]+='!',q=>q.finalJudgment.watchouts[0]+='!',q=>q.finalJudgment.closingQuestion+='!',
  q=>q.sections[v.chapterIndex].body[v.topicIndex]+='!',q=>q.sections[v.chapterIndex].bodyLabels[v.topicIndex]+='!',q=>q.sections[v.chapterIndex].evidence[v.topicIndex]+='!',
  q=>q.sections[v.chapterIndex].bodyTopics.push('unknown'),q=>q.sections.reverse(),q=>q.sections.push(structuredClone(q.sections[v.chapterIndex])),
  q=>Object.defineProperty(q.sections[v.chapterIndex],'body',{get(){throw Error('getter must not run')}})
 ]){const q=structuredClone(r);mutate(q);A.equal(V.project(q),null);negative++;}
}
console.log(JSON.stringify({actual,positive,nonTarget,negative,actualProviderCalls:0,rawImmutable:true,output},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
