'use strict';
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),A=require('./report-paid-annual-reading'),D=require('./report-annual-outcome-gate'),H=require('./report-annual-change-reader-v2');
function compile(input){
 const p=F.build(input,2027),plan=G.preflight(p),work=A.workComparisonInYear(plan);
 const q={stage:'body',facts:p,requestedSections:['year_2027'],analysisGuidance:{editorialBlueprint:{year_2027:plan.year_2027}},paidAnnualNatalRepeat:true,paidWholeNatalContext:true,...(work?{annualWorkInYearRef:work}:{})};
 const c=W.compile(q),task=c.task.chapters.year_2027.topics.change;
 return {p,task,source:c.source,candidate:H.build(p,task,c.source)};
}
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
let eligible=0,omitted=0,repeats=0,roles={},neg=0;
for(let y of [1964,1973,1982,1994,1996,2000])for(let m of [2,5,8,11])for(let d of [10,15,20,25])for(let time of ['02:20','08:20','14:20','20:20']){
 const x=compile({...base,birthDate:`${y}-${('0'+m).slice(-2)}-${d}`,birthTime:time});
 if(!x.candidate){omitted++;continue}
 const r=x.candidate;eligible++;if(r.exactNatalRepeatRefs.length)repeats++;
 roles[r.annualGod]=(roles[r.annualGod]||0)+1;
 assert.deepEqual(r.sourceRefs,['facts.annualTenGods']);
 assert.equal(r.noEventPrediction,true);assert.equal(r.additionalPaidTopic,false);assert.equal(r.saleApproved,false);
 assert.equal(r.verifiedKstSeason.start,'2027-02-04 10:46:18');assert.equal(r.verifiedKstSeason.endExclusive,'2028-02-04 16:31:13');
 assert.deepEqual(D.check({sections:[{id:'year_2027',body:[r.label,r.text,r.limit]}]}),[]);
}
assert.equal(eligible,360);assert.equal(omitted,24);assert.equal(repeats,286);assert.equal(Object.keys(roles).length,10);
const x=compile(require('./qa-authored-money-full-rehearsal').INPUT);assert.equal(x.candidate.annualGod,'상관');assert.equal(x.candidate.verifiedKstSeason,null);assert.deepEqual(x.candidate.exactNatalRepeatRefs,['natal.year.hidden.丁','natal.month.hidden.丁','natal.day.hidden.丁']);
const bad=[
 ({p})=>p.targetYear.pillar='甲子',({p})=>p.facts.annualTenGods.stemTenGod='식신',({p})=>p.chart.year='甲子',
 ({task})=>task.sourceOwnedAnnualIntegratedScope.annualGod='정재',({task})=>task.sourceOwnedAnnualIntegratedScope=null,
 ({source})=>source['facts.annualTenGods'].stemTenGod='편재',({task})=>task.mode='state-limits',
 ({task})=>task.annualWorkInYearRef='natal.month.hidden.丙',({source})=>source['natal.year.hidden.丁'].stem='庚',
 ({task})=>task.sourcePath='facts.natalClashes',({task})=>task.allowedSourceRefs=['annual.stem']
];
for(const mutate of bad){const copy=structuredClone(x);mutate(copy);assert.throws(()=>H.build(copy.p,copy.task,copy.source));neg++;}
for(const d of [10,15,20,25]){const x=compile({...base,birthDate:'1982-07-'+d,birthTime:'08:20'});assert.equal(x.p.chart.month,'丁未');assert.equal(x.candidate,null)}
console.log(JSON.stringify({eligible,omitted,repeats,roles,negative:neg,sameMonthExcluded:4,actual94:true,providerCalls:0}));
