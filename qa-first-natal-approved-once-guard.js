'use strict';
// Local guard only. There is no CLI sending path, provider client, key lookup,
// workflow, or approval file in this module. A separately authorized caller
// must provide the reviewed transport and durable single-host journal.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const MODEL='gpt-6-luna';
const SHA='445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039';
const APPROVED_COMMIT='4956eb82946ce0d9a4d0af077d1311e0be5adb32';
const REQUEST_URL='https://api.openai.com/v1/responses';
const hash=body=>createHash('sha256').update(body).digest('hex');
function verifyEnvelope(body,approval){
 assert.equal(typeof body,'string');
 assert.equal(hash(body),SHA,'request bytes differ from the separately approved request');
 assert(approval?.authorizationVerified===true&&approval?.singleAttempt===true&&approval?.noRetries===true);
 assert.equal(approval.candidateCommit,APPROVED_COMMIT);
 assert.equal(approval.model,MODEL);assert.equal(approval.requestSha256,SHA);
 assert.equal(approval.maxOutputTokens,18000);
 const parsed=JSON.parse(body);
 assert.equal(parsed.model,MODEL);assert.equal(parsed.max_output_tokens,18000);
 assert.equal(parsed.store,false);assert.equal(parsed.reasoning?.effort,'none');
 assert(!Object.hasOwn(parsed,'tools')&&!Object.hasOwn(parsed,'tool_choice'));
 assert.equal(parsed.text.format.strict,true);
 const internal=JSON.parse(parsed.input[1].content);
 assert.equal(internal.stage,'body');
 assert.deepEqual(Object.keys(internal.task.chapters),['saju_core']);
 assert(!Object.hasOwn(internal.task.chapters.saju_core,'readerQuestion'));
 return true;
}
function verifyJournal(dir){
 assert(path.isAbsolute(dir),'the designated durable private journal must be absolute');
 assert.equal(fs.realpathSync(dir),dir,'journal path cannot use a symlink or aliases');
 const stat=fs.statSync(dir);
 assert(stat.isDirectory()&&(stat.mode&0o077)===0,'journal must be a private directory');
 if(process.getuid)assert.equal(stat.uid,process.getuid(),'journal must be owned by the current operator');
}
function writeDurably(dir,name,record){
 const fd=fs.openSync(path.join(dir,name),'wx',0o600);
 try{fs.writeFileSync(fd,JSON.stringify(record,null,2)+'\n');fs.fsyncSync(fd);}
 finally{fs.closeSync(fd);}
 const directory=fs.openSync(dir,'r');
 try{fs.fsyncSync(directory);}finally{fs.closeSync(directory);}
}
function consume(dir,approval){
 // Scope is the request, not a freely supplied run number. The marker is
 // never deleted by this module, including on timeout or archive failure.
 writeDurably(dir,SHA+'.consumed.json',{stage:'attempt-consumed-before-send',
  when:new Date().toISOString(),candidateCommit:approval.candidateCommit,model:MODEL,requestSha256:SHA});
}
async function runOnce({body,approval,journal,transport}){
 verifyEnvelope(body,approval);verifyJournal(journal);
 assert.equal(typeof transport,'function');
 consume(journal,approval);
 let result;
 try{
  // Transport is injected by the operator, not provided here. It must make
  // only one direct request, with redirect/error, and no automatic retries.
  result=await transport(Object.freeze({url:REQUEST_URL,body,redirect:'error'}));
 }catch{
  writeDurably(journal,SHA+'.receipt.json',{status:'transport-outcome-unknown',billing:'unknown'});
  return {status:'transport-outcome-unknown',retryAllowed:false};
 }
 assert(Number.isInteger(result?.status)&&typeof result.rawBody==='string','transport result is missing private evidence');
 writeDurably(journal,SHA+'.receipt.json',{status:'response-received',providerStatus:result.status,
  rawBody:result.rawBody,requestId:typeof result.requestId==='string'?result.requestId:null});
 return {status:'response-received',providerStatus:result.status,retryAllowed:false};
}
const QA_REPOSITORY='chunsang00-gif/first-app';
const QA_BRANCH='refs/heads/tori/saju-one-shot-luna-20261222';
const CONSUMED_REF='refs/tags/tori-qa-consumed-20261222-445e2c83';
const MARKER_FILE='qa-approvals/saju-luna-first-natal-20261222.json';
function verifyGithubEvent(event,{setupCommit,head,parent,changedFiles}){
 assert(/^[a-f0-9]{40}$/.test(setupCommit),'invalid pinned setup commit');
 assert.equal(event.name,'push');assert.equal(event.repository,QA_REPOSITORY);
 assert.equal(event.ref,QA_BRANCH);assert.equal(String(event.runAttempt),'1');
 assert(/^[a-f0-9]{40}$/.test(head));assert.equal(head,event.sha);
 assert.equal(parent,setupCommit);assert.equal(parent,event.before);
 assert.deepEqual(changedFiles,[{status:'A',path:MARKER_FILE}]);
 return head;
}
async function claimGithub(event,git,client){
 const sha=verifyGithubEvent(event,git);
 const root='/repos/'+QA_REPOSITORY+'/git';
 // Strictly require success on this exact create. Querying an existing
 // matching ref never conveys permission to retry a timed-out creation.
 const registered=await client({method:'POST',path:root+'/refs',body:{ref:CONSUMED_REF,sha}});
 assert.equal(registered?.status,201,'durable claim refused or uncertain; do not send');
 const verified=await client({method:'GET',path:root+'/ref/'+CONSUMED_REF.slice(5)});
 assert.equal(verified?.status,200,'durable claim could not be verified; do not send');
 assert.equal(verified?.data?.ref,CONSUMED_REF);
 assert.equal(verified?.data?.object?.type,'commit');
 assert.equal(verified?.data?.object?.sha,sha);
 return Object.freeze({ref:CONSUMED_REF,markerCommit:sha});
}
module.exports={verifyEnvelope,runOnce,verifyGithubEvent,claimGithub,MODEL,SHA,QA_REPOSITORY,QA_BRANCH,CONSUMED_REF,MARKER_FILE};
