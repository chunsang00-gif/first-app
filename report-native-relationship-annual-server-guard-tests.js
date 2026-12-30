'use strict';
// Actual normal full keyless mocks establish current native rows. Replay only
// these already-accepted bodies into the normal server, stop before any
// synthesis provider. No customer flags/options enable source-owned writers.
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true};
const fA='paidNativeRelationshipPairReader',fD='paidNativeRelationshipExpressionReader',fB='paidNativeAnnualDomainReader',fH='paidNativeAnnualChangeReader';
const cases=[
 ['money64',[[['relationship'],[fA]],[['year_2027'],[fH]]],[['relationship','closeness']]],
 ['money00',[[['year_2027','year_2027_money'],[fB,fH]]],[['year_2027_money','change'],['year_2027','change']]],
 ['money90',[[['year_2027'],[fH]],[['year_2027_career','year_2027_relationship'],[fB]]],[['year_2027_career','change']]],
 ['money94entp',[[['relationship'],[fA,fD]],[['year_2027','year_2027_money'],[fB,fH]]],[['relationship','closeness'],['relationship','expression'],['year_2027_money','change'],['year_2027','change']]],
 ['stress86',[[['year_2027'],[fH]],[['year_2027_career'],[fB]]],[['year_2027_career','change']]],
 ['work62',[[['year_2027'],[fH]],[['year_2027_career'],[fB]]],[['year_2027_career','change']]]
];
(async()=>{
 let negatives=0,ordinary=0,resume=0,network=0,callbacks=0,reads=0;
 const poison=new Proxy({},{get(){reads++;throw Error('unexpected input')}});
 for(const flag of [fA,fD,fB])for(const options of [
  {[flag]:true},{[flag]:false},{[flag]:undefined},
  Object.create({[flag]:true}),Object.defineProperty({},flag,{get(){throw Error('unexpected getter')}})
 ]){
  await assert.rejects(generate(poison,()=>{callbacks++},()=>{callbacks++},()=>{callbacks++},poison,options),/NATIVE_(RELATIONSHIP|ANNUAL_DOMAIN)_WRITER_NOT_GENERATION_OPTION/);
  negatives++;
 }
 assert.equal(reads,0);assert.equal(callbacks,0);
 for(const [name,expected,targets] of cases){
  const m=require('./qa-authored-'+name+'-full-rehearsal'),full=await m.rehearse();
  assert.equal(full.result.status,'ready');assert.equal(full.actualModelCalls,0);ordinary++;
  const old=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
  try{
   let cursor=0,frames=[],saved=0;
   await assert.rejects(generate(m.INPUT,p=>{
    if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS_STOP');
    const flags=Object.keys(p).filter(k=>[fA,fD,fB,fH].includes(k));
    if(flags.length)frames.push([p.requestedSections,flags]);
    const batch=full.checkpoints[cursor++];
    assert.deepEqual(p.requestedSections,batch.ids);
    return {sections:structuredClone(batch.sections)};
   },()=>{},()=>{saved++},[],opts),/EXPECTED_SYNTHESIS_STOP/);
   assert.equal(cursor,full.checkpoints.length);assert.equal(saved,cursor);assert.deepEqual(frames,expected);
   cursor=0;
   await assert.rejects(generate(m.INPUT,p=>{cursor++;assert.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS_STOP')},()=>{},()=>{},full.checkpoints,opts),/EXPECTED_SYNTHESIS_STOP/);
   assert.equal(cursor,1);resume++;
   for(const [id,topic] of targets){
    const actual=full.checkpoints.flatMap(b=>b.sections).find(s=>s.id===id);
    assert(actual&&actual.bodyTopics.includes(topic));
    for(const mutate of [
     (s,i)=>s.body[i]+=' 다른 문장',
     (s,i)=>s.bodyLabels[i]+=' 다른 제목',
     s=>{const i=s.evidence.findIndex(x=>x.startsWith(topic+': '));s.evidence[i]+=' 다른 한계';},
     s=>s.evidence.push(s.evidence.find(x=>x.startsWith(topic+': ')))
    ]){
     const cp=structuredClone(full.checkpoints),row=cp.flatMap(b=>b.sections).find(s=>s.id===id);
     mutate(row,row.bodyTopics.indexOf(topic));cursor=0;
     await assert.rejects(generate(m.INPUT,()=>{cursor++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),/NATIVE_(ADDITIONAL|ANNUAL)_CHECKPOINT_ROW_DRIFT|QA resume factual mismatch/);
     assert.equal(cursor,0);negatives++;
    }
    // Current normal callback after strict decoder may not smuggle a label
    // change across the paid boundary either.
    cursor=0;saved=0;
    await assert.rejects(generate(m.INPUT,p=>{
     assert.equal(p.stage,'body');
     const batch=structuredClone(full.checkpoints[cursor++]),row=batch.sections.find(s=>s.id===id);
     if(row&&row.bodyTopics.includes(topic))row.bodyLabels[row.bodyTopics.indexOf(topic)]+=' 다른 제목';
     return {sections:batch.sections};
    },()=>{},()=>{saved++},[],opts),/NATIVE_(ADDITIONAL|ANNUAL)_CHECKPOINT_ROW_DRIFT/);
    assert.equal(saved,cursor-1);negatives++;
   }
   if(name==='money94entp'){
    // Expression is optional; a removed text may not leave its evidence.
    const cp=structuredClone(full.checkpoints),row=cp.flatMap(b=>b.sections).find(s=>s.id==='relationship'),i=row.bodyTopics.indexOf('expression');
    assert(i>=0);for(const field of ['bodyTopics','bodyLabels','body'])row[field].splice(i,1);
    cursor=0;await assert.rejects(generate(m.INPUT,()=>{cursor++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),/NATIVE_ADDITIONAL_CHECKPOINT_ROW_DRIFT|QA resume factual mismatch/);
    assert.equal(cursor,0);negatives++;
   }
  }finally{global.fetch=old}
 }
 console.log(JSON.stringify({status:'PASS',actualOrdinaryReports:ordinary,resume,negative:negatives,actualProviderCalls:network,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
