'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance'),writer=require('./report-generation-request'),wire=require('./report-wire'),preflight=require('./report-provider-preflight'),schema=require('./report-schema.json');
const triad=require('./report-paid-annual-triad'),root=require('./report-paid-annual-root-contrast');
const ID='year_2027';
function setup(date,time,location){
 const packet=facts.build({calendar:'solar',birthDate:date,birthTime:time,gender:'male',mbti:'ISFP',...location},2027);
 const prompt={stage:'body',facts:packet,requestedSections:[ID],priorSections:[],rules:{sectionGoals:require('./report-prompt').sectionGoals},analysisGuidance:{...guidance.forRequest([ID],packet.person.mbti),editorialBlueprint:guidance.preflight(packet)}};
 return {packet,prompt,compiled:writer.compile(prompt),strict:writer.schema(prompt,wire.schemaFor(prompt,schema))};
}
const reply=(key,p)=>({chapters:{[ID]:{title:'2027년 풀이의 의미와 한계',keyJudgment:'이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.',paragraphs:{[key]:p}}}});
function paragraph(fixed,refs){return {label:fixed.label,text:fixed.text,basis:{refs,interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit}};}
const modules={new_triad:triad,root_contrast:root};
const cases=[
 ['1964-01-15','20:20',true,true],['1964-01-15','02:20',true,false],['1964-01-15','08:20',true,false],['1964-01-15','14:20',false,true],
 ['1994-04-15','02:20',false,true],['2000-01-15','14:20',false,true],['2000-01-15','20:20',false,true],
 ['1976-10-15','02:20',false,true]
];
let positives=0,omissions=0,negatives=0;
for(const location of [{birthCountry:'KR',birthplace:'서울'},{}]){
 for(const [date,time,hasTriad,hasRoot] of cases){
  const x=setup(date,time,location),{packet,prompt,compiled,strict}=x;
  for(const [key,mod] of Object.entries(modules)){
   const proof=mod.candidate(packet);
   // Historical fallback calculations differ; use the actual independently
   // recalculated membership, not a hard-coded KST date expectation.
   if(location.birthCountry)assert.equal(Boolean(proof),key==='new_triad'?hasTriad:hasRoot);
   const slot=strict.properties.chapters.properties[ID].properties.paragraphs.properties[key];
   if(!proof){assert.equal(slot.type,'null');omissions++;continue;}
   const bad={label:'2027년 돈과 좋은 흐름',text:'태어난 시간의 두 글자가 힘을 더하므로 2027년에는 돈이 반드시 늘어납니다.',basis:{refs:proof.sourceRefs,condition:proof.computedCondition,interpretation:'운세가 좋아집니다.',limit:'실제 사건은 알 수 없습니다.'}};
   assert.throws(()=>writer.restoreEvidence(reply(key,bad),prompt),/annual (?:triad|root contrast)/,'RED wrong positions and outcome allowed');
   const fixed=mod.canonicalReader(packet,proof);assert(fixed);
   assert.equal(slot.anyOf.some(x=>x.type==='null'),true);
   const leaf=slot.anyOf.find(x=>x.type==='object').properties;
   for(const f of ['label','text'])assert.deepEqual(leaf[f].enum,[fixed[f]]);
   for(const f of ['interpretation','condition','limit'])assert.deepEqual(leaf.basis.properties[f].enum,[fixed[f]]);
   const exact=paragraph(fixed,proof.sourceRefs);
   assert.doesNotThrow(()=>writer.restoreEvidence(reply(key,exact),prompt));
   const wrongHeading=reply(key,exact);wrongHeading.chapters[ID].keyJudgment='출생 달의 글자가 완전히 사라집니다.';
   assert.throws(()=>writer.restoreEvidence(wrongHeading,prompt),/annual secondary day chapter header/);negatives++;
   const wrongTitle=reply(key,exact);wrongTitle.chapters[ID].title='2027년에 반드시 돈을 버는 해';
   assert.throws(()=>writer.restoreEvidence(wrongTitle,prompt),/annual secondary day chapter header/);negatives++;
   assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
   assert(!/[\u3400-\u9fff]|지지|합화|뿌리|신강약|오행|세운/.test(fixed.text));
   for(const field of ['label','text','interpretation','condition','limit']){
    const row=structuredClone(exact);
    if(['label','text'].includes(field))row[field]='2027년에는 돈이 반드시 늘어납니다.';
    else row.basis[field]='2027년에는 돈이 반드시 늘어납니다.';
    assert.throws(()=>writer.restoreEvidence(reply(key,row),prompt));negatives++;
   }
   const copy=structuredClone(proof);if(key==='new_triad')copy.natalPositions.reverse();else copy.alternativePosition=copy.collidedPosition;
   assert.equal(mod.canonicalReader(packet,copy),null);negatives++;
   const tampered=structuredClone(compiled);delete tampered.task.chapters[ID].topics[key][key==='new_triad'?'sourceOwnedAnnualTriad':'sourceOwnedAnnualRootContrast'];
   assert(preflight.inspect(prompt,tampered,strict).length>0);negatives++;
   const badWire=structuredClone(strict);badWire.properties.chapters.properties[ID].properties.paragraphs.properties[key].anyOf.find(x=>x.type==='object').properties.text.enum=[bad.text];
   assert(preflight.inspect(prompt,compiled,badWire).length>0);negatives++;
   positives++;
  }
 }
}
console.log('PASS actual annual optional reader '+positives+' positive '+omissions+' omissions '+negatives+' mutations; no calls');
