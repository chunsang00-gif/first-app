// Independent verification of exact Node/browser MBTI agreement/header copy.
// Keyless actual compiler proof plus real full ordinary and archival fixtures.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const V=require('./report-native-mbti-header-view'),C=require('./report-native-mbti-reader-copy');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request');
const H=require('./report-native-mbti-comparison'),O=require('./report-native-mbti-difference-omission');
const ID='mbti_contradiction',KEY='sourceOwnedNativeMbtiComparisonReader';
const types=[...'EI'].flatMap(e=>[...'SN'].flatMap(s=>[...'TF'].flatMap(t=>[...'JP'].map(j=>e+s+t+j))));
const stems='甲乙丙丁戊己庚辛壬癸',gd={'比肩':'비견','劫财':'겁재','食神':'식신','伤官':'상관','偏财':'편재','正财':'정재','七杀':'편관','正官':'정관','偏印':'편인','正印':'정인'};
const oracle=require('lunar-javascript').LunarUtil.SHI_SHEN;
let tableChecks=0;for(const d of stems)for(const m of stems){assert.equal(V.chartRole(d,m),gd[oracle[d+m]]);tableChecks++;}
for(const x of ['',null,'甲乙','x',{},[],false]){assert.equal(V.chartRole(x,'甲'),null);assert.equal(V.chartRole('甲',x),null);}
const win={document:{}},ctx={window:win};for(const file of ['report-native-mbti-reader-copy.js','report-native-mbti-header-view.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
const B=win.REPORT_NATIVE_MBTI_HEADER_VIEW,BC=win.REPORT_NATIVE_MBTI_READER_COPY;
assert(B&&BC);
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',birthDate:'1994-10-15',birthTime:'02:20',mbti:'ISFP'},reps={};
for(let year=1964;year<=2000&&Object.keys(reps).length<10;year+=3)for(let month=1;month<=12;month++){
 const input={...base,birthDate:year+'-'+String(month).padStart(2,'0')+'-15'},p=F.build(input,2027),role=p.facts.tenGods.month.stemTenGod;if(!reps[role])reps[role]=input;}
let direct=0;
for(const [role,input] of Object.entries(reps))for(const type of types){
 const p=F.build({...input,mbti:type},2027),q={stage:'body',facts:p,requestedSections:[ID],paidNativeMbtiDimensions:true,paidNativeMbtiComparisonReader:true,paidNativeMbtiDifferenceOmission:true,analysisGuidance:{...G.forRequest([ID],p.person.mbti),editorialBlueprint:O.ordinaryPlan(p,G.preflight(p))}};
 const c=W.compile(q),task=c.task.chapters[ID].topics.agreement,proof=H.build(p,task,c.source);assert.deepEqual(proof,task[KEY]);
 const actual={};for(const k of ['label','text','interpretation','condition','limit'])actual[k]=proof[k];
 assert.deepEqual(C.comparisonFor(type,role),actual);
 assert.equal(JSON.stringify(BC.comparisonFor(type,role)),JSON.stringify(actual));
 assert.equal(JSON.stringify(BC.headerFor(type,role)),JSON.stringify(C.headerFor(type,role)));
 assert.equal(V.chartRole(p.chart.day[0],p.chart.month[0]),role); // actual day/month stems
 direct++;
}
assert.equal(direct,160);
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');
 const names=['money','money00','money64','money90','money94entp','pressure','stress86','work62'],rows=[];
 let neg=0;
 for(const name of names){
  const a=await require('./qa-authored-'+name+'-full-rehearsal').rehearse(),r=a.result.report,s=r.sections.find(x=>x.id===ID);
  assert.equal(a.actualModelCalls,0);assert.equal(a.result.status,'ready');
  const raw=JSON.stringify(r),eligible=!['pressure','stress86'].includes(name);
  assert.equal(V.verified(s,r),eligible,name+' actual guard');assert.equal(B.verified(s,r),eligible,name+' browser guard');
  if(eligible){
   const mutated=[
    (r,s)=>s.title+='!',(r,s)=>s.keyJudgment+='!',(r,s)=>r.meta.chart.month=r.meta.chart.month[0]==='甲'?'乙丑':'甲辰',
    (r,s)=>r.meta.chart.day=r.meta.chart.day[0]==='甲'?'乙丑':'甲子',(r,s)=>r.meta.mbti=r.meta.mbti==='INTJ'?'ENFP':'INTJ',
    (r,s)=>r.meta.targetYear=2026,(r,s)=>s.bodyLabels[0]+='!',(r,s)=>s.body[0]+='!',(r,s)=>s.evidence[0]+='!',
    (r,s)=>s.evidence[0]=s.evidence[0].replace('natal.month.stem','natal.hour.stem'),
    (r,s)=>r.meta.deliveryContract.chapters.find(x=>x.id===ID).allowedTopicIds.push('difference'),
    (r,s)=>r.meta.deliveryContract.valueDisclosure.frameworkComparisonTopicIds.push(ID+'.difference'),
    (r,s)=>r.meta.deliveryContract.saleApproved=true,
    (r,s)=>r.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true,
    (r,s)=>r.meta.deliveryContract.chapters.find(x=>x.id===ID).deliveredTopicIds.reverse(),
    (r,s)=>r.meta.deliveryContract.actualTopicCount++,
    (r,s)=>r.meta.deliveryContract.valueDisclosure.topicCount++,
    (r,s)=>r.sections.push({...s}),
    (r,s)=>r.meta.deliveryContract.chapters.push({...r.meta.deliveryContract.chapters.find(x=>x.id===ID)}),
    (r,s)=>r.meta.chart.year='甲丑',
    (r,s)=>r.meta.chart.day='甲A',
    (r,s)=>{s.title='입력한 성격 유형과 출생 풀이';s.keyJudgment='직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.';}
   ];
   for(const fn of mutated){const x=structuredClone(r),y=x.sections.find(z=>z.id===ID);fn(x,y);assert.equal(V.verified(y,x),false,name+' '+fn);assert.equal(B.verified(y,x),false);neg++;}
  }else{
   const role=V.chartRole(r.meta.chart.day[0],r.meta.chart.month[0]),x=structuredClone(r),y=x.sections.find(z=>z.id===ID);
   Object.assign(y,C.headerFor(r.meta.mbti,role));assert.equal(V.verified(y,x),false);assert.equal(B.verified(y,x),false);
  }
  assert.equal(JSON.stringify(r),raw);rows.push({name,eligible});
 }
 assert.equal(neg,132);
 console.log(JSON.stringify({status:'pass',direct,tableChecks,whole:rows.length,neg,rows,actualModelCalls:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
