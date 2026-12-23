'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const {inspect,role}=require('./qa-2027-month-role-feasibility');
for(const day of '甲乙丙丁戊己庚辛壬癸')for(const stem of '甲乙丙丁戊己庚辛壬癸')assert(role(day,stem));
const base=require('./qa-authored-money00-full-rehearsal').INPUT;
const p=facts.build(base,2027),m=inspect(p);
assert.equal(m.status,'ready');
assert.equal(m.monthlyRoles.length,12);
const april=m.monthlyRoles.find(x=>x.pillar==='甲辰');
const may=m.monthlyRoles.find(x=>x.pillar==='乙巳');
assert.equal(april.tenGod,'상관');assert.equal(april.novelRelativeToNatalAnnual,true);assert.deepEqual(april.existingSourceIds,[]);
assert.equal(may.tenGod,'식신');assert.equal(may.novelRelativeToNatalAnnual,false);assert(may.existingSourceIds.length);
assert(m.adjacentComparisons.some(x=>x.fromIndex===april.index&&x.toIndex===may.index&&x.domain==='money'&&x.novel));
assert.equal(m.domains.money.annualEligible,true);
assert.equal(m.domains.money.stableFullSeasonDecade,false);
assert.equal(m.domains.money.strictFeasible,false);
assert.equal(require('./report-paid-core-precharge-value').inspect(base).eligible,true);
assert.equal(m.additionalPaidTopic,false);assert.equal(m.independentPaidValueApproved,false);assert.equal(m.noEventPrediction,true);
for(const bad of [{...p,facts:{...p.facts,dayMaster:'丁'}},{...p,fortune:{...p.fortune,activeDecade:{pillar:'甲子'}}},facts.build({...base,birthCountry:undefined},2027),facts.build({...base,birthTime:'',unknownBirthTime:true},2027)])
 assert.equal(inspect(bad).status,'unavailable');
const profiles=['money','money64','money90','pressure','money00','stress86','work62','money94entp'];
const profileResults=[];
for(const profile of profiles){
 const input=require('./qa-authored-'+profile+'-full-rehearsal').INPUT;
 const result=inspect(facts.build(input,2027));
 profileResults.push({profile,status:result.status,domains:result.domains});
 if(profile==='money')assert.equal(result.status,'unavailable'); else assert.equal(result.status,'ready',profile);
 assert.equal(result.additionalPaidTopic,false);assert.equal(result.independentPaidValueApproved,false);
}
const years=[1964,1974,1984,1994,1998,2000,2004],months=[2,5,8,11],times=['02:20','08:20','14:20','20:20'];
let total=0,ready=0,strict=0,broader=0;
for(const year of years)for(const month of months)for(const birthTime of times){
 const input={...base,birthDate:year+'-'+String(month).padStart(2,'0')+'-15',birthTime};
 const row=inspect(facts.build(input,2027));total++;
 if(row.status!=='ready')continue;
 ready++;
 for(const d of Object.values(row.domains)){
  if(d.strictFeasible)strict++;
  if(d.annualEligible&&d.stableFullSeasonDecade&&d.novelSameDomainMonthIndices.length)broader++;
  assert.equal(row.additionalPaidTopic,false);assert.equal(row.independentPaidValueApproved,false);
 }
}
assert.equal(total,112);assert.equal(ready,112);assert.equal(strict,0);assert.equal(broader,0);
console.log('QA_ONLY_MONTH_FEASIBILITY='+JSON.stringify({total,ready,strict,broader,grid:{years,months,times,day:15},profileResults:profileResults.map(x=>({profile:x.profile,status:x.status,domains:x.domains?Object.fromEntries(Object.entries(x.domains).map(([k,v])=>[k,{annualEligible:v.annualEligible,stable:v.stableFullSeasonDecade,strict:v.strictFeasible,novel:v.novelSameDomainMonthIndices.length}])):null})),modelCalls:0,paidTopicsAdded:0}));
