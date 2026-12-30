'use strict';
// Keyless test-only actual normal compiler, strict schema, restore and decode.
// Canonical S/N and T/F paragraphs are derived from the source owned writer;
// only the mandatory agreement companion is an authored mock.
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const schema=require('./report-schema.json');
const reader=require('./report-paid-mbti-information-judgment-reader');
const preflight=require('./report-provider-preflight');
const base={...require('./qa-authored-money94entp-full-rehearsal').INPUT,birthCountry:'KR',birthplace:'서울'};
const types=[...'EI'].flatMap(e=>[...'SN'].flatMap(s=>[...'TF'].flatMap(t=>[...'JP'].map(p=>e+s+t+p))));
const descriptions={
 S:'확인된 사실과 실제 경험을 먼저 살피는',N:'자료 사이의 연결과 가능한 해석을 먼저 살피는',
 T:'같은 원칙과 논리적 일관성을 먼저 살피는',F:'가치와 사람에게 미칠 영향을 먼저 살피는'
};
function make(type,allDimensions=false){
 assert(types.includes(type));
 const input={...base,mbti:type};
 const packet=facts.build(input,2027),plan=guidance.preflight(packet),id='mbti_contradiction';
 const prompt={stage:'body',...(allDimensions?{paidNativeMbtiDimensions:true}:{}),facts:packet,requestedSections:[id],
  analysisGuidance:{...guidance.forRequest([id],packet.person.mbti),editorialBlueprint:plan},
  rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const compiled=writer.compile(prompt),task=compiled.task.chapters[id].topics;
 const strict=writer.schema(prompt,wire.schemaFor(prompt,schema));
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const fields=strict.properties.chapters.properties[id].properties;
 assert.equal(plan[id].anchorTopic,'agreement');
 assert.equal(packet.person.mbti,type);
 const companion={label:'새 일을 맡기 전 보는 조건',text:
  '입력한 '+type+'의 '+type[1]+'는 '+descriptions[type[1]]+' 정보 선호이며 '+type[2]+'는 '+descriptions[type[2]]+' 판단 선호입니다. 새로운 일을 맡을 때 먼저 제안서를 읽거나 조건을 비교할 수 있습니다. 태어난 달의 겉글자는 전통적으로 함께 일하는 사람과 자기 몫을 살피는 뜻입니다. 같이 맡을 작업의 분량을 정하는 질문은 자료를 이해하거나 판단하는 선호와 다릅니다. 실제 선택이나 두 체계의 일치를 확인하지 않았습니다.',
  basis:{refs:['person.mbti','natal.month.stem'],interpretation:'입력한 정보와 판단 선호를 출생월의 전통적인 뜻과 구별합니다.',condition:'새로운 일을 제안받은 가상 상황에서만 비교합니다.',limit:'실제 선택이나 두 체계의 일치를 확인하지 않았습니다.'}};
 const paragraphs=Object.fromEntries(Object.keys(fields.paragraphs.properties).map(k=>[k,null]));
 paragraphs.agreement=companion;
 const proofs={};
 for(const topic of allDimensions?['information','judgment','energy','planning']:['information','judgment']){
  const proof=reader.build(packet,task[topic],compiled.source,topic,allDimensions);
  assert(proof);assert.equal(proof.selectedCode,type[{information:1,judgment:2,energy:0,planning:3}[topic]]);
  assert.equal(proof.natalEvidenceUsed,false);assert.equal(proof.independentPaidValueApproved,false);
  const slot=fields.paragraphs.properties[topic],leaf=(slot.anyOf?.find(x=>x.type==='object')||slot).properties,b=leaf.basis.properties;
  assert.deepEqual(leaf.label.enum,[proof.label]);assert.deepEqual(leaf.text.enum,[proof.text]);
  assert.deepEqual(b.refs.items.enum,[...proof.sourceRefs]);
  for(const key of ['interpretation','condition','limit'])assert.deepEqual(b[key].enum,[proof[key]]);
  const basis={refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit};
  paragraphs[topic]={label:proof.label,text:proof.text,basis};
  proofs[topic]=proof;
 }
 const response={chapters:{[id]:{title:fields.title.enum[0],keyJudgment:fields.keyJudgment.enum[0],mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const decoded=wire.decode(writer.restoreEvidence(response,prompt),prompt);
 const report={meta:{chart:packet.chart,targetYear:2027,mbti:type},sections:decoded.sections};
 const section=report.sections[0];
 assert.deepEqual(section.bodyTopics,allDimensions?['agreement','information','judgment','energy','planning']:['agreement','information','judgment']);
 for(const topic of allDimensions?['information','judgment','energy','planning']:['information','judgment']){
  const i=section.bodyTopics.indexOf(topic),proof=proofs[topic];
  assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);
  assert.equal(section.evidence[i],topic+': person.mbti / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit);
 }
 return {id:type,type,input,report,proofs};
}
function build(){return types.map(type=>make(type))}
function buildAll(){return types.map(type=>make(type,true))}
async function full(){
 assert.equal(process.env.NODE_ENV,'test');
 const sf=await require('./qa-authored-money-full-rehearsal').rehearse('all-dimensions');
 const nt=await require('./qa-authored-money94entp-full-rehearsal').rehearse();
 for(const run of [sf,nt]){
  assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.saleApproved,false);
 }
 return [sf,nt].map(run=>({id:run.fixture.mbti,type:run.fixture.mbti,report:run.result.report,run}));
}
if(require.main===module)console.log(JSON.stringify({decoded:build().length,topicRows:32,actualModelCalls:0}));
module.exports={types,make,build,buildAll,full};
