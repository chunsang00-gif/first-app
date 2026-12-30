'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const w=require('./report-v6-domain-writer-task');
const old=require('./report-v6-writer-task');
const {createHash}=require('node:crypto');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const profiles=[
 ['1996-05-25','08:20','male','ISFP',undefined,['money.earning','money.spending','career.workstyle','career.teamwork','career.growth','relationship.closeness','relationship.expression']],
 ['1994-10-15','02:20','male','ISFP','적금을 유지할지 대출을 상환할지 고민입니다.',['money.earning','money.spending','career.workstyle','career.teamwork','relationship.closeness']],
 ['1982-01-15','14:20','male','ENTJ',undefined,['money.earning','career.workstyle','career.teamwork','relationship.closeness']],
 ['1973-01-15','02:20','female','ISFP',undefined,['money.earning','career.workstyle','relationship.closeness','relationship.expression']],
 ['1994-09-05','20:20','male','ISFP',undefined,['money.earning','money.spending','career.workstyle','career.teamwork','relationship.closeness']],
 ['1964-01-15','14:20','male','ISFP','스트레스를 줄이고 휴식을 취할지 고민입니다.',['money.earning','career.workstyle','career.teamwork','relationship.closeness','relationship.expression']],
 ['1986-08-15','14:20','male','ISFP','스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.',['stress.trigger','stress.response','money.earning','money.spending','career.workstyle','career.teamwork','career.growth']],
 ['1964-01-15','08:20','male','ISFP','스트레스를 줄이고 휴식을 취할지 고민입니다.',['stress.trigger','money.earning','career.workstyle','career.teamwork','relationship.closeness','relationship.expression']],
 ['1964-10-15','02:20','male','ISFP','스트레스를 줄이고 휴식을 취할지 고민입니다.',['stress.response','money.earning','career.workstyle','career.teamwork','career.growth','relationship.expression']]
];
const sample={title:'검수 전 원고',paragraphs:['반드시 승진하고 돈을 벌 것입니다.'],question:'어떤가요?',readerLimit:'아직 검수하지 않았습니다.'};
const records=[];
const manuscripts=require('./report-v6-domain-writer-drafts.json');
const revisedManuscripts=require('./report-v6-domain-writer-drafts-revised.json');
let authoredCount=0;
for(const [birthDate,birthTime,gender,mbti,readerDecision,ids] of profiles){
 const p=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate,birthTime,gender,mbti,readerDecision},2027);
 const bundle=w.build(p);assert(bundle);
 const topic=t=>t.chapter+'.'+t.topic;
 assert.deepEqual(bundle.tasks.map(topic),ids);
 const get=id=>bundle.tasks.find(t=>topic(t)===id);
 const expectedPairs={
 '1996-05-25':[['money.earning',['natal.hour.stem','natal.year.stem'],['식신','편재'],'resource'],['money.spending',['natal.day.hidden.丁','natal.year.stem'],['정재','편재'],'same-element'],['relationship.closeness',['natal.day.hidden.丁','natal.day.hidden.戊'],['정재','편관'],'resource'],['relationship.expression',['natal.hour.stem','natal.hour.hidden.乙'],['식신','상관'],'same-element']],
 '1994-10-15':[['money.earning',['natal.year.hidden.丁','natal.year.hidden.戊'],['상관','편재'],'resource'],['money.spending',['natal.hour.hidden.己','natal.year.hidden.戊'],['정재','편재'],'same-element']],
 '1982-01-15':[['money.earning',['natal.year.stem','natal.month.hidden.癸'],['상관','정재'],'resource'],['relationship.closeness',['natal.day.hidden.辛','natal.day.hidden.丁'],['상관','정인'],'day-controls']],
 '1973-01-15':[['relationship.closeness',['natal.day.hidden.壬','natal.day.hidden.甲'],['상관','정재'],'resource'],['relationship.expression',['natal.year.hidden.癸','natal.year.stem'],['식신','상관'],'same-element']],
 '1994-09-05':[['relationship.closeness',['natal.day.hidden.丁','natal.day.hidden.己'],['상관','정재'],'resource']],
 '1964-01-15':[['money.earning',['natal.year.hidden.乙','natal.hour.hidden.丁'],['식신','편재'],'resource']],
 '1986-08-15':[['stress.trigger',['natal.year.stem','natal.hour.hidden.丁'],['정관','편관'],'same-element'],['stress.response',['natal.year.hidden.戊','natal.hour.hidden.己'],['정인','편인'],'same-element']],
 '1964-10-15':[['stress.response',['natal.year.stem','natal.year.hidden.乙'],['정인','편인'],'same-element']]
 };
 const pairs=birthDate==='1964-01-15'&&birthTime==='08:20'?
 [['stress.trigger',['natal.hour.hidden.戊','natal.month.hidden.己'],['정관','편관'],'same-element']]:expectedPairs[birthDate];
 for(const [id,refs,roles,direction] of pairs){
  const proof=get(id).proof;
  assert.deepEqual(proof.relation.refs,refs);
  assert.deepEqual(proof.sourceRoles.map(r=>r.tenGod),roles);
  assert.equal(proof.relation.elementalDirection,direction);
 }
 const oldTasks=old.build(p).tasks;assert.deepEqual(bundle.tasks.filter(t=>t.chapter==='career').map(t=>t.proof),oldTasks.map(t=>t.proof));
 if(birthDate==='1986-08-15'){
  const noQuestion={...p.calculationInput};delete noQuestion.readerDecision;
  const other=facts.build(noQuestion,2027), control=w.build(other);
  assert(!control.normalSelection.plannedIds.includes('stress'));
  assert(!control.tasks.some(t=>t.chapter==='stress'));
  for(const t of bundle.tasks.filter(t=>t.chapter==='stress'))assert.equal(w.validateCandidate(other,w.candidateFor(t,sample)),null);
 }
 if(readerDecision?.startsWith('스트레스')){
  assert(bundle.normalSelection.plannedIds.includes('stress'));
  const omittedTopics=['trigger','response'].filter(t=>!ids.includes('stress.'+t));
  assert.deepEqual(bundle.omitted.filter(t=>t.chapter==='stress').map(x=>[x.topic,x.normalMode,x.reason]),omittedTopics.map(t=>[t,'use-primary','normal-topic-without-two-source-thesis']));
 }else assert(!bundle.normalSelection.plannedIds.includes('stress'));
 for(const t of bundle.tasks){
  assert(w.registry[t.chapter].includes(t.topic));
  assert.equal(t.proof.sourceRoles.length,2);
  assert(t.proof.relation.refs.every(ref=>t.normalAllowedRefs.includes(ref)&&t.normalSchemaAllowedRefs.includes(ref)));
  assert.equal(t.proof.priority,'not-assessed');assert.equal(t.proof.realizedOutcome,false);
  assert.equal(t.selfReported.readerDecision,readerDecision??null);
  assert.match(w.instructionFor(t),/독립 편집 검수/);
  const authored=manuscripts[birthDate+' '+birthTime]?.[topic(t)];
  const revised=revisedManuscripts[birthDate+' '+birthTime]?.[topic(t)];
  assert.equal(!!authored,!!revised);
  if(authored){
   const draft=w.candidateFor(t,authored);
   assert.deepEqual(w.validateCandidate(p,draft),draft);
   assert.equal(draft.editorialStatus,'awaiting-independent-semantic-language-review');
   assert.equal(draft.saleApproved,false);
   const revisedDraft=w.candidateFor(t,revised);
   assert.deepEqual(w.validateCandidate(p,revisedDraft),revisedDraft);
   assert.equal(revisedDraft.editorialStatus,'awaiting-independent-semantic-language-review');
   assert.equal(revisedDraft.saleApproved,false);
   assert.equal(revisedDraft.task.taskBinding,draft.task.taskBinding);
   assert.notEqual(revisedDraft.candidateBinding,draft.candidateBinding);
   authoredCount++;
   console.log('authored-pending',birthDate,t.chapter+'.'+t.topic,t.taskBinding,draft.candidateBinding,revisedDraft.candidateBinding);
  }
  const c=w.candidateFor(t,sample);assert.deepEqual(w.validateCandidate(p,c),c);
  assert.equal(c.editorialStatus,'awaiting-independent-semantic-language-review');assert.equal(c.saleApproved,false);
  // Even a caller who knows every hash cannot rebind wrong typed proof.
  const forged=structuredClone(t);forged.proof.relation.refs.reverse();forged.proofBinding=hash(forged.proof);
  delete forged.taskBinding;forged.taskBinding=hash(forged);
  assert.equal(w.validateCandidate(p,w.candidateFor(forged,sample)),null);
  const swapped=structuredClone(t);swapped.chapter=swapped.chapter==='money'?'relationship':'money';
  delete swapped.taskBinding;swapped.taskBinding=hash(swapped);
  assert.equal(w.validateCandidate(p,w.candidateFor(swapped,sample)),null);
  records.push({p,c});
 }
 for(const omitted of bundle.omitted)assert.equal(omitted.claimedAbsentEvidence,false);
 const p2=structuredClone(p);p2.chart.day='甲子';if(p2.chart.day!==p.chart.day)assert.equal(w.build(p2),null);
 console.log(birthDate,bundle.tasks.length,bundle.omitted.length);
}
assert.equal(records.length,49);
assert.equal(authoredCount,7);
// Cross-profile, including two distinct money cases with identical typed pair.
for(let i=0;i<records.length;i++){
 const x=records[i],other=records.find(y=>y.p!==x.p);
 assert.equal(w.validateCandidate(other.p,x.c),null);
}
console.log('V6 domain registry: nine actual profiles, 49 two-source tasks, active unsupported stress explicit, canonical typed binding only; no semantic or sale approval');
