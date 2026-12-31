'use strict';
// Optional durable storage for paid report jobs. Requires a persistent mounted volume.
const fs=require('node:fs'),path=require('node:path');
function create(dir){
 if(!dir)return {enabled:false,save(){},load(){return null},saveRequest(){},loadRequest(){return null},saveCheckpoint(){},loadCheckpoint(){return null},startProviderCall(){},saveProviderResponse(){},loadProviderCall(){return null},providerUsageSummary(){return {attemptedCalls:0,receivedCalls:0,usageRecordedCalls:0,unknownUsageCalls:0,inputTokens:0,outputTokens:0,complete:false}}};
 fs.mkdirSync(dir,{recursive:true,mode:0o700});
 const valid=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
 const file=id=>path.join(dir,id+'.json');
 const validRequest=id=>typeof id==='string'&&/^[a-zA-Z0-9-]{16,100}$/.test(id);
 const requestFile=id=>path.join(dir,'request-'+id+'.json');
 const checkpointFile=id=>path.join(dir,'checkpoint-'+id+'.json');
 const validNumber=n=>Number.isInteger(n)&&n>=1&&n<=7;
 const providerFile=(id,n)=>path.join(dir,'provider-'+id+'-'+String(n).padStart(2,'0')+'.json');
 function readFile(name){try{return JSON.parse(fs.readFileSync(name,'utf8'))}
  catch(e){if(e.code==='ENOENT')return null;throw e}}
 function fsyncDirectory(){const fd=fs.openSync(dir,'r');try{fs.fsyncSync(fd)}finally{fs.closeSync(fd)}}
 function atomicSave(dest,data){const tmp=dest+'.'+require('node:crypto').randomUUID()+'.tmp';try{const fd=fs.openSync(tmp,'wx',0o600);try{fs.writeFileSync(fd,JSON.stringify(data));fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
 fs.renameSync(tmp,dest);fsyncDirectory()}finally{try{fs.unlinkSync(tmp)}catch(e){if(e.code!=='ENOENT')throw e}}}
 return {
  enabled:true,
  save(id,job){
   if(!valid(id))throw Error('invalid report job id');
   atomicSave(file(id),job);
  },
  load(id){
   if(!valid(id))return null;
   try{return JSON.parse(fs.readFileSync(file(id),'utf8'))}
   catch(e){if(e.code==='ENOENT')return null;throw e}
  },
  // Owner checkout status distinguishes a truly absent file from malformed
  // content (including JSON null). Legacy result readers stay unchanged.
  loadForOwnerStatus(id){
   if(!valid(id))throw Error('invalid report job id');
   return require('./report-owner-status-record').readOwnerStatusRecord(file(id));
  },
  saveRequest(id,record){if(!validRequest(id)||!valid(record?.id)||!/^[a-f0-9]{64}$/.test(record?.fingerprint||''))throw Error('invalid request record');atomicSave(requestFile(id),record)},
  loadRequest(id){if(!validRequest(id))return null;try{return JSON.parse(fs.readFileSync(requestFile(id),'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}},
  // Persist ONLY batches the full report generator already validated.
  // Atomic update; no checkpoint can skip or rewrite an earlier paid batch.
  saveCheckpoint(id,record){
   if(!valid(id)||!record||!/^[a-f0-9]{64}$/.test(record.identity||'')||
      !Array.isArray(record.batches)||record.batches.length<1||record.batches.length>6)
    throw Error('invalid validated report checkpoint');
   const batches=record.batches;
   let total=0;const seen=new Set();
   for(const batch of batches){
    if(!Array.isArray(batch?.ids)||!batch.ids.length||!Array.isArray(batch.sections)||
       batch.ids.length!==batch.sections.length||
       JSON.stringify(batch.ids)!==JSON.stringify(batch.sections.map(s=>s?.id)))
     throw Error('invalid validated checkpoint chapter scope');
    for(const name of batch.ids){if(typeof name!=='string'||seen.has(name))throw Error('invalid checkpoint duplicate chapter');seen.add(name)}
    total+=batch.ids.length;
    if(batch.completedSections!==total)throw Error('invalid validated checkpoint count');
   }
   const existing=this.loadCheckpoint(id);
   if(existing){
    if(Object.hasOwn(existing,'jobId')&&existing.jobId!==id)throw Error('validated checkpoint job binding mismatch');
    if(existing.identity!==record.identity||batches.length!==existing.batches.length+1||
       JSON.stringify(batches.slice(0,-1))!==JSON.stringify(existing.batches))
     throw Error('validated checkpoint overwrite, gap or contract mismatch');
   }else if(batches.length!==1)throw Error('validated checkpoint cannot skip initial batch');
   // Stamp new durable records with their intrinsic job ID. An append to
   // a legacy unstamped checkpoint must never retroactively attest its
   // earlier batches; preserve absence for historical replay compatibility.
   atomicSave(checkpointFile(id),{...(!existing||existing.jobId===id?{jobId:id}:{}),identity:record.identity,batches});
  },
  loadCheckpoint(id){return valid(id)?readFile(checkpointFile(id)):null},
  // Customer interruption notices need a count only, never checkpoint
  // prose. Do not follow unsafe entries or trust a copied legacy checkpoint
  // without matching, job-scoped durable body-call metadata.
  checkpointCountForOwnerStatus(id){
   const unavailable=()=>({validatedBatches:0,checkpointCountStatus:'unavailable'});
   if(!valid(id))return unavailable();
   const readSafe=require('./report-owner-status-record').readOwnerStatusRecord;
   try{
    const record=readSafe(checkpointFile(id));
    if(record===null)return {validatedBatches:0,checkpointCountStatus:'absent'};
    const {identity,batches}=record;
    if(record.jobId!==id)return unavailable();
    if(typeof identity!=='string'||!/^[a-f0-9]{64}$/.test(identity)||
     !Array.isArray(batches)||batches.length<1||batches.length>6)return unavailable();
    let total=0;const seen=new Set();
    for(let i=0;i<batches.length;i++){
     const batch=batches[i];
     if(!Array.isArray(batch?.ids)||!batch.ids.length||!Array.isArray(batch.sections)||
       batch.ids.length!==batch.sections.length||
       JSON.stringify(batch.ids)!==JSON.stringify(batch.sections.map(s=>s?.id)))return unavailable();
     for(const name of batch.ids){
      if(typeof name!=='string'||!name.length||seen.has(name))return unavailable();
      seen.add(name);
     }
     total+=batch.ids.length;
     if(batch.completedSections!==total)return unavailable();
     // Match each locally accepted batch to its own prior received body-call
     // metadata, not to user input, arbitrary filename or another job's
     // saved response. Private provider prose is never returned.
     const receipt=readSafe(providerFile(id,i+1));
     if(!receipt||receipt.jobId!==id||receipt.number!==i+1||receipt.stage!=='body'||receipt.state!=='received'||
       receipt.identity!==identity||JSON.stringify(receipt.requestedSections)!==JSON.stringify(batch.ids))return unavailable();
    }
    return {validatedBatches:batches.length,checkpointCountStatus:'verified-local-record'};
   }catch{return unavailable()}
  },
  // The start marker is DURABLE before the actual request is made.
  // Recovery must never infer that a started call is safe to repeat.
  startProviderCall(id,n,{stage,requestedSections,identity}){
   if(!valid(id)||!validNumber(n)||!['body','synthesis'].includes(stage)||
      !Array.isArray(requestedSections)||!/^[a-f0-9]{64}$/.test(identity||''))
    throw Error('invalid provider call marker');
   if(n>1){
    const prior=this.loadProviderCall(id,n-1);
    if(!prior)throw Error('missing prior provider attempt');
    if(Object.hasOwn(prior,'jobId')&&prior.jobId!==id)throw Error('prior provider call job binding mismatch');
   }
   const fd=fs.openSync(providerFile(id,n),'wx',0o600);
   try{fs.writeFileSync(fd,JSON.stringify({jobId:id,number:n,stage,requestedSections,identity,
      state:'started',startedAt:new Date().toISOString()}));fs.fsyncSync(fd)}
   finally{fs.closeSync(fd)}
   fsyncDirectory();
  },
  // Private received output is committed synchronously before the decoder
  // can throw. These bytes must never be returned from public report APIs.
  // Keep private billed-token receipts next to each response. The metadata
  // has no original prose or user fields and may be missing on failures.
  // Never treat a started call as a confirmed zero-cost attempt.
  saveProviderResponse(id,n,response,metadata=null){
   if(!valid(id)||!validNumber(n)||!response||typeof response!=='object')
    throw Error('invalid provider response');
   const previous=this.loadProviderCall(id,n);
   if(!previous||previous.state!=='started')throw Error('cannot overwrite provider output');
   if(Object.hasOwn(previous,'jobId')&&previous.jobId!==id)throw Error('provider call job binding mismatch');
   const rawUsage=metadata?.usage||response.usage||null;
   const count=value=>Number.isSafeInteger(value)&&value>=0?value:null;
   const inputTokens=count(rawUsage?.input_tokens);
   const outputTokens=count(rawUsage?.output_tokens);
   const cachedTokens=count(rawUsage?.input_tokens_details?.cached_tokens);
   const receipt=inputTokens!==null&&outputTokens!==null?
    {model:typeof metadata?.model==='string'?metadata.model:null,
     inputTokens,outputTokens,cachedInputTokens:cachedTokens}:null;
   atomicSave(providerFile(id,n),{...previous,state:'received',
    receivedAt:new Date().toISOString(),response,receipt});
  },
  loadProviderCall(id,n){return valid(id)&&validNumber(n)?readFile(providerFile(id,n)):null},
  // Operator-only aggregation; never expose this or raw provider files via
  // customer API. Unknown attempts remain UNKNOWN, never a $0 receipt.
  providerUsageSummary(id){
   if(!valid(id))throw Error('invalid report job id');
   const summary={attemptedCalls:0,receivedCalls:0,usageRecordedCalls:0,
    unknownUsageCalls:0,inputTokens:0,outputTokens:0,cachedInputTokens:0,
    cachedUsageCalls:0,complete:false};
   for(let n=1;n<=7;n++){
    const call=this.loadProviderCall(id,n);
    if(!call)continue;
    summary.attemptedCalls++;
    if(call.state==='received')summary.receivedCalls++;
    const receipt=call.receipt;
    if(!receipt||!Number.isSafeInteger(receipt.inputTokens)||
       !Number.isSafeInteger(receipt.outputTokens)){
     summary.unknownUsageCalls++;
     continue;
    }
    summary.usageRecordedCalls++;
    summary.inputTokens+=receipt.inputTokens;
    summary.outputTokens+=receipt.outputTokens;
    if(receipt.cachedInputTokens!==null&&
       Number.isSafeInteger(receipt.cachedInputTokens)){
     summary.cachedInputTokens+=receipt.cachedInputTokens;
     summary.cachedUsageCalls++;
    }
   }
   summary.complete=summary.attemptedCalls>0&&
    summary.unknownUsageCalls===0&&
    summary.usageRecordedCalls===summary.attemptedCalls;
   return summary;
  }
  
 };
}
module.exports={create};
