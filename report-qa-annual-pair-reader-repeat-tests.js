'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance'),writer=require('./report-generation-request'),reader=require('./report-paid-annual-reading'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),wire=require('./report-wire'),schema=require('./report-schema.json');
const cases=[
 ['money00','year_2027_money','natal.hour.hidden.丁'],
 ['stress86','year_2027_career','natal.hour.hidden.丁'],
 ['work62','year_2027_career','natal.hour.hidden.丁'],
 ['money94entp','year_2027_money','natal.year.hidden.丁']
];
for(const [name,id,matchingRef] of cases){
 const packet=facts.build(require('./qa-authored-'+name+'-full-rehearsal').INPUT,2027);
 const prompt={stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{...guidance.forRequest([id],packet.person.mbti),editorialBlueprint:guidance.preflight(packet)}};
 const compiled=writer.compile(prompt),proof=compiled.task.chapters[id].topics.change.sourceOwnedAnnualReading;
 assert(proof.repeatedNatalSourceIds.includes(matchingRef),'exact repeat proof must identify the matching calculated source');
 const fixed=(id.endsWith('money')?reader.canonicalMoneyReader:reader.canonicalCareerReader)(proof);
 assert(fixed.text.includes('두 질문은 태어난 때에도 함께'));
 assert(!fixed.text.includes('앞에서'));
 const strict=writer.schema(prompt,wire.schemaFor(prompt,schema));
 const leaf=strict.properties.chapters.properties[id].properties.paragraphs.properties.change;
 assert.deepEqual((leaf.anyOf?.find(x=>x.type==='object')||leaf).properties.text.enum,[fixed.text]);
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const forged=structuredClone(compiled);delete forged.task.chapters[id].topics.change.sourceOwnedAnnualReading.repeatedNatalSourceIds;
 assert(preflight.inspect(prompt,forged,strict).length>0);
 const makeRaw=(f)=>({chapters:{[id]:{title:f.title,keyJudgment:f.keyJudgment,mood:'reflective',paragraphs:{change:{label:f.label,text:f.text,basis:{refs:proof.sourceRefs,interpretation:f.interpretation,condition:f.condition,limit:f.limit}},action:null}}},cover:null,finalJudgment:null});
 assert.deepEqual(decoder.decode(makeRaw(fixed),prompt).sections[0].body,[fixed.text]);
 const old=(id.endsWith('money')?reader.canonicalMoneyReader:reader.canonicalCareerReader)({...proof,repeatedNatalSourceIds:undefined});
 assert.throws(()=>decoder.decode(makeRaw(old),prompt));
}
// A genuine nonrepeat chart must not acquire the recap merely because
// its annual/natal comparison is in the same family.
const negative=facts.build({calendar:'solar',birthDate:'1980-02-05',birthTime:'02:20',gender:'male',mbti:'ISFP',birthCountry:'KR',birthplace:'서울'},2027);
const negativeId='year_2027_career';
const negativePrompt={stage:'body',facts:negative,requestedSections:[negativeId],analysisGuidance:{...guidance.forRequest([negativeId],negative.person.mbti),editorialBlueprint:guidance.preflight(negative)}};
const negativePayload=writer.compile(negativePrompt),negativeProof=negativePayload.task.chapters[negativeId].topics.change.sourceOwnedAnnualReading;
assert(negativeProof&&!negativeProof.repeatedNatalSourceIds);
assert(!reader.canonicalCareerReader(negativeProof).text.includes('두 질문은 태어난 때에도 함께'));
const falseRepeat=structuredClone(negativePayload);
falseRepeat.task.chapters[negativeId].topics.change.sourceOwnedAnnualReading.repeatedNatalSourceIds=['natal.hour.hidden.丁'];
assert(preflight.inspect(negativePrompt,falseRepeat,writer.schema(negativePrompt,wire.schemaFor(negativePrompt,schema))).length>0);
console.log('PASS exact annual repeat wording and strict actual schema/decoder; 4 actual profiles; no call');
