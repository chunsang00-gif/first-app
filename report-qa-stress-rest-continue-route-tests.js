'use strict';
const assert=require('node:assert/strict'),scope=require('./report-stress-rest-continue-scope'),choices=require('./report-paid-core-choice-application'),batch=require('./report-paid-batch-plan'),pre=require('./report-paid-core-precharge-value'),f=require('./report-facts-node'),g=require('./report-analysis-guidance'),select=require('./report-chapter-selection'),contract=require('./report-server-contract'),w=require('./report-generation-request'),schema=require('./report-schema.json'),wire=require('./report-wire'),compact=require('./report-paid-core-compact-transport');
const base=require('./qa-authored-stress86-full-rehearsal').INPUT;
const reverse='스트레스가 쌓여 계속할지 잠시 휴식을 취할지 고민입니다.';
const forward=base.readerDecision;
(async()=>{
 for(const [question,expected] of [[forward,{first:['휴식'],second:['계속']}],[reverse,{first:['계속'],second:['휴식']} ]]){
  assert.deepEqual(choices.alternatives(question),expected);assert.deepEqual(scope.options(question),expected);
  const input={...base,readerDecision:question},packet=f.build(input,2027),blueprint=g.preflight(packet);
  assert(pre.inspect(input).eligible);assert.equal(scope.routeFor(packet,blueprint).topicId,'response');
  const selection=select.select(batch.chapterGroups,blueprint,{mode:'adaptive-v1',readerQuestion:question,mbti:input.mbti});
  const groups=batch.plan(selection.groups,question);assert.deepEqual(groups.slice(0,2),[['saju_core'],['mbti_contradiction','stress']]);assert.equal(groups.length+1,7);
  assert.deepEqual(batch.plan(selection.groups).slice(0,2),[['saju_core','mbti_contradiction'],['stress']]);
  const stop=Error('OFFLINE_NO_PROVIDER');let count=0;
  await assert.rejects(()=>contract.generate(input,async prompt=>{count++;assert.deepEqual(prompt.requestedSections,['saju_core']);assert(prompt.separateReaderQuestionFromCore);const compiled=w.compile(prompt),strict=w.schema(prompt,wire.schemaFor(prompt,schema)),projected=compact.project(prompt,compiled,strict);assert(projected&&!JSON.stringify(projected).includes(question));assert(compiled.task.chapters.saju_core.topics.temperament.sourceOwnedHourExtension.twoBuyerChoicesParsed);throw stop},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true}),e=>e===stop);assert.equal(count,1);
 }
 for(const [question,reason] of [[forward.replace(' 고민입니다.',' 운동할지 고민입니다.'),'buyer-question-more-than-two-options-unavailable'],[forward.replace(' 고민입니다.',' 다른 조건도 있습니다.'),'buyer-question-two-option-tail-unreviewed']]){
  assert.equal(choices.alternatives(question),null);const gate=pre.inspect({...base,readerDecision:question});assert.equal(gate.eligible,false);assert.equal(gate.reason,reason);let calls=0;const r=await contract.generate({...base,readerDecision:question},async()=>{calls++;throw Error('never')},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true});assert.equal(r.status,'blocked');assert.equal(calls,0);
 }
 assert.equal(choices.alternatives('현재 일을 유지할지 계속할지 고민입니다.'),null);assert.deepEqual(choices.alternatives('적금을 유지할지 대출을 상환할지 고민입니다.'),{first:['적금','유지'],second:['대출','상환']});
 const blocked=pre.inspect({...base,birthDate:'1982-01-05',birthTime:'02:20'});assert.equal(blocked.eligible,false);assert.equal(blocked.reason,'buyer-stress-comparison-route-unavailable');assert(pre.isBuyerRouteUnavailable(blocked.reason));
 const singleton=pre.inspect({...base,birthTime:'20:20'});assert(singleton.eligible,'single actual response may provide its own distinct conditions');
 assert(!scope.distinct('휴식을 취할 때는 필요한 조건을 확인합니다. 계속할 때도 필요한 조건을 확인합니다.',forward));
 assert(!scope.distinct('휴식할 때는 필요한 안내를 읽고 무엇을 이해해야 할지 확인합니다. 계속할 때는 필요한 안내를 읽고 무엇을 이해해야 할지 다시 확인합니다.',forward));
 assert(!scope.distinct('휴식을 취할 때는 아직 이해하지 못한 내용과 필요한 설명을 확인합니다. 계속할 때는 필요한 설명과 아직 이해하지 못한 내용을 확인합니다.',forward));
 for(const bad of ['휴식하면 스트레스가 반드시 사라집니다.','휴식하면 건강 회복을 보장합니다.','건강 회복 보장','휴식을 취하면 건강이 좋아집니다.','스트레스가 사라집니다.'])assert(scope.guarantee([bad]),bad);
 assert(!scope.guarantee(['회복을 보장하지 않습니다.']));assert(!scope.guarantee(['실제 스트레스가 줄거나 어떤 선택이 더 좋은지는 확인하지 않았습니다.']));
 const valid=await require('./qa-authored-stress86-full-rehearsal').rehearse();
 const saved=structuredClone(valid.checkpoints.slice(0,2));const section=saved[1].sections.find(s=>s.id==='stress'),idx=section.bodyTopics.indexOf('response');
 section.bodyTopics.splice(idx,1);section.body.splice(idx,1);section.bodyLabels.splice(idx,1);section.evidence=section.evidence.filter(e=>!e.includes('[response]')&&!e.includes('response:'));
 let resumedCalls=0;
 await assert.rejects(()=>contract.generate(base,async()=>{resumedCalls++;throw Error('must not call')},()=>{},()=>{},saved,{paidWholeNatalContext:true,enforceBuyerRoute:true}),/NATIVE_STRESS_ROW_DRIFT/);assert.equal(resumedCalls,0);
 // Historical unmarked checkpoint still reaches the old response-contrast guard.
 const h=require('./report-native-stress-reader'),qualify=h.qualify;
 h.qualify=()=>false;
 try{
  const old=await require('./qa-authored-stress86-full-rehearsal').rehearse();
  const cp=structuredClone(old.checkpoints.slice(0,2)),s=cp[1].sections.find(s=>s.id==='stress'),i=s.bodyTopics.indexOf('response');
  assert.equal(old.requests.find(r=>r.chapters.includes('stress')).stressFlag,undefined);
  s.bodyTopics.splice(i,1);s.body.splice(i,1);s.bodyLabels.splice(i,1);s.evidence=s.evidence.filter(e=>!e.includes('[response]')&&!e.includes('response:'));
  await assert.rejects(()=>contract.generate(base,async()=>{resumedCalls++;throw Error('must not call')},()=>{},()=>{},cp,{paidWholeNatalContext:true,enforceBuyerRoute:true}),/PAID_STRESS_RESPONSE_CONTRAST_REQUIRED/);
  assert.equal(resumedCalls,0);
 }finally{h.qualify=qualify;}
 console.log('PASS exact stress forward/reverse action parsing, actual first transport, 7-call budget, third/tail block, same-source route eligibility and no provider');
})().catch(e=>{console.error(e);process.exitCode=1});
