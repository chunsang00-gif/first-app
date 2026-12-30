'use strict';
// Actual keyless legacy compiler source proof and adversarial direct helper tests.
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request');
const H=require('./report-money-earning-reader-v2');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP'};
function compile(input){
 const packet=F.build(input,2027),id='money';
 const prompt={stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{...G.forRequest([id],packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const compiled=W.compile(prompt),task=compiled.task.chapters[id].topics.earning;
 return {packet,compiled,task,old:task?.sourceOwnedInterpretiveThesis?.earnedValueConditionalReading,proof:H.build(packet,task,compiled.source)};
}
function assertRefused(f,label){
  let result;try{result=f();}catch{return;}
  assert(!result,label);
}
function main(){
 assert.equal(process.env.NODE_ENV,'test');
 let count=0,bridged=0,unsupported=0,classicCount=0,visibleNonAdjacent=0,negatives=0;
 const groups={};
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
  const input={...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h};
  const {task,proof,old}=compile(input),thesis=task?.sourceOwnedInterpretiveThesis;
  if(!old){assert(!proof);unsupported++;continue;}
  if(thesis.exactStemBridge){assert(!proof);bridged++;continue;}
  assert(proof);count++;
  const family=old.categories.join('/');groups[family]=(groups[family]||0)+1;
  assert.deepEqual(proof.sourceRefs,old.sourceRefs);assert.equal(old.relation,'resource');assert.equal(proof.condition,old.computedCondition);
  assert.deepEqual(proof.classic,thesis.classicalOutputWealthCandidate);
  for(const key of ['additionalPaidTopic','independentPaidValueApproved','observedIncome','financialOutcomeVerified','traditionalPriorityAssessed'])assert.equal(proof[key],false);
  assert.equal(/[\u3400-\u9fff]/u.test(proof.text),false);
  assert.equal(proof.text.split('\n\n').length,proof.classic?4:3);
  if(proof.classic){
   classicCount++;const c=proof.classic;
   assert(c.candidateOnly&&c.literalElementCycleOnly);
   assert.deepEqual(c.sourceRefs,old.sourceRefs);
   for(const k of ['actualFlowEstablished','monthPatternChosen','dayMasterStrengthVerified','financialOutcomeVerified'])assert.equal(c[k],false);
   if(!c.hiddenSourceInPair){assert(!c.adjacentVisibleStems);visibleNonAdjacent++;assert.deepEqual(c.betweenPillars,['month','day']);assert(proof.text.includes('태어난 달과 태어난 날'));}
  }
 }
 assert.deepEqual({count,classicCount,visibleNonAdjacent,bridged,unsupported},{count:274,classicCount:141,visibleNonAdjacent:1,bridged:86,unsupported:24});
 assert.deepEqual(groups,{'식신/편재':61,'상관/편재':70,'식신/정재':80,'상관/정재':63});
 const cases=['1964-02-10','1964-05-10','1964-08-10','1964-11-15','1973-05-25'].map((birthDate,i)=>compile({...base,birthDate,birthTime:i===4?'14:20':'02:20'}));
 assert.equal(new Set(cases.slice(0,4).map(r=>r.old.categories.join('/'))).size,4);
 assert.equal(new Set(cases.slice(0,4).map(r=>r.proof.text)).size,4);
 for(const r of cases){
  const {packet,compiled,task,proof}=r;
  for(const edit of [
   t=>t.sourceOwnedInterpretiveThesis.earnedValueConditionalReading.categories.reverse(),
   t=>t.sourceOwnedInterpretiveThesis.earnedValueConditionalReading.relation='reverse',
   t=>t.sourceOwnedInterpretiveThesis.earnedValueConditionalReading.sourceRefs.reverse(),
   t=>t.sourceOwnedInterpretiveThesis.earnedValueConditionalReading.observedIncome=true,
   t=>t.sourceOwnedInterpretiveThesis.earnedValueConditionalReading.guaranteedOutcome=true,
   t=>t.sourceOwnedInterpretiveThesis.sourceRoles[0].tenGod='정인',
   t=>t.sourceOwnedInterpretiveThesis.classicalMonthQuestion={invented:true},
   t=>t.sourceOwnedInterpretiveThesis.classicalOutputWealthCandidate=null,
  ]){
   const bad=structuredClone(task);edit(bad);
   if(JSON.stringify(bad)===JSON.stringify(task))continue;
   assertRefused(()=>H.build(packet,bad,compiled.source),'forged task allowed');negatives++;
  }
  const foreign=cases.find(x=>x!==r);
  assertRefused(()=>H.build(foreign.packet,task,compiled.source),'foreign chart allowed');negatives++;
  const source=structuredClone(compiled.source);source[proof.sourceRefs[0]].tenGod='정인';
  assertRefused(()=>H.build(packet,task,source),'foreign ledger allowed');negatives++;
  const altered=structuredClone(packet);altered.chart.day='甲子';
  assertRefused(()=>H.build(altered,task,compiled.source),'forged packet allowed');negatives++;
  if(proof.classic)for(const edit of [c=>c.sourceLayers.reverse(),c=>c.hiddenSourceInPair=!c.hiddenSourceInPair,c=>c.betweenPillars.push('hour'),c=>c.adjacentVisibleStems=!c.adjacentVisibleStems,c=>c.actualFlowEstablished=true,c=>c.financialOutcomeVerified=true]){
   const bad=structuredClone(task);edit(bad.sourceOwnedInterpretiveThesis.classicalOutputWealthCandidate);
   if(JSON.stringify(bad)===JSON.stringify(task))continue;
   assertRefused(()=>H.build(packet,bad,compiled.source),'forged classic proof allowed');negatives++;
  }
 }
 const money=compile(require('./qa-authored-money-full-rehearsal').INPUT);
 assert.deepEqual(money.proof.sourceRefs,['natal.year.hidden.丁','natal.year.hidden.戊']);
 assert(money.proof.text.includes('같은 곳의 또 다른 글자'));
 const pressure=compile(require('./qa-authored-pressure-full-rehearsal').INPUT);
 assert(pressure.task.sourceOwnedInterpretiveThesis.exactStemBridge);assert.equal(pressure.proof,null);
 console.log(JSON.stringify({sourceProof:'PASS',cohort:384,count,classicCount,visibleNonAdjacent,bridged,unsupported,groups,negativeControls:negatives,representatives:5,actualModelCalls:0,saleApproved:false}));
}
if(require.main===module)main();
module.exports={compile};
