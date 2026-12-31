'use strict';
// Reader-only date localization from actual ordinary mocked report.
// Format exact retained dates, never recalculate or change raw evidence.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const files=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const esc=x=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canonical='2019-04-06 02:20부터 2029-04-06 02:20 직전까지';
const korean='2019년 4월 6일 오전 2시 20분부터 2029년 4월 6일 오전 2시 20분 직전까지';
function render(r,baseline=false){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const f of files){
  let src=fs.readFileSync(path.join(__dirname,f),'utf8');
  if(baseline&&f==='report-native-career-decade-view.js')src=src.replace('function localizeVerifiedPeriod(section,report){','function localizeVerifiedPeriod(section,report){return null;');
  vm.runInNewContext(src,ctx);
 }
 const gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);
 return {window,gate,live:target.innerHTML,saved:window.REPORT_READER_EXPORT.build(r)};
}
const sec=r=>r.sections.find(s=>s.id==='career');
(async()=>{
 const x=await require('./qa-authored-money95-full-rehearsal').rehearse(require('./qa-authored-money95-manuscript.json'));
 A.equal(x.result.status,'ready');A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);
 const r=x.result.report,s=sec(r),i=s.bodyTopics.indexOf('change'),snap=JSON.stringify(r),fresh=render(r);
 const project=(q,g=fresh.gate)=>fresh.window.REPORT_READER_EXPORT.careerDecadeProjection(sec(q),q,g);
 const result=project(r);A(result,'actual verified career date not localized');
 A.equal(result.index,i);A.equal(result.formatOnly,true);A.equal(result.label,s.bodyLabels[i]);
 A.equal(result.text,s.body[i].replace(canonical,korean));
 A(s.evidence[i].includes(canonical));A(s.body[i].includes(canonical));
 const baseline=render(r,true);
 for(const [oldHtml,newHtml] of [[baseline.live,fresh.live],[baseline.saved,fresh.saved]]){
  const raw=esc(s.body[i]);A(oldHtml.includes(raw));A.equal(newHtml,oldHtml.replace(raw,esc(result.text)));
 }
 const bads=[
  q=>sec(q).evidence[i]=sec(q).evidence[i].replace('02:20','02:21'),
  q=>sec(q).body[i]=sec(q).body[i].replace('02:20','02:21'),
  q=>{for(const k of ['body','evidence'])sec(q)[k][i]=sec(q)[k][i].replaceAll('04-06','04-31')},
  q=>{for(const k of ['body','evidence'])sec(q)[k][i]=sec(q)[k][i].replaceAll('02:20','25:20')},
  q=>{for(const k of ['body','evidence'])sec(q)[k][i]=sec(q)[k][i].replace('2029-04-06','2018-04-06')},
  q=>sec(q).body[i]+=' '+canonical,
  q=>sec(q).evidence[i]+=' '+canonical,
  q=>{for(const k of ['body','evidence'])sec(q)[k][i]=sec(q)[k][i].replace('직전까지','까지')},
  q=>sec(q).evidence[i]=sec(q).evidence[i].replace('fortune.activeDecade','fortune.other'),
  q=>sec(q).body[i]=sec(q).body[i].replace('2027년을 포함하는 기간','2028년을 포함하는 기간'),
  q=>q.meta.deliveryContract.saleApproved=true,
  q=>q.meta.deliveryContract.chapters.find(z=>z.id==='career').deliveredTopicIds=['workstyle'],
  q=>q.meta.targetYear=2028
 ];
 for(const mutate of bads){const q=structuredClone(r);mutate(q);A.equal(project(q),null);}
 A.equal(project(r,{...fresh.gate,scopeVerification:'unknown'}),null);
 A.equal(JSON.stringify(r),snap);
 console.log('PASS actual career period localization: 1 actual, '+(bads.length+1)+' false/ambiguous controls, visible date only, exclusive end preserved, raw immutable, provider0/merchant0');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
