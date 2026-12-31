'use strict';
const A=require('assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const base=__dirname,read=(f,patched)=>{let code=fs.readFileSync(path.join(base,f),'utf8');if(f==='report-readable-export.js'&&!patched){const mark='if(row.canonicalHourPair){';A.equal(code.split(mark).length,2);code=code.replace(mark,mark+'return null;');}return code;};
const fixture=require('./qa-native-hour-resource-reader-actual-fixtures.json');A.equal(fixture.providerGenerated,false);A.equal(fixture.saleApproved,false);const [r,old]=fixture.reports;
const files=Array.from(read('index.html',false).matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
function render(report,patched=true){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:report.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};const c=vm.createContext({window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()});
 for(const f of files)vm.runInContext(read(f,patched),c,{filename:f});
 const gate=window.REPORT_VALIDATOR.validate(report),target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},raw=JSON.stringify(report);
 window.REPORT_RENDERER.render(report,target);const saved=window.REPORT_READER_EXPORT.build(report);A.equal(JSON.stringify(report),raw);
 return {gate,live:target.innerHTML,saved,window,project:(p)=>window.REPORT_READER_EXPORT.nativeHourRoleFamilyProjection(p.sections.find(s=>s.id==='saju_core'),p,window.REPORT_VALIDATOR.validate(p))};
}
const baseline=render(r,false),fresh=render(r),view=fresh.project(r);
A(baseline.gate.pass&&fresh.gate.pass);A.equal(baseline.project(r),null);A(view);A.equal(view.index,0);
for(const [key,tag] of [['live','id="topic-saju_core-0"'],['saved','id="part-1-topic-1"']]){
 const end=key==='live'?'</div>':'</section>';
 const cut=h=>{let start=h.indexOf(tag),last=h.indexOf(end,start)+end.length;A(start>=0&&last>start);return [h.slice(0,start),h.slice(start,last),h.slice(last)];};
 const a=cut(baseline[key]),b=cut(fresh[key]);A.equal(a[0],b[0]);A.equal(a[2],b[2]);A(b[1].includes(view.label));for(const line of view.text.split('\n\n'))A(b[1].includes(line));A(a[1].includes(r.sections[0].body[0]));
}
const old1=render(old,false),old2=render(old);A.equal(old1.live,old2.live);A.equal(old1.saved,old2.saved);A.equal(JSON.stringify(old1.project(old)),JSON.stringify(old2.project(old)));
let negatives=0;for(const mut of [
 p=>p.meta.chart.hour='乙卯', // parity legal, day-hour stem inconsistency
 p=>p.meta.chart.year='丁亥', // parity legal, year-month stem inconsistency
 p=>p.meta.chart.day='己丑', // repeated hidden 癸 outside hour
 p=>p.meta.chart.year='乙丑',
 p=>p.meta.chart.hour='甲子',
 p=>p.meta.chart.month='己卯',
 p=>p.meta.chart.extra='己丑',
 p=>p.sections[0].body[0]+=' 추가',
 p=>p.sections[0].bodyLabels[0]+=' 추가',
 p=>p.sections[0].evidence[0]+=' 추가',
 p=>p.sections[0].evidence[0]=p.sections[0].evidence[0].replace('시지 癸 편재','시지 癸 정재'),
 p=>p.sections[0].evidence[0]=p.sections[0].evidence[0].replace(/^temperament: natal.hour.stem \(시간 乙 편관\); natal.hour.hidden.癸 \(시지 癸 편재\)/,'temperament: natal.hour.hidden.癸 (시지 癸 편재); natal.hour.stem (시간 乙 편관)'),
 p=>p.sections[0].evidence[1]=p.sections[0].evidence[1].replace('natal.month.hidden.甲','natal.month.hidden.丙'),
 p=>p.sections[0].evidence[1]=p.sections[0].evidence[1].split(' / 해석: ')[0],
 p=>p.sections[0].evidence[1]=p.sections[0].evidence[1].replace(/ \/ 해석: .*? \/ 조건: /,' / 해석:  / 조건: '),
 p=>p.sections[0].evidence[1]=p.sections[0].evidence[1].replace(/ \/ 조건: .*? \/ 한계: /,' / 조건: 새 유료 해석 / 한계: '),
 p=>p.sections[0].evidence[1]=p.sections[0].evidence[1].replace(/ \/ 한계: .*$/,' / 한계: 실제 행동을 확인함'),
 p=>p.sections[0].body[1]+=' 추가',
 p=>p.sections[0].bodyLabels[1]+=' 추가',
 p=>p.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds=p.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.filter(x=>x!=='saju_core.strength'),
 p=>p.meta.readerDecision='대출을 상환할지 적금을 유지할지 고민입니다.',
 p=>p.meta.deliveryContract.saleApproved=true,
]){const b=structuredClone(r);mut(b);A.equal(fresh.project(b),null);negatives++;}
console.log(JSON.stringify({actualNew:1,priorActualUnchanged:1,negative:negatives,exactOtherHtml:true,rawImmutable:true,topicCount:r.meta.deliveryContract.actualTopicCount,provider:0,merchant:0,saleApproved:false}));
