'use strict';
const assert=require('node:assert/strict'),f=require('./report-facts-node'),g=require('./report-analysis-guidance'),w=require('./report-generation-request'),wire=require('./report-wire'),preflight=require('./report-provider-preflight'),schema=require('./report-schema.json'),compact=require('./report-paid-core-compact-transport');
const money90=require('./qa-authored-money90-full-rehearsal');
function setup(input){const packet=f.build(input,2027),prompt={stage:'body',facts:packet,requestedSections:['saju_core'],paidWholeNatalContext:true,separateReaderQuestionFromCore:true,analysisGuidance:{...g.forRequest(['saju_core'],packet.person.mbti),editorialBlueprint:g.preflight(packet)}};const compiled=w.compile(prompt),strict=w.schema(prompt,wire.schemaFor(prompt,schema));return {packet,prompt,compiled,strict,topic:compiled.task.chapters.saju_core.topics.strength};}
const x=setup(money90.INPUT),old=require('./report-core-evidence-graph').firstChapterOpening(x.packet);
assert(old.refs.includes('facts.natalBranchRelations'));
assert.equal(x.topic.calculatedOpening,null,'RED mandatory free recap forces later relationship clash');
const fixed=x.topic.sourceOwnedDeferredMonthReader;assert(fixed);
assert.equal(x.topic.sourceOwnedCoreReaderValue.scope,'already-public-month-recap-only-v1');
assert(!x.topic.citableFacts.some(r=>r.id==='facts.natalBranchRelations'));
assert(!Object.hasOwn(x.compiled.source,'facts.natalBranchRelations'));
assert(x.compiled.task.chapters.saju_core.wholeNatalContext.natalRelations.some(r=>r.type==='충'&&r.positions.includes('day')));
const slot=x.strict.properties.chapters.properties.saju_core.properties.paragraphs.properties.strength.properties;
assert.deepEqual(slot.text.enum,[fixed.text]);assert.deepEqual(slot.basis.properties.refs.items.enum,fixed.basis.refs);
assert.deepEqual(preflight.inspect(x.prompt,x.compiled,x.strict),[]);
const projected=compact.project(x.prompt,x.compiled,x.strict);
assert(projected);assert(!projected.instruction.includes('날과 시간의 맞섬'));assert.equal(projected.payload.task.chapters.saju_core.topics.strength.calculatedOpening,null);
const wrap=row=>({chapters:{saju_core:{paragraphs:{strength:row}}}});
assert.doesNotThrow(()=>w.restoreEvidence(wrap({label:fixed.label,text:fixed.text,basis:fixed.basis}),x.prompt));
for(const row of [
 {label:fixed.label,text:old.text+' '+fixed.text,basis:fixed.basis},
 {label:fixed.label,text:fixed.text,basis:{...fixed.basis,refs:[fixed.basis.refs[0]]}},
 {label:fixed.label,text:fixed.text,basis:{...fixed.basis,refs:[...fixed.basis.refs,'facts.natalBranchRelations']}}
])assert.throws(()=>w.restoreEvidence(wrap(row),x.prompt));
const forged=structuredClone(x.compiled);delete forged.task.chapters.saju_core.topics.strength.sourceOwnedDeferredMonthReader;
assert(preflight.inspect(x.prompt,forged,x.strict).length>0);
const other=setup(require('./qa-authored-money-full-rehearsal').INPUT);assert.equal(other.topic.sourceOwnedDeferredMonthReader,undefined);
console.log('PASS actual core month recap ownership, exact wire/decoder old duplicate rejected, full graph and month anchors retained; no calls');
