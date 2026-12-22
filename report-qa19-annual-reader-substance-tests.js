'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const readable=require('./report-paid-annual-reader-substance');
const roles={
 비견:'자기 몫과 같은 역할',겁재:'자원의 분담과 경쟁',
 식신:'결과물을 만드는 과정',상관:'기존 방법을 바꾸어 제안하는 질문',
 정재:'돈과 자원을 관리하는 질문',편재:'외부 자원을 활용하는 질문',
 정관:'규칙과 맡은 역할',편관:'예상 밖의 요구와 압박',
 정인:'도움과 새로운 배움',편인:'낯선 자료를 자기 방식으로 이해하는 과정'
};
let tested=0;const kinds=new Set();
for(const year of [1982,1990,1998,2006])
for(const month of [2,5,8,11])for(const day of [7,21]){
 const input={calendar:'solar',
  birthDate:year+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0'),
  birthTime:'14:20',gender:'male',mbti:'ISFP'};
 const packet=facts.build(input,2027);
 const plan=guidance.preflight(packet);
 const prompt={stage:'body',facts:packet,requestedSections:['year_2027'],
  analysisGuidance:{...guidance.forRequest(['year_2027'],packet.person.mbti),
   editorialBlueprint:plan},rules:{sectionGoals:require('./report-prompt').sectionGoals},
  priorSections:[]};
 const task=writer.compile(prompt).task.chapters.year_2027.topics.change;
 const proof=task.sourceOwnedAnnualIntegratedScope;
 assert(proof);
 const word=roles[proof.annualGod];
 assert(word);
 kinds.add(proof.annualGod);
 const paragraph=(text)=>({label:'2027년의 전통적 분류',text,
  basis:{refs:['facts.annualTenGods'],interpretation:'계산된 연간 뜻',
   condition:'출생 근거를 독립적으로 비교하는 경우',
   limit:'실제 운세 사건을 확정하지 않습니다.'}});
 const response=p=>({chapters:{year_2027:{paragraphs:{change:p}}}});
 const correct='2027년의 겉글자에서는 '+word+
  '에 해당하는 전통적 의미가 확인됩니다. 출생 당시의 분류와 연도별 분류는 다른 질문이므로 강약이나 실제 사건을 예측하지 않습니다.';
 assert.equal(readable.inspect(paragraph(correct),'year_2027','change',task),null);
 assert.doesNotThrow(()=>writer.restoreEvidence(response(paragraph(correct)),prompt));
 const generic='2027년에는 자료를 확인한 뒤 계획을 세워야 합니다. 여러 조건을 충분히 검토하는 것이 중요합니다.';
 assert.equal(readable.inspect(paragraph(generic),'year_2027','change',task),
  'annual-role-meaning-not-explained-in-reader-prose');
 assert.throws(()=>writer.restoreEvidence(response(paragraph(generic)),prompt),
  /paid annual reader meaning missing: year_2027:change/);
 const disclaimer='이 계산만으로 앞으로 벌어질 일을 알 수 없습니다. 실제 결과를 단정할 수 없습니다.';
 assert.throws(()=>writer.restoreEvidence(response(paragraph(disclaimer)),prompt),
  /paid annual reader meaning missing: year_2027:change/);
 // An unrelated topic must never inherit the change paragraph's role words.
 assert.equal(readable.inspect(paragraph(generic),'career','workstyle',task),null);
 tested++;
}
assert.equal(tested,32);
assert(kinds.size>=4,'real charts must exercise several different traditional roles');
const bridge=require('./report-paid-annual-day-context');
const secondaryProof=bridge.build(facts.build(require('./qa-authored-money-full-rehearsal').INPUT,2027));
const secondaryTask={sourceOwnedAnnualDayContext:secondaryProof};
const base={text:'2027년의 연간 계산을 확인하고 조건을 비교하는 것이 좋습니다.'};
assert.equal(readable.inspect(base,'year_2027','impact',secondaryTask),
 'secondary-day-relation-not-explained-in-reader-prose');
assert.equal(readable.inspect({text:bridge.canonicalReader(secondaryProof).text},'year_2027','impact',secondaryTask),null);
assert.equal(readable.inspect(base,'year_2027','impact',
 {sourceOwnedAnnualDayContext:{mode:'separate-chapter'}}),null);
console.log('PASS QA19 annual paid prose meaning gate for 32 real charts and secondary day pair; zero paid API calls');

const annualExamples=[
 {date:'1994-07-15',time:'14:20',domain:'year_2027_money'},
 {date:'1994-05-15',time:'20:20',domain:'year_2027_career'}
];
const meaningFor={
 '정재':'반복되는 비용을 꾸준히 관리','편재':'외부 자원을 확보해 활용',
 '식신':'결과물을 완성','상관':'기존 방법을 바꾸어 제안',
 '정관':'규칙과 맡은 역할','편관':'갑작스러운 요구와 압박',
 '정인':'배우고 주변 조언을 활용','편인':'낯선 자료를 자기 방식으로 이해'
};
for(const {date,time,domain} of annualExamples){
 const packet=facts.build({calendar:'solar',birthDate:date,birthTime:time,
  gender:'male',mbti:'ISFP'},2027);
 const guidanceMap=guidance.preflight(packet);
 const prompt={stage:'body',facts:packet,requestedSections:[domain],
  analysisGuidance:{...guidance.forRequest([domain],packet.person.mbti),
   editorialBlueprint:guidanceMap},rules:{sectionGoals:require('./report-prompt').sectionGoals}};
 const topic=writer.compile(prompt).task.chapters[domain].topics.change;
 const proof=topic.sourceOwnedAnnualReading;
 assert(proof,'real chart requires domain-specific yearly sources '+domain);
 const birth=meaningFor[proof.natalSource.tenGod],
  year=meaningFor[proof.annualSource.tenGod];
 assert(birth&&year&&birth!==year);
 const valid='출생 당시에는 '+birth+'이라는 질문으로 풀이하지만, 2027년에는 '+
  year+'이라는 서로 다른 전통적 질문을 함께 비교합니다. 이는 계산된 분류의 구별이지 실제 소득이나 취업 사건에 관한 예측은 아닙니다.';
 const make=(txt,refs)=>({chapters:{[domain]:{paragraphs:{
  change:{label:'2027년 비교 풀이',text:txt,basis:{
   refs,interpretation:'정확한 전통 분류 차이',condition:'연도와 출생의 실제 계산 결과가 다른 경우',
   limit:'실제 개인 생활 결과나 미래 사건이 확인되지는 않았습니다.'}}
 }}}});
 if(domain==='year_2027_money'){
  const fixed=require('./report-paid-annual-reading').canonicalMoneyReader(proof);
  const exact=make(fixed.text,proof.sourceRefs);
  Object.assign(exact.chapters[domain],{title:fixed.title,keyJudgment:fixed.keyJudgment});
  Object.assign(exact.chapters[domain].paragraphs.change,{label:fixed.label,basis:{
   refs:proof.sourceRefs,interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit}});
  assert.equal(readable.inspect({text:fixed.text},domain,'change',topic),null);
  assert.doesNotThrow(()=>writer.restoreEvidence(exact,prompt));
  const reversed=structuredClone(exact);
  reversed.chapters[domain].paragraphs.change.text=valid;
  assert.throws(()=>writer.restoreEvidence(reversed,prompt),/annual money reader meaning mismatch/);
  const one=structuredClone(exact);
  one.chapters[domain].paragraphs.change.basis.refs=[proof.sourceRefs[0]];
  assert.throws(()=>writer.restoreEvidence(one,prompt),/paid annual comparison source citation missing/);
  assert.equal(readable.inspect({text:valid},domain,'change',topic),'annual-money-source-direction-not-explained');
  continue;
 }
 assert.equal(readable.inspect({text:valid},domain,'change',topic),null);
 assert.doesNotThrow(()=>writer.restoreEvidence(make(valid,proof.sourceRefs),prompt));
 const generic='2027년에는 '+year+'을 살펴봅니다. 출생 당시에는 다른 뜻입니다. 구체적인 선택 기준을 확인해 보세요.';
 assert.equal(readable.inspect({text:generic},domain,'change',topic),
  'annual-vs-birth-role-meanings-missing-from-paid-reader');
 assert.throws(()=>writer.restoreEvidence(make(generic,proof.sourceRefs),prompt),
  /paid annual reader meaning missing/);
 assert.throws(()=>writer.restoreEvidence(make(valid,[proof.sourceRefs[0]]),prompt),
  /paid annual comparison source citation missing/);
 const separate='출생 당시에는 '+birth+'을 생각합니다. 2027년에는 '+year+
  '을 생각합니다. 정확한 기록과 계획을 확인해야 합니다.';
 assert.equal(readable.inspect({text:separate},domain,'change',topic),
  'annual-vs-birth-subtype-difference-not-explained');
 assert.throws(()=>writer.restoreEvidence(make(separate,proof.sourceRefs),prompt),
  /paid annual reader meaning missing/);
}
console.log('PASS 2027 annual money/career customer prose uses both actual annual and birth source roles; generic summary rejected before new paid calls');



// Real consumer annual writer: one chart has the EXACT SAME annual and
// natal month pillar. The new time position may be discussed, but not as
// freshly introduced birth symbols, clash categories or predicted events.
{
 const input={calendar:'solar',birthDate:'1982-07-15',birthTime:'02:20',
  gender:'male',mbti:'ISFP',
  readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
 const packet=facts.build(input,2027);
 assert.equal(packet.chart.month,'丁未');
 assert.equal(packet.targetYear.pillar,'丁未');
 const plan=guidance.preflight(packet);
 const p={stage:'body',facts:packet,requestedSections:['year_2027'],
  analysisGuidance:{...guidance.forRequest(['year_2027'],packet.person.mbti),
   editorialBlueprint:plan}};
 const owned=writer.compile(p).task.chapters.year_2027.topics
  .change.sourceOwnedAnnualIntegratedScope;
 assert.equal(owned.exactBirthMonthPillarRepeated,true);
 assert.equal(owned.annualSourceIsNewCalendarPositionNotNewStem,true);
 assert(owned.writerBoundary.includes('태어난 달의 두 글자와 정확히 같다'));
 assert(owned.writerBoundary.includes('이전에 없던 충돌이 새로 생겼다고 말하지'));
 const regular=facts.build({...input,birthDate:'1982-10-15'},2027);
 assert.notEqual(regular.chart.month,regular.targetYear.pillar);
 const normal=require('./report-paid-annual-integrated-scope').build(regular);
 assert.equal(normal.exactBirthMonthPillarRepeated,false);
 assert(!normal.writerBoundary.includes('태어난 달의 두 글자와 정확히 같다'));
}
console.log('PASS identical-2027-birth-month chart cannot be presented as new symbolic category in actual annual writer; 0 API calls');
