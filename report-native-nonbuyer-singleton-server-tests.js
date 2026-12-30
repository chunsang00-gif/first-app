'use strict';
// Ordinary normal mocked full reports prove source-owned current rows;
// actual fresh callback and restore reject any retained-row mutation.
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract'),W=require('./report-generation-request');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true},A='paidNativeNonbuyerMoneyReader',B='paidNativeRelationshipSingletonReader';
(async()=>{
 let negative=0,resume=0,actual=0,network=0,reads=0,callbacks=0,omitted=0,legacy=0;
 const poison=new Proxy({},{get(){reads++;throw Error('unexpected input')}});
 for(const flag of [A,B])for(const options of [{[flag]:true},{[flag]:false},{[flag]:undefined},Object.create({[flag]:true}),Object.defineProperty({},flag,{get(){throw Error('unexpected getter')}})]){
  await assert.rejects(generate(poison,()=>{callbacks++},()=>{callbacks++},()=>{callbacks++},poison,options),/NATIVE_(NONBUYER_MONEY|RELATIONSHIP_SINGLETON)_WRITER_NOT_GENERATION_OPTION/);negative++;
 }
 assert.equal(reads,0);assert.equal(callbacks,0);
 for(const [name,reverse,targets] of [
  ['money00',false,[['relationship','closeness'],['relationship','coordination']]],
  ['stress86',false,[['money','spending'],['relationship','closeness']]],
  ['stress86',true,[['money','spending'],['relationship','closeness']]],
  ['work62',false,[['money','spending'],['money','risk'],['relationship','closeness']]]
 ]){
  const m=require('./qa-authored-'+name+'-full-rehearsal'),r=await m.rehearse('authored',reverse),input=reverse?m.REVERSE_INPUT:m.INPUT;
  assert.equal(r.result.status,'ready');assert.equal(r.actualModelCalls,0);actual++;
  const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
  try{
   let cursor=0,saved=0,frames=[];
   await assert.rejects(generate(input,p=>{
    if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS');
    const batch=r.checkpoints[cursor++];assert.deepEqual(p.requestedSections,batch.ids);
    const c=W.compile(p);
    if(p[A]){assert.deepEqual(p.requestedSections,['money','career']);assert(!Object.hasOwn(p,'paidNativeBuyerSpending'));require('./report-native-nonbuyer-money-reader').assertRows(p,c,batch.sections);frames.push(A);}
    if(p[B]){assert.deepEqual(p.requestedSections,['relationship']);assert(!Object.hasOwn(p,'paidNativeRelationshipPairReader'));require('./report-native-relationship-singleton-reader').assertRows(p,c,batch.sections);frames.push(B);}
    return {sections:structuredClone(batch.sections)};
   },()=>{},()=>{saved++},[],opts),/EXPECTED_SYNTHESIS/);
   assert.equal(cursor,saved);assert.deepEqual(frames,name==='money00'?[B]:[A,B]);
   cursor=0;await assert.rejects(generate(input,p=>{cursor++;assert.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},r.checkpoints,opts),/EXPECTED_SYNTHESIS/);assert.equal(cursor,1);resume++;
   const pattern=/NATIVE_(NONBUYER|STORAGE|RELATIONSHIP_SINGLETON).*?(?:DRIFT|MISMATCH|PROOF|ROW|BASIS|HEADER|STALE|OMITTED)|QA resume factual mismatch|invalid report structure|factually inconsistent report data/;
   const rejectMutation=async(id,edit)=>{
    const cp=structuredClone(r.checkpoints),row=cp.flatMap(b=>b.sections).find(s=>s.id===id);edit(row);cursor=0;
    await assert.rejects(generate(input,()=>{cursor++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),pattern);assert.equal(cursor,0);negative++;
    cursor=0;saved=0;
    await assert.rejects(generate(input,p=>{
     assert.equal(p.stage,'body');const batch=structuredClone(r.checkpoints[cursor++]),row=batch.sections.find(s=>s.id===id);if(row)edit(row);return {sections:batch.sections};
    },()=>{},()=>{saved++},[],opts),pattern);
    assert.equal(saved,cursor-1);negative++;
   };
   for(const [id,topic] of targets){
    const section=r.checkpoints.flatMap(b=>b.sections).find(s=>s.id===id);assert(section.bodyTopics.includes(topic),name+' '+topic);
    for(const edit of [
     s=>s.body[s.bodyTopics.indexOf(topic)]+=' 다른 문장',
     s=>s.bodyLabels[s.bodyTopics.indexOf(topic)]+=' 다른 제목',
     s=>{const i=s.evidence.findIndex(e=>e.startsWith(topic+': '));s.evidence[i]+=' 다른 근거';},
     s=>s.evidence.push(s.evidence.find(e=>e.startsWith(topic+': '))),
     s=>{const i=s.bodyTopics.indexOf(topic);for(const k of ['bodyTopics','body','bodyLabels'])s[k].splice(i,1);}
    ])await rejectMutation(id,edit);
    if(topic==='spending'){
     // The same two refs in the opposite order are not the same author proof.
     await rejectMutation(id,s=>{const i=s.evidence.findIndex(e=>e.startsWith(topic+': ')),pieces=s.evidence[i].split(' / 해석: '),a=pieces[0].slice(topic.length+2).split('; ');assert.equal(a.length,2);s.evidence[i]=topic+': '+a.reverse().join('; ')+' / 해석: '+pieces[1];});
    }
    if(topic==='closeness')for(const edit of [s=>s.title+=' 다른 제목',s=>s.keyJudgment+=' 다른 판단'])await rejectMutation(id,edit);
    if(topic!=='closeness'){
     // Optional null preserves exact plan and removes both prose and basis.
     // Stop immediately at next body/synthesis boundary; no completed report
     // is claimed on this intentionally shorter selected fixture.
     const index=r.checkpoints.findIndex(b=>b.sections.some(s=>s.id===id)),cp=structuredClone(r.checkpoints.slice(0,index+1)),row=cp.at(-1).sections.find(s=>s.id===id),i=row.bodyTopics.indexOf(topic);
     for(const k of ['bodyTopics','body','bodyLabels'])row[k].splice(i,1);row.evidence=row.evidence.filter(e=>!e.startsWith(topic+': '));
     cursor=0;await assert.rejects(generate(input,p=>{cursor++;assert(!p.requestedSections.includes(id));throw Error('EXPECTED_OPTIONAL_NULL_STOP')},()=>{},()=>{},cp,opts),/EXPECTED_OPTIONAL_NULL_STOP/);assert.equal(cursor,1);omitted++;
    }
   }
  }finally{global.fetch=oldFetch;}
 }
 // Pressure diagnostic and ordinary money buyer remain outside A/B scope.
 for(const name of ['money','pressure']){
  const m=require('./qa-authored-'+name+'-full-rehearsal'),r=await m.rehearse();assert.equal(r.result.status,'ready');let cursor=0;
  const old=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
  try{await assert.rejects(generate(m.INPUT,q=>{if(q.stage==='synthesis')throw Error('EXPECTED_LEGACY');assert(!Object.hasOwn(q,A));assert(!Object.hasOwn(q,B));return {sections:structuredClone(r.checkpoints[cursor++].sections)}},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:name==='money'}),/EXPECTED_LEGACY/);legacy++;}
  finally{global.fetch=old;}
 }
 assert.equal(network,0);console.log(JSON.stringify({status:'PASS',actualOrdinaryReports:actual,resume,negative,optionalNullControls:omitted,legacy,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
