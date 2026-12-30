'use strict';
const assert=require('node:assert/strict'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),D=require('./report-response-decoder'),P=require('./report-provider-preflight'),schema=require('./report-schema.json'),H=require('./report-native-relationship-pair'),E=require('./report-native-relationship-expression');
const ID='relationship',T='closeness',KEY='sourceOwnedNativeRelationshipPairReader',FLAG='paidNativeRelationshipPairReader',EK='sourceOwnedNativeRelationshipExpressionReader',EF='paidNativeRelationshipExpressionReader';
function pFor(input){const facts=F.build(input,2027);return {stage:'body',facts,requestedSections:[ID],analysisGuidance:{...G.forRequest([ID],facts.person.mbti),editorialBlueprint:{relationship:G.preflight(facts).relationship}},priorSections:[]};}
const row=p=>({label:p.label,text:p.text,basis:{refs:[...p.sourceRefs],interpretation:p.interpretation,condition:p.condition,limit:p.limit}});
const leaf=s=>(s.anyOf?.find(x=>x.type==='object')||s).properties;
function response(strict,topic,p,more={}){const fields=strict.properties.chapters.properties[ID].properties,paragraphs=Object.fromEntries(Object.keys(fields.paragraphs.properties).map(k=>[k,null]));paragraphs[topic]=row(p);Object.assign(paragraphs,more);return {chapters:{[ID]:{title:fields.title.enum?.[0]||'관계에서 살펴볼 조건',keyJudgment:fields.keyJudgment.enum?.[0]||'계산과 대화 조건을 구별합니다.',mood:'reflective',paragraphs}},cover:null,finalJudgment:null};}
function checkScope(p,flag){
 for(const mutate of [r=>r[flag]=false,r=>r[flag]=undefined,r=>r[flag]='true',r=>r.stage='synthesis',r=>r.requestedSections=['relationship','career'],r=>r.qaTeamworkReaderPreview=true,r=>r.paidNativeMbtiDimensions=true]){
  const bad=structuredClone(p);mutate(bad);assert.throws(()=>W.compile(bad));
 }
 assert.throws(()=>W.compile(Object.create(p)));
}
let ready=0,eligible=0,unsupported=0,counts={},strict=0,neg=0,otherAnchor=0;
for(const y of [1964,1973,1982,1986,1990,1994,1996,2000])for(const mo of [2,5,8,11])for(const d of [10,15,25])for(const t of ['02:20','08:20','14:20','20:20']){
 const q=pFor({calendar:'solar',birthDate:y+'-'+String(mo).padStart(2,'0')+'-'+d,birthTime:t,gender:'male',mbti:'ISFP',birthCountry:'KR',birthplace:'서울'});
 if(q.facts.status!=='ready')continue;ready++;
 const old=W.compile(q),task=old.task.chapters[ID].topics[T],fresh=H.build(q.facts,task,old.source);
 if(!fresh){assert(!H.qualify(q));unsupported++;continue;}
 assert(H.qualify(q));eligible++;const key=fresh.categories.join('|')+'|'+fresh.relation;counts[key]=(counts[key]||0)+1;
 const p={...q,[FLAG]:true},c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),proof=c.task.chapters[ID].topics[T][KEY];
 assert.deepEqual(proof,fresh);assert.deepEqual(P.inspect(p,c,s),[]);
 const target=leaf(s.properties.chapters.properties[ID].properties.paragraphs.properties[T]),basis=target.basis.properties;assert.deepEqual(target.text.enum,[proof.text]);assert.deepEqual(target.label.enum,[proof.label]);assert.deepEqual(basis.refs.items.enum,proof.sourceRefs);assert.equal(basis.refs.minItems,2);assert.equal(basis.refs.maxItems,2);for(const k of ['interpretation','condition','limit'])assert.deepEqual(basis[k].enum,[proof[k]]);
 const older=W.schema(q,wire.schemaFor(q,schema)),cmp=structuredClone(c),cs=structuredClone(s);delete cmp.task.chapters[ID].topics[T][KEY];assert.deepEqual(cmp,old);cs.properties.chapters.properties[ID].properties.paragraphs.properties[T]=older.properties.chapters.properties[ID].properties.paragraphs.properties[T];assert.deepEqual(cs,older);
 if(c.task.chapters[ID].anchor!==T){otherAnchor++;continue;}
 const raw=response(s,T,proof),snap=structuredClone(raw),out=D.decode(raw,p).sections[0],i=out.bodyTopics.indexOf(T);
 assert.equal(out.body[i],proof.text);assert.equal(out.bodyLabels[i],proof.label);assert.deepEqual(require('./report-source-ledger').usedPaths(out,T),proof.sourceRefs);assert.deepEqual(raw,snap);strict++;
 for(const edit of [r=>r.label+='변조',r=>r.text+='변조',r=>r.basis.refs.reverse(),r=>r.basis.condition+='변조',r=>r.basis.interpretation+='변조',r=>r.basis.limit+='변조']){
  const bad=structuredClone(raw);edit(bad.chapters[ID].paragraphs[T]);assert.throws(()=>D.decode(bad,p));neg++;
 }
}
assert.equal(ready,384);assert.equal(strict,64);assert.equal(neg,384);
const synthetic=require('./qa-authored-money94entp-full-rehearsal').INPUT;let expr=0,exprNeg=0,coexist=0,legacyReverse=0;
for(const place of [{birthCountry:'KR',birthplace:'서울'},{birthCountry:undefined,birthplace:''}])for(const birthTime of ['14:20','02:20']){
 const q=pFor({...synthetic,...place,birthTime}),base=W.compile(q),task=base.task.chapters[ID].topics.expression,prior=task.sourceOwnedExpressionReader;assert(prior);assert(E.qualify(q));assert(H.qualify(q));
 const p={...q,[FLAG]:true,[EF]:true},c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),proof=c.task.chapters[ID].topics.expression[EK],pair=c.task.chapters[ID].topics[T][KEY];
 assert.deepEqual(proof,E.build(p.facts,c.task.chapters[ID].topics.expression,c.source));assert(pair);
 const {kind:k1,text:t1,...x}=prior,{kind:k2,text:t2,...y}=proof;assert.deepEqual(x,y);assert.notEqual(t1,t2);assert.deepEqual(P.inspect(p,c,s),[]);
 const raw=response(s,'expression',proof,{[T]:row(pair)}),saved=structuredClone(raw),out=D.decode(raw,p).sections[0],i=out.bodyTopics.indexOf('expression');assert.equal(out.body[i],proof.text);assert.deepEqual(require('./report-source-ledger').usedPaths(out,'expression'),proof.sourceRefs);assert.deepEqual(raw,saved);expr++;coexist++;
 // Old symmetric source order was accepted intentionally, while new exact
 // native proof is order-sensitive and the old scope remains unchanged.
 const oldS=W.schema(q,wire.schemaFor(q,schema)),legacy=response(oldS,'expression',prior,{[T]:row(pair)}),reordered=structuredClone(legacy);
 reordered.chapters[ID].paragraphs.expression.basis.refs.reverse();assert.doesNotThrow(()=>W.restoreEvidence(reordered,q));legacyReverse++;
 for(const edit of [r=>r.text=t1,r=>r.label+='변조',r=>r.basis.refs.reverse(),r=>r.basis.interpretation+='변조',r=>r.basis.condition+='변조',r=>r.basis.limit+='변조',r=>r.basis.refs.push('natal.month.stem')]){
  const bad=structuredClone(raw);edit(bad.chapters[ID].paragraphs.expression);assert.throws(()=>D.decode(bad,p));exprNeg++;
 }
}
for(const input of [require('./qa-authored-money-full-rehearsal').INPUT,{...synthetic,birthDate:'1994-11-14'},{...synthetic,birthDate:'1994-11-16'}]){
 const q=pFor(input);assert(!E.qualify(q));assert.throws(()=>W.compile({...q,[EF]:true}));
}
const triad=pFor(require('./qa-authored-money-full-rehearsal').INPUT);assert(!H.qualify(triad));assert.throws(()=>W.compile({...triad,[FLAG]:true}));
const q=pFor(synthetic);checkScope({...q,[FLAG]:true},FLAG);checkScope({...q,[EF]:true},EF);
console.log(JSON.stringify({status:'pass',ready,eligible,unsupported,counts,strict,neg,otherAnchor,expr,exprNeg,coexist,legacyReverse,actualProviderCalls:0,saleApproved:false}));
