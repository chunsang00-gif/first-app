'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const V=require('./report-annual-personal-plan');
const source=fs.readFileSync(require.resolve('./report-annual-personal-plan'),'utf8'),world={window:{document:{}}};vm.createContext(world);vm.runInContext(source,world);
const A={project:'photo-album',targetDate:'2027-07-15',oneTimeCostWon:30000,monthlyCostWon:15000,months:4,budgetCapWon:100000};
const B={...A,monthlyCostWon:25000};
const reordered=Object.fromEntries(Object.entries(A).reverse());
assert.deepEqual(V.checked(A),V.checked(reordered));assert.equal(JSON.stringify(V.checked(A)),JSON.stringify(V.checked(reordered)));
assert.equal(V.fromInput({}),undefined);assert.equal(V.checked(undefined),undefined);assert.equal(V.readerTask(undefined),undefined);
assert.deepEqual(V.readerTask(A).arithmetic,{estimatedTotalWon:90000,capMinusEstimatedTotalWon:10000});
assert.deepEqual(V.readerTask(B).arithmetic,{estimatedTotalWon:130000,capMinusEstimatedTotalWon:-30000});
for(const date of ['2027-02-05','2027-02-28','2027-12-31'])assert(V.inspect({...A,targetDate:date}).valid);
assert(V.inspect({...A,oneTimeCostWon:0}).valid);assert(V.inspect({...A,monthlyCostWon:0}).valid);
assert(V.inspect({...A,oneTimeCostWon:100000000,monthlyCostWon:100000000,months:12,budgetCapWon:100000000}).valid);
const bad=[null,{},[],Object.create(A),{...A,project:'<script>'},{...A,extra:0},{...A,targetDate:'2027-02-04'},{...A,targetDate:'2027-02-29'},{...A,targetDate:'2028-01-01'},{...A,targetDate:'2027-2-05'},{...A,targetDate:'2027-11-31'},{...A,oneTimeCostWon:-1},{...A,oneTimeCostWon:-0},{...A,oneTimeCostWon:1.5},{...A,monthlyCostWon:Infinity},{...A,monthlyCostWon:100000001},{...A,monthlyCostWon:'15000'},{...A,budgetCapWon:0},{...A,oneTimeCostWon:0,monthlyCostWon:0},{...A,months:0},{...A,months:13},{...A,months:1.5},{...A,months:undefined},{...A,[Symbol('x')]:3}];
let getterReads=0;
const getter={...A};Object.defineProperty(getter,'monthlyCostWon',{enumerable:true,get(){getterReads++;throw Error('getter read');}});bad.push(getter);
for(const x of bad)assert.equal(V.inspect(x).valid,false);assert.equal(getterReads,0);
for(const x of [{annualPersonalPlan:undefined},Object.create({annualPersonalPlan:A}),Object.defineProperty({},'annualPersonalPlan',{get(){getterReads++;throw Error('getter read');}})])assert.throws(()=>V.fromInput(x));assert.equal(getterReads,0);
// UMD browser parity with real separate realm own prototypes.
for(const x of [A,B,reordered,{...A,targetDate:'2027-02-29'},{...A,months:0},null]){
 const serialized=JSON.stringify(x), browser=vm.runInContext('JSON.stringify(window.REPORT_ANNUAL_PERSONAL_PLAN.inspect(JSON.parse('+JSON.stringify(serialized)+')))',world);
 assert.equal(browser,JSON.stringify(V.inspect(x)));
}

const base=require('./qa-authored-money94entp-full-rehearsal').INPUT;
const validate=require('./input-validation').validateInput,F=require('./report-facts-node'),I=require('./report-calculation-integrity');
const input=x=>({...base,annualPersonalPlan:x});
assert.deepEqual(validate(base),[]);assert.deepEqual(validate(input(A)),[]);assert.deepEqual(validate(input(reordered)),[]);
for(const wrong of bad){assert(validate(input(wrong)).length);assert.throws(()=>F.build(input(wrong),2027));}
for(const wrong of [input(undefined),Object.assign(Object.create({annualPersonalPlan:A}),base),Object.defineProperty({...base},'annualPersonalPlan',{get(){getterReads++;throw Error('getter read')}})]){
 assert(validate(wrong).length);assert.throws(()=>F.build(wrong,2027));
}
assert.equal(getterReads,0);
const old=F.build(base,2027),one=F.build(input(A),2027),two=F.build(input(B),2027);
assert.equal(old.status,'ready');assert(!Object.hasOwn(old.calculationInput,'annualPersonalPlan'));assert(!Object.hasOwn(old.person,'annualPersonalPlan'));
for(const [packet,context] of [[one,A],[two,B]]){
 assert.equal(packet.status,'ready');assert(I.verify(packet).pass);
 assert.deepEqual(packet.calculationInput.annualPersonalPlan,context);assert.deepEqual(packet.person.annualPersonalPlan,context);
 assert.notEqual(packet.calculationInput.annualPersonalPlan,packet.person.annualPersonalPlan);
 assert.deepEqual(packet.chart,old.chart);assert.deepEqual(packet.facts,old.facts);assert.deepEqual(packet.fortune,old.fortune);
 const removed=structuredClone(packet);delete removed.person.annualPersonalPlan;delete removed.calculationInput.annualPersonalPlan;assert.deepEqual(removed,old);
 assert.deepEqual(require('./report-fact-bindings').build(packet),require('./report-fact-bindings').build(old));
 assert.deepEqual(require('./report-reading-sample').build(packet).cards,require('./report-reading-sample').build(old).cards);
}
assert.deepEqual(F.build(input(reordered),2027),one);
for(const mutate of [
 p=>delete p.person.annualPersonalPlan,
 p=>delete p.calculationInput.annualPersonalPlan,
 p=>p.person.annualPersonalPlan.months=5,
 p=>p.calculationInput.annualPersonalPlan.project='hobby-project',
 p=>p.person.annualPersonalPlan.budgetCapWon=-1,
 p=>p.calculationInput.annualPersonalPlan.extra=true,
 p=>p.person.annualPersonalPlan=Object.create(A),
 p=>Object.defineProperty(p.person,'annualPersonalPlan',{enumerable:true,get(){getterReads++;throw Error('bad getter')}}),
 p=>Object.defineProperty(p.calculationInput.annualPersonalPlan,'months',{enumerable:true,get(){getterReads++;throw Error('bad getter')}})
]){
 const p=structuredClone(one);mutate(p);const checked=I.verify(p);
 assert.equal(checked.pass,false);assert(checked.errors.some(e=>/annual-personal-plan/.test(e)));
}
assert.equal(getterReads,0);
assert(I.verify(old).pass);
const W=require('./report-generation-request'),G=require('./report-analysis-guidance');
for(const ids of [['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027_money']]){
 const compile=packet=>W.compile({stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)}});
 const previous=compile(old),current=compile(one);assert.deepEqual(current,previous);
 assert(!JSON.stringify(current).includes('annualPersonalPlan'));
 assert(!JSON.stringify(current).includes('photo-album'));
}
console.log(JSON.stringify({status:'pass',browserParity:6,rejectedInputs:bad.length+3,packetDriftControls:9,oldPacketUnchanged:true,canonicalReorder:true,chartFactsFortuneUnchanged:true,sourceAndBodyRequestsUnchanged:5,verifiedDelivery:false,additionalPaidTopicCount:0,actualProviderCalls:0}));
