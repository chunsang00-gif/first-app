'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const schema=require('./report-schema.json');
const input=require('./qa-authored-money-full-rehearsal').INPUT;
function setup(input){
 const packet=facts.build(input,2027),plan=guidance.preflight(packet);
 const prompt={stage:'body',facts:packet,requestedSections:['year_2027'],
  analysisGuidance:{...guidance.forRequest(['year_2027'],packet.person.mbti),editorialBlueprint:plan},
  rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const proof=writer.compile(prompt).task.chapters.year_2027.topics.impact.sourceOwnedAnnualDayContext;
 const slot=writer.schema(prompt,wire.schemaFor(prompt,schema)).properties.chapters.properties.year_2027.properties.paragraphs.properties.impact;
 return {prompt,proof,slot:(slot.anyOf?.find(x=>x.type==='object')||slot).properties};
}
const reply=p=>({chapters:{year_2027:{title:'2027년 풀이의 의미와 한계',keyJudgment:'이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.',paragraphs:{impact:p}}}});
const {prompt,proof,slot}=setup(input);
assert.equal(proof.mode,'secondary-table-only');
assert.deepEqual(proof.secondary,['형','파']);
const generic={label:'관계표에서 겹치는 배치',text:'2027년의 지지와 태어난 날의 지지에서는 부수적인 관계표의 배치가 확인됩니다. 출생 당시의 다른 관계표에도 여러 배치가 얽혀 있으므로 어느 관계가 더 강한지 정하지 않습니다. 실제 사람과 다투거나 사이가 달라지는 일은 이 계산으로 알 수 없습니다.',basis:{refs:[proof.sourceRef],interpretation:'같은 출생일과 2027년 지지 사이에 부수 관계가 존재합니다.',condition:proof.computedCondition,limit:'실제 사건을 예측하지 않습니다.'}};
assert.throws(()=>writer.restoreEvidence(reply(generic),prompt),/annual.*(?:reader|scope)/i,'RED: generic actual authored paragraph must fail despite correct reference');
assert(slot.text.enum?.length===1,'strict schema must bind reader text to the actual pair');
const bridge=require('./report-paid-annual-day-context');
const good=x=>({label:x.label,text:x.text,basis:{refs:[proof.sourceRef],interpretation:x.interpretation,condition:x.condition,limit:x.limit}});
const fixed=bridge.canonicalReader(proof);
assert.match(fixed.text,/개, 2027년의 아래 글자는 양/);
assert.match(fixed.text,/두 가지/);
assert.match(fixed.text,/태어난 시간의 글자/);
assert.match(fixed.condition,/형·파 관계가/);
assert.deepEqual(slot.text.enum,[fixed.text]);
const exact=good(fixed);
assert.doesNotThrow(()=>writer.restoreEvidence(reply(exact),prompt));
for(const change of [
 p=>p.text=p.text.replace('개,','말,'),
 p=>p.text=p.text.replace('두 가지','한 가지'),
 p=>p.text=p.text.replace('태어난 시간','태어난 달'),
 p=>p.text+=' 실제 갈등이 반드시 발생합니다.',
 p=>p.text=p.text.replace('확인되지 않습니다','확인됩니다'),
 p=>p.label='2027년 반드시 생길 갈등',
 p=>p.basis.interpretation='혼인 확정',
 p=>p.basis.limit='갈등이 시작됩니다.',
 p=>p.basis.condition='인간관계가 잘 풀립니다.',
 p=>p.basis.refs=['facts.annualTenGods'],
 p=>p.basis.refs.push('facts.annualTenGods'),
 p=>p.basis.refs.push(proof.sourceRef)
]){
 const mutated=structuredClone(exact);change(mutated);
 assert.throws(()=>writer.restoreEvidence(reply(mutated),prompt));
}
for(const [date,mode,animal,count] of [
 ['1994-10-05','secondary-table-only','쥐','한 가지'],
 ['1994-10-03','secondary-table-only','개','두 가지'],
 ['1994-10-06','separate-chapter'],['1994-10-11','separate-chapter'],
 ['1994-10-01','no-direct-day-table']
]){
 const x=setup({...input,birthDate:date});
 assert.equal(x.proof.mode,mode);
 if(animal){
  const row=bridge.canonicalReader(x.proof);
  assert(row.text.includes(animal+','));
  assert(row.text.includes(count));
  assert.doesNotThrow(()=>writer.restoreEvidence(reply(good(row)),x.prompt));
  assert.deepEqual(x.slot.text.enum,[row.text]);
 }else{
  assert.equal(bridge.canonicalReader(x.proof),null);
  assert(!x.slot.text.enum);
  assert(!x.slot.basis.properties.refs.items.enum.includes(proof.sourceRef));
 }
}
const tamper=structuredClone(prompt);
tamper.facts.facts.targetYearBranchContext.annualContext.day.otherRelationsTouchingDay=[];
assert.throws(()=>writer.restoreEvidence(reply(exact),tamper),/NOT_RECALCULATED/);
console.log('PASS actual secondary annual reader strict schema/decoder: 3 exact positives, 12 mutations, 3 other-mode controls, tampered context rejected; no provider calls');

const misleading=reply(exact);misleading.chapters.year_2027.keyJudgment='올해는 태어난 날과 연도 글자가 서로 짝을 이룹니다.';
assert.throws(()=>writer.restoreEvidence(misleading,prompt),/annual secondary day chapter header/);

// CONTENT-07: distinguish the same original branch pair from merely another
// relationship of the birth day. Both are real computed profiles.
const pressure=require('./qa-authored-pressure-full-rehearsal').INPUT;
const repeat=setup(pressure);
const expectedRepeat='태어난 시간의 아래 글자도 양을 나타냅니다. 태어난 날과 그 시간 사이에 같은 두 가지 분류가 이미 있어 2027년에 새로 생긴 관계 종류라고 보지 않습니다.';
const repeatRow=bridge.canonicalReader(repeat.proof);
assert(repeatRow.text.includes(expectedRepeat),'RED: actual repeated natal day/hour pair needs explicit reader distinction');
assert(!fixed.text.includes('새로 생긴 관계 종류'), 'different natal pair must not be called a repeat');
assert.doesNotThrow(()=>writer.restoreEvidence(reply(good(repeatRow)),repeat.prompt));
assert.deepEqual(repeat.slot.text.enum,[repeatRow.text]);
const old=good({...repeatRow,text:repeatRow.text.replace(' '+expectedRepeat,'')});
assert.throws(()=>writer.restoreEvidence(reply(old),repeat.prompt),/annual.*reader/i);
for(const hour of ['14:20','02:20']){
 const actual=setup({...input,birthDate:'1994-10-05',birthTime:hour});
 const row=bridge.canonicalReader(actual.proof);
 assert.equal(row.text.includes('같은 한 가지 분류가 이미 있어'),hour==='14:20');
 assert.doesNotThrow(()=>writer.restoreEvidence(reply(good(row)),actual.prompt));
}
