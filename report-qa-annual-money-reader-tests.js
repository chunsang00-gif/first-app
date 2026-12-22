'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const decoder=require('./report-response-decoder');
const wire=require('./report-wire');
const reading=require('./report-paid-annual-reading');
const schema=require('./report-schema.json');
const ID='year_2027_money';
const meanings={정재:'반복되는 비용을 꾸준히 관리하는 질문',편재:'외부 자원을 활용하는 질문',
 식신:'결과물을 완성하는 질문',상관:'기존 방법을 바꾸는 질문'};
const cases=[['1982-10-17','08:20','정재','편재'],['1990-01-07','02:20','편재','정재'],
 ['1990-10-07','02:20','상관','식신'],['1998-01-07','02:20','식신','상관']];
function prompt(date,time,location){
 const p=facts.build({calendar:'solar',birthDate:date,birthTime:time,gender:'male',mbti:'ISFP',...location},2027);
 return {stage:'body',facts:p,requestedSections:[ID],
  analysisGuidance:{...guidance.forRequest([ID],p.person.mbti),editorialBlueprint:guidance.preflight(p)}};
}
function raw(fixed,refs){
 return {chapters:{[ID]:{title:fixed.title,keyJudgment:fixed.keyJudgment,mood:'reflective',
  paragraphs:{change:{label:fixed.label,text:fixed.text,basis:{refs,interpretation:fixed.interpretation,
   condition:fixed.condition,limit:fixed.limit}},action:null}}},cover:null,finalJudgment:null};
}
let count=0;
for(const location of [{birthCountry:'KR',birthplace:'서울'},{}]){
 for(const [date,time,natal,annual] of cases){
  const p=prompt(date,time,location);
  const c=writer.compile(p),proof=c.task.chapters[ID].topics.change.sourceOwnedAnnualReading;
  assert(proof);assert.equal(proof.natalSource.tenGod,natal);assert.equal(proof.annualSource.tenGod,annual);
  const refs=proof.sourceRefs;
  const bad={title:'2027년 금전 풀이',keyJudgment:'계산 비교',label:'분류 비교',
   text:'태어난 위치는 '+meanings[annual]+'을, 2027년의 겉글자는 '+meanings[natal]+'을 가리킵니다. 두 전통 분류의 차이를 비교합니다.',
   interpretation:'전통 분류를 비교합니다.',condition:'조건을 비교합니다.',limit:'실제 사건을 예상하지 않습니다.'};
  assert.throws(()=>decoder.decode(raw(bad,refs),p),/annual money/);
  assert.throws(()=>decoder.decode(raw({...bad,text:'출생 때는 예산을 확인합니다. 2027년에는 거래를 확인합니다. 차이를 비교합니다.'},refs),p),/annual money/);
  const fixed=reading.canonicalMoneyReader(proof);assert(fixed);
  const props=writer.schema(p,wire.schemaFor(p,schema)).properties.chapters.properties[ID].properties;
  assert.deepEqual(props.title.enum,[fixed.title]);assert.deepEqual(props.keyJudgment.enum,[fixed.keyJudgment]);
  const strict=props.paragraphs.properties;
  assert.equal(strict.action.type,'null');
  const slot=strict.change.anyOf?.find(x=>x.type==='object')||strict.change;
  assert.deepEqual(slot.properties.label.enum,[fixed.label]);assert.deepEqual(slot.properties.text.enum,[fixed.text]);
  for(const f of ['interpretation','condition','limit'])
   assert.deepEqual(slot.properties.basis.properties[f].enum,[fixed[f]]);
  for(const actual of [refs,[...refs].reverse()]){
   const section=decoder.decode(raw(fixed,actual),p).sections[0];
   assert.deepEqual(section.body,[fixed.text]);assert.deepEqual(section.bodyLabels,[fixed.label]);
  }
  assert(!/[\u3400-\u9fff]|정재|편재|식신|상관|천간|지장간|세운/.test(fixed.text));
  for(const f of ['text','label','interpretation','condition','limit','title','keyJudgment'])
   assert.throws(()=>decoder.decode(raw({...fixed,[f]:'2027년에는 큰돈을 벌게 됩니다.'},refs),p));
  for(const wrong of [[refs[0]],[refs[0],refs[0]],[refs[0],refs[1],refs[1]]])
   assert.throws(()=>decoder.decode(raw(fixed,wrong),p));
  count++;
 }
}
console.log('PASS '+count+' actual KR/legacy annual money role-direction cases; no network or payment');
