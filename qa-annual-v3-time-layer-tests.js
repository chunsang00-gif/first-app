'use strict';
const assert=require('node:assert/strict');
const build=require('./report-facts-node').build;
const {candidate,supplement}=require('./qa-annual-v3-time-layer');
const sample=require('./report-reading-sample');
const g=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const preflight=require('./report-provider-preflight');
const schema=require('./report-schema.json');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1973-01-15',birthTime:'02:20',gender:'female',mbti:'ISFP'};
const packet=(patch={})=>build({...base,...patch},2027);
const female=packet(),male=packet({gender:'male'});
assert.deepEqual(female.chart,male.chart);
assert.deepEqual(sample.build(female),sample.build(male));
for(const [p,relationship,pillar,role,begin,end] of [
 [female,'same-pillar','丁未','편관','2026-02-15 02:20:00','2036-02-15 02:20:00'],
 [male,'different-pillar','戊午','정인','2019-10-15 02:20:00','2029-10-15 02:20:00']
]){
 const before=JSON.stringify(p);
 const a=candidate(p),r=supplement(p);
 assert(a&&r);
 assert.deepEqual(r.proof,a);
 assert.equal(a.relationship,relationship);
 assert.equal(a.chapter,'year_2027');assert.equal(a.topic,'change');
 assert.equal(a.annualPillar,'丁未');assert.equal(a.annualGod,'편관');
 assert.equal(a.decadePillar,pillar);assert.equal(a.decadeGod,role);
 assert.equal(a.decadeStartLocal,begin);assert.equal(a.decadeEndLocalExclusive,end);
 assert.equal(a.seasonStart,'2027-02-04 10:46:18');assert.equal(a.seasonEndExclusive,'2028-02-04 16:31:13');
 assert.deepEqual(a.sourceRefs,['annual.stem','facts.annualTenGods','fortune.activeDecade']);
 assert.equal(a.additionalPaidTopic,false);assert.equal(a.independentPaidValueApproved,false);assert.equal(a.noEventPrediction,true);
 assert.equal(r.reviewStatus,'independent-editorial-review-required');
 assert(!/[A-Za-z\p{Script=Han}]/u.test(r.text+r.label));
 assert.match(r.text,/2027년 2월 4일/);assert.match(r.text,/2028년 2월 4일/);
 assert.match(r.text,/뜻밖의 요구나 책임/);
 const prompt={stage:'body',facts:p,requestedSections:['year_2027'],
  analysisGuidance:{...g.forRequest(['year_2027'],p.person.mbti),editorialBlueprint:g.preflight(p)},
  rules:{sectionGoals:require('./report-prompt').sectionGoals}};
 const compiled=writer.compile(prompt),strict=writer.schema(prompt,wire.schemaFor(prompt,schema));
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const topic=compiled.task.chapters.year_2027.topics.change;
 assert(topic.citableFacts.some(x=>x.id==='facts.annualTenGods'));
 assert.equal(topic.sourceOwnedAnnualIntegratedScope.additionalPaidTopic,false);
 assert.deepEqual(prompt.analysisGuidance.editorialBlueprint.year_2027.activeTopicKeys,['change','impact']);
 assert.equal(JSON.stringify(p),before);
}
assert.notEqual(supplement(female).text,supplement(male).text);
assert.match(supplement(female).text,/같은 두 글자/);
assert.match(supplement(male).text,/배움과 도움/);
const negatives=[
 packet({birthDate:'1963-09-15'}),packet({birthDate:'1963-01-15',gender:'male'}),
 packet({birthDate:'1964-05-15'}),packet({birthCountry:undefined}),packet({birthCountry:'UNSUPPORTED'}),
 packet({unknownBirthTime:true}), build(base,2026),null,{}
];
for(const change of [
 p=>p.fortune.activeDecade.pillar='戊午',
 p=>p.fortune.activeDecade.stemTenGod='정인',
 p=>p.fortune.activeDecade.startLocal='2027-10-15 02:20:00',
 p=>p.fortune.activeDecade.endLocalExclusive='2027-10-15 02:20:00',
 p=>p.fortune.decades=[],
 p=>p.fortune.source.selectionPolicy='legacy',
 p=>p.fortune.source.targetSeasonEndLocalExclusive='2028-01-01 00:00:00',
 p=>p.fortune.activeDecadeStatus='unavailable_season_transition_or_no_single_period',
 p=>p.facts.annualTenGods.stemTenGod='정인',
 p=>p.facts.annualTenGods.stem='戊',
 p=>p.chart.day='壬子',p=>p.person.gender='male',
 p=>p.calculationInput.gender='male',p=>p.calculationPolicy.solarTermClock='Asia/Shanghai',
 p=>p.targetYear.pillar='戊午',
 p=>p.fortune=structuredClone(male.fortune)
]){const p=structuredClone(female);change(p);negatives.push(p);}
for(const p of negatives){assert.equal(candidate(p),null);assert.equal(supplement(p),null);}
console.log(JSON.stringify({status:'pass',actualCalculationControls:2,negativeControls:negatives.length,normalBodyCompilePreflightPass:2,freeCardsUnchanged:true,providerCalls:0,merchantCalls:0,saleApproved:false}));
