'use strict';
// Actual normal mocked full reports establish native current rows. Replaying
// only accepted bodies in the server proves fresh/restored gates without a
// provider. Sole stress is exercised with same chart and no entered MBTI.
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract'),W=require('./report-generation-request');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true},FLAG='paidNativeStressReader';
(async()=>{
 let actual=0,resume=0,negative=0,network=0,heads=0,stress=0,legacy=0,reads=0,unexpected=0;
 const poison=new Proxy({},{get(){reads++;throw Error('unexpected input')}});
 for(const opt of [{[FLAG]:true},{[FLAG]:false},{[FLAG]:undefined},Object.create({[FLAG]:true}),Object.defineProperty({},FLAG,{get(){throw Error('unexpected getter')}})]){
  await assert.rejects(generate(poison,()=>{unexpected++},()=>{unexpected++},()=>{unexpected++},poison,opt),/NATIVE_STRESS_WRITER_NOT_GENERATION_OPTION/);negative++;
 }
 assert.equal(reads,0);assert.equal(unexpected,0);
 for(const [name,reverse] of [['money',false],['money00',false],['money64',false],['money90',false],['money94entp',false],['work62',false],['stress86',false],['stress86',true]]){
  const m=require('./qa-authored-'+name+'-full-rehearsal'),r=await m.rehearse('authored',reverse),input=reverse?m.REVERSE_INPUT:m.INPUT;
  assert.equal(r.result.status,'ready');assert.equal(r.actualModelCalls,0);actual++;
  const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
  try{
   let cursor=0,saved=0,header=null,stressCount=0;
   await assert.rejects(generate(input,p=>{
    if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS');
    const batch=r.checkpoints[cursor++];assert.deepEqual(p.requestedSections,batch.ids);
    const c=W.compile(p),h=c.task.chapters.mbti_contradiction?.sourceOwnedNativeMbtiHeader;
    if(h){
     assert.equal(p.paidNativeMbtiComparisonReader,true);assert.equal(p.paidNativeMbtiDifferenceOmission,true);assert.deepEqual(p.requestedSections,['mbti_contradiction']);
     const s=batch.sections.find(x=>x.id==='mbti_contradiction');assert.equal(s.title,h.title);assert.equal(s.keyJudgment,h.keyJudgment);header=structuredClone(h);heads++;
    }
    if(p[FLAG]===true){
     assert.equal(name,'stress86');assert.deepEqual(p.requestedSections,['mbti_contradiction','stress']);stressCount++;stress++;
     const s=batch.sections.find(x=>x.id==='stress');assert.deepEqual(s.bodyTopics,['trigger','response']);require('./report-native-stress-reader').assertRows(p,c,batch.sections);
    }
    return {sections:structuredClone(batch.sections)};
   },()=>{},()=>{saved++},[],opts),/EXPECTED_SYNTHESIS/);
   assert.equal(cursor,saved);
   if(name==='stress86'){assert.equal(stressCount,1);assert.equal(header,null);}else{assert.equal(stressCount,0);}
   cursor=0;await assert.rejects(generate(input,p=>{cursor++;assert.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},r.checkpoints,opts),/EXPECTED_SYNTHESIS/);assert.equal(cursor,1);resume++;
   const rejectMutation=async(id,edit,pattern)=>{
    const cp=structuredClone(r.checkpoints),row=cp.flatMap(b=>b.sections).find(s=>s.id===id);edit(row);cursor=0;
    await assert.rejects(generate(input,()=>{cursor++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),pattern);assert.equal(cursor,0);negative++;
    cursor=0;saved=0;
    await assert.rejects(generate(input,p=>{
     assert.equal(p.stage,'body');const batch=structuredClone(r.checkpoints[cursor++]),row=batch.sections.find(s=>s.id===id);if(row)edit(row);return {sections:batch.sections};
    },()=>{},()=>{saved++},[],opts),pattern);
    assert.equal(saved,cursor-1);negative++;
   };
   if(header){
    const pattern=/NATIVE_MBTI_HEADER.*(?:DRIFT|SCOPE)|QA resume factual mismatch|factually inconsistent report data/;
    for(const edit of [s=>s.title+=' 다른 제목',s=>s.keyJudgment+=' 다른 판단',s=>{s.title=header.priorHeader.title;s.keyJudgment=header.priorHeader.keyJudgment;}])await rejectMutation('mbti_contradiction',edit,pattern);
   }
   if(name==='stress86'){
    const pattern=/NATIVE_STRESS_(ROW|BASIS)_DRIFT|QA resume factual mismatch|invalid report structure|factually inconsistent report data/;
    for(const topic of ['trigger','response'])for(const edit of [
     s=>s.body[s.bodyTopics.indexOf(topic)]+=' 다른 문장',
     s=>s.bodyLabels[s.bodyTopics.indexOf(topic)]+=' 다른 제목',
     s=>{const i=s.evidence.findIndex(e=>e.startsWith(topic+': '));s.evidence[i]+=' 다른 근거';},
     s=>s.evidence.push(s.evidence.find(e=>e.startsWith(topic+': '))),
     s=>{const i=s.bodyTopics.indexOf(topic);for(const k of ['bodyTopics','body','bodyLabels'])s[k].splice(i,1);},
     s=>{const i=s.evidence.findIndex(e=>e.startsWith(topic+': ')),pieces=s.evidence[i].split(' / 해석: '),a=pieces[0].slice(topic.length+2).split('; ');assert.equal(a.length,2);s.evidence[i]=topic+': '+a.reverse().join('; ')+' / 해석: '+pieces[1];}
    ])await rejectMutation('stress',edit,pattern);
    // Same actual chart and buyer question without MBTI selects a sole
    // stress body. Reuse exact accepted chart-only core/stress rows and
    // stop after this body; this is not a completed no-MBTI manuscript.
    if(!reverse){
     const unknown={...input,mbti:'모름'},core=r.checkpoints[0].sections[0],s=r.checkpoints.flatMap(b=>b.sections).find(x=>x.id==='stress');
     let subset=[],calls=0;
     await assert.rejects(generate(unknown,p=>{
      calls++;
      if(calls===1){assert.deepEqual(p.requestedSections,['saju_core']);assert(!Object.hasOwn(p,FLAG));return {sections:[structuredClone(core)]};}
      if(calls===2){assert.deepEqual(p.requestedSections,['stress']);assert.equal(p[FLAG],true);require('./report-native-stress-reader').assertRows(p,W.compile(p),[s]);return {sections:[structuredClone(s)]};}
      throw Error('EXPECTED_AFTER_SOLE_STRESS');
     },()=>{},b=>subset.push(structuredClone(b)),[],opts),/EXPECTED_AFTER_SOLE_STRESS/);
     assert.equal(calls,3);assert.equal(subset.length,2);stress++;
     calls=0;await assert.rejects(generate(unknown,p=>{calls++;assert(!p.requestedSections.includes('stress'));throw Error('EXPECTED_AFTER_SOLE_STRESS')},()=>{},()=>{},subset,opts),/EXPECTED_AFTER_SOLE_STRESS/);assert.equal(calls,1);
    }
   }
  }finally{global.fetch=oldFetch;}
 }
 // Pressure is an isolated non-enforced diagnostic, not an ordinary sale.
 const p=require('./qa-authored-pressure-full-rehearsal'),r=await p.rehearse();assert.equal(r.result.status,'ready');
 const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
 try{
  let cursor=0;
  await assert.rejects(generate(p.INPUT,q=>{
   if(q.stage==='synthesis')throw Error('EXPECTED_LEGACY');
   assert(!Object.hasOwn(q,FLAG));assert(!W.compile(q).task.chapters.mbti_contradiction?.sourceOwnedNativeMbtiHeader);
   return {sections:structuredClone(r.checkpoints[cursor++].sections)};
  },()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:false}),/EXPECTED_LEGACY/);legacy++;
 }finally{global.fetch=oldFetch;}
 assert.equal(heads,6);assert.equal(stress,3);assert.equal(network,0);
 console.log(JSON.stringify({status:'PASS',actualOrdinaryReports:actual,resume,mbtiHeaderRows:heads,stressScopes:stress,negative,legacy,actualProviderCalls:network,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
