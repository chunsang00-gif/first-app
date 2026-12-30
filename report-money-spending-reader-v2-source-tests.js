'use strict';
const assert=require('node:assert/strict'),H=require('./report-money-spending-reader-v2');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request');
const D=require('./report-paid-reader-question-domain'),A=require('./report-paid-reader-question-application');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP'};
function compile(input){
 const packet=F.build(input,2027),id='money';
 const prompt={stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{...G.forRequest([id],packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const compiled=W.compile(prompt),task=compiled.task.chapters[id]?.topics.spending;
 const proof=task?H.build(packet,task,compiled.source):null;
 return {packet,compiled,task,proof};
}
function run(){
 assert.equal(process.env.NODE_ENV,'test');
 const counts={pair:0,bridge:0,single:0,noRoute:0},reps=[];let reverse=0;
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
  const input={...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h,readerDecision:H.Q1};
  const f=compile(input),t=f.task;
  if(!t?.buyerCurrentQuestion){counts.noRoute++;assert.equal(f.proof,null);}
  else if(t.sourceOwnedInterpretiveThesis?.exactStemBridge){counts.bridge++;assert.equal(f.proof,null);}
  else if(!t.sourceOwnedInterpretiveThesis){counts.single++;assert.equal(f.proof,null);}
  else {counts.pair++;assert(f.proof);if(reps.length<4)reps.push(f);}
  const rev=compile({...input,readerDecision:H.Q2});
  assert.equal(Boolean(f.proof),Boolean(rev.proof));
  if(f.proof){
   assert.deepEqual(f.proof.sourceRefs,rev.proof.sourceRefs);
   const a=f.proof.text.split('\n\n'),b=rev.proof.text.split('\n\n');
   assert.equal(a[0],b[0]);assert.equal(a[2],b[2]);assert(a[1].startsWith('적금을'));assert(b[1].startsWith('대출을'));
   for(const r of [f,rev]){
    const p=r.proof;assert(!/[\u3400-\u9fff]/.test(p.text));assert.equal(p.saleApproved,false);
    assert(D.addressesDeliveredQuestion(p.question,'money',p.text));
    assert.deepEqual(A.inspect({label:p.label,text:p.text,basis:{refs:p.sourceRefs,interpretation:p.interpretation,condition:p.condition,limit:p.limit}},r.task.buyerCurrentQuestion),[]);
   }
   reverse++;
  }
 }
 assert.deepEqual(counts,{pair:190,bridge:34,single:147,noRoute:13});assert.equal(reverse,190);
 const exactly=compile({...require('./qa-authored-money-full-rehearsal').INPUT,readerDecision:H.Q1});assert(exactly.proof);reps.push(exactly);
 let negative=0;
 for(const r of reps){
  const {packet,task,compiled,proof}=r;
  for(const mutate of [
   t=>t.sourceOwnedInterpretiveThesis.sourceRoles.reverse(),
   t=>t.sourceOwnedInterpretiveThesis.sourceElementRelation.elementalDirection='control-on-day',
   t=>t.sourceOwnedInterpretiveThesis.sourceElementRelation.realizedEffect=true,
   t=>t.sourceOwnedInterpretiveThesis.sourceDecisionContrast.directionalOwner='first',
   t=>t.sourceOwnedInterpretiveThesis.exactStemBridge={invented:true},
   t=>t.buyerCurrentQuestion.sourceRefs.reverse(),
   t=>t.buyerCurrentQuestion.question=H.Q2,
   t=>t.buyerCurrentQuestion.customerInputAsNatalProof=true,
   t=>t.citableFacts.find(x=>x.id===proof.sourceRefs[0]).stem='甲'
  ]){
   const bad=structuredClone(task);mutate(bad);assert.throws(()=>H.build(packet,bad,compiled.source));negative++;
  }
  const source=structuredClone(compiled.source);source[proof.sourceRefs[1]].observedBehavior=true;assert.throws(()=>H.build(packet,task,source));negative++;
  const p=structuredClone(packet);p.chart.hour='甲子';assert.throws(()=>H.build(p,task,compiled.source));negative++;
 }
 const different=compile({...base,birthDate:'1994-10-15',birthTime:'02:20',readerDecision:'적금과 주식을 비교하고 싶습니다.'});assert.equal(different.proof,null);negative++;
 console.log(JSON.stringify({status:'direct-source-pass',counts,cohort:384,reverseCohort:384,reverseEligible:reverse,negatives:negative,actualModelCalls:0,saleApproved:false}));
}
if(require.main===module)run();
module.exports={compile};
