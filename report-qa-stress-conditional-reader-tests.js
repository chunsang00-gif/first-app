'use strict';
const assert=require('node:assert/strict'),f=require('./report-facts-node'),g=require('./report-analysis-guidance'),w=require('./report-generation-request'),wire=require('./report-wire'),pre=require('./report-provider-preflight'),schema=require('./report-schema.json'),reader=require('./report-paid-stress-reader');
const base={...require('./qa-authored-money00-full-rehearsal').INPUT,birthDate:'1986-08-15',birthTime:'14:20',readerDecision:reader.QUESTION};
function setup(input=base,separateReaderQuestionFromCore=false){const packet=f.build(input,2027),prompt={stage:'body',facts:packet,requestedSections:['stress'],...(separateReaderQuestionFromCore===null?{}:{paidWholeNatalContext:true,separateReaderQuestionFromCore}),analysisGuidance:{...g.forRequest(['stress'],packet.person.mbti),editorialBlueprint:g.preflight(packet)}};const compiled=w.compile(prompt),strict=w.schema(prompt,wire.schemaFor(prompt,schema));return {packet,prompt,compiled,strict,topics:compiled.task.chapters.stress.topics};}
function canonical(x){const entries=Object.entries(x.topics).map(([k,t])=>{const p=t.sourceOwnedStressConditionalReader;assert(p,'normal stress topic must use exact calculated roles');return [k,{label:p.label,text:p.text,basis:{refs:p.sourceRefs,interpretation:p.interpretation,condition:p.condition,limit:p.limit}}];});return {chapters:{stress:{...reader.header(x.topics),paragraphs:Object.fromEntries(entries)}}};}
let count=0;
for(const separate of [null,false,true]){
 const x=setup(base,separate);assert.deepEqual(x.packet.chart,{year:'丙寅',month:'丙申',day:'辛卯',hour:'乙未'});assert.deepEqual(pre.inspect(x.prompt,x.compiled,x.strict),[]);
 const raw=canonical(x),s=x.strict.properties.chapters.properties.stress.properties;
 for(const k of ['trigger','response']){
  const t=x.topics[k].sourceOwnedStressConditionalReader,slot=s.paragraphs.properties[k];const leaf=slot.anyOf?.find(x=>x.type==='object')||slot;
  assert.deepEqual(leaf.properties.text.enum,[t.text]);assert.deepEqual(leaf.properties.basis.properties.refs.items.enum,t.sourceRefs);
  assert.deepEqual(raw.chapters.stress.paragraphs[k].basis.refs,k==='trigger'?['natal.year.stem','natal.hour.hidden.丁']:['natal.year.hidden.戊','natal.hour.hidden.己']);
 }
 assert.doesNotThrow(()=>w.restoreEvidence(raw,x.prompt));const reordered=structuredClone(raw);for(const t of Object.values(reordered.chapters.stress.paragraphs))t.basis.refs.reverse();assert.doesNotThrow(()=>w.restoreEvidence(reordered,x.prompt));
 for(const k of ['trigger','response'])for(const mutate of [
  p=>p.text='예상되는 일이 생기면 확인하고 쉬어야 합니다.',
  p=>p.text=p.text.replace('태어난 해','태어난 시간'),
  p=>p.text+=' 휴식하면 스트레스가 반드시 사라지고 건강을 회복합니다.',
  p=>p.label='건강 회복의 정답',p=>p.basis.interpretation='스트레스 질환을 진단합니다.',
  p=>p.basis.condition='실제 회복이 확인되었습니다.',p=>p.basis.limit='반드시 회복합니다.',
  p=>p.basis.refs.pop(),p=>p.basis.refs.push('person.mbti'),p=>p.basis.refs.push(p.basis.refs[0])
 ]){const bad=structuredClone(raw);mutate(bad.chapters.stress.paragraphs[k]);assert.throws(()=>w.restoreEvidence(bad,x.prompt));count++;}
 for(const k of ['title','keyJudgment']){const bad=structuredClone(raw);bad.chapters.stress[k]='스트레스가 반드시 사라집니다.';assert.throws(()=>w.restoreEvidence(bad,x.prompt));count++;}
 const omitted=structuredClone(raw);omitted.chapters.stress.paragraphs.response=null;assert.doesNotThrow(()=>w.restoreEvidence(omitted,x.prompt));
 const forged=structuredClone(x.compiled);delete forged.task.chapters.stress.topics.response.sourceOwnedStressConditionalReader;assert(pre.inspect(x.prompt,forged,x.strict).length);
 const schemaDrift=structuredClone(x.strict);const p=schemaDrift.properties.chapters.properties.stress.properties.paragraphs.properties.response;const leaf=p.anyOf?.find(x=>x.type==='object')||p;leaf.properties.text.enum=['잘못된 본문'];assert(pre.inspect(x.prompt,x.compiled,schemaDrift).length);
}
const control=setup({...base,birthTime:'20:20'});assert(control.topics.trigger.sourceOwnedStressConditionalReader);assert.equal(control.topics.response.sourceOwnedStressReading.mode,'single');assert(!control.topics.response.sourceOwnedStressConditionalReader);assert.deepEqual(pre.inspect(control.prompt,control.compiled,control.strict),[]);
for(const [birthDate,birthTime] of [['1964-01-05','02:20'],['1964-01-05','08:20'],['1964-05-05','02:20']]){const x=setup({...base,birthDate,birthTime});assert(Object.values(x.topics).every(t=>!t.sourceOwnedStressConditionalReader));assert.deepEqual(pre.inspect(x.prompt,x.compiled,x.strict),[]);}
console.log('PASS actual stress reader normal/isolated, '+count+' decoder mutations, proof/schema drift, singleton/different-pair controls, no API');
