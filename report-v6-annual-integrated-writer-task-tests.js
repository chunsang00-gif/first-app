'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const facts=require('./report-facts-node'),domain=require('./report-v6-domain-writer-task');
const w=require('./report-v6-typed-writer-task'),annual=require('./report-paid-annual-integrated-scope');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const cases=[
 ['1973-01-15','02:20','female','ISFP',undefined,9,'편관'],
 ['1994-10-15','02:20','male','ISFP','적금을 유지할지 대출을 상환할지 고민입니다.',11,'상관'],
 ['1982-01-15','14:20','male','ENTJ',undefined,11,'정인'],
 ['1994-09-05','20:20','male','ISFP',undefined,11,'상관'],
 ['1996-05-25','08:20','male','ISFP',undefined,15,'정재']
];
const authored={title:'검수용 원고',paragraphs:['아직 독립 검수 전입니다.'],question:'어떤 경험이 있었나요?',readerLimit:'실제 결과는 확인하지 않았습니다.'};
const rows=[];
for(const [birthDate,birthTime,gender,mbti,readerDecision,count,god] of cases){
 const p=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate,birthTime,gender,mbti,readerDecision},2027),b=w.build(p);
 const d=domain.build(p);assert.deepEqual(b.tasks.slice(0,d.tasks.length),d.tasks);
 const t=b.tasks.find(t=>t.chapter==='year_2027'&&t.topic==='change');assert(t,'annual task missing');
 assert.equal(b.tasks.length,count);assert.equal(b.tasks.filter(t=>t.chapter==='year_2027'&&t.topic==='change').length,1);
 const proof=annual.build(p);assert.equal(proof.annualGod,god);
 assert.equal(t.proofKind,'sourceOwnedAnnualIntegratedScope');assert.deepEqual(t.sourceRefs,['facts.annualTenGods']);assert.equal(t.sourceProofSha256,hash(proof));assert.equal(t.bodySha256,null);
 assert(!/(?:natal\.|fortune\.|facts\.|person\.mbti|\p{Script=Han})/u.test(JSON.stringify(t.sourceNotes)));
 assert.equal(t.sourceNotes.observedBehavior,false);assert.equal(t.sourceNotes.realizedOutcome,false);
 const c=w.candidateFor(t,authored);assert.deepEqual(w.validateCandidate(p,c),c);assert.equal(c.saleApproved,false);assert.equal(c.additionalPaidTopicCount,0);
 for(const mutate of [x=>x.sourceProofSha256='0'.repeat(64),x=>x.sourceRefs.push('natal.day'),x=>x.sourceNotes.relationship='반드시 승진합니다',x=>x.profileBinding='0'.repeat(64),x=>x.proofBinding='0'.repeat(64),x=>x.sourceNotes.realizedOutcome=true]){
  const forged=structuredClone(t);mutate(forged);delete forged.taskBinding;forged.taskBinding=hash(forged);assert.equal(w.validateCandidate(p,w.candidateFor(forged,authored)),null);
 }
 const changed=structuredClone(p);changed.facts.annualTenGods.stemTenGod='정재';if(god!=='정재')assert.equal(w.build(changed),null);
 rows.push({p,c});
}
for(const [i,row] of rows.entries())assert.equal(w.validateCandidate(rows[(i+1)%rows.length].p,row.c),null);
console.log('5 profiles annual typed tasks, actual role/hash and adversarial controls passed; no paid approval');
const repeat=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1982-07-15',birthTime:'02:20',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'},2027);
const rp=annual.build(repeat),rt=w.build(repeat).tasks.find(t=>t.proofKind==='sourceOwnedAnnualIntegratedScope');
assert.equal(rp.exactBirthMonthPillarRepeated,true);assert.equal(rp.annualSourceIsNewCalendarPositionNotNewStem,true);
assert.equal(rt.sourceProofSha256,hash(rp));assert.match(rt.sourceNotes.relationship,/새 글자나 새로운 종류의 관계가 생겼다는 뜻이 아닙니다/);
assert.equal(rt.sourceRowSha256,hash(repeat.facts.annualTenGods));
const annualOnly=facts.build({...repeat.calculationInput,mbti:'모름'},2027);
const unknown=w.build(annualOnly);assert(unknown.tasks.some(t=>t.proofKind==='sourceOwnedAnnualIntegratedScope'));
assert.deepEqual(unknown.tasks.filter(t=>t.proofKind!=='sourceOwnedAnnualIntegratedScope'),domain.build(annualOnly).tasks);
console.log('Repeated birth-month pillar and unknown MBTI passed');
// Actual compile/schema adversary, independent of caller candidate hashes.
const writer=require('./report-generation-request');
const originalCompile=writer.compile,originalSchema=writer.schema;
const isAnnualBatch=p=>p.requestedSections?.length===1&&p.requestedSections[0]==='year_2027';
try{
 writer.compile=function(p,...args){const c=originalCompile(p,...args);if(isAnnualBatch(p)){const out=structuredClone(c);out.task.chapters.year_2027.topics.change.sourceOwnedAnnualIntegratedScope.predictedPromotion=true;return out;}return c;};
 assert.equal(w.build(rows[0].p),null);
 writer.compile=originalCompile;
 writer.schema=function(p,...args){const s=originalSchema(p,...args);if(isAnnualBatch(p)){const out=structuredClone(s);const props=out.properties.chapters.properties.year_2027.properties.paragraphs.properties.change.properties;props.basis.properties.refs.items.enum.push('natal.day');return out;}return s;};
 assert.equal(w.build(rows[0].p),null);
}finally{writer.compile=originalCompile;writer.schema=originalSchema;}
console.log('Altered selected normal annual compiler proof and strict schema ref both denied');
