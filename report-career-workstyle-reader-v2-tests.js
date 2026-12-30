'use strict';
// Keyless normal compiler, strict schema, restore and wire decode, independent QA.
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json');
const preflight=require('./report-provider-preflight');
const legacy=require('./report-paid-domain-reader-substance');
const clone=structuredClone;
const MODE='workstyle-reader-v2',id='career';
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP'};
function promptFor(input,preview=true){
 const packet=F.build(input,2027);
 return {stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{...G.forRequest([id],packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],...(preview?{qaWorkstyleReaderPreview:MODE}:{})};
}
function compile(input,preview=true){
 const prompt=promptFor(input,preview),compiled=W.compile(prompt),task=compiled.task.chapters[id].topics.workstyle;
 return {prompt,compiled,task,proof:task?.qaWorkstyleReaderV2,old:task?.sourceOwnedInterpretiveThesis?.careerWorkstyleCondition};
}
function make(input){
 const r=compile(input),{prompt,compiled,proof,task,old}=r;
 assert(proof,'actual verified workstyle candidate missing');
 assert.deepEqual(proof.sourceRefs,old.sourceRefs);assert.equal(proof.condition,old.computedCondition);
 assert.equal(old.relation,'control-on-day');assert.equal(old.observedWorkPerformance,false);assert.equal(old.careerOutcomePredicted,false);
 const strict=W.schema(prompt,wire.schemaFor(prompt,schema));
 const fields=strict.properties.chapters.properties[id].properties, slot=fields.paragraphs.properties.workstyle;
 const leaf=(slot.anyOf?.find(x=>x.type==='object')||slot).properties,b=leaf.basis.properties;
 assert.deepEqual(leaf.label.enum,[proof.label]);assert.deepEqual(leaf.text.enum,[proof.text]);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(b[k].enum,[proof[k]]);
 assert.deepEqual(b.refs.items.enum,[...proof.sourceRefs]);
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const paragraphs=Object.fromEntries(Object.keys(fields.paragraphs.properties).map(k=>[k,null]));
 paragraphs.workstyle={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const response={chapters:{[id]:{title:fields.title.enum[0],keyJudgment:fields.keyJudgment.enum[0],mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const restored=W.restoreEvidence(clone(response),prompt), decoded=wire.decode(restored,prompt);
 const report={meta:{chart:prompt.facts.chart,targetYear:2027,mbti:input.mbti},sections:decoded.sections};
 const section=report.sections[0],i=section.bodyTopics.indexOf('workstyle');
 assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(section,'workstyle'),proof.sourceRefs);
 return {...r,id:input.birthDate,input,report,section,response};
}
function representatives(){return ['1964-02-10','1964-05-10','1964-08-15','1964-11-25'].map(birthDate=>make({...base,birthDate,birthTime:'02:20'}));}
function assertRefused(f,label){let x;try{x=f();}catch{return;} assert(!x,label);}
async function main(){
 assert.equal(process.env.NODE_ENV,'test');
 let count=0,unsupported=0,oldCount=0,bridged=0;const groups={},eligibleGroups={};
 const cases=representatives();assert.equal(new Set(cases.map(x=>x.proof.text)).size,4);
 const H=require('./report-career-workstyle-reader-v2');let negative=0;
 for(const r of cases){
  const {prompt,compiled,task,proof,response}=r;
  for(const edit of [
   p=>p.text+=' 추가 문장',p=>p.label+=' 추가',p=>p.basis.interpretation+=' 추가',
   p=>p.basis.condition+=' 추가',p=>p.basis.limit+=' 추가',
   p=>p.basis.refs.reverse(),p=>p.basis.refs.push('person.mbti'),p=>p.basis.refs.pop()
  ]){
   const bad=clone(response);edit(bad.chapters.career.paragraphs.workstyle);assert.throws(()=>W.restoreEvidence(bad,prompt));negative++;
  }
  for(const edit of [
   t=>t.sourceOwnedInterpretiveThesis.careerWorkstyleCondition.categories.reverse(),
   t=>t.sourceOwnedInterpretiveThesis.careerWorkstyleCondition.relation='reverse',
   t=>t.sourceOwnedInterpretiveThesis.careerWorkstyleCondition.sourceRefs.reverse(),
   t=>t.sourceOwnedInterpretiveThesis.careerWorkstyleCondition.observedWorkPerformance=true,
   t=>t.sourceOwnedInterpretiveThesis.sourceRoles[0].tenGod='식신'
  ]){
   const bad=clone(task);edit(bad);assertRefused(()=>H.build(prompt.facts,bad,compiled.source),'forged source/task allowed');negative++;
  }
  const foreign=cases.find(s=>s.id!==r.id);
  assertRefused(()=>H.build(foreign.prompt.facts,task,compiled.source),'foreign chart allowed');negative++;
  const strict=W.schema(prompt,wire.schemaFor(prompt,schema));
  const badSchema=clone(strict),slot=badSchema.properties.chapters.properties.career.properties.paragraphs.properties.workstyle;
  (slot.anyOf?.find(x=>x.type==='object')||slot).properties.text.enum=['변조한 문장'];
  assert(preflight.inspect(prompt,compiled,badSchema).length>0,'wrong schema text accepted');negative++;
  const alteredSource=clone(compiled.source);
  alteredSource[proof.sourceRefs[0]].tenGod='상관';
  assertRefused(()=>H.build(prompt.facts,task,alteredSource),'foreign ledger role accepted');negative++;
  const alteredPacket=clone(prompt.facts);
  alteredPacket.chart.day='甲子';
  assertRefused(()=>H.build(alteredPacket,task,compiled.source),'forged chart accepted');negative++;
  assert.equal(compile(r.input,false).proof,undefined);negative++;
 }
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
  const input={...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h};
  const r=compile(input);
  if(!r.old){assert(!r.proof);unsupported++;continue;}
  const group=r.old.categories.join('/');eligibleGroups[group]=(eligibleGroups[group]||0)+1;
  if(r.task.sourceOwnedInterpretiveThesis.exactStemBridge){assert(!r.proof);bridged++;continue;}
  assert(r.proof);assert.deepEqual(r.proof.sourceRefs,r.old.sourceRefs);assert.equal(r.old.relation,'control-on-day');assert.equal(r.proof.condition,r.old.computedCondition);
  groups[group]=(groups[group]||0)+1;
  if(legacy.composeWorkMethodReading(r.task.sourceOwnedInterpretiveThesis,r.old.sourceRefs))oldCount++;
  count++;
 }
 assert.equal(count,273);assert.equal(unsupported,22);assert.equal(bridged,89);assert.equal(oldCount,0);
 assert.deepEqual(eligibleGroups,{'정인/식신':108,'정인/상관':79,'편인/식신':100,'편인/상관':75});
 assert.deepEqual(groups,{'정인/식신':72,'정인/상관':62,'편인/식신':74,'편인/상관':65});
 for(const module of ['./qa-authored-money-full-rehearsal','./qa-authored-pressure-full-rehearsal']){
  const input=require(module).INPUT;const r=compile(input),l=compile(input,false);
  assert(legacy.composeWorkMethodReading(l.task.sourceOwnedInterpretiveThesis,l.old.sourceRefs));assert.equal(l.proof,undefined);
  if(l.task.sourceOwnedInterpretiveThesis.exactStemBridge)assert(!r.proof);else {assert(r.proof);make(input);}
 }
 // Combined normal body requests must change exactly one task and schema slot.
 // The original pressure bridge still falls back entirely to the old contract.
 for(const module of ['./qa-authored-money-full-rehearsal','./qa-authored-pressure-full-rehearsal']){
  const input=require(module).INPUT, facts=F.build(input,2027), ids=['money','career'];
  const a={...promptFor(input,false),requestedSections:ids,analysisGuidance:{...G.forRequest(ids,facts.person.mbti),editorialBlueprint:G.preflight(facts)}};
  const b={...a,qaWorkstyleReaderPreview:MODE};
  const A=W.compile(a),B=W.compile(b),proof=B.task.chapters.career.topics.workstyle.qaWorkstyleReaderV2;
  const AS=W.schema(a,wire.schemaFor(a,schema)),BS=W.schema(b,wire.schemaFor(b,schema));
  assert.deepEqual(preflight.inspect(b,B,BS),[]);
  assert.equal(!!proof,!B.task.chapters.career.topics.workstyle.sourceOwnedInterpretiveThesis.exactStemBridge);
  const tc=clone(B),sc=clone(BS);
  if(proof){
   assert.deepEqual(proof,compile(input).proof);
   delete tc.task.chapters.career.topics.workstyle.qaWorkstyleReaderV2;
   sc.properties.chapters.properties.career.properties.paragraphs.properties.workstyle=AS.properties.chapters.properties.career.properties.paragraphs.properties.workstyle;
  }
  assert.deepEqual(tc,A,'combined task changed outside candidate');
  assert.deepEqual(sc,AS,'combined schema changed outside candidate');
 }
 for(const mutator of [p=>p.qaWorkstyleReaderPreview='unknown',p=>p.requestedSections=['money'],p=>p.stage='synthesis',p=>p.requestedSections=['career','money'],p=>p.requestedSections=['money','career','relationship'],p=>p.requestedSections=['money','career','career'],p=>p.requestedSections=['career','career'],p=>p.requestedSections='["money","career"]',p=>p.requestedSections={toJSON:()=>['money','career']},p=>p.requestedSections=[]]){
  const p=cases[0].prompt,bad=clone(p);mutator(bad);assert.throws(()=>W.compile(bad));negative++;
 }
 console.log(JSON.stringify({status:'pass',syntheticSweep:384,supported:count,unsupported,bridged,oldCount,groups,eligibleGroups,representatives:4,legacy:2,combined:2,negative,actualProviderCalls:0,saleApproved:false}));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={make,representatives,promptFor,compile};
