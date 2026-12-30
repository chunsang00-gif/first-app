'use strict';
// Actual keyless ordinary decoder; prior optional difference decoder is
// intentionally distinguishable and remains unchanged.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual;
const G=require('./report-analysis-guidance'),W=require('./report-generation-request'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),wire=require('./report-wire'),S=require('./report-schema.json'),O=require('./report-native-mbti-difference-omission'),L=require('./report-source-ledger');
const ID='mbti_contradiction',FLAG='paidNativeMbtiDifferenceOmission';
const task=x=>x.task.chapters[ID].topics.difference,slot=x=>x.properties.chapters.properties[ID].properties.paragraphs.properties.difference;
function replaceSlot(x,v){x.properties.chapters.properties[ID].properties.paragraphs.properties.difference=v;}
function ordinaryOld(q){const p=structuredClone(q);delete p[FLAG];p.analysisGuidance.editorialBlueprint[ID]=G.preflight(p.facts)[ID];return p;}
let positives=0,negatives=0,legacyAccepted=0;
async function capture(name){
 const m=require('./qa-authored-'+name+'-full-rehearsal'),old=D.decode;let captured;
 D.decode=function(raw,q){const d=old(raw,q);if(!captured&&q.requestedSections?.includes(ID))captured={raw:structuredClone(raw),q:structuredClone(q),decoded:structuredClone(d)};return d;};
 try{const result=await m.rehearse(name==='money'?'all-dimensions':'authored');assert.equal(result.result.status,'ready');assert.equal(result.actualModelCalls+result.merchantCalls,0);assert(captured);return {result,...captured};}
 finally{D.decode=old;}
}
function test(q,raw,decoded,refs,legacyText){
 assert.equal(q[FLAG],true);assert.equal(O.enabled(q),true);
 const c=W.compile(q),s=W.schema(q,wire.schemaFor(q,S)),t=task(c);
 assert.deepEqual(P.inspect(q,c,s),[]);assert.deepEqual(slot(s),{type:'null'});
 assert.equal(t.mode,'state-limits');assert.deepEqual(t.citableFacts,[]);assert.deepEqual(t.allowedSourceRefs,[]);assert.equal(t.mbtiFocus,null);assert.equal(W.allowedRefs(c,t,ID,'difference').size,0);
 const snap=JSON.stringify(raw);assert.deepEqual(D.decode(raw,q),decoded);assert.equal(JSON.stringify(raw),snap);assert(!decoded.sections[0].bodyTopics.includes('difference'));
 const p0=ordinaryOld(q),c0=W.compile(p0),s0=W.schema(p0,wire.schemaFor(p0,S));assert.equal(task(c0).mode,'use-primary');
 assert.deepEqual(P.inspect(p0,c0,s0),[]);assert(slot(s0).anyOf.some(x=>x.type==='object'));
 const copy=structuredClone(c);copy.task.chapters[ID].topics.difference=task(c0);
 const sch=structuredClone(s);replaceSlot(sch,slot(s0));
 const baselineRaw=structuredClone(raw),expectedOld=structuredClone(decoded);
 // Omission qualification now also permits an exact native anchor header.
 // Verify that proof and all transport literals, then normalize precisely its
 // two header fields for the pre-omission comparison. Nothing else may differ.
 const H=require('./report-native-mbti-header'),h=c.task.chapters[ID][H.marker];
 assert(h);assert.deepEqual(h,H.build(q,c.task.chapters[ID],c.source));
 assert.equal(c0.task.chapters[ID][H.marker],undefined);
 assert.deepEqual(h.sourceRefs,['person.mbti','natal.month.stem']);
 assert.deepEqual(h.priorHeader,{title:'입력한 성격 유형과 출생 풀이',keyJudgment:'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.'});
 assert.equal(h.additionalPaidTopic,false);assert.equal(h.observedBehavior,false);assert.equal(h.sajuAgreementVerified,false);
 const literal=require('./report-native-mbti-reader-copy').headerFor(h.inputType,h.monthRole);
 for(const k of ['title','keyJudgment']){
  assert.equal(h[k],literal[k]);assert.equal(raw.chapters[ID][k],literal[k]);assert.equal(decoded.sections[0][k],literal[k]);
  assert.deepEqual(s.properties.chapters.properties[ID].properties[k].enum,[literal[k]]);
  assert.deepEqual(s0.properties.chapters.properties[ID].properties[k].enum,[h.priorHeader[k]]);
  baselineRaw.chapters[ID][k]=h.priorHeader[k];expectedOld.sections[0][k]=h.priorHeader[k];
  sch.properties.chapters.properties[ID].properties[k]=s0.properties.chapters.properties[ID].properties[k];
 }
 delete copy.task.chapters[ID][H.marker];assert.deepEqual(copy,c0);
 assert.deepEqual(sch,s0);assert.deepEqual(D.decode(baselineRaw,p0),expectedOld);
 const original={label:'계획과 역할을 구별하는 질문',text:legacyText,basis:{refs,interpretation:'전통 분류의 서로 다른 의미를 구별합니다.',condition:'가정한 일정에서만 비교합니다.',limit:'실제 선택을 확인하지 않았습니다.'}};
 const oldRaw=structuredClone(baselineRaw);oldRaw.chapters[ID].paragraphs.difference=original;
 const oldDecoded=D.decode(oldRaw,p0);assert(oldDecoded.sections[0].bodyTopics.includes('difference'));assert.deepEqual(L.usedPaths(oldDecoded.sections[0],'difference'),refs);legacyAccepted++;
 for(const mutate of [r=>{},r=>r.chapters[ID].paragraphs.difference.basis.refs.reverse(),r=>r.chapters[ID].paragraphs.difference.basis.refs[2]=refs[1],r=>r.chapters[ID].paragraphs.difference.basis.refs[2]='natal.month.stem',r=>r.chapters[ID].paragraphs.difference.text+=' 추가했습니다.',r=>delete r.chapters[ID].paragraphs.difference,r=>r.chapters[ID].paragraphs.difference=undefined]){
  const bad=structuredClone(raw);bad.chapters[ID].paragraphs.difference=structuredClone(original);mutate(bad);assert.throws(()=>D.decode(bad,q),/NATIVE_MBTI_DIFFERENCE_OMISSION_RESPONSE_REQUIRED/);assert.throws(()=>W.restoreEvidence(bad,q),/NATIVE_MBTI_DIFFERENCE_OMISSION_RESPONSE_REQUIRED/);negatives+=2;
 }
 const inherited=structuredClone(raw);Object.setPrototypeOf(inherited.chapters[ID].paragraphs,{difference:null});delete inherited.chapters[ID].paragraphs.difference;assert.throws(()=>D.decode(inherited,q),/NATIVE_MBTI_DIFFERENCE_OMISSION_RESPONSE_REQUIRED/);negatives++;
 for(const mutate of [x=>task(x).mode='use-primary',x=>task(x).allowedSourceRefs=refs,x=>task(x).citableFacts=task(c0).citableFacts,x=>task(x).mbtiFocus=task(c0).mbtiFocus,x=>task(x).sourceOwnedFakeProof={},x=>task(x).fallbackPaths=['facts.tenGods.month'],x=>delete x.task.chapters[ID].topics.difference]){
  const bad=structuredClone(c);mutate(bad);assert(P.inspect(q,bad,s).length);negatives++;
 }
 assert(P.inspect(q,c0,s0).length);assert(P.inspect(p0,c,s).length);negatives+=2;
 for(const badSlot of [slot(s0),{type:'null',anyOf:[{type:'object'},{type:'null'}]},{type:'null',enum:[null,'변조']},{type:'object'}]){
  const bad=structuredClone(s);replaceSlot(bad,badSlot);assert(P.inspect(q,c,bad).length);const transport=wire.schemaFor(q,S);replaceSlot(transport,badSlot);assert.throws(()=>W.schema(q,transport),/NATIVE_MBTI_DIFFERENCE_OMISSION_SCHEMA_DRIFT/);negatives+=2;
 }
 for(const mutate of [x=>x[FLAG]=false,x=>x[FLAG]=undefined,x=>x.paidNativeMbtiDimensions=false,x=>delete x.paidNativeMbtiDimensions,x=>x.requestedSections=[ID,'money'],x=>x.stage='synthesis',x=>x.qaUnrelatedPreview=true,x=>x.paidNativeBuyerSpending=true,x=>x.analysisGuidance.editorialBlueprint[ID].topicTasks.difference.mode='use-primary',x=>x.analysisGuidance.editorialBlueprint[ID].activeTopicKeys.push('difference'),x=>x.facts.calculationInput.birthDate='1994-10-16']){
  const bad=structuredClone(q);mutate(bad);assert.throws(()=>W.compile(bad));assert(P.inspect(bad,c,s).length);negatives+=2;
 }
 const inheritedFlag=Object.create(q);assert.throws(()=>W.compile(inheritedFlag));assert(P.inspect(inheritedFlag,c,s).length);negatives+=2;positives++;
}
(async()=>{
 for(const [name,refs,text] of [
  ['money00',['person.mbti','natal.month.hidden.丙','natal.month.hidden.戊'],'입력하신 ISFP의 계획 선호는 일정을 바꿀 여지를 두는 쪽입니다. 태어난 달의 안쪽 글자는 정해진 역할에 필요한 반복 비용을 살피는 전통 풀이입니다. 실제 행동이나 성격은 확인되지 않았습니다.'],
  ['work62',['person.mbti','natal.month.hidden.戊','natal.month.hidden.乙'],'입력하신 ISFP의 계획 선호는 새 정보에 맞춰 일정을 조정하는 쪽입니다. 태어난 달의 안쪽 글자는 각자 맡은 몫과 정해진 역할을 구별하는 전통 풀이입니다. 실제 권한이나 성격을 확인한 뜻이 아닙니다.']
 ]){const a=await capture(name);test(a.q,a.raw,a.decoded,refs,text);}
 for(const kst of [false,true])for(const reverse of [false,true]){
  const a=await require('./qa-normal-native-mbti-comparison-rehearsal').run(reverse,kst,false);assert.equal(a.result.status,'ready');assert.equal(a.network,0);
  const mb=a.requests.find(x=>eq(x.q.requestedSections,[ID]));assert(mb);assert.equal(mb.q[FLAG],true);assert.deepEqual(slot(mb.s),{type:'null'});assert.equal(mb.raw.chapters[ID].paragraphs.difference,null);
  assert(mb.p.task.chapters[ID].topics.agreement.sourceOwnedNativeMbtiComparisonReader);assert.deepEqual(mb.decoded.sections[0].bodyTopics,['agreement','information','judgment','energy','planning']);assert.deepEqual(P.inspect(mb.q,mb.p,mb.s),[]);positives++;
 }
 // The actual grouped MBTI+stress route cannot claim the sole MBTI
 // ordinary dimension marker, but its modified canonical plan is null.
 const a=await capture('stress86');assert.equal(a.q[FLAG],undefined);assert.deepEqual(a.q.requestedSections,[ID,'stress']);assert.equal(a.q.paidNativeMbtiComparisonReader,undefined);
 const c=W.compile(a.q),t=c.task.chapters[ID].topics.agreement;assert.equal(t.sourceOwnedNativeMbtiComparisonReader,undefined);assert.equal(task(c).mode,'state-limits');assert.deepEqual(task(c).citableFacts,[]);assert.equal(task(c).mbtiFocus,null);
 const schema=W.schema(a.q,wire.schemaFor(a.q,S));assert.deepEqual(slot(schema),{type:'null'});assert.deepEqual(P.inspect(a.q,c,schema),[]);
 const bad=structuredClone(a.raw);bad.chapters[ID].paragraphs.difference={label:'변조',text:'새 비교',basis:{refs:null,interpretation:null,condition:null,limit:'근거 부족'}};assert.throws(()=>D.decode(bad,a.q));negatives++;positives++;
 console.log(JSON.stringify({positives,negatives,legacyAccepted,actualModelCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
