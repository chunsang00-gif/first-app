'use strict';
// Exact report-only fixtures captured from actual ordinary generated keyless rehearsals; no regeneration, provider or payment.
// Baseline toggles only the new view, preserving all prior projections.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=__dirname,read=f=>fs.readFileSync(path.join(base,f),'utf8');
const files=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(r,patched=true){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},c=vm.createContext({window,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{...console,warn(){}},requestAnimationFrame:f=>f()});
 for(const f of files){
  let code=read(f);
  if(!patched&&f==='report-readable-export.js'){const marker='function q1SummaryAllocationProjection(report,gate){';A.equal(code.split(marker).length,2);code=code.replace(marker,marker+'return null;');}
  vm.runInContext(code,c,{filename:f});
 }
 const gate=window.REPORT_VALIDATOR.validate(r),target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},raw=JSON.stringify(r);
 window.REPORT_RENDERER.render(r,target);const saved=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),raw);
 const project=p=>window.REPORT_READER_EXPORT.q1SummaryAllocationProjection?.(p,window.REPORT_VALIDATOR.validate(p))||null;
 return {gate,live:target.innerHTML,saved,project};
}
const sec=(p,id)=>p.sections.find(s=>s.id===id);
(async()=>{
 let actual=0,negative=0,reverseControls=0,old=0;
 const fixture=require('./qa-native-hour-resource-reader-actual-fixtures.json'),controls=require('./qa-q1-summary-old-controls.json');
 for(const v of [fixture,controls]){A.equal(v.providerGenerated,false);A.equal(v.saleApproved,false);A.equal(v.reports.length,2);}
 for(const name of ['68','95']){
  const r=fixture.reports[name==='68'?1:0],a=render(r,false),b=render(r),v=b.project(r);A(a.gate.pass&&b.gate.pass);A.equal(a.project(r),null);A(v,name);A.equal(v.saleApproved,false);
  A.equal(v.additionalPaidTopic,false);A.equal(v.links.length,name==='68'?3:4);A.deepEqual(JSON.parse(JSON.stringify(v.original)),r.finalJudgment);
  for(const k of ['live','saved']){
   const marker='<div class="report-q1-summary-allocation">';A(!a[k].includes(marker));A(b[k].includes(marker));const start=b[k].indexOf(marker),fold=b[k].indexOf('<details class="report-source-fold">',start),end=b[k].indexOf('</details>',fold);A(start>=0&&fold>start&&end>fold);
   A(b[k].slice(start,fold).includes('어느 쪽이 유리한지는 아직 알 수 없습니다.'));
   for(const t of [r.finalJudgment.headline,...r.finalJudgment.body,...r.finalJudgment.strengths,...r.finalJudgment.watchouts,r.finalJudgment.closingQuestion]){
    A(!b[k].slice(start,fold).includes(esc(t)));A(b[k].slice(fold,end).includes(esc(t)));
   }
   for(const t of v.links){const href=k==='live'?'#topic-'+t.chapterId+'-'+t.topicIndex:'#part-'+(t.chapterIndex+1)+'-topic-'+(t.topicIndex+1);A(b[k].includes('href="'+href+'"'));A(b[k].includes('id="'+href.slice(1)+'"'));}
  }
  const z=structuredClone(r);z.meta.readerDecision='대출을 상환할지 적금을 유지할지 고민입니다.';A.equal(b.project(z),null,'question reversal alone cannot qualify');
  const money=sec(z,'money'),i=money.bodyTopics.indexOf('spending'),parts=money.body[i].split('\n\n');money.body[i]=[parts[0],parts[2],parts[1],parts[3]].join('\n\n');
  // Counterfactual paired order only; not an actual second paid manuscript.
  A(b.project(z),'exact paired-order contract and body control');reverseControls++;
  for(const mutate of [
   p=>p.meta.readerDecision+='!',p=>p.meta.targetYear=2026,p=>p.meta.chart.day='甲子',p=>p.meta.chart.hour='甲子',
   p=>p.meta.readerDecisionContext={currentWork:'가상',targetSkill:'가상'},p=>p.meta.decisionContext={currentWork:'가상',targetSkill:'가상'},
   p=>{const c=p.meta.chart,h=c.hour;delete c.hour;c.other=h;Object.setPrototypeOf(c,{hour:h});},
   p=>{const c=p.meta.chart,h=c.hour;Object.defineProperty(c,'hour',{enumerable:true,get(){return h;}});},
   p=>p.meta.deliveryContract.saleApproved=true,p=>p.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true,
   p=>p.meta.deliveryContract.actualTopicCount++,p=>p.meta.deliveryContract.chapters.reverse(),p=>p.sections.reverse(),
   p=>p.cover.description+='!',p=>p.finalJudgment.headline+='!',p=>p.finalJudgment.body[0]+='!',p=>p.finalJudgment.strengths[0]+='!',p=>p.finalJudgment.watchouts[0]+='!',p=>p.finalJudgment.closingQuestion+='!',
   p=>p.finalJudgment.routines.push({trigger:'x',action:'x',reason:'x'}),
   ...['money','career','relationship'].flatMap(id=>['body','bodyLabels','evidence'].map(k=>p=>{const s=sec(p,id),j=s.bodyTopics.indexOf(id==='money'?'spending':id==='career'?'workstyle':'closeness');s[k][j]+='!'}))
  ]){const x=structuredClone(r);mutate(x);A.equal(b.project(x),null,String(mutate));negative++;}
  if(name==='95'){const x=structuredClone(r);sec(x,'money').evidence[0]+='!';A.equal(b.project(x),null);negative++;}
  actual++;
 }
 const oldReport=controls.reports[0],a=render(oldReport,false),b=render(oldReport);A.equal(b.project(oldReport),null);A.equal(a.live,b.live);A.equal(a.saved,b.saved);old++;
 // Existing reviewed money flow has precedence (not a replacement view).
 const knownReport=controls.reports[1],c=render(knownReport,false),d=render(knownReport);A.equal(d.project(knownReport),null);A.equal(c.live,d.live);A.equal(c.saved,d.saved);old++;
 console.log(JSON.stringify({actual,old,negative,reverseControls,fixtureOnly:true,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
