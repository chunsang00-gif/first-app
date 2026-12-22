'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance'),writer=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),reader=require('./report-paid-natal-day-clash');
const base={calendar:'solar',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function setup(date,time,location){
 const packet=facts.build({...base,birthDate:date,birthTime:time,...location},2027),prompt={stage:'body',facts:packet,requestedSections:['relationship'],analysisGuidance:{...guidance.forRequest(['relationship'],packet.person.mbti),editorialBlueprint:guidance.preflight(packet)}};
 const compiled=writer.compile(prompt),strict=writer.schema(prompt,wire.schemaFor(prompt,schema));
 return {packet,prompt,compiled,strict,task:compiled.task.chapters.relationship.topics.conflict};
}
const x=setup('1990-01-05','14:20',{birthCountry:'KR',birthplace:'서울'});
const proof=x.task.sourceOwnedNatalDayClash;
assert.deepEqual(proof.directPairs.map(p=>[p.otherPosition,p.natalDayBranch,p.otherBranch]),[['month','午','子']]);
const bad={label:'가족 갈등',text:'태어난 날의 아래 글자는 쥐, 태어난 달의 아래 글자는 말입니다. 가족과 반드시 다투고 이별합니다.',basis:{refs:['facts.natalClashes'],interpretation:'잘못된 설명을 지어냈습니다.',condition:'출생 당시 충돌합니다.',limit:'실제 결과는 확인하지 않았습니다.'}};
const reply=(p,x)=>{const h=x.strict.properties.chapters.properties.relationship.properties;return {chapters:{relationship:{...(h.title.enum?{title:h.title.enum[0],keyJudgment:h.keyJudgment.enum[0]}:{}),paragraphs:{conflict:p}}}};};
assert.throws(()=>writer.restoreEvidence(reply(bad,x),x.prompt),/natal day clash/,'RED actual swapped locations and guaranteed event accepted');
const cases=[['1990-01-05','14:20',1],['1990-01-05','02:20',1],['1990-01-03','20:20',1],['1990-01-06','02:20',2],['1990-01-10','02:20',1],['1990-01-07','14:20',0],['1990-01-01','02:20',0],['1962-01-09','02:20',3]];
let positive=0,mutations=0,omissions=0;
for(const location of [{birthCountry:'KR',birthplace:'서울'},{}]){
 for(const [date,time,count] of cases){
  const z=setup(date,time,location),proof=z.task.sourceOwnedNatalDayClash;
  if(location.birthCountry)assert.equal(proof?.directPairs.length||0,count);
  const slot=z.strict.properties.chapters.properties.relationship.properties.paragraphs.properties.conflict;
  if(!proof){assert.equal(slot.type,'null');omissions++;continue;}
  const r=reader.canonicalReader(z.packet,proof);assert(r);
  assert(!/[\u3400-\u9fff]|지지|합화|충|원국/.test(r.text));
  const leaf=slot.anyOf?.find(x=>x.type==='object')||slot;
  assert.deepEqual(leaf.properties.text.enum,[r.text]);
  assert.deepEqual(leaf.properties.basis.properties.refs.items.enum,['facts.natalClashes']);
  for(const f of ['interpretation','condition','limit'])assert.deepEqual(leaf.properties.basis.properties[f].enum,[r[f]]);
  const row={label:r.label,text:r.text,basis:{refs:['facts.natalClashes'],interpretation:r.interpretation,condition:r.condition,limit:r.limit}};
  assert.doesNotThrow(()=>writer.restoreEvidence(reply(row,z),z.prompt));
  const h=z.strict.properties.chapters.properties.relationship.properties;
  if(h.title.enum?.[0]==='가까운 관계에서 살펴볼 조건'){
   const missing=reply(null,z);delete missing.chapters.relationship.title;delete missing.chapters.relationship.keyJudgment;
   assert.throws(()=>writer.restoreEvidence(missing,z.prompt),/natal day clash chapter header/);mutations++;
   for(const value of [row,null]){
    const wrong=reply(value,z);wrong.chapters.relationship.keyJudgment='태어난 날과 해가 짝을 이룹니다.';
    assert.throws(()=>writer.restoreEvidence(wrong,z.prompt),/natal day clash chapter header/);mutations++;
   }
  }
  if(proof.directPairs.length>1){
   const wrong=structuredClone(proof);wrong.directPairs.pop();
   assert.equal(reader.canonicalReader(z.packet,wrong),null);mutations++;
  }
  for(const refs of [[],['facts.natalClashes','facts.natalClashes'],['facts.annualTenGods']]){
   assert.throws(()=>writer.restoreEvidence(reply({...row,basis:{...row.basis,refs}},z),z.prompt));mutations++;
  }
  assert.deepEqual(preflight.inspect(z.prompt,z.compiled,z.strict),[]);
  for(const text of [bad.text,r.text+' 2027년에는 이별합니다.',r.text.replace('마주 보는','짝을 이루는'),'실제 다툼이나 관계의 끝은 예측하지 않습니다.']){
   assert.throws(()=>writer.restoreEvidence(reply({...row,text},z),z.prompt));mutations++;
  }
  for(const field of ['label','interpretation','condition','limit']){
   const v=structuredClone(row);if(field==='label')v.label='이별의 시기';else v.basis[field]='관계가 끝납니다.';
   assert.throws(()=>writer.restoreEvidence(reply(v,z),z.prompt));mutations++;
  }
  const forged=structuredClone(z.compiled);delete forged.task.chapters.relationship.topics.conflict.sourceOwnedNatalDayClash;
  assert(preflight.inspect(z.prompt,forged,z.strict).length>0);mutations++;
  const forgedProof=structuredClone(proof);forgedProof.directPairs[0].otherBranch='申';
  assert.equal(reader.canonicalReader(z.packet,forgedProof),null);mutations++;
  positive++;
 }
}
console.log('PASS natal day conflict '+positive+' positive, '+mutations+' mutations, '+omissions+' omissions; no calls');
