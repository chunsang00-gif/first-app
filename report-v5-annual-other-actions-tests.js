'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const api=require('./report-v5-annual-other-actions');
const annual=require('./report-paid-annual-reading');
const rel=require('./report-paid-annual-decade-day-context');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthTime:'20:20',gender:'male',mbti:'ISFP'};
const make=(date,over={})=>facts.build({...base,birthDate:date,...over},2027);
const c=make('1982-02-07'),r=make('1994-09-05');
const cr={binding:api.binding(c),goal:'document-duty',dutyScopeRecord:'complete',responseBoundaryRecord:'incomplete'};
const rr={binding:api.binding(r),safety:'safe',consent:'yes',willingness:'yes',agreementStatus:'agreed',changedRequestStatus:'pending'};
assert(cr.binding&&rr.binding&&cr.binding!==rr.binding);
const co=api.compose(c,cr),ro=api.compose(r,rr);
assert(co&&ro);
assert.deepEqual(co.chapter.topics.map(x=>x.id),['change','action']);
assert.deepEqual(ro.chapter.topics.map(x=>x.id),['change','action']);
assert.equal(co.chapter.topics[0].paragraphs[0],annual.canonicalCareerReader(annual.verifiedCareerReading(c)).text);
assert.equal(ro.chapter.topics[0].paragraphs[0],annual.canonicalRelationshipReader(ro.proof.change,rel.candidate(r)).text);
assert.deepEqual(co.proof.change.sourceRefs,['annual.stem','natal.month.hidden.丙']);
assert.deepEqual(ro.proof.comparison.sourceRefs,['facts.targetYearBranchContext.annualContext.day','fortune.activeDecade']);
for(const x of [co,ro]){assert.equal(x.saleApproved,false);assert.equal(x.verifiedDelivery,false);assert.equal(x.additionalPaidTopicCount,0);assert.equal(x.independentPaidValueApproved,false);}
let n=0,m=0;
for(const goal of ['document-duty','document-exception'])for(const dutyScopeRecord of ['complete','incomplete','unknown'])for(const responseBoundaryRecord of ['complete','incomplete','unknown']){
 const x=api.compose(c,{...cr,goal,dutyScopeRecord,responseBoundaryRecord});assert(x);assert.deepEqual(x.chapter.topics[0],co.chapter.topics[0]);assert(x.chapter.topics[1].paragraphs.every(s=>!/[A-Za-z\p{Script=Han}]/u.test(s)));n++;
}
for(const safety of ['safe','unsafe','unknown'])for(const consent of ['yes','no','unknown'])for(const willingness of ['yes','no','unknown'])for(const agreementStatus of ['agreed','pending','unknown'])for(const changedRequestStatus of ['accepted','pending','not-needed','unknown']){
 const x=api.compose(r,{...rr,safety,consent,willingness,agreementStatus,changedRequestStatus});assert(x);assert.deepEqual(x.chapter.topics[0],ro.chapter.topics[0]);const allowed=safety==='safe'&&consent==='yes'&&willingness==='yes';assert.equal(x.chapter.topics.length,allowed?2:1);assert.equal(Boolean(x.chapter.omittedAction),!allowed);
 if(allowed)assert(x.chapter.topics[1].paragraphs.every(s=>!/[A-Za-z\p{Script=Han}]/u.test(s)));m++;
}
assert.equal(n,18);assert.equal(m,324);
assert.notEqual(api.compose(c,{...cr,goal:'document-exception'}).chapter.topics[1].paragraphs[1],co.chapter.topics[1].paragraphs[1]);
assert.notEqual(api.compose(r,{...rr,agreementStatus:'pending',changedRequestStatus:'accepted'}).chapter.topics[1].paragraphs[0],ro.chapter.topics[1].paragraphs[0]);
for(const [p,raw,other] of [[c,cr,r],[r,rr,c]]){
 for(const v of [null,{}, {...raw,extra:1},{...raw,binding:api.binding(other)},Object.assign(Object.create({evil:true}),raw)])assert.equal(api.compose(p,v),null);
 for(const change of [{birthCountry:undefined},{birthTime:'08:20'},{unknownBirthTime:true},{gender:'female'},{mbti:'ENTJ'},{birthplace:'안성'}])assert.equal(api.binding(make(p.calculationInput.birthDate,change)),null);
 for(const mutate of [q=>q.fortune.activeDecade.endLocalExclusive='2031-01-01 00:00:00',q=>q.fortune.decades.push(q.fortune.activeDecade),q=>q.facts.annualTenGods.stemTenGod='편재',q=>q.chart=other.chart,q=>q.fortune=other.fortune,q=>q.calculationInput.birthDate=other.calculationInput.birthDate]){const q=structuredClone(p);mutate(q);assert.equal(api.binding(q),null);}
 const getter={...raw};Object.defineProperty(getter,'binding',{get(){throw Error('must never execute');},enumerable:true});assert.equal(api.compose(p,getter),null);
}
console.log('PASS 18 career and 324 relationship contexts, source locks, cross-profile/tampering negatives, unsafe action omission, zero paid scope');
