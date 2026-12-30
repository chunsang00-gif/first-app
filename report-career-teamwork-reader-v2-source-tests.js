'use strict';
// Actual keyless direct source proof and adversarial tests.
const assert=require('node:assert/strict'),H=require('./report-career-teamwork-reader-v2');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function compile(input){
 const packet=F.build(input,2027),ids=['money','career'],prompt={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const compiled=W.compile(prompt),task=compiled.task.chapters.career?.topics.teamwork,proof=task?H.build(packet,task,compiled.source):null;
 return {packet,compiled,task,proof};
}
function run(){
 assert.equal(process.env.NODE_ENV,'test');const counts={},reps=new Map();let bridge=0,other=0,none=0,eligible=0;
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
 const r=compile({...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h}),th=r.task?.sourceOwnedInterpretiveThesis;
 if(!th){none++;assert(!r.proof);continue}
 if(th.exactStemBridge){bridge++;assert(!r.proof);continue}
 if(th.sourceElementRelation.elementalDirection!=='day-controls'){other++;assert(!r.proof);continue}
 const p=r.proof;assert(p);eligible++;
 const k=th.sourceRoles.map(x=>x.tenGod).join('/');counts[k]=(counts[k]||0)+1;
 if(!reps.has(k))reps.set(k,r);
 assert.deepEqual(p.sourceRefs,th.sourceRoles.map(x=>x.ref));assert(!/[\u3400-\u9fff]/.test(p.text));assert.equal(p.text.split('\n\n').length,3);assert.equal(p.saleApproved,false);assert.equal(p.independentPaidValueApproved,false);
 }
 assert.equal(eligible,262);assert.equal(bridge,103);assert.equal(other,16);assert.equal(none,3);
 assert.deepEqual(counts,{'겁재/정관':69,'비견/편관':59,'겁재/편관':70,'비견/정관':64});
 const special=compile(require('./qa-authored-money-full-rehearsal').INPUT);assert(special.proof.legacyHandoverRetained);assert.deepEqual(special.proof.sourceRefs,['natal.year.stem','natal.year.hidden.辛']);reps.set('legacy-94',special);
 let negatives=0;
 for(const r of reps.values()){
 const {packet,compiled,task,proof}=r;
 for(const mutate of [
 t=>t.sourceOwnedInterpretiveThesis.sourceRoles.reverse(),
 t=>t.sourceOwnedInterpretiveThesis.sourceElementRelation.elementalDirection='control-on-day',
 t=>t.sourceOwnedInterpretiveThesis.sourceElementRelation.realizedEffect=true,
 t=>t.sourceOwnedInterpretiveThesis.sourceDecisionContrast.directionalOwner='first',
 t=>t.sourceOwnedInterpretiveThesis.exactStemBridge={invented:true},
 t=>t.citableFacts.find(x=>x.id===proof.sourceRefs[0]).traditionalMeaning='실제 업무 성과가 확인되었습니다.',
 t=>t.allowedSourceRefs.reverse(),
 t=>t.sourceOwnedTeamworkHandover={invented:true}
 ]){
 const bad=structuredClone(task);mutate(bad);assert.throws(()=>H.build(packet,bad,compiled.source));negatives++;
 }
 const s=structuredClone(compiled.source);s[proof.sourceRefs[1]].observedBehavior=true;assert.throws(()=>H.build(packet,task,s));negatives++;
 const p=structuredClone(packet);p.chart.day=p.chart.day==='甲子'?'乙丑':'甲子';assert.throws(()=>H.build(p,task,compiled.source));negatives++;
 }
 const bad=structuredClone(special.task);delete bad.sourceOwnedTeamworkHandover;assert.throws(()=>H.build(special.packet,bad,special.compiled.source));negatives++;
 console.log(JSON.stringify({status:'direct-source-pass',eligible,bridge,other,none,counts,extra94:1,negatives,actualModelCalls:0,saleApproved:false}));
}
if(require.main===module)run();module.exports={compile};
