'use strict';
// Independent annual/day source types must produce different actual reader
// prose. Synthetic strict provider answers, no model or customer payment.
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const decoder=require('./report-response-decoder');
const reading=require('./report-paid-annual-reading');
const schema=require('./report-schema.json');
const ID='year_2027_relationship',REF='facts.targetYearBranchContext.annualContext.day';
function prompt(date,time='14:20',location={birthCountry:'KR',birthplace:'천안'}){
 const p=facts.build({calendar:'solar',birthDate:date,birthTime:time,gender:'male',mbti:'ISFP',...location},2027);
 return {stage:'body',facts:p,requestedSections:[ID],
  analysisGuidance:{...guidance.forRequest([ID],p.person.mbti),editorialBlueprint:guidance.preflight(p)}};
}
function scope(p){
 const compiled=writer.compile(p);
 return {compiled,proof:compiled.task.chapters[ID].topics.change.sourceOwnedAnnualRelationship};
}
function raw(fixed,refs=[REF]){
 return {chapters:{[ID]:{title:fixed.title,keyJudgment:fixed.keyJudgment,mood:'reflective',
  paragraphs:{change:{label:fixed.label,text:fixed.text,basis:{refs,
   interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit}},action:null}}},
  cover:null,finalJudgment:null};
}
let count=0;
const known=[];
for(const location of [{birthCountry:'KR',birthplace:'천안'},{}]){
 for(const [date,time,type,secondary,overlap] of [
  ['1990-01-05','14:20','육합',false,true],
  ['1990-01-12','14:20','충',true,true],
  ['1994-09-05','20:20','육합',false,false],
  ['1980-02-15','08:20','육합',false,false]]){
  const p=prompt(date,time,location);
  const {compiled,proof}=scope(p);
  const comparison=compiled.task.chapters[ID].topics.change.sourceOwnedAnnualDecadeComparison;
  const refs=comparison?.sourceRefs||[REF];
  assert(proof);assert.equal(proof.directRelations[0].type,type);
  assert.equal(Boolean(proof.otherDirectTypes.length),secondary);
  assert.equal(proof.overlappingRelations,overlap);
  const fixed=reading.canonicalRelationshipReader(proof,comparison);
  assert(fixed);known.push({type,fixed});
  const props=writer.schema(p,wire.schemaFor(p,schema)).properties.chapters.properties[ID].properties;
  assert.deepEqual(props.title.enum,[fixed.title]);assert.deepEqual(props.keyJudgment.enum,[fixed.keyJudgment]);
  const strict=props.paragraphs.properties;
  assert.equal(strict.action.type,'null');
  assert.deepEqual(strict.change.properties.label.enum,[fixed.label]);
  assert.deepEqual(strict.change.properties.text.enum,[fixed.text]);
  assert.deepEqual(strict.change.properties.basis.properties.refs.items.enum,refs);
  for(const f of ['interpretation','condition','limit'])
   assert.deepEqual(strict.change.properties.basis.properties[f].enum,[fixed[f]]);
  const decoded=decoder.decode(raw(fixed,refs),p).sections[0];
  assert.deepEqual(decoded.body,[fixed.text]);
  assert.deepEqual(decoded.bodyLabels,[fixed.label]);
  assert.equal(fixed.text.includes('서로 마주 보는 배치'),type==='충'||Boolean(comparison));
  assert.equal(fixed.text.includes('서로 짝을 이룹니다'),type==='육합');
  assert.equal(fixed.text.includes('다른 관계도 함께 표시됩니다'),secondary);
  assert.equal(fixed.text.includes('겹쳐 있는 다른 배치'),overlap&&!secondary);
  if(date==='1990-01-05'){
   assert.deepEqual(proof.repeatedNatalPositions,['hour']);
   assert.match(fixed.text,/태어난 시간의 아래 글자에도 양/);
   assert.match(fixed.text,/같은 한 가지 관계 분류가 이미 있어 2027년에 새로운 종류의 관계가 생겼다고 보지 않습니다/);
   assert.throws(()=>decoder.decode(raw({...fixed,text:fixed.text.replace(/ 태어난 시간의 아래 글자에도 양이 있습니다\..*?관계가 생겼다고 보지 않습니다\./,'')},refs),p),/annual relationship reader/);
  }
  assert(!/[\u3400-\u9fff]|원국|육합|일지|십성|대운|세운/.test(fixed.text));
  for(const text of ['관계에서는 대화를 통해 상대를 이해하는 것이 좋습니다.',
    fixed.text.replace(type==='충'?'서로 마주 보는 배치입니다.':'서로 짝을 이룹니다.',type==='충'?'서로 짝을 이룹니다.':'서로 마주 보는 배치입니다.'),
    fixed.interpretation+' 실제 관계 변화는 알 수 없습니다.',
    fixed.text+' 2027년에 결혼합니다.'])assert.throws(()=>decoder.decode(raw({...fixed,text},refs),p),/annual relationship reader meaning mismatch/);
  assert.throws(()=>decoder.decode(raw(fixed,['facts.annualTenGods']),p));
  assert.throws(()=>decoder.decode(raw(fixed,[REF,REF]),p),/annual relationship reader meaning mismatch/);
  for(const f of ['label','interpretation','condition','limit'])
   assert.throws(()=>decoder.decode(raw({...fixed,[f]:'막연한 설명'},refs),p),/annual relationship reader meaning mismatch/);
  const bad=raw(fixed,refs);bad.chapters[ID].title='2027년에 결혼합니다.';
  assert.throws(()=>decoder.decode(bad,p),/annual relationship chapter header source mismatch/);
  const wrong=raw(fixed,refs);wrong.chapters[ID].keyJudgment='관계의 충돌보다 화합 관계가 더 강합니다.';
  assert.throws(()=>decoder.decode(wrong,p),/annual relationship chapter header source mismatch/);
  const forged=structuredClone(p);
  forged.facts.facts.targetYearBranchContext.annualContext.day.hasCompetingClaims=!overlap;
  assert.throws(()=>writer.compile(forged),/PAID_ANNUAL_RELATIONSHIP_SOURCE_DRIFT/);
  count++;
 }
}
assert.notEqual(known.find(x=>x.type==='충').fixed.text,known.find(x=>x.type==='육합').fixed.text);
for(const date of ['1990-01-09','1990-01-11','1990-01-01']){
 const p=prompt(date),{compiled,proof}=scope(p);
 assert.equal(proof,undefined);
 assert.equal(compiled.task.chapters[ID].topics.change.mode,'state-limits');
 assert.equal(compiled.task.chapters[ID].topics.action.mode,'state-limits');
}
console.log('PASS '+count+' actual KST/legacy annual relationship reader cases; strict schema, exact source, distinct conditions, overlap, wrong meaning/outcomes rejected; no additional topics/API');
