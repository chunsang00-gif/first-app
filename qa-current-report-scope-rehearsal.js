'use strict';
// Operator-only candidate map for the current editorial rehearsal. This is
// NOT paid generation, a sale approval, or a report delivered to a customer.
const assert=require('node:assert/strict');
const coverage=require('./report-product-coverage');
const facts=require('./report-facts-node');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const firstValue=require('./report-paid-core-precharge-value');
const outline=require('./report-outline');
const money='적금을 유지할지 대출을 상환할지 고민입니다.';
const pressure='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
const fixtures=Object.freeze([
 ['money94','1994-10-15','02:20',money,false],
 ['pressure82','1982-01-15','14:20',pressure,true],
 ['stress64','1964-01-15','14:20','스트레스를 줄이고 휴식을 취할지 고민입니다.',true],
 ['money86','1986-04-15','14:20',money,true],
 ['work86','1986-10-15','20:20','기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',true],
 ['pressure64','1964-01-15','08:20',pressure,true],
 ['money74','1974-08-15','02:20',money,true]
]);
function examine(){
 assert.equal(process.env.NODE_ENV,'test');
 assert.notEqual(process.env.RENDER,'true');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL_KEY','REPORT_MODEL_URL'])
  assert(!Object.hasOwn(process.env,key),'Use clean offline environment');
 const catalog=Object.entries(outline.topics).flatMap(([id,topics])=>Object.keys(topics).map(t=>id+'.'+t));
 const rows=[];
 for(const [id,birthDate,birthTime,readerDecision,kr] of fixtures){
  const input={calendar:'solar',birthDate,birthTime,gender:'male',mbti:'ISFP',readerDecision,
   ...(kr?{birthCountry:'KR',birthplace:'서울'}:{})};
  const p=facts.build(input,2027),summary=coverage.calculate(input);
  assert.equal(p.status,'ready');assert.equal(summary.status,'ready');
  assert.equal(summary.customerSaleApproved,false);assert.equal(summary.modelCalls,0);
  const gate=firstValue.inspect(input),candidateTopics=summary.estimate.chapters.flatMap(ch=>ch.eligibleTopics.map(t=>ch.id+'.'+t.id));
  assert.equal(candidateTopics.length,summary.estimate.evidenceEligibleTopicUpperBound);
  assert(candidateTopics.every(x=>catalog.includes(x)));
  const priorFree=coverage.alreadyPublicDomainReadings(p,{includeSourceRefs:true});
  const selected=summary.estimate.chapters.filter(ch=>ch.includedInPlan).map(ch=>ch.id);
  const blueprint=guidance.preflight(p);
  // Compare the exact owned pair selected for a paid topic, not a loose union
  // of allowed IDs. Same pair is an editorial review risk, not proof of
  // identical prose; it may only be paid if independent interpretive value exists.
  const actualDomainIds=selected.filter(x=>['money','career'].includes(x));
  const compil=actualDomainIds.length?writer.compile({stage:'body',facts:p,requestedSections:actualDomainIds,
   analysisGuidance:{...guidance.forRequest(actualDomainIds,p.person.mbti),editorialBlueprint:blueprint}}):null;
  const samePriorFreePair=priorFree.map(card=>{
   const [ch,topic]=card.id.split('.');
   const proof=compil?.task.chapters[ch]?.topics[topic]?.sourceOwnedInterpretiveThesis;
   const refs=proof?.sourceRoles?.map(x=>x.ref)||[];
   assert.deepEqual([...refs].sort(),[...card.sourceRefs].sort(),'Same source-owned pair as prior free design: '+id+':'+card.id);
   return {topic:card.id,sourceRefs:refs};
  });
  const publicPreview=coverage.purchasePreview(summary);
  assert(!Object.hasOwn(publicPreview,'readingSample')&&!Object.hasOwn(publicPreview,'interpretivePreviews'));
  rows.push({id,chart:p.chart,plannedChapters:selected,topicCandidateUpperBound:candidateTopics.length,
   candidateTopics,firstChapterEligible:gate.eligible,firstChapterReason:gate.reason,
   priorFreeSamePair:samePriorFreePair,
   priorFreeRecap: 'saju_core.strength',publicPreviewScopeOnly:true,
   currentCompletedCustomerTopics:0,saleApproved:false});
 }
 const union=key=>new Set(rows.filter(key).flatMap(x=>x.candidateTopics));
 const all=union(()=>true),firstEligible=union(x=>x.firstChapterEligible);
 return {kind:'offline-current-report-candidate-matrix-v1',target:{chapters:12,topics:35},
  definedTopicCount:catalog.length,selectedUnion:[...all].sort(),selectedUnionCount:all.size,
  missingFromSelectedCases:catalog.filter(x=>!all.has(x)),firstGateEligibleUnion:[...firstEligible].sort(),
  firstGateEligibleUnionCount:firstEligible.size,rows,actualCustomerReportCount:0,
  actualDeliveredTopicsVerified:0,apiCalls:0,merchantCalls:0,releaseVerdict:'HOLD'};
}
if(require.main===module)console.log(JSON.stringify(examine(),null,2));
module.exports={examine,fixtures};
