'use strict';
const assert=require('node:assert/strict');
const gate=require('./report-paid-core-precharge-value');
const coverage=require('./report-product-coverage');
const facts=require('./report-facts-node');
const contract=require('./report-server-contract');
const writer=require('./report-generation-request');
const scope=require('./report-buyer-work-skill-scope');
const choices=require('./report-paid-core-choice-application');
const money={calendar:'solar',birthDate:'1994-10-15',birthTime:'02:20',gender:'male',mbti:'ISFP'};
const work={...money,birthDate:'1982-01-15',birthTime:'10:20'};
const blocked=[
 [money,'적금을 유지할지 대출을 상환할지 투자할지 고민입니다.'],
 [money,'적금을 유지할지 대출을 상환할지 투자할지요?'],
 [money,'적금을 유지할지 대출을 상환할지 아니면 투자할까요?'],
 [work,'현재 일을 유지할지 엑셀 기술을 배울지 아니면 이직할지 고민입니다.'],
 [work,'현재 일을 유지할지 엑셀 기술을 배울지, 이직할지요?'],
 [work,'현재 일을 유지할지 엑셀 기술을 배울지 아니면 이직할까 고민입니다.'],
 [work,'현재 일을 유지할지 엑셀 기술을 배울지 고민이고, 아니면 퇴사하겠습니다.'],
 [money,'적금을 유지할지 대출을 상환할지 고민입니다. 투자도 생각하고 있습니다.'],
 [work,'퇴사할까요, 현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.'],
 [work,'퇴사하거나 현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.'],
 [work,'퇴사할까 또는 현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.'],
 [work,'현재 일을 유지할지 아니면 이직할까 아니면 엑셀 기술을 배울지 고민입니다.'],
 [work,'현재 일을 유지할지와 엑셀 기술을 배울지 아니면 이직할지 고민입니다.'],
 [work,'현재 일을 유지하거나 엑셀 기술을 배우거나 이직할까요?'],
 [work,'현재 일을 계속하거나 엑셀을 배우거나 퇴사할 생각입니다.'],
 [work,'현재 일을 유지하는 것, 엑셀 기술을 배우는 것, 이직 중 고민입니다.'],
 [work,'현재 일을 유지할까요? 엑셀 기술을 배울까요? 이직할까요?']
];
const valid=[
 [money,'적금을 유지할지 대출을 상환할지 고민입니다.'],
 [money,'대출을 상환할지 적금을 유지할지 고민 중입니다.'],
 [money,'적금을 유지할지,아니면 대출을 상환할지요?'],
 [money,'적금을 유지할지 대출을 상환할지 둘 중 무엇이 나을지 궁금합니다.'],
 [money,'적금을 유지할지 대출을 상환할지 어떻게 해야 할지 고민입니다.'],
 [money,'돈을 더 벌고 싶어서 적금을 유지할지 대출을 상환할지 고민입니다.']
];
(async()=>{
 let callbacks=0;const saved=global.fetch;global.fetch=()=>{throw Error('NO_EXTERNAL_IO')};
 try{
  for(const [base,readerDecision] of blocked){
   const input={...base,readerDecision};
   assert.equal(gate.inspect(input).eligible,false,'RED: third choice cannot disappear: '+readerDecision);
   assert.equal(choices.alternatives(readerDecision),null);
   assert.equal(scope.supportsDecision(readerDecision),false);
   const p=coverage.purchasePreview(coverage.calculate(input));
   assert.equal(p.status,'ready');assert.equal(p.estimate.canAttemptGeneration,false);
   assert.equal(facts.build(input,2027).person.readerDecision,readerDecision);
   const result=await contract.generate(input,async()=>{callbacks++;throw Error('NO_MODEL')},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
   assert.equal(result.status,'blocked');assert.equal(callbacks,0);
   assert.throws(()=>writer.compile({stage:'body',facts:facts.build(input,2027),paidWholeNatalContext:true,requestedSections:['saju_core']}),/BUYER_QUESTION_ROUTE_UNAVAILABLE/);
  }
  for(const [base,readerDecision] of valid){
   assert(choices.alternatives(readerDecision),readerDecision);
   assert.equal(gate.inspect({...base,readerDecision}).eligible,true,readerDecision);
  }
  // A syntactically valid two-option question is not proof that a paid
  // report can deliver the buyer's requested answer. The historical
  // 1982 Excel fixture has no approved source-backed work/skill route.
  const unsupportedQuestion='현재 일을 유지할지 엑셀 기술을 배울지 고민합니다.';
  const unsupported={...work,readerDecision:unsupportedQuestion};
  assert(choices.alternatives(unsupportedQuestion));
  assert.equal(scope.supportsDecision(unsupportedQuestion),true);
  assert.equal(facts.build(unsupported,2027).person.readerDecision,unsupportedQuestion);
  const unavailable=gate.inspect(unsupported);
  assert.equal(unavailable.eligible,false);
  assert.equal(unavailable.reason,'buyer-work-skill-comparison-route-unavailable');
  assert.equal(unavailable.customerSaleApproved,false);
  const preview=coverage.purchasePreview(coverage.calculate(unsupported));
  assert.equal(preview.status,'ready');
  assert.equal(preview.estimate.canAttemptGeneration,false);
  const denied=await contract.generate(unsupported,async()=>{callbacks++;throw Error('NO_MODEL')},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(denied.status,'blocked');
  assert.equal(callbacks,0);
  // A separately verified KST source pair does support the reviewed
  // canonical two-option wording. Eligibility is not sale approval.
  const supported={...work,birthDate:'1964-09-15',birthTime:'02:20',
   birthCountry:'KR',birthplace:'서울',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'};
  assert(choices.alternatives(supported.readerDecision));
  assert.equal(scope.supportsDecision(supported.readerDecision),true);
  const supportedGate=gate.inspect(supported);
  assert.equal(supportedGate.eligible,true);
  assert.equal(supportedGate.customerSaleApproved,false);
  assert.equal(choices.alternatives('적금의 만기일이 궁금합니다.'),null);
  assert.notEqual(gate.inspect({...money,readerDecision:'적금의 만기일이 궁금합니다.'}).reason,'buyer-question-more-than-two-options-unavailable');
  console.log('PASS three+ / unreviewed tail precharge, actual writer entry and normal report callbacks0, 7 syntax positives + separately verified work question; unverified work answer blocked zero callbacks; free chart preserved');
 }finally{global.fetch=saved}
})().catch(e=>{console.error(e);process.exitCode=1});
