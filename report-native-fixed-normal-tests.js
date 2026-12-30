'use strict';
// Offline actual default unmarked generation, strict ordinary wire decode, old
// original quality gate, canonical adapter, post-gate, checkpoint/resume.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),{spawn}=require('node:child_process');
const {generate}=require('./report-server-contract'),writer=require('./report-generation-request'),wire=require('./report-wire'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),audit=require('./report-instruction-audit');
const original=require('./qa-authored-money-full-rehearsal'),native=require('./report-native-fixed-reader');
const actualAdapt=native.adapt;
const {Q1,Q2}=require('./report-money-spending-reader-v2');
const strip=x=>Array.isArray(x)?x.map(strip):!x||typeof x!=='object'?x:Object.fromEntries(Object.entries(x).filter(([k,v])=>!['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum','pattern','format'].includes(k)&&!(k==='title'&&typeof v==='string')).map(([k,v])=>[k,strip(v)]));
const expectedPaths=['career.teamwork','relationship.closeness'];
function rawDecode(q){
 const compiled=writer.compile(q);audit.assertTransport(q,compiled);
 const strict=writer.schema(q,wire.schemaFor(q,strip(require('./report-schema.json'))));preflight.assert(q,compiled,strict);
 return decoder.decode(original.responseFor(compiled,strict,'all-dimensions'),q);
}
async function run(reverse,mode='native',resume=[]){
 const input={...original.INPUT,readerDecision:reverse?Q2:Q1},requests=[],checkpoints=[],adapterCalls=[],changes=[];
 let network=0;
 const previousFetch=global.fetch,previousWarn=console.warn,previousError=console.error;const logs=[];
 global.fetch=()=>{network++;throw Error('UNEXPECTED_NETWORK')};
 console.warn=(...args)=>logs.push(args[0]);console.error=(...args)=>logs.push(args[0]);
 native.adapt=(q,r)=>{
  adapterCalls.push(q.requestedSections.slice());
  if(mode==='legacy')return {result:r,changed:[]};
  const x=actualAdapt(q,r); changes.push(...x.changed);
  if(mode==='bad-candidate'&&x.changed.length){
   const copy=structuredClone(x.result);
   copy.sections.find(s=>['career','relationship'].includes(s.id)).body[0]+=' 漢字';
   return {result:copy,changed:x.changed};
  }
  return x;
 };
 try{
  const result=await generate(input,async q=>{
   assert.deepEqual(Object.keys(q).filter(k=>/^qa.*Preview$/.test(k)),[]);
   const decoded=rawDecode(q);
   requests.push({q:structuredClone(q),decoded:structuredClone(decoded)});
   if(mode==='bad-original'&&q.requestedSections.includes('career')){
    const broken=structuredClone(decoded);broken.sections.find(s=>s.id==='career').body[0]+=' 漢字';
    return broken;
   }
   return decoded;
  },()=>{},b=>checkpoints.push(structuredClone(b)),resume,{paidWholeNatalContext:true,enforceBuyerRoute:true});
  return {result,requests,checkpoints,adapterCalls,changes,logs,network,input};
 }catch(error){if(mode!=='bad-original')throw error;return {error,requests,checkpoints,adapterCalls,changes,logs,network,input};}
 finally{native.adapt=actualAdapt;global.fetch=previousFetch;console.warn=previousWarn;console.error=previousError;}
}
async function reopen(results){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fixed-native-reopen-')),token='c'.repeat(64),store=require('./report-job-store').create(dir),{digest}=require('./report-job-access');
 const ids=results.map(result=>{const id=crypto.randomUUID();store.save(id,{status:'ready',result,createdAt:Date.now(),startedAt:Date.now(),accessHash:digest(token)});return id;});
 const probe=http.createServer();let child;
 try{
  await new Promise((resolve,reject)=>{probe.once('error',reject);probe.listen(0,'127.0.0.1',resolve)});
  const port=probe.address().port;await new Promise(r=>probe.close(r));
  child=spawn(process.execPath,['server.js'],{env:{PATH:process.env.PATH,HOME:os.tmpdir(),NODE_ENV:'test',RENDER:'false',PORT:String(port),REPORT_STORAGE_DIR:dir,REPORT_MODEL_URL:'http://127.0.0.1:1/never-use',REPORT_MODEL:'offline-mock-reopen'},stdio:'ignore'});
  const base='http://127.0.0.1:'+port;
  for(let i=0;i<80;i++){try{if((await fetch(base+'/api/health')).ok)break}catch{}if(i===79)throw Error('local owner server unavailable');await new Promise(r=>setTimeout(r,30))}
  for(const [i,id] of ids.entries()){
   const url=base+'/api/report-status?id='+id;
   assert.equal((await fetch(url,{headers:{'x-report-access-token':'d'.repeat(64)}})).status,403);
   const response=await fetch(url,{headers:{'x-report-access-token':token}});
   assert.equal(response.status,200);const reopened=await response.json();assert.deepEqual(reopened.report,results[i].report);assert.equal(reopened.customerSaleApproved,false);
  }
 }finally{if(child){child.kill();if(child.exitCode===null&&child.signalCode===null)await new Promise(r=>child.once('exit',r));}fs.rmSync(dir,{recursive:true,force:true});}
}
if(require.main===module)(async()=>{
 assert.equal(process.env.NODE_ENV,'test');
 assert(!Object.keys(process.env).some(k=>/^RENDER(?:_|$)|^(?:OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL)(?:_|$)/.test(k)));
 for(const reverse of [false,true]){
  const legacy=await run(reverse,'legacy'),updated=await run(reverse);
  const {result,requests,checkpoints,changes}=updated;
  assert.equal(result.status,'ready');assert.equal(legacy.result.status,'ready');
  assert.deepEqual(changes,expectedPaths);assert.equal(requests.length,6);assert.equal(checkpoints.length,5);assert.equal(updated.network,0);
  assert.deepEqual(requests[0].q,legacy.requests[0].q,'first full prompt unchanged');
  assert.deepEqual(result.report.meta.deliveryContract,legacy.result.report.meta.deliveryContract);assert.equal(result.report.meta.deliveryContract.saleApproved,false);
  // Native relationship row now enables the independently proven recap;
  // the legacy adapter baseline must not gain it. Only these two final
  // fields may differ; all other final fields, QA and coverage are equal.
  const oldSummary=legacy.requests.find(x=>x.q.stage==='synthesis').q,newSummary=requests.find(x=>x.q.stage==='synthesis').q;
  assert.equal(writer.compile(oldSummary).task.sourceOwnedBuyerSynthesis.recap,undefined);
  const recap=writer.compile(newSummary).task.sourceOwnedBuyerSynthesis.recap;
  assert(recap);assert.equal(recap.additionalPaidTopic,false);assert.equal(recap.independentPaidValueApproved,false);assert.equal(recap.saleApproved,false);
  const exact={strengths:['새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다.'],watchouts:['함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.']};
  const restoredFinal=structuredClone(result.report.finalJudgment);
  for(const field of ['strengths','watchouts']){
   assert.deepEqual(recap[field],exact[field]);assert.deepEqual(restoredFinal[field],exact[field]);
   assert.notDeepEqual(restoredFinal[field],legacy.result.report.finalJudgment[field]);
   restoredFinal[field]=structuredClone(legacy.result.report.finalJudgment[field]);
  }
  assert.deepEqual(restoredFinal,legacy.result.report.finalJudgment);assert.deepEqual(result.qa,legacy.result.qa);assert.deepEqual(result.coverage,legacy.result.coverage);
  const oldSections=structuredClone(legacy.result.report.sections),expectedCheckpoints=structuredClone(legacy.checkpoints);
  for(const key of expectedPaths){
   const [id,topic]=key.split('.'),idx=requests.findIndex(x=>x.q.requestedSections.includes(id));
   const r=legacy.requests[idx],old=oldSections.find(s=>s.id===id);
   const proof=writer.compile(r.q).task.chapters[id].topics[topic];
   const readerFirst=require('./report-native-fixed-reader-first');
   const candidate=(id==='career'?readerFirst.buildTeamwork:readerFirst.buildCloseness)(r.q.facts,proof,writer.compile(r.q).source);
   const actual=result.report.sections.find(s=>s.id===id),i=actual.bodyTopics.indexOf(topic);
   assert.notEqual(old.body[i],actual.body[i]);
   assert.equal(actual.body[i],candidate.text);assert.equal(actual.bodyLabels[i],candidate.label);
   for(const dest of [old,expectedCheckpoints.flatMap(p=>p.sections).find(s=>s.id===id)]){
    for(const field of ['body','bodyLabels','evidence'])dest[field][i]=actual[field][i];
   }
   const next=requests[idx+1].q;
   if(next.stage==='body')assert.equal(next.priorSections.find(s=>s.id===id).topicConclusions[i],candidate.text);
  }
  assert.deepEqual(result.report.sections,oldSections);assert.deepEqual(checkpoints,expectedCheckpoints);
  const resumed=await run(reverse,'native',checkpoints.slice(0,4));
  assert.equal(resumed.requests.length,2);assert.equal(resumed.checkpoints.length,1);assert.deepEqual(resumed.result,result);assert.equal(resumed.network,0);
  const failed=await run(reverse,'bad-original');
  assert(failed.error);assert.equal(failed.requests.length,3);assert.equal(failed.checkpoints.length,2);
  assert(!failed.adapterCalls.some(ids=>ids.includes('career')),'bad original must fail before adapter');
  const fallback=await run(reverse,'bad-candidate');
  const fallbackResult=structuredClone(fallback.result),fallbackCP=structuredClone(fallback.checkpoints);
  assert.deepEqual(fallbackResult.qa.nativeReaderAdaptation,{status:'hold',chapters:['career','relationship']});delete fallbackResult.qa.nativeReaderAdaptation;
  assert.deepEqual(fallbackCP[2].nativeReaderAdaptation,{status:'hold',chapters:['career']});delete fallbackCP[2].nativeReaderAdaptation;
  assert.deepEqual(fallbackCP[3].nativeReaderAdaptation,{status:'hold',chapters:['relationship']});delete fallbackCP[3].nativeReaderAdaptation;
  assert.deepEqual(fallbackResult,legacy.result);assert.deepEqual(fallbackCP,legacy.checkpoints);
  const resumedHold=await run(reverse,'native',fallback.checkpoints.slice(0,4));assert.deepEqual(resumedHold.result,fallback.result);
  assert(fallback.logs.some(x=>/native|NATIVE/i.test(x)),'fallback diagnostic missing');
  if(!reverse)await reopen([legacy.result,result]);
 }
 console.log(JSON.stringify({ordinaryReports:4,questionOrders:2,originalFailures:2,postGateFallbacks:2,resumed:2,reopened:2,exactFields:true,actualModelCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});

module.exports={run,reopen};
