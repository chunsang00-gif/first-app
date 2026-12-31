'use strict';const A=require('assert/strict'),fs=require('fs'),vm=require('vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(r,patched){const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const n of paths){let js=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patched&&n==='report-readable-export.js')js=js.replace("(row.suffix===parts[1]||id==='relationship'&&refs.length===1&&truthfulSingletonReaderSuffixes[r1]===parts[1])","row.suffix===parts[1]");vm.runInNewContext(js,ctx,{filename:n});} const snap=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const projection=['career','relationship','year_2027'].map(id=>window.REPORT_READER_EXPORT.genericLearningFollowthrough?.(r.sections.find(s=>s.id===id),r,gate)),html=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),snap);return {projection,html,live:target.innerHTML,probe:(x,g=gate)=>['career','relationship','year_2027'].map(id=>window.REPORT_READER_EXPORT.genericLearningFollowthrough(x.sections.find(s=>s.id===id),x,g)),gate};}




(async()=>{const {rehearse}=require('./qa-authored-generic-learning-full-rehearsal');let actual=0,context=0,old=0,negative=0,samples=[];
for(const [date,time,variant] of [['1964-09-15','02:20',''],['1964-09-15','14:20',''],['1976-02-15','02:20',''],['1976-02-15','14:20',''],['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse'],['1976-02-15','14:20','reverse-generic']]){
 const previous=await rehearse(date,time,variant),corrected=await rehearse(date,time,variant,true);
 A.equal(previous.actualProviderCalls,0);A.equal(corrected.actualProviderCalls,0);
 const original=previous.result.report,r=corrected.result.report,prior=render(original,false),archival=render(original,true),red=render(r,false),green=render(r,true);
 A.equal(prior.html,archival.html);A.equal(prior.live,archival.live);old++;
 const oldCopy=structuredClone(original);oldCopy.sections.find(s=>s.id==='relationship').evidence=structuredClone(r.sections.find(s=>s.id==='relationship').evidence);A.deepEqual(oldCopy,r);
 if(variant==='context'||variant==='reverse'){A(green.projection.every(v=>!v));A.equal(red.html,green.html);A.equal(red.live,green.live);context++;continue;}
 A(red.projection.every(v=>!v));A(green.projection.every(Boolean));A(archival.projection.every(Boolean));A.equal(green.html,archival.html);A.equal(green.live,archival.live);actual++;samples.push(r);
}
const sec=r=>r.sections.find(s=>s.id==='relationship');
for(const r of [samples[0],samples[2]]){
 const check=render(r,true);
 for(const change of [
  q=>sec(q).evidence[0]=sec(q).evidence[0].replace('한 가지','두 가지'),
  q=>sec(q).evidence[0]=sec(q).evidence[0].replace('실제 사건을 예측하지 않습니다.','실제 사건을 판단합니다.'),
  q=>sec(q).evidence[0]=sec(q).evidence[0].replace(' / 해석: ','; natal.year.stem (연간 甲 정인) / 해석: '),
  q=>sec(q).evidence[0]=sec(q).evidence[0].replace('natal.day.hidden.','natal.year.hidden.'),
  q=>sec(q).evidence[0]=sec(q).evidence[0].replace(/편인|편재/,'정인'),
  q=>sec(q).evidence[0]=sec(q).evidence[0].replace('가상의','실제'),
  q=>sec(q).body[0]+=' 추측',
  q=>q.meta.deliveryContract.chapters.find(s=>s.id==='relationship').deliveredTopicIds.push('expression'),
 ]){const bad=structuredClone(r);change(bad);A(check.probe(bad).every(v=>!v),'negative '+negative);negative++;}
}
const swapped=structuredClone(samples[0]);sec(swapped).evidence[0]=sec(swapped).evidence[0].split(' / 해석: ')[0]+' / 해석: '+sec(samples[2]).evidence[0].split(' / 해석: ')[1];A(render(samples[0],true).probe(swapped).every(v=>!v));negative++;
console.log(JSON.stringify({actual,context,old,negative,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));})().catch(e=>{console.error(e.stack);process.exitCode=1});
