'use strict';
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'), preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode,H=require('./report-money-spending-reader-v2');
const MODE='money-spending-reader-v2',ID='money',TOPIC='spending',KEY='qaMoneySpendingReaderV2';
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:H.Q1};
function promptFor(input,preview=true,ids=[ID]){
 const packet=F.build(input,2027);
 return {stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],...(preview?{qaMoneySpendingReaderPreview:MODE}:{})};
}
function leaf(slot){return (slot.anyOf?.find(x=>x.type==='object')||slot).properties;}
function make(input){
 const prompt=promptFor(input),compiled=W.compile(prompt),task=compiled.task.chapters[ID].topics[TOPIC],proof=task[KEY];assert(proof);
 const strict=W.schema(prompt,wire.schemaFor(prompt,schema)),chapter=strict.properties.chapters.properties[ID].properties,fields=chapter.paragraphs.properties;
 const p=leaf(fields.spending),b=p.basis.properties;
 assert.deepEqual(p.label.enum,[proof.label]);assert.deepEqual(p.text.enum,[proof.text]);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(b[k].enum,[proof[k]]);
 assert.deepEqual(b.refs.items.enum,proof.sourceRefs);assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const paragraphs=Object.fromEntries(Object.keys(fields).map(k=>[k,null]));
 paragraphs.spending={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const earning=compiled.task.chapters.money.topics.earning,ef=leaf(fields.earning),eb=ef.basis.properties;
 const thesis=earning.sourceOwnedInterpretiveThesis,conditional=thesis?.earnedValueConditionalReading;
 const refs=thesis? [...new Set([...thesis.sourceRoles.map(r=>r.ref),...(thesis.exactStemBridge?.refs||[])])]:earning.sourceOwnedSingleReading?.sourcePlacements?.map(r=>r.ref)||eb.refs.items?.enum;
 paragraphs.earning=eb.refs.type==='null'?{label:'수입 확인 범위',text:'수입에 대한 구체적인 판단은 할 수 없습니다.',basis:{refs:null,interpretation:null,condition:null,limit:'수입을 확인하지 않았습니다.'}}:
  {label:ef.label.enum?.[0]||'수입 활동의 조건',text:ef.text.enum?.[0]||conditional?.readerParagraph||'전통적인 분류는 필요한 자원을 마련하고 활용하는 조건을 살피는 풀이입니다. 실제 금전 상황은 확인하지 않았습니다.',basis:{refs,interpretation:eb.interpretation.enum?.[0]||'두 출처의 전통적 의미를 구분합니다.',condition:eb.condition.enum?.[0]||'가상의 조건에서 비교합니다.',limit:eb.limit.enum?.[0]||'실제 수입을 뜻하지 않습니다.'}};
 const response={chapters:{money:{title:chapter.title.enum?.[0]||'돈의 흐름',keyJudgment:chapter.keyJudgment.enum?.[0]||'금전 고민의 선택 조건',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const decoded=decode(response,prompt),section=decoded.sections[0],i=section.bodyTopics.indexOf(TOPIC);
 assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(section,TOPIC),proof.sourceRefs);
 return {id:input.birthDate+'-'+(input.readerDecision===H.Q1?'forward':'reverse'),input,prompt,compiled,strict,response,report:{meta:{chart:prompt.facts.chart,targetYear:2027,mbti:input.mbti},sections:decoded.sections},section,task,proof};
}
const pairs=[['1964-02-15','02:20'],['1964-08-10','02:20'],['1964-08-15','02:20'],['1964-11-15','02:20'],['1973-02-15','02:20'],['1994-10-15','02:20']];
function representatives(){return pairs.flatMap(([birthDate,birthTime])=>[H.Q1,H.Q2].map(readerDecision=>make({...base,birthDate,birthTime,readerDecision})));}
function main(){
 const cases=representatives();let negative=0;
 for(const r of cases){
  const {prompt,compiled,strict,response}=r;
  const legacy=promptFor(r.input,false),old=W.compile(legacy),oldS=W.schema(legacy,wire.schemaFor(legacy,schema));
  const c=structuredClone(compiled);delete c.task.chapters.money.topics.spending[KEY];assert.deepEqual(c,old);
  const sc=structuredClone(strict);sc.properties.chapters.properties.money.properties.paragraphs.properties.spending=oldS.properties.chapters.properties.money.properties.paragraphs.properties.spending;assert.deepEqual(sc,oldS);
  for(const edit of [p=>p.text+=' 변조',p=>p.label+=' 변조',p=>p.basis.interpretation+=' 변조',p=>p.basis.condition+=' 변조',p=>p.basis.limit+=' 변조',p=>p.basis.refs.reverse(),p=>p.basis.refs.pop(),p=>p.basis.refs.push('natal.year.stem'),p=>p.text=p.text.replace(/\n\n/g,' ')]){
   const bad=structuredClone(response);edit(bad.chapters.money.paragraphs.spending);assert.throws(()=>decode(bad,prompt));negative++;
  }
  for(const edit of [(p,b)=>p.text.enum=['변조'],(p,b)=>p.label.enum=['변조'],(p,b)=>b.interpretation.enum=['변조'],(p,b)=>b.condition.enum=['변조'],(p,b)=>b.limit.enum=['변조'],(p,b)=>b.refs.items.enum.reverse(),(p,b)=>b.refs.minItems=1,(p,b)=>b.refs.maxItems=3]){
   const bad=structuredClone(strict),p=leaf(bad.properties.chapters.properties.money.properties.paragraphs.properties.spending);edit(p,p.basis.properties);assert(preflight.inspect(prompt,compiled,bad).length);negative++;
  }
 }
 for(const edit of [
  t=>delete t[KEY],t=>delete t.buyerCurrentQuestion,t=>{delete t[KEY];delete t.buyerCurrentQuestion;delete t.sourceOwnedInterpretiveThesis;},
  t=>t.buyerCurrentQuestion.sourceRefs.reverse(),t=>t[KEY].sourceRefs.reverse(),t=>t.mode='state-limits'
 ]){
  const bad=structuredClone(cases[0].compiled);edit(bad.task.chapters.money.topics.spending);
  assert(preflight.inspect(cases[0].prompt,bad,cases[0].strict).length);negative++;
 }
 const p=cases[0].prompt;
 for(const edit of [x=>x.qaMoneySpendingReaderPreview=false,x=>x.qaMoneySpendingReaderPreview=null,x=>x.qaMoneySpendingReaderPreview=undefined,x=>x.stage='synthesis',x=>x.requestedSections=['career','money'],x=>x.requestedSections=['money','money'],x=>x.requestedSections='["money"]',x=>x.qaWorkstyleReaderPreview='workstyle-reader-v2',x=>x.qaMoneyEarningReaderPreview='money-earning-reader-v2',x=>x.qaCoreHourReaderPreview=false,x=>x.qaMoneySpendingSummaryPreview=null,x=>x.qaNatalDepthPreview=false,x=>x.facts.person.readerDecision='다른 질문']){
  const bad=structuredClone(p);edit(bad);assert.throws(()=>W.compile(bad));assert(preflight.inspect(bad,cases[0].compiled,cases[0].strict).length);negative++;
 }
 assert.throws(()=>W.compile(Object.create(p)));negative++;
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL_URL','TOSS_SECRET_KEY','RENDER']){
  process.env[k]='';try{assert.throws(()=>W.compile(p));negative++;}finally{delete process.env[k];}
 }
 for(const question of [H.Q1,H.Q2]){
  const input={...base,birthDate:'1994-10-15',birthTime:'02:20',readerDecision:question};
  const legacy={...promptFor(input,false,['money','career']),qaMoneyEarningReaderPreview:'money-earning-reader-v2',qaWorkstyleReaderPreview:'workstyle-reader-v2'};
  const marked={...legacy,qaMoneySpendingReaderPreview:MODE};
  const A=W.compile(legacy),B=W.compile(marked),AS=W.schema(legacy,wire.schemaFor(legacy,schema)),BS=W.schema(marked,wire.schemaFor(marked,schema));
  assert.deepEqual(preflight.inspect(marked,B,BS),[]);
  const C=structuredClone(B);assert(C.task.chapters.money.topics.spending[KEY]);delete C.task.chapters.money.topics.spending[KEY];assert.deepEqual(C,A);
  const CS=structuredClone(BS);CS.properties.chapters.properties.money.properties.paragraphs.properties.spending=AS.properties.chapters.properties.money.properties.paragraphs.properties.spending;assert.deepEqual(CS,AS);
 }
 for(const input of [{...base,birthDate:'1964-02-10',birthTime:'02:20'},{...base,birthDate:'1964-02-15',birthTime:'08:20'},{...base,birthDate:'1964-11-10',birthTime:'02:20'}]){
  const b=promptFor(input),a=promptFor(input,false),B=W.compile(b),A=W.compile(a);
  assert(!B.task.chapters.money.topics.spending[KEY]);assert.deepEqual(B,A);assert.deepEqual(W.schema(b,wire.schemaFor(b,schema)),W.schema(a,wire.schemaFor(a,schema)));
 }
 console.log(JSON.stringify({status:'pass',strictDecoded:cases.length,elementFamilies:5,combined:2,fallbacks:3,negative,actualProviderCalls:0,saleApproved:false}));
}
if(require.main===module)main();
module.exports={make,promptFor,representatives};
