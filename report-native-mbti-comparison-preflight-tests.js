'use strict';
const assert=require('node:assert/strict'),W=require('./report-generation-request'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),reader=require('./report-native-mbti-comparison');
const ID='mbti_contradiction',T='agreement',MARK='paidNativeMbtiComparisonReader',KEY='sourceOwnedNativeMbtiComparisonReader',clone=structuredClone;
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',birthDate:'1994-10-15',birthTime:'02:20',mbti:'ENTP'};
function prompt(input){const facts=F.build(input,2027);return {stage:'body',facts,requestedSections:[ID],analysisGuidance:{...G.forRequest([ID],facts.person.mbti),editorialBlueprint:G.preflight(facts)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],paidNativeMbtiDimensions:true,paidCoreDepthV2:false};}
const task=x=>x.task.chapters[ID].topics[T],slot=x=>x.properties.chapters.properties[ID].properties.paragraphs.properties[T],fields=x=>(slot(x).anyOf?.find(z=>z.type==='object')||slot(x)).properties;
let accepted=0,denied=0,fallbacks=0;
const reps={};
for(let y=1964;y<=2000&&Object.keys(reps).length<10;y+=3)for(let m=1;m<=12;m++){
 const p=prompt({...base,birthDate:y+'-'+String(m).padStart(2,'0')+'-15'}),c=W.compile(p),role=c.source['natal.month.stem'].tenGod;
 if(!reps[role])reps[role]=p.facts.calculationInput;
}
assert.equal(Object.keys(reps).length,10);
for(const input of Object.values(reps)){
 for(const mbti of ['ENTP','ENFP','ESTP','ESFP']){
  const old=prompt({...input,mbti});assert(reader.qualify(old));
  const p={...old,[MARK]:true},c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),proof=task(c)[KEY];assert(proof);
  const legacy=W.compile(old),legacySchema=W.schema(old,wire.schemaFor(old,schema)),ctl=clone(c),ctlSchema=clone(s);
  delete task(ctl)[KEY];assert.deepEqual(ctl,legacy);
  ctlSchema.properties.chapters.properties[ID].properties.paragraphs.properties[T]=slot(legacySchema);assert.deepEqual(ctlSchema,legacySchema);
  assert.deepEqual(preflight.inspect(p,c,s),[]);assert.deepEqual(preflight.inspect(old,legacy,legacySchema),[]);
  assert(preflight.inspect(old,c,s).length);denied++;
  for(const mutate of [
    x=>delete task(x)[KEY],x=>task(x)[KEY].text+='변조',x=>task(x)[KEY].sourceRefs.reverse(),x=>task(x).mbtiFocus.preferences=[],
    x=>x.source['person.mbti'].type='ISFP',x=>x.source['natal.month.stem'].tenGod='변조',x=>delete x.source['natal.month.stem']
  ]){const bad=clone(c);mutate(bad);assert(preflight.inspect(p,bad,s).length);denied++;}
  for(const mutate of [
    x=>fields(x).text.enum=['변조'],x=>fields(x).label.enum=['변조'],x=>fields(x).basis.properties.interpretation.enum=['변조'],
    x=>fields(x).basis.properties.condition.enum=['변조'],x=>fields(x).basis.properties.limit.enum=['변조'],x=>fields(x).basis.properties.refs.items.enum.reverse(),
    x=>fields(x).basis.properties.refs.minItems=1,x=>fields(x).basis.properties.refs.maxItems=3,
    x=>{const prev=clone(slot(x));x.properties.chapters.properties[ID].properties.paragraphs.properties[T]={anyOf:[prev,{type:'null'}]};}
  ]){const bad=clone(s);mutate(bad);assert(preflight.inspect(p,c,bad).length);denied++;}
  accepted++;
 }
}
const p0=prompt(base),c0=W.compile({...p0,[MARK]:true}),s0=W.schema({...p0,[MARK]:true},wire.schemaFor({...p0,[MARK]:true},schema));
for(const mutate of [x=>x[MARK]=false,x=>x[MARK]=undefined,x=>x.stage='synthesis',x=>x.paidNativeMbtiDimensions=false,x=>delete x.paidNativeMbtiDimensions,x=>x.requestedSections=[ID,'money'],x=>x.qaAnnualChangeReaderPreview=true]){
 const p={...p0,[MARK]:true};mutate(p);assert(preflight.inspect(p,c0,s0).length);denied++;
}
assert(preflight.inspect(Object.create({...p0,[MARK]:true}),c0,s0).length);denied++;
// Seek the special positional legacy case among real fact packets; forced
// ordinary flag must fail rather than replace its original third source.
outer:for(let y=1964;y<=2000;y++)for(let m=1;m<=12;m++){
 const old=prompt({...base,mbti:'ISFP',birthDate:y+'-'+String(m).padStart(2,'0')+'-15'}),c=W.compile(old);
 const focus=require('./report-chart-contrast').build(old.facts)?.monthTenGodContext;
 if(c.source['natal.month.stem'].tenGod==='정인'&&focus?.monthMainHidden?.tenGod==='정재'){
  const s=W.schema(old,wire.schemaFor(old,schema));assert(!reader.qualify(old));assert.deepEqual(preflight.inspect(old,c,s),[]);
  const p={...old,[MARK]:true};assert.throws(()=>W.compile(p));assert(preflight.inspect(p,c,s).length);fallbacks++;break outer;
 }
}
assert.equal(fallbacks,1);
console.log(JSON.stringify({status:'pass',accepted,denied,fallbacks,actualProviderCalls:0,saleApproved:false}));
