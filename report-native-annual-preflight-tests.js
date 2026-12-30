'use strict';
const assert=require('node:assert/strict'),G=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode,reader=require('./report-native-annual-reader');
const ID='year_2027',KEY='sourceOwnedNativeAnnualChangeReader',MARK='paidNativeAnnualChangeReader';
const clone=structuredClone,task=x=>x.task.chapters[ID].topics.change,slot=x=>x.properties.chapters.properties[ID].properties.paragraphs.properties.change,fields=x=>(slot(x).anyOf?.find(z=>z.type==='object')||slot(x)).properties;
let accepted=0,denied=0,fallbacks=0;
const reps=require('./report-annual-change-reader-v2-compiler-tests');
for(const f of reps.representatives()){
 const old=clone(f.prompt);delete old.qaAnnualChangeReaderPreview;
 assert(reader.qualify(old));const p={...old,[MARK]:true},c=G.compile(p),s=G.schema(p,wire.schemaFor(p,schema)),proof=task(c)[KEY];
 assert(proof);assert.deepEqual(preflight.inspect(p,c,s),[]);
 const legacy=G.compile(old),legacySchema=G.schema(old,wire.schemaFor(old,schema));
 for(const mutate of [x=>x[MARK]=false,x=>x[MARK]=undefined,
   x=>x.stage='synthesis',x=>x.paidAnnualNatalRepeat=false,
   x=>x.requestedSections=['year_2027','career'],
   x=>x.qaAnnualChangeReaderPreview='annual-change-reader-v2']){
  const bad=clone(p);mutate(bad);assert(preflight.inspect(bad,c,s).length);denied++;
 }
 assert(preflight.inspect(Object.create(p),c,s).length);denied++;
 assert.deepEqual(preflight.inspect(old,legacy,legacySchema),[]);
 const same=clone(c);delete task(same)[KEY];
 const sameS=clone(s);sameS.properties.chapters.properties[ID].properties.paragraphs.properties.change=slot(legacySchema);
 const header=c.task.chapters[ID].sourceOwnedNativeAnnualHeader;
 if(header){
  assert.deepEqual(header,require('./report-native-annual-header').build(p,c.task.chapters[ID],c.source,ID));
  assert.deepEqual(header.priorHeader,require('./report-native-annual-header').priorHeader(legacy.task.chapters[ID],ID));
  delete same.task.chapters[ID].sourceOwnedNativeAnnualHeader;
  for(const field of ['title','keyJudgment']){
   assert.deepEqual(s.properties.chapters.properties[ID].properties[field].enum,[header[field]]);
   sameS.properties.chapters.properties[ID].properties[field]=legacySchema.properties.chapters.properties[ID].properties[field];
  }
 }
 assert.deepEqual(same,legacy);assert.deepEqual(sameS,legacySchema);
 assert(preflight.inspect(old,c,s).length);denied++;
 accepted++;
 for(const mutate of [
  x=>delete task(x)[KEY],x=>task(x)[KEY].sourceRefs.push('natal.year.stem'),x=>task(x)[KEY].text+='변조',
  x=>task(x).sourceOwnedAnnualIntegratedScope=null,
  x=>x.source['facts.annualTenGods'].stemTenGod='변조',
  x=>delete x.source['facts.annualTenGods'],
  x=>task(x).annualWorkInYearRef='natal.month.hidden.丙'
 ]){const bad=clone(c);mutate(bad);assert(preflight.inspect(p,bad,s).length);denied++;}
 for(const mutate of [
  x=>fields(x).text.enum=['변조'],x=>fields(x).label.enum=['변조'],x=>fields(x).basis.properties.interpretation.enum=['변조'],
  x=>fields(x).basis.properties.condition.enum=['변조'],x=>fields(x).basis.properties.limit.enum=['변조'],
  x=>fields(x).basis.properties.refs.items.enum=['natal.year.stem'],
  x=>fields(x).basis.properties.refs.minItems=0,x=>fields(x).basis.properties.refs.maxItems=2,
  x=>{const prev=clone(slot(x));x.properties.chapters.properties[ID].properties.paragraphs.properties.change={anyOf:[prev,{type:'null'}]};}
 ]){const bad=clone(s);mutate(bad);assert(preflight.inspect(p,c,bad).length);denied++;}
}
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
for(const [birthDate,birthTime] of [['1964-08-10','02:20'],['1973-05-15','02:20'],['1982-07-10','08:20'],['1982-07-15','08:20']]){
 const p=reps.promptFor({...base,birthDate,birthTime},false),c=G.compile(p),s=G.schema(p,wire.schemaFor(p,schema));
 assert(!reader.qualify(p));assert.deepEqual(preflight.inspect(p,c,s),[]);
 const forced={...p,[MARK]:true};assert.throws(()=>G.compile(forced));assert(preflight.inspect(forced,c,s).length);fallbacks++;
}
console.log(JSON.stringify({status:'pass',accepted,denied,fallbacks,actualProviderCalls:0,saleApproved:false}));
