'use strict';
const assert=require('node:assert/strict'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode;
const MODE='teamwork-reader-v2',KEY='qaTeamworkReaderV2',base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function promptFor(input,preview=true,ids=['career']){
 const packet=F.build(input,2027);
 return {stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],...(preview?{qaTeamworkReaderPreview:MODE}:{})};
}
const leaf=s=>(s.anyOf?.find(x=>x.type==='object')||s).properties;
function make(input){
 const prompt=promptFor(input),compiled=W.compile(prompt),task=compiled.task.chapters.career.topics.teamwork,proof=task[KEY];assert(proof);
 const strict=W.schema(prompt,wire.schemaFor(prompt,schema)),chapter=strict.properties.chapters.properties.career.properties,fields=chapter.paragraphs.properties;
 const p=leaf(fields.teamwork),b=p.basis.properties;
 assert.deepEqual(p.label.enum,[proof.label]);assert.deepEqual(p.text.enum,[proof.text]);assert.deepEqual(b.refs.items.enum,proof.sourceRefs);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(b[k].enum,[proof[k]]);
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const paragraphs=Object.fromEntries(Object.keys(fields).map(k=>[k,null]));
 paragraphs.teamwork={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const work=compiled.task.chapters.career.topics.workstyle,wf=leaf(fields.workstyle),wb=wf.basis.properties,old=work.sourceOwnedInterpretiveThesis,conditional=old?.careerWorkstyleCondition;
 const refs=old?[...new Set([...old.sourceRoles.map(r=>r.ref),...(old.exactStemBridge?.refs||[])])]:wb.refs.items?.enum;
 paragraphs.workstyle={label:wf.label.enum?.[0]||'작업 조건',text:wf.text.enum?.[0]||conditional?.readerParagraph||'전통적인 풀이에서 작업 조건을 확인합니다.',basis:{refs,interpretation:wb.interpretation.enum?.[0]||'두 출처의 전통적 의미를 구분합니다.',condition:wb.condition.enum?.[0]||'가상의 조건에서 비교합니다.',limit:wb.limit.enum?.[0]||'실제 업무 성과를 뜻하지 않습니다.'}};
 const response={chapters:{career:{title:chapter.title.enum?.[0]||'일과 역할',keyJudgment:chapter.keyJudgment.enum?.[0]||'작업의 역할을 구분합니다.',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const decoded=decode(response,prompt),section=decoded.sections[0],i=section.bodyTopics.indexOf('teamwork');
 assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);assert.deepEqual(require('./report-source-ledger').usedPaths(section,'teamwork'),proof.sourceRefs);
 return {id:input.birthDate,input,prompt,compiled,strict,response,report:{meta:{chart:prompt.facts.chart,targetYear:2027,mbti:input.mbti},sections:decoded.sections},section,task,proof};
}
function representatives(){return [['1964-05-10','02:20'],['1964-05-15','02:20'],['1964-08-10','14:20'],['1964-11-10','02:20'],['1994-10-15','02:20']].map(([birthDate,birthTime])=>make({...base,birthDate,birthTime}));}
function main(){
 const cases=representatives();let negative=0;
 assert.equal(new Set(cases.map(r=>r.task.sourceOwnedInterpretiveThesis.sourceRoles.map(x=>x.tenGod).join('/'))).size,4);assert(cases[4].proof.legacyHandoverRetained);
 for(const r of cases){
  const {prompt,compiled,strict,response}=r,a=promptFor(r.input,false),A=W.compile(a),AS=W.schema(a,wire.schemaFor(a,schema));
  const B=structuredClone(compiled);delete B.task.chapters.career.topics.teamwork[KEY];assert.deepEqual(B,A);
  const BS=structuredClone(strict);BS.properties.chapters.properties.career.properties.paragraphs.properties.teamwork=AS.properties.chapters.properties.career.properties.paragraphs.properties.teamwork;assert.deepEqual(BS,AS);
  for(const edit of [p=>p.text+=' 변조',p=>p.label+=' 변조',p=>p.basis.interpretation+=' 변조',p=>p.basis.condition+=' 변조',p=>p.basis.limit+=' 변조',p=>p.basis.refs.reverse(),p=>p.basis.refs.pop(),p=>p.basis.refs.push('natal.year.stem')]){
   const bad=structuredClone(response);edit(bad.chapters.career.paragraphs.teamwork);assert.throws(()=>decode(bad,prompt));negative++;
  }
  for(const edit of [(p,b)=>p.text.enum=['변조'],(p,b)=>p.label.enum=['변조'],(p,b)=>b.interpretation.enum=['변조'],(p,b)=>b.condition.enum=['변조'],(p,b)=>b.limit.enum=['변조'],(p,b)=>b.refs.items.enum.reverse(),(p,b)=>b.refs.minItems=1,(p,b)=>b.refs.maxItems=3]){
   const bad=structuredClone(strict),p=leaf(bad.properties.chapters.properties.career.properties.paragraphs.properties.teamwork);edit(p,p.basis.properties);assert(preflight.inspect(prompt,compiled,bad).length);negative++;
  }
 }
 const r=cases[4],p=r.prompt;
 for(const edit of [t=>delete t[KEY],t=>delete t.sourceOwnedTeamworkHandover,t=>t.sourceOwnedTeamworkHandover.label='변조',t=>t[KEY].sourceRefs.reverse(),t=>t.sourceOwnedInterpretiveThesis.sourceRoles.reverse()]){
  const bad=structuredClone(r.compiled);edit(bad.task.chapters.career.topics.teamwork);assert(preflight.inspect(p,bad,r.strict).length);negative++;
 }
 for(const field of ['title','keyJudgment']){
  const bad=structuredClone(r.strict);bad.properties.chapters.properties.career.properties[field].enum=['변조'];assert(preflight.inspect(p,r.compiled,bad).length);negative++;
 }
 for(const edit of [x=>x.qaTeamworkReaderPreview=false,x=>x.qaTeamworkReaderPreview=null,x=>x.qaTeamworkReaderPreview=undefined,x=>x.stage='synthesis',x=>x.requestedSections=['career','money'],x=>x.requestedSections=['career','career'],x=>x.requestedSections='["career"]',x=>x.qaWorkstyleReaderPreview='workstyle-reader-v2',x=>x.qaMoneyEarningReaderPreview='money-earning-reader-v2',x=>x.qaMoneySpendingReaderPreview='money-spending-reader-v2',x=>x.qaCoreHourReaderPreview=false,x=>x.qaMoneySpendingSummaryPreview=null,x=>x.qaNatalDepthPreview=false]){
  const bad=structuredClone(p);edit(bad);assert.throws(()=>W.compile(bad));assert(preflight.inspect(bad,r.compiled,r.strict).length);negative++;
 }
 assert.throws(()=>W.compile(Object.create(p)));negative++;
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL_URL','TOSS_SECRET_KEY','RENDER']){process.env[k]='';try{assert.throws(()=>W.compile(p));negative++;}finally{delete process.env[k];}}
 for(const question of ['적금을 유지할지 대출을 상환할지 고민입니다.','대출을 상환할지 적금을 유지할지 고민입니다.']){
  const a={...promptFor({...r.input,readerDecision:question},false,['money','career']),qaMoneyEarningReaderPreview:'money-earning-reader-v2',qaWorkstyleReaderPreview:'workstyle-reader-v2',qaMoneySpendingReaderPreview:'money-spending-reader-v2'},b={...a,qaTeamworkReaderPreview:MODE};
  const A=W.compile(a),B=W.compile(b),AS=W.schema(a,wire.schemaFor(a,schema)),BS=W.schema(b,wire.schemaFor(b,schema));assert.deepEqual(preflight.inspect(b,B,BS),[]);
  const C=structuredClone(B);delete C.task.chapters.career.topics.teamwork[KEY];assert.deepEqual(C,A);
  const CS=structuredClone(BS);CS.properties.chapters.properties.career.properties.paragraphs.properties.teamwork=AS.properties.chapters.properties.career.properties.paragraphs.properties.teamwork;assert.deepEqual(CS,AS);
 }
 let fallbacks=0;
 for(const y of [1964,1973])for(const m of [2,5,8,11])for(const t of ['02:20','08:20','14:20','20:20']){
  const input={...base,birthDate:y+'-'+String(m).padStart(2,'0')+'-10',birthTime:t},a=promptFor(input,false),b=promptFor(input),A=W.compile(a),B=W.compile(b);
  if(!B.task.chapters.career.topics.teamwork[KEY]){assert.deepEqual(B,A);assert.deepEqual(W.schema(b,wire.schemaFor(b,schema)),W.schema(a,wire.schemaFor(a,schema)));fallbacks++;}
 }
 assert(fallbacks>0);
 console.log(JSON.stringify({status:'pass',strictDecoded:cases.length,families:4,combined:2,fallbacks,negative,actualProviderCalls:0,saleApproved:false}));
}
if(require.main===module)main();module.exports={make,promptFor,representatives};
