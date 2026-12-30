'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const w=require('./report-v6-writer-task');
const {createHash}=require('node:crypto');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const fixtures=[
 ['1996-05-25','08:20','ISFP',[
  ['workstyle',['natal.month.hidden.庚','natal.hour.stem'],['편인','식신'],'control-on-day','first'],
  ['teamwork',['natal.year.hidden.癸','natal.month.hidden.戊'],['겁재','편관'],'day-controls','second'],
  ['growth',['natal.day.hidden.辛','natal.month.hidden.庚'],['정인','편인'],'same-element','neither']
 ]],
 ['1994-10-15','02:20','ISFP',[
  ['workstyle',['natal.hour.hidden.癸','natal.year.hidden.丁'],['정인','상관'],'control-on-day','first'],
  ['teamwork',['natal.year.stem','natal.year.hidden.辛'],['비견','정관'],'day-controls','second']
 ]],
 ['1982-01-15','14:20','ENTJ',[
  ['workstyle',['natal.day.hidden.丁','natal.year.stem'],['정인','상관'],'control-on-day','first'],
  ['teamwork',['natal.month.hidden.己','natal.hour.hidden.乙'],['겁재','정관'],'day-controls','second']
 ]]
];
const authored={title:'검수 대기 예시',paragraphs:['아직 검수하지 않은 한국어 문장입니다.'],question:'어떤 점을 확인할까요?',readerLimit:'실제 성과는 확인하지 않았습니다.'};
const manuscriptFixtures=require('./report-v6-writer-drafts.json');
const revisedFixtures=require('./report-v6-writer-drafts-revised.json');
const packets=[],drafts=[];
for(const [birthDate,birthTime,mbti,expected] of fixtures){
 const p=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate,birthTime,gender:'male',mbti},2027);
 packets.push(p);
 const result=w.build(p);
 assert(result.normalSelection.plannedIds.includes('career'));
 assert.deepEqual(result.tasks.map(t=>[t.topic,t.proof.relation.refs,t.proof.sourceRoles.map(x=>x.tenGod),t.proof.relation.elementalDirection,t.proof.contrast.directionalOwner]),expected);
 assert.equal(result.omitted.length+result.tasks.length,4);
 if(birthDate==='1994-10-15')assert(result.omitted.some(o=>o.topic==='growth'&&o.normalMode==='use-primary'&&o.claimedAbsentEvidence===false));
 for(const t of result.tasks){
  assert.equal(t.selfReported.mbti,mbti);
  assert.equal(t.proof.sourceFacts.some(x=>x.id==='person.mbti'),false);
  assert.equal(t.proof.priority,'not-assessed');
  assert.equal(t.proof.strength,'not-assessed');
  assert.equal(t.proof.realizedOutcome,false);
  assert.equal(t.normalSchemaAllowedRefs.includes(t.proof.relation.refs[0]),true);
  assert.match(w.instructionFor(t),/독립 편집 검수/);
  const actualAuthored=manuscriptFixtures[birthDate+' '+birthTime]['career.'+t.topic];
  assert(actualAuthored);
  const actualCandidate=w.candidateFor(t,actualAuthored);
  assert.deepEqual(w.validateCandidate(p,actualCandidate),actualCandidate);
  assert.equal(actualCandidate.editorialStatus,'awaiting-independent-semantic-language-review');
  const revisedAuthored=revisedFixtures[birthDate+' '+birthTime]['career.'+t.topic];
  assert(revisedAuthored);
  const revisedCandidate=w.candidateFor(t,revisedAuthored);
  assert.deepEqual(w.validateCandidate(p,revisedCandidate),revisedCandidate);
  assert.equal(revisedCandidate.editorialStatus,'awaiting-independent-semantic-language-review');
  assert.equal(revisedCandidate.saleApproved,false);
  assert.notEqual(revisedCandidate.candidateBinding,actualCandidate.candidateBinding);
  assert.equal(revisedCandidate.task.taskBinding,actualCandidate.task.taskBinding);
  console.log(birthDate,t.topic,actualCandidate.candidateBinding,revisedCandidate.candidateBinding);
  const c=w.candidateFor(t,authored);
  assert.deepEqual(w.validateCandidate(p,c),c);
  assert.equal(c.editorialStatus,'awaiting-independent-semantic-language-review');
  assert.equal(c.saleApproved,false);
  const bad=w.candidateFor(t,{...authored,paragraphs:['당신은 무조건 승진합니다. 글이 아주 이상하게 좋은 관계에 배치되었으며 될 것입니다.']});
  assert.deepEqual(w.validateCandidate(p,bad),bad);
  assert.equal(bad.saleApproved,false); // not a content approval
  assert.equal(bad.editorialStatus,'awaiting-independent-semantic-language-review');
  for(const mutate of [
   x=>x.proof.relation.refs.reverse(),
   x=>x.proof.relation.elementalDirection='output',
   x=>x.proof.sourceRoles[0].tenGod='편재',
   x=>x.proof.contrast.directionalOwner='neither',
   x=>x.proof.strength='assessed',
   x=>x.proof.realizedOutcome=true,
   x=>x.selfReported.mbti='ENFP'
  ]){
   const t2=structuredClone(t);mutate(t2);
   // even if external caller refreshes all bindings, canonical proof wins.
   if(eqForTest(t2,t))continue;
   t2.proofBinding=hash(t2.proof);
   delete t2.taskBinding;t2.taskBinding=hash(t2);
   assert.equal(w.validateCandidate(p,w.candidateFor(t2,authored)),null);
  }
  assert.equal(w.candidateFor(t,{...authored,saleApproved:true}),null);
  const approved=structuredClone(c);approved.editorialStatus='approved';delete approved.candidateBinding;approved.candidateBinding=hash(approved);
  assert.equal(w.validateCandidate(p,approved),null);
  drafts.push({p,c});
 }
 const invalid=structuredClone(p);invalid.person.mbti='INFP';assert.equal(w.build(invalid),null);
}
function eqForTest(a,b){return JSON.stringify(a)===JSON.stringify(b);}
for(const {p,c} of drafts){
 for(const other of packets.filter(x=>x!==p))assert.equal(w.validateCandidate(other,c),null);
}
assert.equal(drafts.length,7);
console.log('V6 task: 3 canonical profiles, 7 two-source tasks, ordered refs/directions, unsupported omissions, tamper and cross-profile negatives; drafts remain editorial-pending');
