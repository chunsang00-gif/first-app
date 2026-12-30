'use strict';
// Keyless normal compiler, strict schema, restore and wire decode, independent QA.
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json');
const preflight=require('./report-provider-preflight');
const clone=structuredClone;
const MODE='money-earning-reader-v2',id='money';
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP'};
function promptFor(input,preview=true){
 const packet=F.build(input,2027);
 return {stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{...G.forRequest([id],packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],...(preview?{qaMoneyEarningReaderPreview:MODE}:{})};
}
function compile(input,preview=true){
 const prompt=promptFor(input,preview),compiled=W.compile(prompt),task=compiled.task.chapters[id].topics.earning;
 return {prompt,compiled,task,proof:task?.qaMoneyEarningReaderV2,old:task?.sourceOwnedInterpretiveThesis?.earnedValueConditionalReading};
}
function make(input){
 const r=compile(input),{prompt,compiled,proof,task,old}=r;
 assert(proof,'actual verified earning candidate missing');
 assert.deepEqual(proof.sourceRefs,old.sourceRefs);assert.equal(proof.condition,old.computedCondition);
 assert.equal(old.relation,'resource');assert.equal(old.observedIncome,false);assert.equal(old.guaranteedOutcome,false);
 const strict=W.schema(prompt,wire.schemaFor(prompt,schema));
 const fields=strict.properties.chapters.properties[id].properties, slot=fields.paragraphs.properties.earning;
 const leaf=(slot.anyOf?.find(x=>x.type==='object')||slot).properties,b=leaf.basis.properties;
 assert.deepEqual(leaf.label.enum,[proof.label]);assert.deepEqual(leaf.text.enum,[proof.text]);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(b[k].enum,[proof[k]]);
 assert.deepEqual(b.refs.items.enum,[...proof.sourceRefs]);
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const paragraphs=Object.fromEntries(Object.keys(fields.paragraphs.properties).map(k=>[k,null]));
 paragraphs.earning={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const response={chapters:{[id]:{title:fields.title.enum?.[0]||'돈의 흐름',keyJudgment:fields.keyJudgment.enum?.[0]||'수입을 만드는 조건',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const decoded=require('./report-response-decoder').decode(response,prompt);
 const report={meta:{chart:prompt.facts.chart,targetYear:2027,mbti:input.mbti},sections:decoded.sections};
 const section=report.sections[0],i=section.bodyTopics.indexOf('earning');
 assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(section,'earning'),proof.sourceRefs);
 return {...r,id:input.birthDate,input,report,section,response};
}
function representatives(){return ['1964-02-10','1964-05-10','1964-08-10','1964-11-15','1973-05-25'].map((birthDate,i)=>make({...base,birthDate,birthTime:i===4?'14:20':'02:20'}));}
function main(){
 const cases=representatives(); let negative=0;
 assert.equal(new Set(cases.slice(0,4).map(x=>x.old.categories.join('/'))).size,4);
 assert(cases[4].proof.classic&&!cases[4].proof.classic.hiddenSourceInPair);
 for(const r of cases){
  const {prompt,compiled,response}=r;
  for(const edit of [
   p=>p.text+=' 추가 문장',p=>p.label+=' 추가',p=>p.basis.interpretation+=' 추가',
   p=>p.basis.condition+=' 추가',p=>p.basis.limit+=' 추가',
   p=>p.basis.refs.reverse(),p=>p.basis.refs.push('person.mbti'),p=>p.basis.refs.pop(),
   p=>p.text=p.text.replace(/\n\n/g,' ')
  ]){
   const bad=clone(response);edit(bad.chapters.money.paragraphs.earning);assert.throws(()=>require('./report-response-decoder').decode(bad,prompt));negative++;
  }
  const strict=W.schema(prompt,wire.schemaFor(prompt,schema));
  for(const edit of [
   (l,b)=>l.text.enum=['변조한 문장'],(l,b)=>l.label.enum=['변조한 제목'],
   (l,b)=>b.interpretation.enum=['변조'],(l,b)=>b.condition.enum=['변조'],
   (l,b)=>b.limit.enum=['변조'],(l,b)=>b.refs.items.enum.reverse(),
   (l,b)=>b.refs.minItems=1,(l,b)=>b.refs.maxItems=3
  ]){
   const badSchema=clone(strict),slot=badSchema.properties.chapters.properties.money.properties.paragraphs.properties.earning;
   const leaf=(slot.anyOf?.find(x=>x.type==='object')||slot).properties;edit(leaf,leaf.basis.properties);
   assert(preflight.inspect(prompt,compiled,badSchema).length>0,'wrong schema accepted');negative++;
  }
  assert.equal(compile(r.input,false).proof,undefined);
 }
 for(const module of ['./qa-authored-money-full-rehearsal','./qa-authored-pressure-full-rehearsal']){
  const input=require(module).INPUT,facts=F.build(input,2027),ids=['money','career'];
  const a={...promptFor(input,false),requestedSections:ids,analysisGuidance:{...G.forRequest(ids,facts.person.mbti),editorialBlueprint:G.preflight(facts)}};
  const b={...a,qaMoneyEarningReaderPreview:MODE,qaWorkstyleReaderPreview:'workstyle-reader-v2'};
  const A=W.compile(a),B=W.compile(b),proof=B.task.chapters.money.topics.earning.qaMoneyEarningReaderV2;
  const AS=W.schema(a,wire.schemaFor(a,schema)),BS=W.schema(b,wire.schemaFor(b,schema));
  assert.deepEqual(preflight.inspect(b,B,BS),[]);
  const tc=clone(B),sc=clone(BS);
  for(const [chapter,topic,key] of [['money','earning','qaMoneyEarningReaderV2'],['career','workstyle','qaWorkstyleReaderV2']]){
   if(tc.task.chapters[chapter].topics[topic][key]){
    delete tc.task.chapters[chapter].topics[topic][key];
    sc.properties.chapters.properties[chapter].properties.paragraphs.properties[topic]=AS.properties.chapters.properties[chapter].properties.paragraphs.properties[topic];
   }
  }
  assert.deepEqual(tc,A);assert.deepEqual(sc,AS);
  if(B.task.chapters.money.topics.earning.sourceOwnedInterpretiveThesis.exactStemBridge)assert(!proof);else assert(proof);
 }
 for(const mutator of [p=>p.qaMoneyEarningReaderPreview='unknown',p=>p.qaMoneyEarningReaderPreview=undefined,p=>p.qaMoneyEarningReaderPreview=null,p=>p.qaMoneyEarningReaderPreview=false,p=>p.requestedSections=['career'],p=>p.stage='synthesis',p=>p.requestedSections=['career','money'],p=>p.requestedSections=['money','career','relationship'],p=>p.requestedSections=['money','career','career'],p=>p.requestedSections=['money','money'],p=>p.requestedSections='["money","career"]',p=>p.requestedSections={toJSON:()=>['money','career']},p=>p.requestedSections=[],p=>p.qaWorkstyleReaderPreview='workstyle-reader-v2']){
  const bad=clone(cases[0].prompt);mutator(bad);assert.throws(()=>W.compile(bad));negative++;
 }
 const inherited=Object.create(cases[0].prompt);assert.throws(()=>W.compile(inherited));negative++;
 for(const bad of [inherited,{...cases[0].prompt,qaMoneyEarningReaderPreview:false},{...cases[0].prompt,stage:'synthesis'},{...cases[0].prompt,qaWorkstyleReaderPreview:undefined}]){
  assert(preflight.inspect(bad,cases[0].compiled,W.schema(cases[0].prompt,wire.schemaFor(cases[0].prompt,schema))).length>0);
  negative++;
 }
 const forged=clone(cases[0].compiled);
 forged.task.chapters.money.topics.earning.mode='state-limits';
 assert(preflight.inspect(cases[0].prompt,forged,W.schema(cases[0].prompt,wire.schemaFor(cases[0].prompt,schema))).length>0);negative++;
 for(const env of ['REPORT_MODEL','OPENAI_API_KEY','RENDER','REPORT_MODEL_URL','TOSS_SECRET_KEY','REPORT_MODEL_VENDOR']){
  try{process.env[env]='forbidden';assert.throws(()=>W.compile(cases[0].prompt));negative++;}finally{delete process.env[env];}
 }
 console.log(JSON.stringify({status:'pass',representatives:5,combined:2,negative,actualProviderCalls:0,saleApproved:false}));
}
if(require.main===module)main();
module.exports={make,representatives,promptFor,compile};
