'use strict';
const assert=require('node:assert/strict'),req=require;
const HEADER={title:'함께 정한 약속과 서로 전할 말',keyJudgment:'함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다.'};
const F=req('./report-facts-node'),G=req('./report-analysis-guidance'),W=req('./report-generation-request'),P=req('./report-provider-preflight'),D=req('./report-response-decoder'),H=req('./report-native-relationship-pair');
const input=req('./qa-authored-money94entp-full-rehearsal').INPUT,f=F.build(input,2027),q={stage:'body',facts:f,requestedSections:['relationship'],analysisGuidance:{...G.forRequest(['relationship'],f.person.mbti),editorialBlueprint:G.preflight(f)}},p={...q,paidNativeRelationshipPairReader:true,paidNativeRelationshipExpressionReader:true};
const c=W.compile(p),s=W.schema(p,req('./report-wire').schemaFor(p,req('./report-schema.json'))),ch=c.task.chapters.relationship,fields=s.properties.chapters.properties.relationship.properties;
assert.deepEqual(H.effectiveHeader(p,ch,c.source),HEADER);assert.deepEqual(P.inspect(p,c,s),[]);
const old=W.compile(q),oldSchema=W.schema(q,req('./report-wire').schemaFor(q,req('./report-schema.json'))),normalized=structuredClone(c),ns=structuredClone(s);
delete normalized.task.chapters.relationship.topics.closeness.sourceOwnedNativeRelationshipPairReader;delete normalized.task.chapters.relationship.topics.expression.sourceOwnedNativeRelationshipExpressionReader;
assert.deepEqual(normalized,old);
for(const k of ['title','keyJudgment'])ns.properties.chapters.properties.relationship.properties[k]=oldSchema.properties.chapters.properties.relationship.properties[k];
for(const k of ['closeness','expression'])ns.properties.chapters.properties.relationship.properties.paragraphs.properties[k]=oldSchema.properties.chapters.properties.relationship.properties.paragraphs.properties[k];
assert.deepEqual(ns,oldSchema);
const par=Object.fromEntries(Object.keys(fields.paragraphs.properties).map(k=>[k,null]));
for(const [t,k] of [['closeness','sourceOwnedNativeRelationshipPairReader'],['expression','sourceOwnedNativeRelationshipExpressionReader']]){const r=ch.topics[t][k];par[t]={label:r.label,text:r.text,basis:{refs:[...r.sourceRefs],interpretation:r.interpretation,condition:r.condition,limit:r.limit}};}
const raw={chapters:{relationship:{...HEADER,mood:'reflective',paragraphs:par}},cover:null,finalJudgment:null};
assert.equal(D.decode(raw,p).sections[0].keyJudgment,HEADER.keyJudgment);
let n=0;
for(const k of ['title','keyJudgment']){
 const bad=structuredClone(raw);bad.chapters.relationship[k]+=' 변조';assert.throws(()=>D.decode(bad,p));n++;
 const bs=structuredClone(s);bs.properties.chapters.properties.relationship.properties[k].enum=['변조'];assert(P.inspect(p,c,bs).length);n++;
}
for(const t of ['closeness','expression']){
 const bad=structuredClone(ch);delete bad.topics[t][t==='closeness'?'sourceOwnedNativeRelationshipPairReader':'sourceOwnedNativeRelationshipExpressionReader'];assert.throws(()=>H.effectiveHeader(p,bad,c.source));n++;
}
console.log(JSON.stringify({strictHeader:1,negatives:n,oldUnmarkedExact:true,actualProviderCalls:0}));
(async()=>{
 const synth=req('./report-paid-native-buyer-synthesis'),helper=req('./report-native-buyer-recap'),fixture=req('./qa-authored-money94entp-full-rehearsal'),original=D.decode;
 let synthesis;D.decode=(raw,p)=>{const out=original(raw,p);if(p.stage==='synthesis')synthesis=structuredClone(p);return out;};
 let run;try{run=await fixture.rehearse();}finally{D.decode=original;}
 assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 const candidate=synth.build(synthesis),current=helper.build(synthesis,candidate);assert(current);assert.deepEqual(candidate.recap,current);
 const archived=structuredClone(synthesis),section=archived.completedReport.sections.find(s=>s.id==='relationship');
 const q={stage:'body',facts:archived.facts,requestedSections:['relationship'],analysisGuidance:{editorialBlueprint:{relationship:G.preflight(archived.facts).relationship}}};
 const canonical=W.compile(q),prior=H.buildPrior(archived.facts,canonical.task.chapters.relationship.topics.closeness,canonical.source);
 const i=section.bodyTopics.indexOf('closeness');assert(prior);section.body[i]=prior.text;
 assert.equal(helper.qualify(archived,candidate),null,'new header cannot use historic body');
 section.title='가까운 관계에서 살펴볼 조건';section.keyJudgment='출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.';
 assert.deepEqual(helper.build(archived,candidate),current);
 assert.deepEqual(synth.build(archived),candidate);
 section.body[i]+=' 변조';assert.equal(helper.qualify(archived,candidate),null);
 console.log(JSON.stringify({wholeNativeArchiveRecap:true,mixedAndTamperedRejected:2,actualProviderCalls:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
