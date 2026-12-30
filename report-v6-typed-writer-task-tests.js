'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const facts=require('./report-facts-node');
const domain=require('./report-v6-domain-writer-task');
const locked=require('./report-v5-source-owned-catalog');
const mbti=require('./report-v6-mbti-authored');
const w=require('./report-v6-typed-writer-task');
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const key=x=>x.chapter+'.'+x.topic;
const data=[
 ['1973-01-15','02:20','female','ISFP',undefined,9,0],
 ['1994-10-15','02:20','male','ISFP','적금을 유지할지 대출을 상환할지 고민입니다.',11,1],
 ['1982-01-15','14:20','male','ENTJ',undefined,11,0],
 ['1994-09-05','20:20','male','ISFP',undefined,11,1],
 ['1996-05-25','08:20','male','ISFP',undefined,15,0]
];
const author={title:'검수용 초안',paragraphs:['실제로 승진한다고 주장하는 잘못된 초안도 검수 전에는 합격할 수 없습니다.'],question:'어떤 경험을 하셨나요?',readerLimit:'검수 전입니다.'};
const profiles=[];let typed=0,pairs=0,negatives=0;
for(const [birthDate,birthTime,gender,mbtiType,readerDecision,count,overlaps] of data){
 const p=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate,birthTime,gender,mbti:mbtiType,readerDecision},2027);
 const d=domain.build(p),l=locked.extract(p),m=mbti.build(p),b=w.build(p);assert(b);
 assert.deepEqual(b.tasks.slice(0,d.tasks.length),d.tasks);
 assert.deepEqual(b.normalSelection,d.normalSelection);
 assert.equal(b.tasks.length,count);assert.equal(new Set(b.tasks.map(key)).size,count);
 assert.equal(b.overlapProvenance.length,overlaps);
 assert.equal(b.saleApproved,false);assert.equal(b.verifiedDelivery,false);assert.equal(b.additionalPaidTopicCount,0);
 for(const x of b.overlapProvenance){
  const orig=d.tasks.find(t=>key(t)===key(x)),proof=l.topics.find(t=>t.chapterId===x.chapter&&t.topicId===x.topic);
  assert(orig&&proof);assert.equal(x.pairTaskBinding,orig.taskBinding);assert.equal(x.sourceProofSha256,proof.sourceProofSha256);assert.equal(x.bodySha256,proof.bodySha256);
 }
 for(const t of b.tasks){
  const c=w.candidateFor(t,author);assert(c);assert.deepEqual(w.validateCandidate(p,c),c);
  assert.equal(c.editorialStatus,'awaiting-independent-semantic-language-review');assert.equal(c.saleApproved,false);assert.equal(c.verifiedDelivery,false);assert.equal(c.additionalPaidTopicCount,0);
  if(t.version===d.version){pairs++;assert.deepEqual(c,domain.candidateFor(t,author));continue;}
  typed++;
  const lock=l.topics.find(x=>x.chapterId===t.chapter&&x.topicId===t.topic);
  const dim=m.tasks.find(x=>key(x)===key(t));
  assert(lock||dim||t.proofKind==='sourceOwnedAnnualIntegratedScope');
  if(lock){assert.equal(t.bodySha256,hash(lock.text));assert.equal(t.sourceProofSha256,lock.sourceProofSha256);assert.deepEqual(t.sourceRefs,lock.sourceRefs);assert(!JSON.stringify(t).includes(lock.text));}
  else if(dim){assert.equal(t.bodySha256,null);assert.equal(t.sourceProofSha256,hash(dim.proof));assert.equal(t.proofBinding,dim.taskBinding);}
  else{assert.equal(t.bodySha256,null);assert.equal(t.sourceProofSha256,hash(require('./report-paid-annual-integrated-scope').build(p)));assert.deepEqual(t.sourceRefs,['facts.annualTenGods']);}
  assert(!/(?:natal\.|fortune\.|facts\.|person\.mbti|\p{Script=Han})/u.test(JSON.stringify(t.sourceNotes)));
  assert(t.sourceNotes.sources.length>=1);
  if(t.chapter==='mbti_contradiction'){assert.match(t.sourceNotes.relationship,/사주 계산에서 확인한 성향이 아닙니다/);assert.deepEqual(t.sourceRefs,['person.mbti']);}
  for(const mutate of [
   x=>{x.sourceProofSha256='0'.repeat(64)},
   x=>{x.sourceRefs=['person.mbti','forged']},
   x=>{x.bodySha256='0'.repeat(64)},
   x=>{x.sourceNotes.relationship='무조건 좋은 결과가 납니다'},
   x=>{x.profileBinding='0'.repeat(64)},
   x=>{x.proofKind='forged'},
   x=>{x.completedNormalSection=true}
  ]){
   const forged=structuredClone(t);mutate(forged);delete forged.taskBinding;forged.taskBinding=hash(forged);
   assert.equal(w.validateCandidate(p,w.candidateFor(forged,author)),null);negatives++;
  }
  const badTask=structuredClone(t);badTask.taskBinding='0'.repeat(64);assert.equal(w.validateCandidate(p,w.candidateFor(badTask,author)),null);negatives++;
  const forged=structuredClone(c);forged.saleApproved=true;delete forged.candidateBinding;forged.candidateBinding=hash(forged);assert.equal(w.validateCandidate(p,forged),null);negatives++;
 }
 profiles.push({p,b});
}
for(const {p,b} of profiles)for(const other of profiles.filter(x=>x.p!==p))for(const t of b.tasks){
 assert.equal(w.validateCandidate(other.p,w.candidateFor(t,author)),null);negatives++;
}
for(const {p} of profiles){
 const forged=structuredClone(p);forged.person.name='different';assert.equal(w.build(forged),null);
}
const unknown=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'모름'},2027);
assert.deepEqual(w.build(unknown).tasks.filter(t=>t.proofKind!=='sourceOwnedAnnualIntegratedScope'),domain.build(unknown).tasks);
console.log(JSON.stringify({profiles:profiles.length,counts:profiles.map(x=>x.b.tasks.length),pairs,typed,negativeControls:negatives,allPending:true,paidApproval:false}));
