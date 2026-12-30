'use strict';
const assert=require('node:assert/strict'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode;
const MODE='relationship-closeness-reader-v2',KEY='qaRelationshipClosenessReaderV2',MARK='qaRelationshipClosenessReaderPreview';
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function promptFor(input,preview=true){
 const packet=F.build(input,2027),ids=['relationship'];
 return {stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],...(preview?{[MARK]:MODE}:{})};
}
const leaf=s=>(s.anyOf?.find(x=>x.type==='object')||s).properties;
function make(input){
 const prompt=promptFor(input),compiled=W.compile(prompt),task=compiled.task.chapters.relationship.topics.closeness,proof=task[KEY];assert(proof);
 const strict=W.schema(prompt,wire.schemaFor(prompt,schema)),chapter=strict.properties.chapters.properties.relationship.properties,fields=chapter.paragraphs.properties,p=leaf(fields.closeness),b=p.basis.properties;
 assert.deepEqual(chapter.title.enum,[proof.title]);assert.deepEqual(chapter.keyJudgment.enum,[proof.keyJudgment]);assert.deepEqual(p.label.enum,[proof.label]);assert.deepEqual(p.text.enum,[proof.text]);assert.deepEqual(b.refs.items.enum,proof.sourceRefs);assert.equal(b.refs.minItems,3);assert.equal(b.refs.maxItems,3);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(b[k].enum,[proof[k]]);
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const paragraphs=Object.fromEntries(Object.keys(fields).map(k=>[k,null]));
 paragraphs.closeness={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const response={chapters:{relationship:{title:proof.title,keyJudgment:proof.keyJudgment,mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const decoded=decode(response,prompt),section=decoded.sections[0],i=section.bodyTopics.indexOf('closeness');
 assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);assert.deepEqual(require('./report-source-ledger').usedPaths(section,'closeness'),proof.sourceRefs);
 return {id:input.birthDate,input,prompt,compiled,strict,response,report:{meta:{chart:prompt.facts.chart,targetYear:2027,mbti:input.mbti},sections:decoded.sections},section,task,proof};
}
function representatives(){
 const cases=[];
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
  const input={...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h},task=W.compile(promptFor(input)).task.chapters.relationship?.topics.closeness;
  if(task?.[KEY])cases.push(make(input));
 }
 assert.equal(cases.length,8);cases.push(make(require('./qa-authored-money-full-rehearsal').INPUT));return cases;
}
function main(){
 const cases=representatives();let negative=0;
 for(const r of cases){
  const {prompt,compiled,strict,response}=r,a=promptFor(r.input,false),A=W.compile(a),AS=W.schema(a,wire.schemaFor(a,schema));
  const B=structuredClone(compiled);delete B.task.chapters.relationship.topics.closeness[KEY];assert.deepEqual(B,A);
  const BS=structuredClone(strict);BS.properties.chapters.properties.relationship.properties.paragraphs.properties.closeness=AS.properties.chapters.properties.relationship.properties.paragraphs.properties.closeness;assert.deepEqual(BS,AS);
  for(const edit of [p=>p.text+=' 변조',p=>p.label+=' 변조',p=>p.basis.interpretation+=' 변조',p=>p.basis.condition+=' 변조',p=>p.basis.limit+=' 변조',p=>p.basis.refs.reverse(),p=>p.basis.refs.pop(),p=>p.basis.refs.push('natal.year.stem')]){
   const bad=structuredClone(response);edit(bad.chapters.relationship.paragraphs.closeness);assert.throws(()=>decode(bad,prompt));negative++;
  }
  for(const edit of [(p,b)=>p.text.enum=['변조'],(p,b)=>p.label.enum=['변조'],(p,b)=>b.interpretation.enum=['변조'],(p,b)=>b.condition.enum=['변조'],(p,b)=>b.limit.enum=['변조'],(p,b)=>b.refs.items.enum.reverse(),(p,b)=>b.refs.minItems=2,(p,b)=>b.refs.maxItems=4]){
   const bad=structuredClone(strict),p=leaf(bad.properties.chapters.properties.relationship.properties.paragraphs.properties.closeness);edit(p,p.basis.properties);assert(preflight.inspect(prompt,compiled,bad).length);negative++;
  }
 }
 const r=cases.at(-1),p=r.prompt;
 for(const edit of [t=>delete t[KEY],t=>delete t.sourceOwnedClosenessTriad,t=>t.sourceOwnedClosenessTriad.directions.reverse(),t=>t.sourceOwnedClosenessTriad.title='변조',t=>t[KEY].sourceRefs.reverse(),t=>t.sourceOwnedInterpretiveThesis.sourceRoles.reverse()]){
  const bad=structuredClone(r.compiled);edit(bad.task.chapters.relationship.topics.closeness);assert(preflight.inspect(p,bad,r.strict).length);negative++;
 }
 for(const field of ['title','keyJudgment']){
  const bad=structuredClone(r.strict);bad.properties.chapters.properties.relationship.properties[field].enum=['변조'];assert(preflight.inspect(p,r.compiled,bad).length);negative++;
  const raw=structuredClone(r.response);raw.chapters.relationship[field]='변조';assert.throws(()=>decode(raw,p));negative++;
 }
 for(const edit of [x=>x[MARK]=false,x=>x[MARK]=null,x=>x[MARK]=undefined,x=>x.stage='synthesis',x=>x.requestedSections=['relationship','career'],x=>x.requestedSections=['relationship','relationship'],x=>x.requestedSections='["relationship"]',x=>x.qaWorkstyleReaderPreview='workstyle-reader-v2',x=>x.qaMoneyEarningReaderPreview='money-earning-reader-v2',x=>x.qaMoneySpendingReaderPreview='money-spending-reader-v2',x=>x.qaCoreHourReaderPreview=false,x=>x.qaMoneySpendingSummaryPreview=null,x=>x.qaNatalDepthPreview=false,x=>x.qaAnnualChangeReaderPreview='annual-change-reader-v2']){
  const bad=structuredClone(p);edit(bad);assert.throws(()=>W.compile(bad));assert(preflight.inspect(bad,r.compiled,r.strict).length);negative++;
 }
 assert.throws(()=>W.compile(Object.create(p)));negative++;
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL_URL','TOSS_SECRET_KEY','RENDER']){process.env[k]='';try{assert.throws(()=>W.compile(p));negative++;}finally{delete process.env[k];}}
 let fallbacks=0;
 for(const input of [{...base,birthDate:'1982-01-15',birthTime:'14:20'},{...base,birthDate:'1982-11-15',birthTime:'14:20'},{...base,birthDate:'1994-11-15',birthTime:'14:20'}]){
  const a=promptFor(input,false),b=promptFor(input),A=W.compile(a),B=W.compile(b);assert(!B.task.chapters.relationship.topics.closeness[KEY]);assert.deepEqual(B,A);assert.deepEqual(W.schema(b,wire.schemaFor(b,schema)),W.schema(a,wire.schemaFor(a,schema)));fallbacks++;
 }
 console.log(JSON.stringify({status:'pass',strictDecoded:cases.length,families:1,fallbacks,negative,actualProviderCalls:0,saleApproved:false}));
}
if(require.main===module)main();module.exports={make,promptFor,representatives};
