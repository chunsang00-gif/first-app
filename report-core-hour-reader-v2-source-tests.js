'use strict';
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request');
const H=require('./report-core-hour-reader-v2');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function compile(input){
 const packet=F.build(input,2027),id='saju_core';
 const prompt={stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{...G.forRequest([id],packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},paidWholeNatalContext:true,separateReaderQuestionFromCore:true,priorSections:[]};
 const compiled=W.compile(prompt),task=compiled.task.chapters[id].topics.temperament;
 return {packet,compiled,task,proof:H.build(packet,task,compiled.source)};
}
function main(){
 assert.equal(process.env.NODE_ENV,'test');
 const supported=[];let ext=0,pair=0,unsupported=0;
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
  const input={...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h};
  const r=compile(input);
  if(r.task.sourceOwnedHourExtension)ext++;
  if(r.task.sourceOwnedHourPairMeaning)pair++;
  if(r.proof)supported.push(r);else unsupported++;
 }
 assert.deepEqual({ext,pair,eligible:supported.length,unsupported},{ext:154,pair:68,eligible:8,unsupported:376});
 const fixture=compile(require('./qa-authored-money64-full-rehearsal').INPUT);assert(fixture.proof);
 supported.push(fixture);
 const groups={};let negatives=0;
 for(const r of supported){
  const {packet,compiled,task,proof}=r;
  const p=task.sourceOwnedHourPairMeaning;
  assert.equal(p.elementDirection,'day-controls');
  assert.deepEqual(proof.sourceRefs,p.sourceRefs);
  const key=p.hourVisibleStem+'/'+p.hourHiddenStem;
  groups[key]=(groups[key]||0)+1;
  assert.equal(proof.text.split('\n\n').length,3);
  assert(!/[\u3400-\u9fff]/.test(proof.text));
  assert.equal(proof.saleApproved,false);
  assert.equal(proof.additionalPaidTopic,false);
  assert.equal(proof.independentPaidValueApproved,false);
  assert.equal(proof.observedPersonalBehavior,false);
  assert.deepEqual(require('./report-paid-core-hour-pair-reader-gate').inspectParagraph(proof.text,p),[]);
  assert.deepEqual(require('./report-paid-core-hour-reader-application').inspect({label:proof.label,text:proof.text,basis:{refs:proof.sourceRefs,interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}},'',task.sourceOwnedHourExtension,{natalOnly:true}),[]);
  for(const mutate of [
   t=>t.sourceOwnedHourPairMeaning.elementDirection='control-on-day',
   t=>t.sourceOwnedHourPairMeaning.sourceRefs.reverse(),
   t=>t.sourceOwnedHourPairMeaning.hourHiddenRole='정재',
   t=>t.sourceOwnedHourExtension.wholeNatalCategoryDistinct=false,
   t=>t.sourceOwnedHourExtension.repeatedExactStemNatalRefs.push('natal.year.stem'),
   t=>t.sourceOwnedHourExtension.readerDomain='skill',
   t=>t.sourceOwnedHourExtension.premiumValueApproved=true,
   t=>t.calculatedOpening.text='wrong',
   t=>t.citableFacts=t.citableFacts.filter(x=>x.id!==proof.sourceRefs[0]),
   t=>t.citableFacts.find(x=>x.id===proof.sourceRefs[0]).stem='甲',
   t=>t.mode='state-limits',t=>t.requiredSourceKinds.push('invented')
  ]){
   const bad=structuredClone(task);mutate(bad);
   assert.throws(()=>H.build(packet,bad,compiled.source)); negatives++;
  }
  for(const mutate of [
   s=>s[proof.sourceRefs[0]].observedBehavior=true,
   s=>s[proof.sourceRefs[1]].tenGod='정재',
   s=>delete s[proof.sourceRefs[1]],
   s=>s['natal.month.stem'].tenGod='변조'
  ]){
   const bad=structuredClone(compiled.source);mutate(bad);
   assert.throws(()=>H.build(packet,task,bad));negatives++;
  }
  const bad=structuredClone(packet);bad.chart.hour='甲子';
  assert.throws(()=>H.build(bad,task,compiled.source)); negatives++;
 }
 assert.deepEqual(groups,{'壬/丁':7,'戊/癸':2});
 console.log(JSON.stringify({sourceProof:'PASS',cohort:384,extensions:ext,distinctPairs:pair,eligible:8,unsupported,extra64:1,groups,negatives,actualModelCalls:0,saleApproved:false}));
}
if(require.main===module)main();
module.exports={compile};
