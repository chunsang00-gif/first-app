'use strict';
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode;
const ID='saju_core',MODE='core-hour-reader-v2';
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function promptFor(input,preview=true){
 const packet=F.build(input,2027);
 return {stage:'body',facts:packet,requestedSections:[ID],paidWholeNatalContext:true,separateReaderQuestionFromCore:true,paidCoreDepthV2:false,analysisGuidance:{...G.forRequest([ID],packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],...(preview?{qaCoreHourReaderPreview:MODE}:{})};
}
function make(input){
 const prompt=promptFor(input),compiled=W.compile(prompt),task=compiled.task.chapters[ID].topics.temperament,proof=task.qaCoreHourReaderV2;
 assert(proof);const strict=W.schema(prompt,wire.schemaFor(prompt,schema));
 const fields=strict.properties.chapters.properties[ID].properties,p=fields.paragraphs.properties,slot=p.temperament.anyOf[0].properties,b=slot.basis.properties;
 assert.deepEqual(slot.label.enum,[proof.label]);assert.deepEqual(slot.text.enum,[proof.text]);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(b[k].enum,[proof[k]]);
 assert.deepEqual(b.refs.items.enum,proof.sourceRefs);assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const paragraphs=Object.fromEntries(Object.keys(p).map(k=>[k,null]));
 paragraphs.temperament={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const st=compiled.task.chapters[ID].topics.strength, sf=p.strength.properties||p.strength.anyOf[0].properties,sb=sf.basis.properties;
 const planned=require('./report-paid-core-reader-value-plan').composeReaderParagraph(st,compiled.source);
 const refs=st.sourceOwnedCoreReaderValue.refs;
 paragraphs.strength=planned||{label:sf.label.enum?.[0]||'출생월 복습',text:sf.text.enum?.[0]||(st.calculatedOpening?.text||'')+' 태어난 달의 전통적 의미를 확인합니다. 실제 성과는 알 수 없습니다.',basis:{refs:[...new Set([...refs,...(st.calculatedOpening?.refs||[])])],interpretation:sb.interpretation.enum?.[0]||'기존 출생월의 뜻을 비교합니다.',condition:sb.condition.enum?.[0]||'전통적인 상징 풀이입니다.',limit:sb.limit.enum?.[0]||'실제 결과를 알 수 없습니다.'}};
 if(st.sourceOwnedDeferredMonthReader)paragraphs.strength=st.sourceOwnedDeferredMonthReader;
 const response={chapters:{[ID]:{title:fields.title.enum?.[0]||'사주 풀이',keyJudgment:fields.keyJudgment.enum?.[0]||'두 출처의 풀이',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const decoded=decode(response,prompt),section=decoded.sections[0],i=section.bodyTopics.indexOf('temperament');
 assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(section,'temperament'),proof.sourceRefs);
 const report={meta:{chart:prompt.facts.chart,targetYear:2027,mbti:input.mbti},sections:decoded.sections};
 return {id:input.birthDate,input,prompt,compiled,strict,response,report,proof,section,task};
}
function representatives(){return [['1964-01-15','20:20'],['1982-02-15','08:20']].map(([birthDate,birthTime])=>make({...base,birthDate,birthTime}));}
function main(){
 const inputs=[['1964-01-15','20:20'],['1964-11-10','20:20'],['1964-11-20','20:20'],['1973-08-25','20:20'],['2000-02-15','20:20'],['2000-02-25','20:20'],['2000-05-15','20:20'],['1982-02-15','08:20'],['1982-02-25','08:20']];
 let negatives=0;
 const cases=inputs.map(([birthDate,birthTime])=>make({...base,birthDate,birthTime}));
 for(const r of cases){
  const {prompt,compiled,response,strict}=r;
  const legacy=promptFor(r.input,false),old=W.compile(legacy),oldSchema=W.schema(legacy,wire.schemaFor(legacy,schema));
  const a=structuredClone(compiled);delete a.task.chapters[ID].topics.temperament.qaCoreHourReaderV2;assert.deepEqual(a,old);
  const s=structuredClone(strict);s.properties.chapters.properties[ID].properties.paragraphs.properties.temperament=oldSchema.properties.chapters.properties[ID].properties.paragraphs.properties.temperament;
  assert.deepEqual(s,oldSchema);
  for(const edit of [t=>delete t.qaCoreHourReaderV2,t=>t.qaCoreHourReaderV2.text+=' 변조',t=>t.qaCoreHourReaderV2.sourceRefs.reverse(),t=>t.sourceOwnedHourPairMeaning.elementDirection='control-on-day',t=>t.calculatedOpening.text='변조']){
   const bad=structuredClone(compiled);edit(bad.task.chapters[ID].topics.temperament);assert(preflight.inspect(prompt,bad,strict).length);negatives++;
  }
  assert(preflight.inspect(legacy,compiled,strict).length);negatives++;
  for(const edit of [p=>p.text+=' 틀린 문장',p=>p.label+=' 변조',p=>p.basis.interpretation+=' 변조',p=>p.basis.condition+=' 변조',p=>p.basis.limit+=' 변조',p=>p.basis.refs.reverse(),p=>p.basis.refs.pop(),p=>p.basis.refs.push('natal.year.stem')]){
   const bad=structuredClone(response);edit(bad.chapters[ID].paragraphs.temperament);assert.throws(()=>decode(bad,prompt));negatives++;
  }
  for(const edit of [(l,b)=>l.text.enum=['변조'],(l,b)=>l.label.enum=['변조'],(l,b)=>b.interpretation.enum=['변조'],(l,b)=>b.condition.enum=['변조'],(l,b)=>b.limit.enum=['변조'],(l,b)=>b.refs.items.enum.reverse(),(l,b)=>b.refs.minItems=1,(l,b)=>b.refs.maxItems=3]){
   const bad=structuredClone(strict),l=bad.properties.chapters.properties[ID].properties.paragraphs.properties.temperament.anyOf[0].properties;edit(l,l.basis.properties);assert(preflight.inspect(prompt,compiled,bad).length);negatives++;
  }
 }
 for(const edit of [p=>p.qaCoreHourReaderPreview=undefined,p=>p.qaCoreHourReaderPreview=null,p=>p.qaCoreHourReaderPreview=false,p=>p.qaCoreHourReaderPreview='wrong',p=>p.stage='synthesis',p=>p.requestedSections=['saju_core','money'],p=>p.requestedSections=['career'],p=>p.requestedSections='["saju_core"]',p=>p.paidWholeNatalContext=false,p=>p.separateReaderQuestionFromCore=false,p=>p.qaMoneyEarningReaderPreview=false,p=>p.qaWorkstyleReaderPreview=undefined,p=>p.qaNatalDepthPreview=false,p=>p.qaPressureBuyerRoutePreview=true,p=>p.paidCoreDepthV2=true]){
  const bad=structuredClone(cases[0].prompt);edit(bad);assert.throws(()=>W.compile(bad));negatives++;
 }
 const inherited=Object.assign(Object.create({qaCoreHourReaderPreview:MODE}),promptFor(cases[0].input,false));
 assert.throws(()=>W.compile(inherited));negatives++;
 const fallback={...base,birthDate:'1982-07-15',birthTime:'02:20'};
 const marked=promptFor(fallback),legacy=promptFor(fallback,false),A=W.compile(marked),B=W.compile(legacy);
 assert.equal(A.task.chapters[ID].topics.temperament.qaCoreHourReaderV2,undefined);
 assert.deepEqual(A,B);
 assert.deepEqual(W.schema(marked,wire.schemaFor(marked,schema)),W.schema(legacy,wire.schemaFor(legacy,schema)));
 assert.deepEqual(preflight.inspect(marked,A,W.schema(marked,wire.schemaFor(marked,schema))),[]);
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL','RENDER','TOSS_SECRET_KEY']){
  assert(!(key in process.env));process.env[key]='';try{assert.throws(()=>W.compile(cases[0].prompt));negatives++;}finally{delete process.env[key];}
 }
 assert.deepEqual([...new Set(cases.map(x=>x.proof.sourceRefs[1]))].sort(),['natal.hour.hidden.丁','natal.hour.hidden.癸'].sort());
 console.log(JSON.stringify({status:'PASS',actualStrictDecoded:cases.length,exactFamilies:2,negatives,actualModelCalls:0,saleApproved:false}));
}
if(require.main===module)main();
module.exports={make,representatives,promptFor};
