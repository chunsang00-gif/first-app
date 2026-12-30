'use strict';
const assert=require('node:assert/strict');
const build=require('./report-facts-node').build;
const catalog=require('./report-v5-source-owned-catalog');
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const exactRefs={
 'mbti_contradiction.information':['person.mbti'],'mbti_contradiction.judgment':['person.mbti'],
 'relationship.conflict':['facts.natalClashes'],'year_2027.impact':['facts.targetYearBranchContext.annualContext.day'],
 'year_2027_money.change':['annual.stem','natal.year.stem'],'career.change':['fortune.activeDecade','natal.year.hidden.丁'],
 'year_2027_career.change':['annual.stem','natal.month.hidden.丙'],'career.teamwork':['natal.year.stem','natal.year.hidden.辛'],
 'year_2027_relationship.change':['facts.targetYearBranchContext.annualContext.day','fortune.activeDecade']};
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const make=x=>build({...base,...x},2027);
const specs=[
 [{},['mbti_contradiction.information','mbti_contradiction.judgment','relationship.conflict','year_2027.impact','year_2027_money.change']],
 [{birthTime:'18:20'},['mbti_contradiction.information','mbti_contradiction.judgment','year_2027.impact','year_2027_money.change']],
 [{birthDate:'1982-02-07',birthTime:'20:20'},['mbti_contradiction.information','mbti_contradiction.judgment','career.change','year_2027_career.change']],
 [{birthDate:'1994-09-05',birthTime:'20:20'},['mbti_contradiction.information','mbti_contradiction.judgment','career.teamwork','year_2027_relationship.change']]
];
for(const [input,expected] of specs){
 const packet=make(input),before=JSON.stringify(packet),out=catalog.extract(packet);
 assert(out);assert.equal(out.saleApproved,false);
 assert.deepEqual(out.topics.map(t=>t.chapterId+'.'+t.topicId).sort(),expected.sort());
 assert.equal(JSON.stringify(packet),before);assert.equal(out.profileBinding,hash(before));
 for(const t of out.topics){
  assert.equal(t.isolatedCanonicalTopic,true);assert.equal(t.completedNormalSection,false);
  assert(t.sourceRefs.length);assert(t.label&&t.text&&t.interpretation&&t.condition&&t.limit);
  assert.deepEqual(t.sourceRefs,exactRefs[t.chapterId+'.'+t.topicId]);
  assert.equal(t.bodySha256,hash(t.text));assert.match(t.sourceProofSha256,/^[a-f0-9]{64}$/);
 }
}
const a=make({}),b=make({birthTime:'18:20'});
const neutral=catalog.extract(make({birthTime:'00:20'}));assert.equal(neutral.topics.length,4);assert(!neutral.topics.some(t=>t.chapterId==='relationship'));
for(const invalid of [null,{},make({unknownBirthTime:true}),make({birthCountry:undefined}),make({mbti:'모름'}),{...a,facts:b.facts},{...a,chart:b.chart},{...a,person:b.person,calculationInput:b.calculationInput}]){
 assert.equal(catalog.extract(invalid),null);
}
console.log('PASS source-owned locked candidate extraction exact profile, typed refs and strict enum, 4 real charts; no paid calls');
