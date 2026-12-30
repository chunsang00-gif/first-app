'use strict';
const assert=require('node:assert/strict'),H=require('./report-relationship-closeness-reader-v2');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function compile(input){
 const packet=F.build(input,2027),ids=['relationship'],prompt={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const compiled=W.compile(prompt),task=compiled.task.chapters.relationship?.topics.closeness,proof=task?H.build(packet,task,compiled.source):null;
 return {packet,compiled,task,proof,prompt};
}
function main(){
 assert.equal(process.env.NODE_ENV,'test');
 let eligible=0,other=0,negative=0;
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
 const r=compile({...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h});
 if(!r.task?.sourceOwnedClosenessTriad){assert(!r.proof);other++;continue}
 assert(r.proof);eligible++;
 assert.deepEqual(r.proof.sourceRefs,r.task.sourceOwnedClosenessTriad.sourceRefs);assert.equal(r.proof.title,r.task.sourceOwnedClosenessTriad.title);assert.equal(r.proof.keyJudgment,r.task.sourceOwnedClosenessTriad.keyJudgment);assert.equal(r.proof.condition,r.task.sourceOwnedClosenessTriad.condition);assert.equal(r.proof.text.split('\n\n').length,3);assert.equal(r.proof.saleApproved,false);
 }
 assert.equal(eligible,8);assert.equal(other,376);
 const r=compile(require('./qa-authored-money-full-rehearsal').INPUT),{packet,compiled,task,proof}=r;
 assert(proof);assert.deepEqual(proof.sourceRefs,['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁']);
 for(const f of [t=>delete t.sourceOwnedClosenessTriad,t=>t.sourceOwnedClosenessTriad.sourceRefs.reverse(),t=>t.sourceOwnedClosenessTriad.directions.reverse(),t=>t.sourceOwnedClosenessTriad.directions[0].elementalDirection='day-controls',t=>t.sourceOwnedClosenessTriad.personalOutcomeObserved=true,t=>t.sourceOwnedClosenessTriad.title='보장 선언',t=>t.sourceOwnedClosenessTriad.keyJudgment='보장 선언',t=>t.sourceOwnedInterpretiveThesis.sourceRoles.reverse(),t=>t.allowedSourceRefs.reverse(),t=>t.citableFacts[0].traditionalMeaning='실제 감정 확인']){
 const t=structuredClone(task);f(t);assert.throws(()=>H.build(packet,t,compiled.source));negative++;
 }
 for(const ref of proof.sourceRefs){const s=structuredClone(compiled.source);s[ref].observedBehavior=true;assert.throws(()=>H.build(packet,task,s));negative++}
 const p=structuredClone(packet);p.chart.day='乙丑';assert.throws(()=>H.build(p,task,compiled.source));negative++;
 console.log(JSON.stringify({status:'direct-source-pass',cohort:384,eligible,other,extra94:1,negative,providerCalls:0,saleApproved:false}));
}
if(require.main===module)main();module.exports={compile};
