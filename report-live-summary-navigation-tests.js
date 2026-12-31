'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(r){
 const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const context={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()};
 for(const path of paths)vm.runInNewContext(fs.readFileSync(__dirname+'/'+path,'utf8'),context,{filename:path});
 const snapshot=JSON.stringify(r),gate=win.REPORT_RENDERER.render(r,target);
 A.equal(JSON.stringify(r),snapshot);
 return {gate,live:target.innerHTML,export:gate.structuralPass?win.REPORT_READER_EXPORT.build(r):null};
}
function check(r){
 const out=render(r);A(out.gate.pass);
 const nav=out.live.split('<nav class="report-contents"')[1]?.split('</nav>')[0];
 A(nav,'actual report must show table of contents');
 A.equal((nav.match(/<li>/g)||[]).length,r.sections.length,'summary is not a delivered chapter');
 A.equal((nav.match(/href="#detail-/g)||[]).length,r.sections.length);
 for(const section of r.sections){A(nav.includes('href="#detail-'+section.id+'"'));A(out.live.includes('id="detail-'+section.id+'"'));}
 // The offline report already exposes a direct total-summary link.
 A(out.export.includes('href="#final"')&&out.export.includes('id="final"'));
 // Live report should be equally navigable with an unnumbered link to the
 // real final summary, not a fabricated canonical chapter or topic.
 A.equal((nav.match(/href="#report-final-summary"/g)||[]).length,1,'live summary shortcut missing');
 A(nav.includes('</ol><a class="report-summary-shortcut"'),'summary shortcut must be outside numbered chapters');
 A.equal((out.live.match(/id="report-final-summary"/g)||[]).length,1);
 A(out.live.includes('<section class="section final-card" id="report-final-summary" tabindex="-1"><h2>총평</h2>'));
 A.equal((out.live.match(/id="saveReadableReport"/g)||[]).length,1,'existing offline-save control must remain');
 A(!nav.includes('href="#detail-integrated_judgment"')||r.sections.some(s=>s.id==='integrated_judgment'));
 return out;
}
(async()=>{
 const {rehearse}=require('./qa-authored-generic-learning-full-rehearsal');let actual=0,context=0,archive=0,negative=0;
 const cases=[['1964-09-15','02:20',''],['1964-09-15','14:20',''],['1976-02-15','02:20',''],['1976-02-15','14:20',''],['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse']];
 let sample=null;
 for(const [date,time,variant] of cases){
  const x=await rehearse(date,time,variant);A.equal(x.actualProviderCalls,0);const r=x.result.report,o=check(r);if(!sample)sample=r;if(variant)context++;else actual++;
  if(process.argv.includes('--artifacts'))fs.writeFileSync(__dirname+'/'+date+'-'+time.replace(':','')+(variant?'-'+variant:'')+'-summary-live.html',o.live);
 }
 for(const r of require('./qa-career-decade-legacy-old9.json')){check(r);archive++;}
 const r=require('./qa-reverse-work62-legacy-1800.json');check(r);archive++;
 // Missing or forged delivery scopes must not offer a route to a summary
 // that was not validated. Renderer remains fail-closed.
 for(const change of [r=>delete r.finalJudgment,r=>r.finalJudgment.body=[],r=>r.meta.deliveryContract.actualTopicCount++,r=>r.sections[0].body=[]]){
  const bad=structuredClone(sample);change(bad);const out=render(bad);A(!out.gate.pass);A(!out.live.includes('report-final-summary'));negative++;
 }
 A(fs.readFileSync(__dirname+'/result-dashboard.css','utf8').includes('#report-final-summary{scroll-margin-top:75px}'));
 console.log(JSON.stringify({actual,context,archive,negative,rawImmutable:true,provider:0,merchant:0,browserVerified:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
