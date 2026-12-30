'use strict';
// Actual ordinary normal full fixtures provide validated current body rows.
// Replay the exact server request and body scope without transport; both fresh
// callback and persisted checkpoint must reject an old or forged header.
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract'),W=require('./report-generation-request'),eq=require('node:util').isDeepStrictEqual;
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true};
const markers=['sourceOwnedNativeChapterHeader','sourceOwnedNativeAnnualHeader'];
(async()=>{
 let ordinary=0,resume=0,negative=0,network=0,career=0,annual=0,fallback=0;
 for(const name of ['money','money00','money64','money90','money94entp','stress86','work62']){
  const m=require('./qa-authored-'+name+'-full-rehearsal'),r=await m.rehearse();assert.equal(r.result.status,'ready');assert.equal(r.actualModelCalls,0);ordinary++;
  const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
  try{
   let cursor=0,saved=0,targets=[];
   await assert.rejects(generate(m.INPUT,p=>{
    if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS_STOP');
    const batch=r.checkpoints[cursor++];assert.deepEqual(p.requestedSections,batch.ids);
    const c=W.compile(p);
    for(const [id,ch] of Object.entries(c.task.chapters)){
     const marker=markers.find(k=>Object.hasOwn(ch,k)),s=batch.sections.find(row=>row.id===id);
     if(!marker){
      if(id==='career'||id.startsWith('year_2027'))fallback++;
      continue;
     }
     const h=ch[marker];assert.equal(s.title,h.title);assert.equal(s.keyJudgment,h.keyJudgment);
     if(marker===markers[0])career++;else annual++;
     targets.push({id,marker,h:structuredClone(h)});
    }
    return {sections:structuredClone(batch.sections)};
   },()=>{},()=>{saved++},[],opts),/EXPECTED_SYNTHESIS_STOP/);
   assert.equal(cursor,r.checkpoints.length);assert.equal(cursor,saved);
   cursor=0;
   await assert.rejects(generate(m.INPUT,p=>{cursor++;assert.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS_STOP')},()=>{},()=>{},r.checkpoints,opts),/EXPECTED_SYNTHESIS_STOP/);
   assert.equal(cursor,1);resume++;
   for(const {id,marker,h} of targets){
    const drift=/NATIVE_(CAREER|ANNUAL)_HEADER.*(?:DRIFT|SCOPE)|NATIVE_FIXED_CHECKPOINT_ROW_DRIFT|QA resume factual mismatch/;
    const edits=[
     s=>s.title+=' 다른 제목',s=>s.keyJudgment+=' 다른 판단'
    ];
    // Most candidates retain the old title; independently check prior exact
    // title/judgment only when they actually differ from the new header.
    if(h.priorHeader&&(!eq(h.title,h.priorHeader.title)||!eq(h.keyJudgment,h.priorHeader.keyJudgment)))
     edits.push(s=>{s.title=h.priorHeader.title;s.keyJudgment=h.priorHeader.keyJudgment;});
    for(const edit of edits){
     const cp=structuredClone(r.checkpoints),row=cp.flatMap(b=>b.sections).find(s=>s.id===id);edit(row);cursor=0;
     await assert.rejects(generate(m.INPUT,()=>{cursor++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),drift);assert.equal(cursor,0);negative++;
     cursor=0;saved=0;
     await assert.rejects(generate(m.INPUT,p=>{
      assert.equal(p.stage,'body');const batch=structuredClone(r.checkpoints[cursor++]),row=batch.sections.find(s=>s.id===id);if(row)edit(row);return {sections:batch.sections};
     },()=>{},()=>{saved++},[],opts),drift);
     assert.equal(saved,cursor-1);negative++;
    }
   }
  }finally{global.fetch=oldFetch;}
 }
 assert(career>0);assert(annual>0);assert(fallback>0);
 console.log(JSON.stringify({status:'PASS',actualOrdinaryReports:ordinary,resume,career,annual,fallback,negative,actualProviderCalls:network,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
