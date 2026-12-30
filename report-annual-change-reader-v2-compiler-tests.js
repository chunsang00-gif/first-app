'use strict';
const assert=require('node:assert/strict'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode;
const MODE='annual-change-reader-v2',KEY='qaAnnualChangeReaderV2',ID='year_2027',base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
function promptFor(input,preview=true){
 const facts=F.build(input,2027),plan=G.preflight(facts),work=require('./report-paid-annual-reading').workComparisonInYear(plan),ids=[ID];
 return {stage:'body',facts,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,facts.person.mbti),editorialBlueprint:plan},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],paidAnnualNatalRepeat:true,...(work?{annualWorkInYearRef:work}:{}),...(preview?{qaAnnualChangeReaderPreview:MODE}:{})};
}
const leaf=s=>(s.anyOf?.find(x=>x.type==='object')||s).properties;
const row=p=>({label:p.label,text:p.text,basis:{refs:[...p.sourceRefs],interpretation:p.interpretation,condition:p.condition,limit:p.limit}});
function make(input){
 const prompt=promptFor(input),compiled=W.compile(prompt),task=compiled.task.chapters[ID].topics.change,proof=task[KEY];assert(proof);
 const strict=W.schema(prompt,wire.schemaFor(prompt,schema)),chapter=strict.properties.chapters.properties[ID].properties,fields=chapter.paragraphs.properties;
 const p=leaf(fields.change),b=p.basis.properties;
 assert.deepEqual(p.label.enum,[proof.label]);assert.deepEqual(p.text.enum,[proof.text]);assert.deepEqual(b.refs.items.enum,proof.sourceRefs);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(b[k].enum,[proof[k]]);
 assert.deepEqual(preflight.inspect(prompt,compiled,strict),[]);
 const paragraphs=Object.fromEntries(Object.keys(fields).map(k=>[k,null]));paragraphs.change=row(proof);
 const impact=compiled.task.chapters[ID].topics.impact.sourceOwnedAnnualDayContext,fixed=require('./report-paid-annual-day-context').canonicalReader(impact);
 if(fixed)paragraphs.impact=row({...fixed,sourceRefs:[impact.sourceRef]});
 const response={chapters:{[ID]:{title:chapter.title.enum?.[0]||'2027년의 전통적 풀이',keyJudgment:chapter.keyJudgment.enum?.[0]||'한 해의 전통적 분류이며 실제 사건을 확정할 수 없습니다.',mood:'cautious',paragraphs}},finalJudgment:null,cover:null};
 const decoded=decode(response,prompt),section=decoded.sections[0],i=section.bodyTopics.indexOf('change');
 assert.equal(section.body[i],proof.text);assert.equal(section.bodyLabels[i],proof.label);assert.deepEqual(require('./report-source-ledger').usedPaths(section,'change'),proof.sourceRefs);
 return {id:input.birthDate+'-'+input.birthTime,input,prompt,compiled,strict,response,report:{meta:{chart:prompt.facts.chart,targetYear:2027,mbti:input.mbti},sections:decoded.sections},section,task,proof};
}
function representatives(){
 return [['1964-02-10','02:20'],['1964-02-15','02:20'],['1964-08-15','02:20'],['1964-11-10','02:20'],['1964-11-15','02:20'],['1973-02-10','02:20'],['1973-02-15','02:20'],['1973-11-10','02:20'],['1973-11-15','02:20'],['1996-11-10','02:20']].map(([birthDate,birthTime])=>make({...base,birthDate,birthTime})).concat(make(require('./qa-authored-money-full-rehearsal').INPUT));
}
function main(){
 const cases=representatives();assert.equal(new Set(cases.map(r=>r.proof.annualGod)).size,10);let negatives=0;
 for(const r of cases){
  const {prompt,compiled,strict,response}=r,a=promptFor(r.input,false),A=W.compile(a),AS=W.schema(a,wire.schemaFor(a,schema));
  const B=structuredClone(compiled);delete B.task.chapters[ID].topics.change[KEY];assert.deepEqual(B,A);
  const BS=structuredClone(strict);BS.properties.chapters.properties[ID].properties.paragraphs.properties.change=AS.properties.chapters.properties[ID].properties.paragraphs.properties.change;assert.deepEqual(BS,AS);
  for(const edit of [p=>p.text+=' 변조',p=>p.label+=' 변조',p=>p.basis.interpretation+=' 변조',p=>p.basis.condition+=' 변조',p=>p.basis.limit+=' 변조',p=>p.basis.refs.push('natal.year.stem'),p=>p.basis.refs=['natal.year.stem']]){
   const bad=structuredClone(response);edit(bad.chapters[ID].paragraphs.change);assert.throws(()=>decode(bad,prompt));negatives++;
  }
  for(const edit of [(p,b)=>p.text.enum=['변조'],(p,b)=>p.label.enum=['변조'],(p,b)=>b.interpretation.enum=['변조'],(p,b)=>b.condition.enum=['변조'],(p,b)=>b.limit.enum=['변조'],(p,b)=>b.refs.items.enum=['natal.year.stem'],(p,b)=>b.refs.minItems=0,(p,b)=>b.refs.maxItems=2]){
   const bad=structuredClone(strict),p=leaf(bad.properties.chapters.properties[ID].properties.paragraphs.properties.change);edit(p,p.basis.properties);assert(preflight.inspect(prompt,compiled,bad).length);negatives++;
  }
 }
 const r=cases.at(-1),p=r.prompt;
 for(const edit of [t=>delete t[KEY],t=>delete t.sourceOwnedAnnualIntegratedScope,t=>t.sourceOwnedAnnualIntegratedScope.annualGod='식신',t=>t[KEY].sourceRefs.reverse().push('natal.year.stem'),t=>t.annualWorkInYearRef='natal.month.hidden.丙']){
  const bad=structuredClone(r.compiled);edit(bad.task.chapters[ID].topics.change);assert(preflight.inspect(p,bad,r.strict).length);negatives++;
 }
 for(const edit of [x=>x.qaAnnualChangeReaderPreview=false,x=>x.qaAnnualChangeReaderPreview=null,x=>x.qaAnnualChangeReaderPreview=undefined,x=>x.paidAnnualNatalRepeat=false,x=>x.stage='synthesis',x=>x.requestedSections=['year_2027','career'],x=>x.requestedSections=['year_2027','year_2027'],x=>x.requestedSections='["year_2027"]',x=>x.qaRelationshipClosenessReaderPreview='relationship-closeness-reader-v2',x=>x.qaTeamworkReaderPreview='teamwork-reader-v2',x=>x.qaCoreHourReaderPreview=false,x=>x.qaMoneySpendingSummaryPreview=null,x=>x.qaNatalDepthPreview=false]){
  const bad=structuredClone(p);edit(bad);assert.throws(()=>W.compile(bad));assert(preflight.inspect(bad,r.compiled,r.strict).length);negatives++;
 }
 assert.throws(()=>W.compile(Object.create(p)));negatives++;
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL_URL','TOSS_SECRET_KEY','RENDER']){process.env[k]='';try{assert.throws(()=>W.compile(p));negatives++;}finally{delete process.env[k];}}
 let fallbacks=0;
 for(const [birthDate,birthTime] of [['1964-08-10','02:20'],['1973-05-15','02:20'],['1982-07-10','08:20'],['1982-07-15','08:20']]){
  const input={...base,birthDate,birthTime},a=promptFor(input,false),b=promptFor(input),A=W.compile(a),B=W.compile(b);assert(!B.task.chapters[ID].topics.change[KEY]);assert.deepEqual(B,A);assert.deepEqual(W.schema(b,wire.schemaFor(b,schema)),W.schema(a,wire.schemaFor(a,schema)));fallbacks++;
 }
 console.log(JSON.stringify({status:'pass',strictDecoded:cases.length,roles:10,fallbacks,negatives,actualProviderCalls:0,saleApproved:false}));
}
if(require.main===module)main();module.exports={make,promptFor,representatives};
