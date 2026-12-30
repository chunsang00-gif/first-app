'use strict';
// Independent, keyless presentation QA against actual compiled/decoded canonical rows.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fixture=require('./report-annual-reader-projection-fixture');
const window={
 CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},
 LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},
 REPORT_VALIDATOR:{validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract'})},
 REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}
};
const document={body:{classList:{add(){}}},getElementById(){return null}};
const ctx={window,document,console,requestAnimationFrame:fn=>fn()};
for(const file of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'])
 vm.runInNewContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
const reader=window.REPORT_READER_EXPORT;
const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
function view(report){
 const raw=JSON.stringify(report);
 const output=reader.build(report);
 assert.equal(window.REPORT_RENDERER.render(report,target).pass,true);
 assert.equal(JSON.stringify(report),raw,'projection mutated raw report');
 return [target.innerHTML,output];
}
const records=fixture.build();
const expected=['94','96','one-no-repeat','one-repeat','two-repeat'];
let positive=0,negative=0;
const clone=structuredClone;
for(const rec of records){
 const report=clone(rec.report),s=report.sections[0];
 report.meta.deliveryContract={valueDisclosure:{kind:'test-only fixture receipt marker'}};
 report.finalJudgment={closingQuestion:'테스트 외곽 문구'};
 const original=JSON.stringify(report);
 const projection=reader.annualDayReaderProjection(s,report);
 if(!expected.includes(rec.id)){
  assert.equal(projection,null,rec.id);
  for(const html of view(report))assert(html.includes(s.body[0]));
  negative++;continue;
 }
 assert.equal(projection?.index,s.bodyTopics.indexOf('impact'),rec.id);
 const i=projection.index;
 assert.equal(rec.proof.mode,'secondary-table-only');
 assert.equal(rec.proof.primary.length,0);
 assert.equal(rec.proof.secondary.length,rec.id.startsWith('one')?1:2);
 assert.equal(typeof projection.label,'string');
 assert.notEqual(projection.text,s.body[i]);
 assert(projection.text.includes(rec.proof.secondary.length===1?'한 가지':'두 가지'));
 assert.doesNotMatch(projection.text,/아래 글자는|[子丑寅卯辰巳午未申酉戌亥]/);
 const display=reader.readerParagraphHtml(projection.text,projection.label,true);
 for(const html of view(report)){
  assert(html.includes(display),rec.id+' projected body missing');
  assert(html.includes(s.body[0]),rec.id+' companion lost');
  assert(!html.includes(s.body[i]),rec.id+' old body still visible');
  assert(html.includes(s.keyJudgment),rec.id+' judgment changed');
  assert.match(html,/1개 장 · 세부 풀이 2개/);
 }
 assert.equal(JSON.stringify(report),original);
 positive++;
 const controls=[
  r=>r.meta.chart.day='甲子',r=>r.meta.chart.hour='甲辰',r=>r.meta.chart.month='癸酉',
  r=>r.meta.chart.year='乙酉',r=>r.meta.chart.extra='ignored',r=>delete r.meta.chart.hour,
  r=>r.meta.targetYear=2026,r=>r.meta.targetYear='2027',r=>delete r.meta.targetYear,
  (r,x)=>x.title+='!',(r,x)=>x.keyJudgment+='!',(r,x)=>x.id='money',
  (r,x)=>x.body[i]+='!',(r,x)=>x.bodyLabels[i]+='!',(r,x)=>x.evidence[i]+='!',
  (r,x)=>x.bodyTopics.reverse(),(r,x)=>x.body.reverse(),(r,x)=>x.bodyLabels.reverse(),(r,x)=>x.evidence.reverse(),
  (r,x)=>{for(const k of ['bodyTopics','bodyLabels','body','evidence'])x[k].reverse()},
  (r,x)=>delete x.bodyTopics,(r,x)=>x.bodyTopics.pop(),(r,x)=>x.bodyLabels.pop(),(r,x)=>x.body.pop(),(r,x)=>x.evidence.pop(),
  (r,x)=>x.bodyTopics[0]='impact',(r,x)=>x.bodyTopics[0]='growth',(r,x)=>x.body[0]='',(r,x)=>x.evidence[0]=null,
  (r,x)=>x.bodyLabels[0]=' '
 ];
 for(const mutate of controls){
  const altered=clone(report),a=altered.sections[0];mutate(altered,a);
  if(JSON.stringify(altered)===original)continue;
  const prior=JSON.stringify(altered);
  assert.equal(reader.annualDayReaderProjection(a,altered),null,rec.id+' mutated row accepted');
  assert.equal(JSON.stringify(altered),prior);
  negative++;
 }
 const changed=clone(report),c=changed.sections[0];c.body[i]+=' 다만 다른 문장입니다.';
 for(const html of view(changed)){
  assert(html.includes(c.body[i]));
  assert(!html.includes(display));
 }
 // Cross-chart swap when proof/source differs must not project.
 for(const other of records){
  const otherReport=clone(report);
  otherReport.meta.chart=clone(other.report.meta.chart);
  if(other.id===rec.id||JSON.stringify(otherReport.meta.chart)===JSON.stringify(report.meta.chart))continue;
  const otherSection=other.report.sections[0],otherIx=otherSection.bodyTopics.indexOf('impact');
  if(otherIx>=0&&otherSection.body[otherIx]===s.body[i]&&otherSection.evidence[otherIx]===s.evidence[i])continue; // 94/96 actual identical secondary meaning
  assert.equal(reader.annualDayReaderProjection(otherReport.sections[0],otherReport),null,rec.id+' cross-chart accepted '+other.id);
  negative++;
 }
}
assert.equal(positive,5);
// Full normal pipeline: keyless hand-authored mocked model, not a sale or provider call.
async function fullRehearsal(){
 const full=await require('./qa-authored-money-full-rehearsal').rehearse();
 assert.equal(full.actualModelCalls,0);
 assert.equal(full.merchantCalls,0);
 assert.equal(full.result.status,'ready');
 assert.equal(full.saleApproved,false);
 const report=full.result.report;
 const annual=report.sections.find(s=>s.id==='year_2027');
 assert.equal(report.meta.targetYear,2027);
 assert.equal(report.sections.length,6);
 assert(report.meta.deliveryContract);
 const receipt=JSON.stringify(report.meta.deliveryContract);
 const projection=reader.annualDayReaderProjection(annual,report);
 assert.equal(projection?.index,annual.bodyTopics.indexOf('impact'));
 const display=reader.readerParagraphHtml(projection.text,projection.label,true);
 for(const html of view(report)){
  assert(html.includes(display));
  assert(html.includes(annual.body[0]),'real companion row lost');
  assert(!html.includes(annual.body[projection.index]));
  assert(html.includes(annual.keyJudgment));
  assert(html.includes('6개 장 · 세부 풀이 '+report.sections.reduce((n,x)=>n+x.body.length,0)+'개'));
 }
 assert.equal(JSON.stringify(report.meta.deliveryContract),receipt);
 console.log(JSON.stringify({status:'pass',positive,negative,normalRenderer:true,readableExport:true,rawImmutable:true,fullRehearsal:{chapters:report.sections.length,mockedProviderAttempts:full.mockedProviderAttempts,saleApproved:false},providerCalls:0}));
}
fullRehearsal().catch(e=>{console.error(e);process.exitCode=1;});
