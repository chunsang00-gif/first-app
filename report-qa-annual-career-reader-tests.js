'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance'),writer=require('./report-generation-request'),decoder=require('./report-response-decoder'),wire=require('./report-wire'),reading=require('./report-paid-annual-reading'),preflight=require('./report-provider-preflight'),schema=require('./report-schema.json');
const ID='year_2027_career';
const cases=[
 ['1982-02-05','natal.month.hidden.丙','정인','편인'],
 ['1982-04-25','natal.day.hidden.丙','편인','정인'],
 ['1982-08-05','natal.hour.stem','편관','정관'],
 ['1982-10-25','natal.day.hidden.丙','정관','편관'],
 ['1982-02-07','natal.month.hidden.丙','정관','편관']
];
const meanings={정인:'배우고 주변 조언을 활용하는 질문',편인:'낯선 자료를 자기 방식으로 이해하는 질문',정관:'정해진 규칙과 맡은 역할을 확인하는 질문',편관:'갑작스러운 요구와 압박에 대응하는 질문'};
function prompt(date,location){
 const p=facts.build({calendar:'solar',birthDate:date,birthTime:'20:20',gender:'male',mbti:'ISFP',...location},2027);
 return {stage:'body',facts:p,requestedSections:[ID],analysisGuidance:{...guidance.forRequest([ID],p.person.mbti),editorialBlueprint:guidance.preflight(p)}};
}
function raw(fixed,refs){return {chapters:{[ID]:{title:fixed.title,keyJudgment:fixed.keyJudgment,mood:'reflective',paragraphs:{change:{label:fixed.label,text:fixed.text,basis:{refs,interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit}},action:null}}},cover:null,finalJudgment:null};}
let count=0;
for(const location of [{birthCountry:'KR',birthplace:'서울'},{}]){
 for(const [date,source,natal,annual] of cases){
  const p=prompt(date,location),compiled=writer.compile(p),proof=compiled.task.chapters[ID].topics.change.sourceOwnedAnnualReading;
  assert.equal(proof.natalSource.id,source);assert.equal(proof.natalSource.tenGod,natal);assert.equal(proof.annualSource.tenGod,annual);
  const refs=proof.sourceRefs, bad={title:'2027년 승진하는 시기',keyJudgment:'반드시 승진합니다.',label:'역할 비교',text:'태어난 당시의 '+meanings[annual]+'과 2027년의 '+meanings[natal]+'의 차이를 비교합니다.',interpretation:'같은 분류의 비교입니다.',condition:'가상 상황을 비교합니다.',limit:'실제 사건을 예측하지 않습니다.'};
  assert.throws(()=>decoder.decode(raw(bad,refs),p),/annual career/,'RED actual wrong direction/guaranteed promotion accepted');
  const fixed=reading.canonicalCareerReader(proof);assert(fixed);
  const strict=writer.schema(p,wire.schemaFor(p,schema));
  assert.deepEqual(preflight.inspect(p,compiled,strict),[]);
  const props=strict.properties.chapters.properties[ID].properties,slot=props.paragraphs.properties.change;
  assert.deepEqual(props.title.enum,[fixed.title]);assert.deepEqual(props.keyJudgment.enum,[fixed.keyJudgment]);
  assert.deepEqual(slot.properties.basis.properties.refs.items.enum,refs);
  assert.deepEqual(slot.properties.label.enum,[fixed.label]);assert.deepEqual(slot.properties.text.enum,[fixed.text]);
  for(const f of ['interpretation','condition','limit'])assert.deepEqual(slot.properties.basis.properties[f].enum,[fixed[f]]);
  for(const r of [refs,[...refs].reverse()]){
   const section=decoder.decode(raw(fixed,r),p).sections[0];assert.deepEqual(section.body,[fixed.text]);
   assert.deepEqual(section.bodyTopics,['change']);assert.equal(section.title,fixed.title);
   const oldFlag=decoder.decode(raw(fixed,r),{...p,paidVerifiedAnnualWorkReading:true}).sections[0];
   assert.deepEqual(oldFlag,section,'legacy paid flag must not overwrite verified reader');
  }
  for(const f of ['text','label','interpretation','condition','limit','title','keyJudgment'])
   assert.throws(()=>decoder.decode(raw({...fixed,[f]:'2027년에는 반드시 승진합니다.'},refs),p));
  assert.throws(()=>decoder.decode(raw({...fixed,text:bad.text},refs),p),/annual career/);
  for(const r of [[refs[0]],[refs[0],refs[0]],[refs[0],refs[1],refs[1]]])assert.throws(()=>decoder.decode(raw(fixed,r),p));
  const forged=structuredClone(compiled);delete forged.task.chapters[ID].topics.change.sourceOwnedAnnualReading;
  assert(preflight.inspect(p,forged,strict).length>0);
  const forgedRole=structuredClone(compiled);forgedRole.task.chapters[ID].topics.change.sourceOwnedAnnualReading.natalSource.tenGod=annual;
  assert(preflight.inspect(p,forgedRole,strict).length>0);
  const badWire=structuredClone(strict);badWire.properties.chapters.properties[ID].properties.paragraphs.properties.change.properties.text.enum=[bad.text];
  assert(preflight.inspect(p,compiled,badWire).length>0);
  const tampered=structuredClone(p);tampered.facts.facts.annualTenGods.stemTenGod=natal;
  assert.throws(()=>writer.compile(tampered));
  assert(!/[\u3400-\u9fff]|정관|편관|정인|편인|천간|지장간|세운/.test(fixed.text));
  count++;
 }
}
console.log('PASS '+count+' actual KR/legacy career role-direction cases strict wire/decoder/forged proof; no calls');
