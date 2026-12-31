'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=__dirname,read=(f,patched)=>{let code=fs.readFileSync(path.join(base,f),'utf8');if(f==='report-readable-export.js'&&!patched){const mark='function annualLearningAllocationProjection(section,report,gate){';A([1,2].includes(code.split(mark).length));code=code.replace(mark,mark+'return null;');}return code;};
const files=Array.from(read('index.html',false).matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
const fixture=require('./qa-native-hour-resource-reader-actual-fixtures.json');A.equal(fixture.providerGenerated,false);A.equal(fixture.saleApproved,false);const [r,old]=fixture.reports;
function render(report,patched=true){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:report.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};const c=vm.createContext({window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()});
 for(const f of files)vm.runInContext(read(f,patched),c,{filename:f});
 const gate=window.REPORT_VALIDATOR.validate(report),target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},raw=JSON.stringify(report);
 window.REPORT_RENDERER.render(report,target);const saved=window.REPORT_READER_EXPORT.build(report);A.equal(JSON.stringify(report),raw);
 return {gate,live:target.innerHTML,saved,project:p=>window.REPORT_READER_EXPORT.annualRepeatFamilyProjection(p.sections.find(s=>s.id==='year_2027'),p,window.REPORT_VALIDATOR.validate(p)),validate:p=>window.REPORT_VALIDATOR.validate(p)};
}
const a=render(r,false),b=render(r),v=b.project(r);A(a.gate.pass&&b.gate.pass);A.equal(a.project(r),null);A(v);A.equal(v.index,0);
const prior=render(old,false),priorNew=render(old);A.equal(prior.live,priorNew.live);A.equal(prior.saved,priorNew.saved);
const gen=r.sections.find(s=>s.id==='year_2027');
for(const [key,tag,next] of [['live','id="detail-year_2027"','id="topic-year_2027-1"'],['saved','<article id="part-6">','id="part-6-topic-2"']]){
 const split=h=>{const start=h.indexOf(tag),end=h.indexOf(next,start);A(start>=0&&end>start);return [h.slice(0,start),h.slice(start,end),h.slice(end)];};
 const x=split(a[key]),y=split(b[key]);A.equal(x[0],y[0]);A.equal(x[2],y[2]);A(y[1].includes(v.label));A(y[1].includes(v.keyJudgment));for(const p of v.text.split('\n\n'))A(y[1].includes(p));A(!y[1].includes(gen.body[0].split('\n\n')[1]));
}
const sec=(p,id)=>p.sections.find(x=>x.id===id),clone=structuredClone;
let negatives=0;
for(const mut of [
 p=>p.meta.chart.hour='乙卯',
 p=>p.meta.chart.year='丁亥',
 p=>p.meta.chart.day='己丑', // same unseen role possible, wrong real day refs not scope of this view
 p=>p.meta.chart.month='己卯', // no first natal counterpart 丙
 p=>p.meta.chart.year='乙巳', // earlier natal 丙 should change selected ref
 p=>p.meta.chart.hour='丁丑', // annual 丁 newly repeated plus bad correlation
 p=>sec(p,'year_2027').body[0]+=' 추가',
 p=>sec(p,'year_2027').evidence[0]+=' 추가',
 p=>sec(p,'year_2027').bodyLabels[0]+=' 추가',
 p=>sec(p,'year_2027_career').body[0]+=' 추가',
 p=>sec(p,'year_2027_career').bodyLabels[0]+=' 추가',
 p=>sec(p,'year_2027_career').evidence[0]=sec(p,'year_2027_career').evidence[0].split(' / 해석: ')[0],
 p=>sec(p,'year_2027_career').evidence[0]=sec(p,'year_2027_career').evidence[0].replace('natal.month.hidden.丙','natal.month.hidden.甲'),
 p=>p.meta.deliveryContract.valueDisclosure.annualRoleAlreadyNatalTopicIds.push('year_2027.change'),
 p=>p.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds=p.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.filter(x=>x!=='year_2027.change'),
 p=>sec(p,'year_2027').body[1]+=' 추가',
 p=>sec(p,'year_2027').evidence[1]=sec(p,'year_2027').evidence[1].split(' / 해석: ')[0],
 p=>sec(p,'year_2027').evidence[2]=sec(p,'year_2027').evidence[2].replace('태어난 시간의 丑','태어난 시간의 卯'),
 p=>p.meta.targetYear=2028
]){const z=clone(r);mut(z);const got=b.project(z);A.equal(got,null);negatives++;}
const absent=clone(r);absent.sections=absent.sections.filter(x=>x.id!=='year_2027_career');const c=absent.meta.deliveryContract;c.chapters=c.chapters.filter(x=>x.id!=='year_2027_career');c.plannedIds=c.plannedIds.filter(x=>x!=='year_2027_career');c.actualChapterCount--;c.actualTopicCount--;c.evidenceEligibleTopicUpperBound--;c.valueDisclosure.topicCount--;A(b.validate(absent).pass);A.equal(b.project(absent),null);negatives++;
console.log(JSON.stringify({actualNew:1,priorActualUnchanged:1,negative:negatives,missingDomainValidStructuralFallback:true,triadRootAndOtherHtmlExact:true,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));
