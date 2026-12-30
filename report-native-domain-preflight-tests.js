'use strict';
// Actual compiler/preflight integration, not a mock of the validation code.
const assert=require('node:assert/strict'),G=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json');
const preflight=require('./report-provider-preflight'),reader=require('./report-native-domain-readers');
const clone=structuredClone;
let accepted=0,denied=0;
for(const [id,topic,marker,key,test] of [
 ['money','earning','paidNativeEarningReader','sourceOwnedNativeEarningReader','./report-money-earning-reader-v2-compiler-tests'],
 ['career','workstyle','paidNativeWorkstyleReader','sourceOwnedNativeWorkstyleReader','./report-career-workstyle-reader-v2-tests']
]){
 for(const f of require(test).representatives()){
  const old=clone(f.prompt);for(const k of Reflect.ownKeys(old))if(/^qa.*Preview$/.test(k))delete old[k];
  assert(reader.qualify(old,id));
  const p={...old,[marker]:true},c=G.compile(p),s=G.schema(p,wire.schemaFor(p,schema));
  const t=x=>x.task.chapters[id].topics[topic],slot=x=>x.properties.chapters.properties[id].properties.paragraphs.properties[topic],
   fields=x=>(slot(x).anyOf?.find(z=>z.type==='object')||slot(x)).properties,proof=t(c)[key];
  assert(proof);assert.deepEqual(preflight.inspect(p,c,s),[]);
  const original=G.compile(old),legacySchema=G.schema(old,wire.schemaFor(old,schema));
  assert.deepEqual(preflight.inspect(old,original,legacySchema),[]);
  assert(preflight.inspect(old,c,s).length);denied++;
  accepted++;
  // Recompute the exact task, not merely compare self-consistent candidate
  // source/enum changes supplied by a compromised payload.
  for(const mutate of [
   x=>delete t(x)[key],
   x=>t(x)[key].sourceRefs.reverse(),
   x=>t(x)[key].text+='변조',
   x=>t(x).sourceOwnedInterpretiveThesis=null,
   x=>x.source[proof.sourceRefs[0]].stem='변조',
   x=>delete x.source[proof.sourceRefs[1]],
   x=>t(x).allowedSourceRefs.push('person.mbti')
  ]){
   const bad=clone(c);mutate(bad);
   assert(preflight.inspect(p,bad,s).length, 'tampered source/task accepted');denied++;
  }
  for(const mutate of [
   x=>fields(x).text.enum=['변조'],x=>fields(x).label.enum=['변조'],
   x=>fields(x).basis.properties.interpretation.enum=['변조'],
   x=>fields(x).basis.properties.condition.enum=['변조'],
   x=>fields(x).basis.properties.limit.enum=['변조'],
   x=>fields(x).basis.properties.refs.items.enum.reverse(),
   x=>fields(x).basis.properties.refs.items.enum.push(proof.sourceRefs[0]),
   x=>fields(x).basis.properties.refs.minItems=1,
   x=>fields(x).basis.properties.refs.maxItems=3,
   x=>{const old=clone(slot(x)),parent=x.properties.chapters.properties[id].properties.paragraphs.properties;
       parent[topic]={anyOf:[old,{type:'null'}]};}
  ]){
   const bad=clone(s);mutate(bad);assert(preflight.inspect(p,c,bad).length,'tampered schema accepted');denied++;
  }
  for(const mutate of [
   x=>x[marker]=false,x=>x[marker]=undefined,x=>x.stage='synthesis',
   x=>x.requestedSections=[id==='money'?'career':'money'],
   x=>x.qaMoneySpendingReaderPreview='money-spending-reader-v2'
  ]){
   const bad=clone(p);mutate(bad);assert(preflight.inspect(bad,c,s).length,'bad scope accepted');denied++;
  }
 }
}
console.log(JSON.stringify({status:'pass',accepted,denied,actualProviderCalls:0,saleApproved:false}));
