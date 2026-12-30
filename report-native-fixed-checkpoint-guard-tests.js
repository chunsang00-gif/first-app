'use strict';
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract'),{run}=require('./qa-normal-spending-summary-rehearsal'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true};
(async()=>{
 let negatives=0,resume=0,validHold=0,network=0;
 for(const reverse of [false,true]){
  const r=await run(reverse,'both');assert.equal(r.result.status,'ready');
  const same=await run(reverse,'both',r.checkpoints);assert.equal(same.requests.length,1);assert.deepEqual(same.result,r.result);resume++;
  const packet=F.build(r.input),plan=G.preflight(packet);
  const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
  try{
   for(const [id,topic,key] of [['career','teamwork','sourceOwnedTeamworkHandover'],['relationship','closeness','sourceOwnedClosenessTriad']]){
    const cp0=r.checkpoints.find(b=>b.sections.some(s=>s.id===id));assert(cp0);
    const c=W.compile({stage:'body',facts:packet,requestedSections:cp0.ids,analysisGuidance:{...G.forRequest(cp0.ids,packet.person.mbti),editorialBlueprint:Object.fromEntries(cp0.ids.map(id=>[id,plan[id]]))}});
    const old=c.task.chapters[id].topics[topic][key];assert(old);
    const evidence=topic+': '+old.sourceRefs.map(ref=>{const x=c.source[ref];return ref+' ('+x.position+' '+x.stem+' '+x.tenGod+')'}).join('; ')+' / 해석: '+old.interpretation+' / 조건: '+old.condition+' / 한계: '+old.limit;
    for(const edit of [
     (s,i)=>s.body[i]+=' 다른 문장',(s,i)=>s.bodyLabels[i]+=' 다른 제목',
     s=>{const i=s.evidence.findIndex(x=>x.startsWith(topic+': '));s.evidence[i]+=' 다른 한계';},
     s=>s.evidence.push(s.evidence.find(x=>x.startsWith(topic+': ')))
    ]){
     const cp=structuredClone(r.checkpoints),s=cp.flatMap(b=>b.sections).find(s=>s.id===id);edit(s,s.bodyTopics.indexOf(topic));
     let calls=0;await assert.rejects(generate(r.input,()=>{calls++;throw Error('unexpected synthesis')},()=>{},()=>{},cp,opts),/NATIVE_FIXED_CHECKPOINT_ROW_DRIFT|QA resume factual mismatch/);assert.equal(calls,0);negatives++;
    }
    const oldCp=structuredClone(r.checkpoints),batch=oldCp.find(b=>b.sections.some(s=>s.id===id)),row=batch.sections.find(s=>s.id===id),i=row.bodyTopics.indexOf(topic);
    row.body[i]=old.text;row.bodyLabels[i]=old.label;row.evidence[row.evidence.findIndex(x=>x.startsWith(topic+': '))]=evidence;
    let calls=0;
    await assert.rejects(generate(r.input,()=>{calls++;throw Error('unexpected synthesis')},()=>{},()=>{},oldCp,opts),/NATIVE_FIXED_CHECKPOINT_ROW_DRIFT/);assert.equal(calls,0);negatives++;
    // Exact original only with a valid explicit HOLD diagnostic. It is
    // never silently promoted or modified; all ordinary QA checks still run.
    batch.nativeReaderAdaptation={status:'hold',chapters:batch.ids.filter(x=>x==='career'||x==='relationship')};
    calls=0;await assert.rejects(generate(r.input,p=>{
     calls++;assert.equal(p.stage,'synthesis');const restored=p.completedReport.sections.find(s=>s.id===id);
     assert.equal(restored.body[i],old.text);assert.equal(restored.bodyLabels[i],old.label);throw Error('EXPECTED_HELD_SYNTHESIS');
    },()=>{},()=>{},oldCp,opts),/EXPECTED_HELD_SYNTHESIS/);
    assert.equal(calls,1);validHold++;
    row.bodyLabels[i]+=' 다른 제목';calls=0;
    await assert.rejects(generate(r.input,()=>{calls++;throw Error('unexpected synthesis')},()=>{},()=>{},oldCp,opts),/NATIVE_FIXED_CHECKPOINT_ROW_DRIFT/);assert.equal(calls,0);negatives++;
   }
  }finally{global.fetch=oldFetch;}
 }
 console.log(JSON.stringify({status:'PASS',resume,validHold,negative:negatives,actualProviderCalls:network,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
