'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const fixtures=[
 ['money00','year_2027_money.change','money.spending'],
 ['stress86','year_2027_career.change','stress.trigger'],
 ['work62','year_2027_career.change','career.growth'],
 ['money94entp','year_2027_money.change','relationship.expression'],
 ['money90'],['money'],['money64'],['pressure']
];
const {inspect}=require('./report-annual-pair-overlap');
function changeTopic(report,id,fn){
 const [chapter,topic]=id.split('.'),s=report.sections.find(x=>x.id===chapter);
 const i=s.bodyTopics.indexOf(topic);
 assert(i>=0);
 fn(s,topic,i);
}
function replaceRefs(s,topic,fn){
 s.evidence=s.evidence.map(raw=>{
  if(!raw.startsWith(topic+': '))return raw;
  const [prefix,...rest]=raw.split(' / 해석: ');
  return fn(prefix)+' / 해석: '+rest.join(' / 해석: ');
 });
}
(async()=>{
 let mutations=0;
 for(const [name,annual,prior] of fixtures){
  const mod=require('./qa-authored-'+name+'-full-rehearsal');
  const run=await mod.rehearse();
  assert.equal(run.actualModelCalls,0);
  assert.equal(run.result.status,'ready');
  const packet=facts.build(mod.INPUT,2027),report=run.result.report;
  assert.deepEqual(inspect({packet,report}),annual?{[annual]:[prior]}:{},name);
  if(!annual)continue;
  const invalid=fn=>{const r=structuredClone(report);fn(r);assert.deepEqual(inspect({packet,report:r}),{},name);mutations++;};
  invalid(r=>changeTopic(r,prior,(s,t,i)=>{s.bodyTopics.splice(i,1);s.body.splice(i,1);s.bodyLabels.splice(i,1);}));
  invalid(r=>changeTopic(r,prior,(s,t,i)=>{s.body[i]='';}));
  invalid(r=>changeTopic(r,prior,(s,t)=>replaceRefs(s,t,p=>p+'; '+p.slice(t.length+2).split(';')[0])));
  invalid(r=>changeTopic(r,annual,(s,t)=>replaceRefs(s,t,p=>p.split(';')[0])));
  invalid(r=>changeTopic(r,annual,(s,t)=>replaceRefs(s,t,p=>p+'; facts.annualTenGods')));
  invalid(r=>changeTopic(r,annual,(s,t)=>replaceRefs(s,t,p=>p.replace('annual.stem','annual.hidden.丁'))));
  invalid(r=>changeTopic(r,prior,(s,t)=>replaceRefs(s,t,p=>p.replace(/natal\.[^.]+\.hidden\.丁/,'natal.hour.hidden.丙'))));
  invalid(r=>changeTopic(r,prior,(s,t)=>replaceRefs(s,t,p=>p+'; bogus.source')));
  invalid(r=>r.sections.push(structuredClone(r.sections.find(s=>s.id===prior.split('.')[0]))));
  invalid(r=>changeTopic(r,prior,(s,t)=>s.bodyTopics.push(t)));
  if(name==='stress86'){
   // Both replacements exist on the actual chart: same stem/subtype at
   // another exact position is not the same shared natal reference;
   // same classical family with different subtype cannot substitute annual 丁.
   invalid(r=>changeTopic(r,annual,(s,t)=>replaceRefs(s,t,p=>p.replace('natal.year.stem','natal.month.stem'))));
   invalid(r=>changeTopic(r,prior,(s,t)=>replaceRefs(s,t,p=>p.replace('natal.hour.hidden.丁','natal.month.stem'))));
  }
  const permuted=structuredClone(report);
  changeTopic(permuted,annual,(s,t)=>replaceRefs(s,t,p=>t+': '+p.slice(t.length+2).split('; ').reverse().join('; ')));
  assert.deepEqual(inspect({packet,report:permuted}),{[annual]:[prior]});
  const forged=structuredClone(packet);forged.facts.annualTenGods.stemTenGod='비견';
  assert.deepEqual(inspect({packet:forged,report}),{});
  mutations++;
 }
 assert.deepEqual(inspect({}),{});
 console.log('PASS actual 8 full rehearsals: 4 exact repeated natal pairs, 4 absent; '+mutations+' malformed/omitted/source or packet mutations; permutation preserves match; zero live calls');
})().catch(e=>{console.error(e);process.exitCode=1;});
