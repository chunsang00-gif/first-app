'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js'];
function load(patch){
 const window={};for(const n of paths){let code=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patch&&n==='report-readable-export.js'){
  code=code.replace('if(!legalDeliveredNatalPillars(chart))return null;','if(!valid(chart?.day)||!valid(chart?.year)||!valid(chart?.month)||(chart.hour!=null&&!valid(chart.hour)))return null;').replace('||!legalDeliveredNatalPillars(m.chart)','');
 }vm.runInNewContext(code,{window,console},{filename:n});}return {V:window.REPORT_VALIDATOR,R:window.REPORT_READER_EXPORT};
}
const canonical=load(true),old=load(false),project=(lib,r,name,g=lib.V.validate(r))=>name==='clash'?lib.R.natalClashReaderProjection(r.sections.find(s=>s.id==='relationship'),r,g):lib.R.genericLearningFinalReader(r,g);
(async()=>{
 const reports=[
  ['clash',(await require('./qa-authored-money90-full-rehearsal').rehearse()).result.report],
  ['reverse',(await require('./qa-authored-generic-learning-full-rehearsal').rehearse('1976-02-15','14:20','reverse-generic')).result.report]
 ];let negatives=0,previouslyAccepted=0,unknown=0,archives=0;
 for(const [name,r] of reports){
  const base=canonical.V.validate(r),snapshot=JSON.stringify(r),v=project(canonical,r,name);A(base.pass&&v);A.equal(JSON.stringify(v),JSON.stringify(project(old,r,name)));
  for(const pos of ['year','month','day','hour']){
   const x=structuredClone(r),p=x.meta.chart[pos],stems='甲乙丙丁戊己庚辛壬癸',idx=stems.indexOf(p[0]);x.meta.chart[pos]=stems[idx^1]+p[1];
   const fresh=canonical.V.validate(x);A(fresh.pass); // validator remains structural by design
   if(project(old,x,name))previouslyAccepted++;
   A.equal(project(canonical,x,name,fresh),null);A.equal(project(canonical,x,name,base),null);negatives+=2;
  }
  const noHour=structuredClone(r);noHour.meta.chart.hour=null;A.equal(JSON.stringify(project(canonical,noHour,name)),JSON.stringify(project(old,noHour,name)));unknown++;
  A.equal(JSON.stringify(r),snapshot);
 }
 for(const r of [...require('./qa-career-decade-legacy-old9.json'),require('./qa-reverse-work62-legacy-1800.json')]){
  for(const name of ['clash','reverse'])A.equal(JSON.stringify(project(canonical,r,name)),JSON.stringify(project(old,r,name)));archives++;
 }
 A.equal(previouslyAccepted,5);
 console.log(JSON.stringify({actual:2,previouslyAccepted,negatives,unknown,archives,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
