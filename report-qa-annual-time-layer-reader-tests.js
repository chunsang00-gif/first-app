'use strict';
// Normal source compilation / strict schema / restoreEvidence / wire decode.
// No provider or merchant call.
const assert=require('node:assert/strict');
const build=require('./report-facts-node').build;
const source=require('./qa-annual-v3-time-layer');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const guide=require('./report-analysis-guidance');
const schema=require('./report-schema.json');
const ledger=require('./report-source-ledger');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1973-01-15',birthTime:'02:20',gender:'female',mbti:'ISFP'};
const packet=(patch={})=>build({...base,...patch},2027);
function prompt(facts,extra={}){
 return {stage:'body',facts,requestedSections:['year_2027'],analysisGuidance:{...guide.forRequest(['year_2027'],facts.person.mbti),editorialBlueprint:guide.preflight(facts)},rules:{sectionGoals:require('./report-prompt').sectionGoals},...extra};
}
const original={label:'2027년의 기본 풀이',text:'2027년에는 뜻밖의 요구와 책임을 어떻게 다루는지가 전통적으로 읽는 주제입니다. 실제 사건을 예측하지는 않습니다.',basis:{refs:['facts.annualTenGods'],interpretation:'2027년의 전통적 뜻',condition:'기존 자료와 구별할 때',limit:'실제 사건을 확정하지 않습니다.'}};
const response=(paragraph=original)=>({chapters:{year_2027:{title:'2027년의 흐름',keyJudgment:'뜻밖의 요구와 책임',mood:'neutral',paragraphs:{change:structuredClone(paragraph),impact:null,new_triad:null,root_contrast:null}}}});
for(const f of [packet(),packet({gender:'male'})]){
 const p=prompt(f), s=source.supplement(f);
 assert(s);
 const compiled=writer.compile(p);
 const strict=writer.schema(p,wire.schemaFor(p,schema));
 assert.deepEqual(require('./report-provider-preflight').inspect(p,compiled,strict),[]);
 assert.deepEqual([...writer.allowedRefs(compiled,compiled.task.chapters.year_2027.topics.change,'year_2027','change')],['facts.annualTenGods']);
 const raw=response(), unchanged=JSON.stringify(raw);
 const parsed=wire.decode(writer.restoreEvidence(raw,p),p).sections[0];
 assert.deepEqual(parsed.bodyTopics,['change']);
 assert.deepEqual(parsed.bodyLabels,[s.label]);
 assert.deepEqual(parsed.body,[s.text]);
 assert.deepEqual(new Set(ledger.usedPaths(parsed,'change')),new Set(s.proof.sourceRefs));
 assert.equal(JSON.stringify(raw),unchanged);
 const badHeaders=response();badHeaders.chapters.year_2027.title='긴 기간과 올해의 주제가 다릅니다.';
 badHeaders.chapters.year_2027.keyJudgment='올해 배움과 도움의 기회가 생깁니다.';
 const headings=wire.decode(writer.restoreEvidence(badHeaders,p),p).sections[0];
 assert.equal(headings.title,'2027년과 긴 흐름');
 assert.equal(headings.keyJudgment,f.person.gender==='female'?'한 해와 긴 기간의 전통적 주제가 겹칩니다.':'한 해의 뜻밖의 요구와 책임은 긴 기간의 배움과 도움이라는 주제와 다릅니다.');
 let guaranteed=response();guaranteed.chapters.year_2027.title='2027년 승진합니다.';
 assert.throws(()=>writer.restoreEvidence(guaranteed,p),/annual time-layer outcome prediction/);
 if(f.person.gender==='male'){
  const prior=ledger.reusedBefore(['career'],p.analysisGuidance.editorialBlueprint,[parsed],f);
  assert(prior.some(x=>x.chapter==='year_2027'&&x.topic==='change'&&x.path==='fortune.activeDecade'));
  const serverPrior={...parsed,topicConclusions:parsed.body.slice()};delete serverPrior.body;
  assert(ledger.reusedBefore(['career'],p.analysisGuidance.editorialBlueprint,[serverPrior],f).some(x=>x.path==='fortune.activeDecade'));
  const tampered=structuredClone(serverPrior);tampered.topicConclusions[0]='different manuscript';
  assert(!ledger.reusedBefore(['career'],p.analysisGuidance.editorialBlueprint,[tampered],f).some(x=>x.path==='fortune.activeDecade'));
 }
 let invalid=response();invalid.chapters.year_2027.paragraphs.change.basis.refs.push('fortune.activeDecade');
 assert.throws(()=>writer.restoreEvidence(invalid,p),/unrelated paragraph basis/);
 invalid=response();invalid.chapters.year_2027.paragraphs.change.text='장래에 대해 준비하세요.';
 assert.throws(()=>writer.restoreEvidence(invalid,p),/paid annual reader meaning missing/);
}
for(const f of [
 packet({birthDate:'1963-09-15'}),packet({birthDate:'1963-01-15',gender:'male'}),
 packet({birthCountry:undefined}),packet({unknownBirthTime:true}),
 (()=>{const f=packet();f.fortune.activeDecade.pillar='戊午';return f;})(),
 (()=>{const f=packet();f.fortune=packet({gender:'male'}).fortune;return f;})()
]){
 assert.equal(source.supplement(f),null);
 const p=prompt(build(f.calculationInput,2027));p.facts=f;
 const roles={비견:'자기 몫',겁재:'경쟁과 협력',식신:'결과물',상관:'기존 방식 개선',정재:'예산 관리',편재:'외부 자원',정관:'규칙과 책임',편관:'뜻밖의 요구와 책임',정인:'배움과 도움',편인:'낯선 자료를 이해'};
 const control={...original,text:'2027년의 전통적 뜻은 '+roles[f.facts.annualTenGods.stemTenGod]+'에 관한 주제입니다. 실제 사건을 확정하지 않습니다.'};
 const raw=writer.restoreEvidence(response(control),p);
 assert.equal(raw.chapters.year_2027.paragraphs.change.text,control.text);
 assert.deepEqual(ledger.usedPaths(raw.chapters.year_2027,'change'),['facts.annualTenGods']);
}
console.log('PASS normal annual time-layer reader: two verified time-layer comparisons, six exclusions and four model-source/prose negatives, topic unchanged, no provider calls');
