'use strict';
// Original synthetic inputs for the two completed reports in Actions 49964427627.
// This reaches the normal generator but intercepts it before any provider call.
// It does not replay the encrypted responses or assert reader quality or sale readiness.
const assert=require('node:assert/strict');
const checkout=require('./report-paid-core-precharge-value');
const contract=require('./report-server-contract');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const schema=require('./report-schema.json');
const preflight=require('./report-provider-preflight');
const base={calendar:'solar',gender:'male',mbti:'ISFP'};
const money={...base,birthDate:'1994-10-15',birthTime:'02:20',
 readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
const pressure={...base,birthDate:'1982-01-15',birthTime:'14:20',
 readerDecision:'업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.'};
const reversed={...pressure,readerDecision:'업무 압박 때문에 업무 요청을 거절할지 마감 일정을 조정할지 고민입니다.'};
async function capture(input){
 const decision=checkout.inspect(input);
 // Keep the historical pressure request as a no-call diagnostic rather
 // than representing it as order-eligible; paid entry is blocked below.
 const pressureDiagnostic=input.birthDate===pressure.birthDate;
 assert.equal(decision.eligible,!pressureDiagnostic);
 if(pressureDiagnostic)assert.equal(decision.reason,'buyer-pressure-comparison-route-unavailable');
 assert.equal(decision.customerSaleApproved,false);
 assert.equal(decision.modelQualityValidated,false);
 const stopped=new Error('OFFLINE_CAPTURE');
 let first,planned;
 await assert.rejects(contract.generate(input,async prompt=>{
  assert.deepEqual(prompt.requestedSections,['saju_core']);
  const output=writer.compile(prompt);
  const outputSchema=writer.schema(prompt,wire.schemaFor(prompt,schema));
  assert.deepEqual(preflight.inspect(prompt,output,outputSchema),[]);
  const core=output.task.chapters.saju_core;
  const choice=core.coreReaderChoiceContext;
  const hour=core.topics.temperament.sourceOwnedHourExtension;
  assert.equal(choice.text,input.readerDecision);
  assert.equal(choice.mayCiteAsCalculatedEvidence,false);
  assert(hour.twoBuyerChoicesParsed);
  assert(hour.sourceRefs.every(ref=>Object.hasOwn(output.source,ref)));
  const temperament=core.topics.temperament;
  first={
   domain:hour.readerDomain,refs:hour.sourceRefs,hiddenRole:hour.hourHiddenRole,
   chartHour:prompt.facts.chart.hour,opening:temperament.calculatedOpening?.text,
   reading:temperament.sourceOwnedHourPairMeaning,planned,
   natal:Object.fromEntries(Object.entries(output.source).filter(([id])=>id.startsWith('natal.'))),
   coreMbtiRef:Object.hasOwn(output.source,'person.mbti')
  };
  throw stopped;
 },p=>{planned=p.total},()=>{},[],{paidWholeNatalContext:true}),e=>e===stopped);
 return first;
}
(async()=>{
 const moneyProof=await capture(money);
 const pressureProof=await capture(pressure);
 assert.equal(moneyProof.domain,'money');
 assert.equal(pressureProof.domain,'pressure');
 const entj=await capture({...pressure,mbti:'ENTJ'});
 const unknown=await capture({...pressure,mbti:'모름'});
 for(const row of [pressureProof,entj,unknown])assert.equal(row.coreMbtiRef,false);
 assert.deepEqual(entj.natal,pressureProof.natal);
 assert.deepEqual(unknown.natal,pressureProof.natal);
 assert.equal(entj.planned,pressureProof.planned);
 assert.equal(unknown.planned,pressureProof.planned-1);
 const mbtiPlan=mbti=>require('./report-analysis-guidance')
  .preflight(require('./report-facts-node').build({...pressure,mbti})).mbti_contradiction.topicTasks;
 for(const [type,codes] of [['ISFP',['S','F','I','P']],['ENTJ',['N','T','E','J']]]){
  const plan=mbtiPlan(type);
  assert.deepEqual(['information','judgment','energy','planning'].map(k=>plan[k].sourceOwnedPreference.selectedCode),codes);
  for(const k of ['information','judgment','energy','planning'])
   assert.deepEqual(plan[k].allowedSourceRefs,['person.mbti']);
 }
 assert.equal(mbtiPlan('모름').information.sourceOwnedPreference,null);
 const purchase=require('./report-product-coverage');
 for(const [mbti,row] of [['ISFP',pressureProof],['ENTJ',entj],['모름',unknown]]){
  const input={...pressure,mbti},shown=purchase.calculate(input);
  assert.equal(shown.estimate.plannedChapters,row.planned);
  assert.equal(checkout.inspect(input).eligible,false);
 }
 assert.notDeepEqual(moneyProof.refs,pressureProof.refs);
 assert.notEqual(moneyProof.hiddenRole,pressureProof.hiddenRole);
 const reversedProof=await capture(reversed);
 for(const key of ['chartHour','opening','refs','domain','hiddenRole'])
  assert.deepEqual(reversedProof[key],pressureProof[key],'choice order alone must not alter calculated evidence');
 // Same date and same question: two supported hours can cite identical ref
 // IDs but make opposite claims. Passing ref-ID checks alone is not enough.
 const afternoon=await capture({...money,birthTime:'14:20'});
 assert.equal(moneyProof.chartHour,'乙丑');
 assert.equal(afternoon.chartHour,'辛未');
 assert.deepEqual(moneyProof.refs,afternoon.refs);
 assert.notEqual(moneyProof.opening,afternoon.opening);
 const verify=require('./report-paid-core-hour-pair-reader-gate').inspectParagraph;
 const directionError='hour-pair-element-direction-conflicts-with-calculation';
 assert.deepEqual(verify(moneyProof.opening,moneyProof.reading),[]);
 assert.deepEqual(verify(afternoon.opening,afternoon.reading),[]);
 assert(verify(moneyProof.opening,afternoon.reading).includes(directionError));
 assert(verify(afternoon.opening,moneyProof.reading).includes(directionError));
 const {birthTime,...noTime}=money;
 for(const input of [
  {...noTime,unknownBirthTime:true},
  {...money,birthTime:'20:20'},
  {...pressure,readerDecision:'마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.'}
 ]){
   const refusal=checkout.inspect(input);
   assert.equal(refusal.eligible,false);
   assert.equal(refusal.additionalModelCalls,0);
 }
 for(const input of [pressure,reversed,{...pressure,birthCountry:'KR',birthplace:'천안'}]){
  let modelCalls=0;
  const stopped=await contract.generate(input,()=>{modelCalls++;throw Error('UNEXPECTED_MODEL_CALL')},
   ()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(stopped.status,'blocked');
  assert(stopped.issues.includes('buyer-pressure-comparison-route-unavailable'));
  assert.equal(modelCalls,0);
 }
 console.log('PASS distinct historical synthetic source requests in no-call diagnostics; normal pressure paid route blocked; reversed choices preserve evidence, no API');
})().catch(e=>{console.error(e);process.exitCode=1});
