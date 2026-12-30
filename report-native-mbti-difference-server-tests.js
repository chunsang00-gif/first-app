'use strict';
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),H=require('./report-native-mbti-difference-omission'),delivery=require('./report-delivery-scope'),offer=require('./report-checkout-offer');
const FLAG='paidNativeMbtiDifferenceOmission',opts={paidWholeNatalContext:true,enforceBuyerRoute:true};
(async()=>{
 let negative=0,actual=0,resume=0,network=0,reads=0,unexpected=0,legacy=0;
 const poison=new Proxy({},{get(){reads++;throw Error('unexpected input')}});
 for(const o of [{[FLAG]:true},{[FLAG]:false},{[FLAG]:undefined},Object.create({[FLAG]:true}),Object.defineProperty({},FLAG,{get(){throw Error('unexpected getter')}})]){
  await assert.rejects(generate(poison,()=>{unexpected++},()=>{unexpected++},()=>{unexpected++},poison,o),/NATIVE_MBTI_DIFFERENCE_OMISSION_NOT_GENERATION_OPTION/);
  negative++;
 }
 assert.equal(reads,0);assert.equal(unexpected,0);
 for(const [name,expectedIds] of [['money00',['mbti_contradiction']],['stress86',['mbti_contradiction','stress']],['work62',['mbti_contradiction']]]){
  const m=require('./qa-authored-'+name+'-full-rehearsal'),r=await m.rehearse();
  assert.equal(r.result.status,'ready');assert.equal(r.actualModelCalls,0);actual++;
  const packet=F.build(m.INPUT,2027),oldPlan=G.preflight(packet),plan=H.ordinaryPlan(packet,oldPlan);
  const contract=r.result.report.meta.deliveryContract,scope=r.result.coverage,receipt=offer.build(m.INPUT);
  assert.equal(scope.nativeMbtiDifferenceOmission,true);assert.equal(contract.evidenceEligibleTopicUpperBound,receipt.candidateTopicUpperBound);
  assert(!contract.chapters.find(x=>x.id==='mbti_contradiction').allowedTopicIds.includes('difference'));
  assert.equal(delivery.inspect({report:r.result.report,packet,coverage:scope}).evidenceEligibleTopicUpperBound,receipt.candidateTopicUpperBound);
  const legacyCoverage={...scope};delete legacyCoverage.nativeMbtiDifferenceOmission;
  assert.equal(delivery.inspect({report:r.result.report,packet,coverage:legacyCoverage}).evidenceEligibleTopicUpperBound,receipt.candidateTopicUpperBound+1);
  for(const invalid of [{...scope,nativeMbtiDifferenceOmission:false},Object.assign(Object.create({nativeMbtiDifferenceOmission:true}),legacyCoverage)]){
   assert.equal(delivery.inspect({report:r.result.report,packet,coverage:invalid}).status,'inconsistent');negative++;
  }
  const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
  try{
   let cursor=0,saved=0,seen=0;
   await assert.rejects(generate(m.INPUT,p=>{
    if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS');
    const batch=r.checkpoints[cursor++];assert.deepEqual(p.requestedSections,batch.ids);
    if(p.requestedSections.includes('mbti_contradiction')){
     seen++;assert.deepEqual(p.requestedSections,expectedIds);
     assert.deepEqual(p.analysisGuidance.editorialBlueprint.mbti_contradiction,plan.mbti_contradiction);
     if(expectedIds.length===1){assert.equal(p[FLAG],true);assert.equal(H.enabled(p),true);}
     else{assert(!Object.hasOwn(p,FLAG));assert(!Object.hasOwn(p,'paidNativeMbtiDimensions'));}
    }else assert(!Object.hasOwn(p,FLAG));
    return {sections:structuredClone(batch.sections)};
   },()=>{},()=>{saved++},[],opts),/EXPECTED_SYNTHESIS/);
   assert.equal(seen,1);assert.equal(cursor,saved);
   cursor=0;
   await assert.rejects(generate(m.INPUT,p=>{cursor++;assert.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},r.checkpoints,opts),/EXPECTED_SYNTHESIS/);
   assert.equal(cursor,1);resume++;
   for(const edit of [
    s=>s.evidence.push('difference: person.mbti / 해석: 차이를 새로 주장합니다. / 조건: 가정 / 한계: 사건을 예측하지 않습니다.'),
    s=>s.evidence.push('  difference : person.mbti'),
    s=>{const i=1;for(const [field,value] of [['bodyTopics','difference'],['bodyLabels','새 비교'],['body','검증되지 않은 새 차이입니다.']])s[field].splice(i,0,value);}
   ]){
    const cp=structuredClone(r.checkpoints),row=cp.flatMap(b=>b.sections).find(s=>s.id==='mbti_contradiction');edit(row);
    cursor=0;
    await assert.rejects(generate(m.INPUT,()=>{cursor++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),/NATIVE_MBTI_DIFFERENCE_OMISSION_CHECKPOINT_ROW_DRIFT|invalid report structure|QA resume factual mismatch/);
    assert.equal(cursor,0);negative++;
    cursor=0;saved=0;
    await assert.rejects(generate(m.INPUT,p=>{
     assert.equal(p.stage,'body');
     const batch=structuredClone(r.checkpoints[cursor++]);const row=batch.sections.find(s=>s.id==='mbti_contradiction');if(row)edit(row);
     return {sections:batch.sections};
    },()=>{},()=>{saved++},[],opts),/NATIVE_MBTI_DIFFERENCE_OMISSION_CHECKPOINT_ROW_DRIFT|invalid report structure|factually inconsistent report data/);
    assert.equal(saved,cursor-1);negative++;
   }
   // A non-enforced diagnostic must not silently opt into the new work/
   // stress synthesis marker or new MBTI omission scope.
   if(name!=='money00'){
    cursor=0;
    await assert.rejects(generate(m.INPUT,p=>{cursor++;assert.equal(p.stage,'synthesis');assert(!Object.hasOwn(p,'paidNativeBuyerSynthesis'));throw Error('EXPECTED_LEGACY_SYNTHESIS');},()=>{},()=>{},r.checkpoints,{paidWholeNatalContext:true,enforceBuyerRoute:false}),/EXPECTED_LEGACY_SYNTHESIS/);
    assert.equal(cursor,1);legacy++;
   }
  }finally{global.fetch=oldFetch;}
 }
 assert.equal(network,0);
 console.log(JSON.stringify({status:'PASS',actualOrdinaryReports:actual,resume,negative,legacyNonEnforcedSynthesis:legacy,actualProviderCalls:network,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
