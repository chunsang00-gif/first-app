'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance'),writer=require('./report-generation-request'),wire=require('./report-wire'),preflight=require('./report-provider-preflight'),schema=require('./report-schema.json'),money=require('./qa-authored-money-full-rehearsal');
function setup(input){
 const packet=facts.build(input,2027),prompt={stage:'body',facts:packet,requestedSections:['career'],analysisGuidance:{...guidance.forRequest(['career'],packet.person.mbti),editorialBlueprint:guidance.preflight(packet)}};
 const compiled=writer.compile(prompt),strict=writer.schema(prompt,wire.schemaFor(prompt,schema));
 return {packet,prompt,compiled,strict,topic:compiled.task.chapters.career.topics.teamwork};
}
const x=setup(money.INPUT),refs=['natal.year.stem','natal.year.hidden.辛'];
assert.deepEqual(x.topic.sourceOwnedInterpretiveThesis.sourceRoles.map(r=>r.ref),refs);
const bad={label:'물량과 검수의 책임',text:'태어난 해의 겉글자는 자기 몫을 나누는 질문이며 안쪽 글자는 정해진 규칙과 책임을 묻습니다. 한 팀에서 각자 맡은 작업 물량이 정해져도 완제품을 누가 검수하는지까지 정해진 것은 아닙니다. 한 사람에게 두 역할이 몰리는지도 실제 기록 없이 알 수 없습니다.',basis:{refs,interpretation:'두 역할을 구분합니다.',condition:'가상 상황입니다.',limit:'실제 업무 성과는 판단하지 않습니다.'}};
const reply=(x,p)=>{const h=x.strict.properties.chapters.properties.career.properties;return {chapters:{career:{...(h.title.enum?{title:h.title.enum[0],keyJudgment:h.keyJudgment.enum[0]}:{}),paragraphs:{teamwork:p}}}};};
assert.throws(()=>writer.restoreEvidence(reply(x,bad),x.prompt),/teamwork reader/,'RED old generic paragraph lacks exact direction and separate handover condition');
const mod=require('./report-paid-career-teamwork-reader');
let good=0,mutations=0,exclusions=0;
for(const location of [{},{birthCountry:'KR',birthplace:'서울'}]){
 for(const time of ['02:20','08:20','14:20','20:20']){
  const p=setup({...money.INPUT,...location,birthTime:time}),fixed=mod.build(p.packet,p.topic,p.compiled.source);
  const slot=p.strict.properties.chapters.properties.career.properties.paragraphs.properties.teamwork;
  if(!fixed){exclusions++;continue;}
  good++;
  const field=slot.anyOf.find(x=>x.type==='object').properties;
  assert.deepEqual(field.text.enum,[fixed.text]);assert.deepEqual(field.label.enum,[fixed.label]);
  assert.deepEqual(field.basis.properties.refs.items.enum,refs);
  for(const f of ['interpretation','condition','limit'])assert.deepEqual(field.basis.properties[f].enum,[fixed[f]]);
  assert.deepEqual(preflight.inspect(p.prompt,p.compiled,p.strict),[]);
  const exact={label:fixed.label,text:fixed.text,basis:{refs,interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit}};
  const header=p.strict.properties.chapters.properties.career.properties;
  const raw=v=>({chapters:{career:{...(header.title.enum?{title:header.title.enum[0],keyJudgment:header.keyJudgment.enum[0]}:{}),paragraphs:{teamwork:v}}}});
  assert.doesNotThrow(()=>writer.restoreEvidence(raw(exact),p.prompt));
  for(const value of [exact,null]){
   const wrong=raw(value);wrong.chapters.career.keyJudgment='작업 물량을 바꾸면 검수 책임도 자동으로 넘어갑니다.';
   assert.throws(()=>writer.restoreEvidence(wrong,p.prompt),/career chapter header|teamwork reader chapter header/);mutations++;
  }
  assert.doesNotThrow(()=>writer.restoreEvidence(raw({...exact,basis:{...exact.basis,refs:[...refs].reverse()}}),p.prompt));
  for(const text of [bad.text,fixed.text.replace('정해진 책임이 동료 사이의 몫을 정하는 질문을 제약','동료 사이의 몫이 정해진 책임을 제약'),fixed.text+' 분량을 바꾸면 검수 책임도 자동으로 바뀝니다.',fixed.text+' 실제로 승진합니다.']){
   assert.throws(()=>writer.restoreEvidence(raw({...exact,text}),p.prompt));mutations++;
  }
  for(const f of ['label','interpretation','condition','limit']){
   const v=structuredClone(exact);if(f==='label')v.label='직장에서 반드시 인정받습니다.';else v.basis[f]='무조건 인정받습니다.';
   assert.throws(()=>writer.restoreEvidence(raw(v),p.prompt));mutations++;
  }
  const forged=structuredClone(p.compiled);delete forged.task.chapters.career.topics.teamwork.sourceOwnedTeamworkHandover;
  assert(preflight.inspect(p.prompt,forged,p.strict).length>0);mutations++;
  const sourceTamper=structuredClone(p.compiled);sourceTamper.source[refs[0]].tenGod='정관';
  assert(preflight.inspect(p.prompt,sourceTamper,p.strict).length>0);mutations++;
  const schemaTamper=structuredClone(p.strict);schemaTamper.properties.chapters.properties.career.properties.paragraphs.properties.teamwork.anyOf.find(x=>x.type==='object').properties.text.enum=[bad.text];
  assert(preflight.inspect(p.prompt,p.compiled,schemaTamper).length>0);mutations++;
  const packetTamper=structuredClone(p.prompt);packetTamper.facts.facts.tenGods.year.stemTenGod='정관';
  assert.throws(()=>writer.compile(packetTamper));mutations++;
 }
}
for(const input of [require('./qa-authored-pressure-full-rehearsal').INPUT,require('./qa-authored-money64-full-rehearsal').INPUT]){
 const y=setup(input);assert.equal(mod.build(y.packet,y.topic,y.compiled.source),null);exclusions++;
}
// The KST heading describes the grounded mandatory workstyle rather than
// promising either an optional teamwork or longer-period paragraph.
const old=setup({...money.INPUT,birthCountry:'KR',birthplace:'서울',birthTime:'20:20'});
const header=old.strict.properties.chapters.properties.career.properties;
assert.deepEqual(header.title.enum,['일에 관한 풀이와 한계']);
assert(good>0);console.log('PASS career teamwork actual source '+good+' positive, '+mutations+' mutations, '+exclusions+' exclusions; no calls');
