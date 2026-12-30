'use strict';
// Focused no-network scope and offer regression. Some historical fixture
// plans intentionally permit an optional difference; current ordinary plans
// omit it without changing the catalogue or rewriting stored artifacts.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const H=require('./report-native-mbti-difference-omission'),G=require('./report-analysis-guidance'),F=require('./report-facts-node'),C=require('./report-product-coverage'),O=require('./report-checkout-offer'),W=require('./report-generation-request'),wire=require('./report-wire'),P=require('./report-provider-preflight'),schema=require('./report-schema.json'),I=require('./report-interpretation-invariants'),gate=require('./report-batch-evidence-gate');
const ID='mbti_contradiction',TOPIC='difference',FLAG='paidNativeMbtiDifferenceOmission',clone=structuredClone,sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function previousOffer(offer){
 // Independently reconstruct the previous offer shape for the same input:
 // everything but the single now-unavailable topic and digest was equal.
 const {digest,...old}=offer;old.candidateTopicUpperBound++;old.additionalTopicCandidateUpperBound++;
 return {...old,digest:sha(old)};
}
function oldPlanOffer(input){const apply=H.ordinaryPlan;H.ordinaryPlan=(packet,plan)=>plan;try{return O.build(input);}finally{H.ordinaryPlan=apply;}}
function prompt(p,plan,flag=false){return {stage:'body',facts:p,requestedSections:[ID],paidNativeMbtiDimensions:true,...(flag?{[FLAG]:true}:{}),analysisGuidance:{...G.forRequest([ID],p.person.mbti),editorialBlueprint:plan}};}
function inspect(q){const c=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema));assert.deepEqual(P.inspect(q,c,s),[]);return {c,s,slot:s.properties.chapters.properties[ID].properties.paragraphs.properties[TOPIC]};}
const base={calendar:'solar',birthDate:'2000-05-15',birthTime:'14:20',gender:'male',mbti:'ISFP',birthCountry:'KR',birthplace:'서울'};
const types=[...'EI'].flatMap(e=>[...'SN'].flatMap(s=>[...'TF'].flatMap(t=>[...'JP'].map(j=>e+s+t+j))));
let positives=0,negative=0;const oldRows=[];
for(const type of types){
 const input={...base,mbti:type},packet=F.build(input,2027),legacy=G.preflight(packet),snapshot=JSON.stringify(legacy),ordinary=H.ordinaryPlan(packet,legacy);
 assert.equal(JSON.stringify(legacy),snapshot);assert.notEqual(ordinary,legacy);assert(I.verify(packet,ordinary).pass);
 assert.equal(legacy[ID].topicTasks[TOPIC].mode,'use-primary');assert.equal(ordinary[ID].topicTasks[TOPIC].mode,'state-limits');
 assert.deepEqual(ordinary[ID].activeTopicKeys,legacy[ID].activeTopicKeys.filter(t=>t!==TOPIC));
 const unchanged=clone(ordinary);unchanged[ID].topicTasks[TOPIC]=legacy[ID].topicTasks[TOPIC];unchanged[ID].activeTopicKeys=legacy[ID].activeTopicKeys;assert.deepEqual(unchanged,legacy);
 const normal=prompt(packet,ordinary,true),historical=prompt(packet,legacy);assert(H.enabled(normal));assert(!H.enabled(historical));assert.throws(()=>H.enabled(prompt(packet,legacy,true)),/PLAN_DRIFT/);
 const old=inspect(historical),fresh=inspect(normal);
 assert(old.slot.anyOf?.some(x=>x.type==='object'));assert.equal(fresh.slot.type,'null');
 const task=fresh.c.task.chapters[ID].topics[TOPIC];assert.equal(task.mode,'state-limits');assert.deepEqual(task.allowedSourceRefs,[]);assert.deepEqual(task.citableFacts,[]);assert.equal(task.mbtiFocus,null);
 const before=C.calculate(input),offer=O.build(input),prior=oldPlanOffer(input);
 assert.deepEqual(prior,previousOffer(offer));assert.notEqual(offer.digest,prior.digest);
 assert.equal(before.catalog.topicDefinitions,35);assert.equal(before.catalog.originallyPlannedTopics,35);assert.equal(before.estimate.targetTopicCount,35);assert.equal(before.catalog.chapterDefinitions,12);
 const row=before.estimate.chapters.find(c=>c.id===ID);assert.equal(row.includedInPlan,true);assert.equal(row.definedTopicSlots,6);assert.deepEqual(row.excludedTopics.map(x=>[x.id,x.reason]),[[TOPIC,H.REASON]]);
 assert.deepEqual(row.eligibleTopics.map(x=>x.id),['agreement','information','judgment','energy','planning']);
 assert.equal(offer.candidateTopicUpperBound,before.estimate.evidenceEligibleTopicUpperBound);assert.equal(before.valueDisclosure.topicCount,offer.candidateTopicUpperBound);
 assert.deepEqual(before.valueDisclosure.frameworkComparisonTopicIds,['mbti_contradiction.agreement']);
 assert.equal(before.customerSaleApproved,false);assert.equal(before.purchaseEnabled,false);assert.equal(before.modelCalls,0);
 for(const mut of [x=>x[FLAG]=false,x=>delete x.paidNativeMbtiDimensions,x=>x.paidNativeMbtiDimensions=false,x=>x.requestedSections=[ID,'money'],x=>x.stage='synthesis',x=>x.qaNatalDepthPreview=false,x=>x.paidNativeAnnualChangeReader=true,x=>x.paidNativeMbtiComparisonReader=undefined,x=>x.facts.chart.month='甲辰',x=>x.analysisGuidance.editorialBlueprint[ID].topicTasks[TOPIC].mode='use-primary',x=>x.analysisGuidance.editorialBlueprint[ID].topicTasks[TOPIC].allowedSourceRefs=['person.mbti'],x=>x.analysisGuidance.editorialBlueprint[ID].activeTopicKeys.push(TOPIC),x=>x.analysisGuidance.editorialBlueprint[ID].topicTasks.energy.mode='state-limits']){
  const bad=clone(normal);mut(bad);assert.throws(()=>H.enabled(bad));negative++;
 }
 assert.throws(()=>H.enabled(Object.create(normal)));negative++;
 // Restore/continuation must not accept an old valid-looking optional row.
 const fabricated={id:ID,bodyTopics:['agreement',TOPIC],body:['본문','추가 내용'],bodyLabels:['기본','추가'],evidence:['agreement: person.mbti / 해석: 기본 / 조건: 없음 / 한계: 실제 행동 아님','difference: person.mbti; natal.month.stem / 해석: 다른 뜻 / 조건: 가정 / 한계: 실제 행동 아님']};
 assert(gate.check([fabricated],legacy).pass);assert.deepEqual(gate.check([fabricated],ordinary),{pass:false,problems:['UNSUPPORTED_TOPIC:'+ID+':'+TOPIC]});oldRows.push({type,prior:prior.candidateTopicUpperBound,current:offer.candidateTopicUpperBound});
 positives++;
}
assert.equal(positives,16);
for(const mbti of [undefined,'모름']){
 const input={...base,mbti};if(mbti===undefined)delete input.mbti;
 const p=F.build(input,2027),plan=G.preflight(p);assert.equal(H.ordinaryPlan(p,plan),plan);assert.throws(()=>H.enabled(prompt(p,plan,true)));negative++;
 assert.deepEqual(O.build(input),oldPlanOffer(input));const view=C.calculate(input);assert.equal(view.estimate.chapters.find(x=>x.id===ID).includedInPlan,false);assert.equal(view.catalog.topicDefinitions,35);
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mbti-omission-offer-'));let external=0;
try{
 const ledger=require('./report-purchase-ledger').create({dir:tmp,priceKRW:9900,salesApproved:true,transport:async()=>{external++;throw Error('unexpected network');}});
 for(const name of ['money00','work62']){
  const input=require('./qa-authored-'+name+'-full-rehearsal').INPUT,old=oldPlanOffer(input),current=O.build(input);
  assert.equal(old.candidateTopicUpperBound,19);assert.equal(current.candidateTopicUpperBound,18);assert.equal(old.inputFingerprint,current.inputFingerprint);assert.notEqual(old.digest,current.digest);
  const oldOrder=ledger.reserve({offer:old}),newOrder=ledger.reserve({offer:current});
  assert.equal(ledger.status(oldOrder).scope.candidateTopicUpperBound,19);assert.equal(ledger.status(newOrder).scope.candidateTopicUpperBound,18);
  assert.throws(()=>ledger.verifyOffer({...oldOrder,offer:current}),/PAYMENT_ORDER_REPORT_SCOPE_MISMATCH/);
  assert.deepEqual(ledger.verifyOffer({...oldOrder,offer:old}),O.customerSummary(old));
  assert.deepEqual(ledger.verifyOffer({...newOrder,offer:current}),O.customerSummary(current));
  assert.equal(ledger.status(oldOrder).state,'awaiting-provider-confirmation');assert.equal(ledger.status(newOrder).state,'awaiting-provider-confirmation');
 }
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
assert.equal(external,0);
console.log(JSON.stringify({status:'pass',positives,negative,oldRows,legacyUnmarkedObject:true,ordinaryMarkedNull:true,catalog35Unchanged:true,oldOrdersRejectedNewScope:2,oldOrdersUnchanged:2,actualProviderCalls:0,merchantCalls:0,saleApproved:false}));
