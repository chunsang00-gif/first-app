'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const annual=require('./report-paid-annual-reading');
const action=require('./report-v4-annual-action');
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const p=(changes={})=>facts.build({...input,...changes},2027);
const a=p(),b=p({birthTime:'18:20'}),none=p({birthTime:'00:20'});
const raw=(packet,changes={})=>({binding:action.binding(packet),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'unknown',...changes});
const before=JSON.stringify([a,b]);
const result=action.compose(a,raw(a)),other=action.compose(b,raw(b));
assert(result&&other);
assert.deepEqual(result.chapter.topics.map(t=>t.id),['change','action']);
assert.deepEqual(result.proof.change.sourceRefs,['annual.stem','natal.year.stem']);
assert.equal(result.chapter.topics[0].paragraphs[0],annual.canonicalMoneyReader(annual.verifiedMoneyReading(a)).text);
assert.equal(result.saleApproved,false);assert.equal(result.verifiedDelivery,false);assert.equal(result.additionalPaidTopicCount,0);
assert.notEqual(result.chapter.topics[1].paragraphs[0],other.chapter.topics[1].paragraphs[0]);
assert.equal(result.chapter.topics[1].paragraphs[1],other.chapter.topics[1].paragraphs[1]);
assert.deepEqual(result.chapter.topics[1].basis,other.chapter.topics[1].basis);
let total=0;
for(const goal of ['recurring-record','external-resource-terms'])for(const recurringObligationRecord of ['complete','incomplete','unknown'])for(const externalTermsRecord of ['complete','incomplete','not-needed','unknown']){
 const context={goal,recurringObligationRecord,externalTermsRecord};
 const x=action.compose(a,raw(a,context)),y=action.compose(b,raw(b,context));assert(x&&y);
 assert.equal(x.chapter.topics[1].paragraphs[1],y.chapter.topics[1].paragraphs[1]);
 assert.equal(x.chapter.topics[0].paragraphs[0],result.chapter.topics[0].paragraphs[0]);
 assert(x.chapter.topics[1].paragraphs.every(s=>!/[A-Za-z\p{Script=Han}]/u.test(s)));total++;
}
assert.equal(total,24);
assert.notEqual(result.chapter.topics[1].paragraphs[1],action.compose(a,raw(a,{goal:'external-resource-terms',recurringObligationRecord:'incomplete',externalTermsRecord:'incomplete'})).chapter.topics[1].paragraphs[1]);
assert.equal(action.binding(none),null);
for(const n of [p({birthCountry:undefined}),p({unknownBirthTime:true}),p({birthDate:'1996-05-26'}),p({gender:'female'}),p({mbti:'ENTJ'}),p({birthplace:'안성'}),null,{}])assert.equal(action.binding(n),null);
for(const mutate of [q=>q.fortune.activeDecade.endLocalExclusive='2031-01-01 00:00:00',q=>q.fortune.decades.push(q.fortune.activeDecade),q=>q.facts.annualTenGods.stemTenGod='편재',q=>q.chart.hour=b.chart.hour,q=>q.calculationInput.birthTime='18:20',q=>q.person.mbti='ENTJ']){const q=structuredClone(a);mutate(q);assert.equal(action.binding(q),null);}
for(const x of [raw(b),raw(a,{goal:'bad'}),raw(a,{recurringObligationRecord:'bad'}),raw(a,{externalTermsRecord:'bad'}),{...raw(a),extra:1},null,{},Object.assign(Object.create({evil:true}),raw(a))])assert.equal(action.compose(a,x),null);
assert.equal(JSON.stringify([a,b]),before);
console.log('PASS exact annual money source and full-period binding; 24 self-report combinations; same-profile contrast; no paid approval');
