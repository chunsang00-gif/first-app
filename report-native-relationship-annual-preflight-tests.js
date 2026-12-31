'use strict';
// Real compiler, provider preflight, and decoder independently exercise
// the ordinary authoring candidates. No provider transport or merchant.
const assert=require('node:assert/strict'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),P=require('./report-provider-preflight'),wire=require('./report-wire'),D=require('./report-response-decoder'),schema=require('./report-schema.json'),L=require('./report-source-ledger');
const pair=require('./report-native-relationship-pair'),expr=require('./report-native-relationship-expression'),annual=require('./report-native-annual-domain-reader'),general=require('./report-native-annual-reader');
const spec={
 pair:{module:pair,id:'relationship',topic:'closeness',key:'sourceOwnedNativeRelationshipPairReader',flag:'paidNativeRelationshipPairReader'},
 expr:{module:expr,id:'relationship',topic:'expression',key:'sourceOwnedNativeRelationshipExpressionReader',flag:'paidNativeRelationshipExpressionReader'},
 money:{module:annual,id:'year_2027_money',topic:'change',key:'sourceOwnedNativeAnnualDomainReader',flag:'paidNativeAnnualDomainReader'},
 career:{module:annual,id:'year_2027_career',topic:'change',key:'sourceOwnedNativeAnnualDomainReader',flag:'paidNativeAnnualDomainReader'}
};
function prompt(input,ids){
 const facts=F.build(input,2027),bp=G.preflight(facts);
 return {stage:'body',facts,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,facts.person.mbti),editorialBlueprint:bp},...(ids.includes('year_2027')?{paidAnnualNatalRepeat:true}:{})};
}
const base={calendar:'solar',gender:'male',mbti:'ISFP',birthCountry:'KR',birthplace:'서울'};
const row=p=>({label:p.label,text:p.text,basis:{refs:[...p.sourceRefs],interpretation:p.interpretation,condition:p.condition,limit:p.limit}});
const field=(s,id,topic)=>s.properties.chapters.properties[id].properties.paragraphs.properties[topic];
const leaf=s=>s.anyOf?.find(x=>x.type==='object')||s;
function shell(c,s,id){
 const f=s.properties.chapters.properties[id].properties,paragraphs=Object.fromEntries(Object.keys(f.paragraphs.properties).map(k=>[k,null]));
 const anchor=c.task.chapters[id].anchor,slot=leaf(f.paragraphs.properties[anchor]).properties;
 if(slot?.label?.enum&&slot?.text?.enum&&slot?.basis?.properties?.interpretation?.enum){
  const b=slot.basis.properties;paragraphs[anchor]={label:slot.label.enum[0],text:slot.text.enum[0],basis:{refs:[...b.refs.items.enum],interpretation:b.interpretation.enum[0],condition:b.condition.enum[0],limit:b.limit.enum[0]}};
 }
 return {title:f.title.enum?.[0]||'관계에서 살펴볼 조건',keyJudgment:f.keyJudgment.enum?.[0]||'두 전통적인 뜻을 구별합니다.',mood:'reflective',paragraphs};
}
let positives=0,negatives=0,unsupported=0,cohorts={},otherAnchor=0;
function check(q,x,extra={}){
 const {id,topic,key,flag,module}=x,task=p=>p.task.chapters[id].topics[topic],p={...q,[flag]:true,...extra};
 const c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),oldC=W.compile(q),oldS=W.schema(q,wire.schemaFor(q,schema)),proof=task(c)[key];
 assert(proof);assert.deepEqual(P.inspect(p,c,s),[]);assert.deepEqual(P.inspect(q,oldC,oldS),[]);assert.deepEqual(proof,module.build(p.facts,task(c),c.source,id));assert.equal(proof.sourceRefs.length,2);
 const f=leaf(field(s,id,topic)).properties,b=f.basis.properties;
 assert.deepEqual(b.refs.items.enum,proof.sourceRefs);assert.equal(b.refs.minItems,2);assert.equal(b.refs.maxItems,2);
 for(const name of ['label','text'])assert.deepEqual(f[name].enum,[proof[name]]);
 for(const name of ['interpretation','condition','limit'])assert.deepEqual(b[name].enum,[proof[name]]);
 const stripped=structuredClone(c);delete task(stripped)[key];
 if(extra.paidNativeRelationshipPairReader)delete stripped.task.chapters.relationship.topics.closeness.sourceOwnedNativeRelationshipPairReader;
 const header=c.task.chapters[id].sourceOwnedNativeAnnualHeader;
 if(header){
  assert.deepEqual(header,require('./report-native-annual-header').build(p,c.task.chapters[id],c.source,id));
  assert.deepEqual(header.priorHeader,require('./report-native-annual-header').priorHeader(oldC.task.chapters[id],id));
  for(const k of ['title','keyJudgment'])assert.deepEqual(s.properties.chapters.properties[id].properties[k].enum,[header[k]]);
  delete stripped.task.chapters[id].sourceOwnedNativeAnnualHeader;
 }
 assert.deepEqual(stripped,oldC);
 const raw={chapters:{[id]:shell(c,s,id)},cover:null,finalJudgment:null};raw.chapters[id].paragraphs[topic]=row(proof);
 if(raw.chapters[id].paragraphs[c.task.chapters[id].anchor]===null){otherAnchor++;return;}
 const d=D.decode(raw,p).sections[0],i=d.bodyTopics.indexOf(topic);assert(i>=0);assert.equal(d.body[i],proof.text);assert.deepEqual(L.usedPaths(d,topic),proof.sourceRefs);positives++;
 // Mutate each independently constrained field, and self-consistent
 // payload/schema pairs where canonical source equality must still deny.
 for(const mutate of [v=>v.label+=' 변조',v=>v.text+=' 실제 성공합니다.',v=>v.basis.refs.reverse(),v=>v.basis.refs.pop(),v=>v.basis.refs.push(v.basis.refs[0]),v=>v.basis.interpretation+=' 변조',v=>v.basis.condition+=' 변조',v=>v.basis.limit+=' 변조']){
  const bad=structuredClone(raw);mutate(bad.chapters[id].paragraphs[topic]);assert.throws(()=>D.decode(bad,p));negatives++;
 }
 for(const mutate of [v=>delete task(v)[key],v=>task(v)[key].sourceRefs.reverse(),v=>task(v)[key].text+=' 변조',v=>v.source[proof.sourceRefs[0]].stem='변조',v=>delete v.source[proof.sourceRefs[1]],v=>{const t=task(v);if(t.sourceOwnedAnnualReading)t.sourceOwnedAnnualReading.sourceRefs.reverse();else if(t.sourceOwnedInterpretiveThesis)t.sourceOwnedInterpretiveThesis.sourceRoles.reverse();else throw Error('orientation proof missing');}]){
  const bad=structuredClone(c);mutate(bad);assert(P.inspect(p,bad,s).length);negatives++;
 }
 for(const mutate of [v=>leaf(field(v,id,topic)).properties.text.enum=['변조'],v=>leaf(field(v,id,topic)).properties.basis.properties.refs.items.enum.reverse(),v=>leaf(field(v,id,topic)).properties.basis.properties.refs.maxItems=1,v=>leaf(field(v,id,topic)).properties.basis.properties.limit.enum=['변조']]){
  const bad=structuredClone(s);mutate(bad);assert(P.inspect(p,c,bad).length);negatives++;
 }
 for(const mutate of [v=>v[flag]=false,v=>v[flag]=undefined,v=>v.stage='synthesis',v=>v.requestedSections=['stress'],v=>v.qaUnrelatedPreview=true]){
  const bad=structuredClone(p);mutate(bad);assert.throws(()=>W.compile(bad));assert(P.inspect(bad,c,s).length);negatives++;
 }
 const inherited=Object.create(p);assert.throws(()=>W.compile(inherited));assert(P.inspect(inherited,c,s).length);negatives++;
 cohorts[id+'.'+topic]=(cohorts[id+'.'+topic]||0)+1;
}
for(const y of [1964,1973,1982,1986,1990,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,25])for(const h of ['02:20','08:20','14:20','20:20']){
 const q=prompt({...base,birthDate:y+'-'+String(m).padStart(2,'0')+'-'+d,birthTime:h},['relationship']);
 if(!pair.qualify(q)){unsupported++;continue;}
 check(q,spec.pair);
}
const exact94=prompt(require('./qa-authored-money94entp-full-rehearsal').INPUT,['relationship']);
assert(expr.qualify(exact94));
check(exact94,spec.expr,pair.qualify(exact94)?{paidNativeRelationshipPairReader:true}:{});
// A combined native expression/pair header must report a preflight denial
// rather than let source reconstruction throw out of the diagnostics API.
const coherent={...exact94,paidNativeRelationshipPairReader:true,paidNativeRelationshipExpressionReader:true};
const cp=W.compile(coherent),cs=W.schema(coherent,wire.schemaFor(coherent,schema)),proof=cp.task.chapters.relationship.topics.expression.sourceOwnedNativeRelationshipExpressionReader;
assert(proof);assert.deepEqual(P.inspect(coherent,cp,cs),[]);
for(const mutate of [v=>v.source[proof.sourceRefs[0]].stem='변조',v=>delete v.source[proof.sourceRefs[1]]]){
 const bad=structuredClone(cp);mutate(bad);
 assert(P.inspect(coherent,bad,cs).includes('native-relationship-header-unverified'));negatives++;
}
const cases={money:[['1982-10-17','08:20'],['1990-01-07','02:20'],['1990-10-07','02:20'],['1998-01-07','02:20']],career:[['1982-02-05','20:20'],['1982-04-25','20:20'],['1982-08-05','20:20'],['1982-10-25','20:20'],['1982-02-07','20:20']]};
for(const kst of [false,true])for(const domain of ['money','career'])for(const [birthDate,birthTime] of cases[domain]){
 const q=prompt({calendar:'solar',birthDate,birthTime,gender:'male',mbti:'ISFP',...(kst?{birthCountry:'KR',birthplace:'서울'}:{})},[spec[domain].id]);
 assert(annual.qualify(q));check(q,spec[domain]);
}
for(const id of ['money-full','money90-full','money94entp-full']){
 const input=require('./qa-authored-'+id+'-rehearsal').INPUT;
 const ids=id==='money90-full'?['year_2027_career','year_2027_relationship']:['year_2027','year_2027_money'];
 const q=prompt(input,ids);if(!annual.qualify(q))continue;
 const marked={...q,paidNativeAnnualDomainReader:true};
 const p={...marked,...(general.qualify(marked)?{paidNativeAnnualChangeReader:true}:{})};
 const c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema));assert.deepEqual(P.inspect(p,c,s),[]);
 const reordered={...p,requestedSections:[...ids].reverse()};assert.throws(()=>W.compile(reordered));assert(P.inspect(reordered,c,s).length);negatives++;
}
assert.deepEqual(cohorts,{'relationship.closeness':64,'relationship.expression':1,'year_2027_money.change':8,'year_2027_career.change':10});
assert.equal(unsupported,320);assert.equal(otherAnchor,0);assert.equal(positives,83);
console.log(JSON.stringify({positives,negatives,unsupported,cohorts,otherAnchor,actualProviderCalls:0,saleApproved:false}));
