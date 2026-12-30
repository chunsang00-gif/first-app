'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const free=require('./report-reading-sample');
const bridge=require('./qa-v4-classical-wealth-bridge');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const make=(x={})=>facts.build({...base,...x},2027);
const a=make(),b=make({birthTime:'18:20'}),c=make({birthTime:'00:20'});
const before=JSON.stringify([a,b,c]),ra=bridge.compose(a),rb=bridge.compose(b);
assert(ra&&rb);
assert.equal(ra.proof.structure,'expression-mediation');
assert.equal(rb.proof.structure,'role-constraint');
assert.deepEqual(ra.proof.directions.map(x=>x.direction),['left-controls-right','left-generates-right','left-generates-right']);
assert.deepEqual(rb.proof.directions.map(x=>x.direction),['left-controls-right','left-generates-right','left-controls-right']);
assert.deepEqual(ra.proof.sourceRefs,['natal.month.hidden.丙','natal.year.stem','natal.month.stem','natal.hour.stem','facts.structuralEvidence.monthCommand','facts.stemConnections','facts.natalBranchRelations']);
assert.deepEqual(ra.proof.sourceRefs,rb.proof.sourceRefs);
for(const [p,r] of [[a,ra],[b,rb]]){
 assert.equal(r.chapter.id,'saju_core');assert.equal(r.additionalPaidTopic,false);assert.equal(r.paidValueApproved,false);
 assert.equal(r.proof.wholePatternEstablished,false);assert.equal(r.proof.actualOutcomePredicted,false);
 assert(r.proof.competingBranchPairs.length);
 assert.equal(r.chapter.body.length,2);assert(r.chapter.body.every(t=>!/[A-Za-z\p{Script=Han}]/u.test(t)));
 assert.deepEqual(r.free,free.build(p));assert(r.chapter.body.join(' ').length>240);
}
for(const p of [a,b,c]) {const check=require('./report-paid-core-precharge-value').inspect(p.calculationInput);assert.equal(check.eligible,false);assert.equal(check.customerSaleApproved,false);}
assert.notEqual(ra.chapter.body[1],rb.chapter.body[1]);assert.equal(bridge.compose(c),null);assert.equal(JSON.stringify([a,b,c]),before);
let negatives=[make({birthCountry:undefined}),make({unknownBirthTime:true}),make({birthDate:'1996-05-26'}),make({birthTime:'10:20'}),null,{}];
for(const edit of [
 p=>p.chart.hour=b.chart.hour,p=>p.facts.tenGods.hour=b.facts.tenGods.hour,
 p=>p.facts.structuralEvidence.monthCommand.mainHiddenStem='戊',
 p=>p.facts.stemConnections.exposure=[],p=>p.facts.natalBranchRelations.pairs=[],
 p=>p.calculationInput.birthTime='18:20',p=>p.calculationPolicy.solarTermClock='Asia/Tokyo',
 p=>p.facts.tenGods.month.stemTenGod='비견',p=>p.facts.tenGods.year.stemTenGod='정재',
 p=>p.facts.tenGods.month.hiddenStems[0].tenGod='정재',p=>p.facts=b.facts
]){let p=structuredClone(a);edit(p);negatives.push(p);}
for(const n of negatives)assert.equal(bridge.compose(n),null);
console.log(JSON.stringify({status:'pass',canonicalCases:2,neutralCases:1,negativeCases:negatives.length,providerCalls:0,saleApproved:false}));
