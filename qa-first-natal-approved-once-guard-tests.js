'use strict';
// Only mocked Responses transport and private temporary synthetic journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const guard=require('./qa-first-natal-approved-once-guard');
const approval={authorizationVerified:true,singleAttempt:true,noRetries:true,
 candidateCommit:'4956eb82946ce0d9a4d0af077d1311e0be5adb32',model:guard.MODEL,
 requestSha256:guard.SHA,maxOutputTokens:18000};
async function capture(){
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL'])
  assert(!Object.hasOwn(process.env,k),'test requires clean credential environment');
 const old=global.fetch;
 let body;
 global.fetch=async(_url,options)=>{assert.equal(body,undefined);body=options.body;throw Error('offline interception');};
 process.env.OPENAI_API_KEY='synthetic-placeholder';
 process.env.REPORT_MODEL=guard.MODEL;
 try{
  const {generate}=require('./report-server-contract'),{callOpenAI}=require('./server');
  const input={calendar:'solar',birthDate:'1994-10-15',birthTime:'02:20',gender:'male',mbti:'ISFP',
   readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
  await assert.rejects(generate(input,p=>callOpenAI(p),()=>{},()=>{},[],{paidWholeNatalContext:true}),/AI report service request failed/);
  return body;
 }finally{global.fetch=old;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;}
}
(async()=>{
 const body=await capture();
 assert(guard.verifyEnvelope(body,approval));
 assert.throws(()=>guard.verifyEnvelope(body+' ',approval),/request bytes differ/);
 assert.throws(()=>guard.verifyEnvelope(body,{...approval,candidateCommit:'0'.repeat(40)}));
 assert.throws(()=>guard.verifyEnvelope(body,{...approval,authorizationVerified:false}));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-once-'));
 try{
  let attempts=0;
  const transport=async request=>{
   attempts++;assert.equal(request.body,body);assert.equal(request.redirect,'error');
   const file=path.join(dir,guard.SHA+'.consumed.json');
   assert(fs.existsSync(file));assert.equal(fs.statSync(file).mode&0o777,0o600);
   await new Promise(resolve=>setImmediate(resolve));
   throw Error('mock timeout');
  };
  const args={body,approval,journal:dir,transport};
  const first=guard.runOnce(args);
  await assert.rejects(guard.runOnce(args),{code:'EEXIST'});
  assert.equal((await first).status,'transport-outcome-unknown');
  await assert.rejects(guard.runOnce(args),{code:'EEXIST'});
  assert.equal(attempts,1);
  const responseDir=path.join(dir,'test-lock');fs.mkdirSync(responseDir,{mode:0o700});
  const result=await guard.runOnce({...args,journal:responseDir,transport:async()=>({status:200,rawBody:'{"output":"synthetic only"}'})});
  const raw=path.join(responseDir,guard.SHA+'.receipt.json');
  assert.equal(result.status,'response-received');assert(!Object.hasOwn(result,'rawBody'));
  assert.equal(fs.statSync(raw).mode&0o777,0o600);
  assert.equal(JSON.parse(fs.readFileSync(raw)).rawBody,'{"output":"synthetic only"}');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
 const adapter=require('./qa-first-natal-approved-actions');
 assert.deepEqual(adapter.approvalFrom(approval),approval);
 assert.throws(()=>adapter.approvalFrom({...approval,requestSha256:'wrong'}));
 const workflow=fs.readFileSync(path.join(__dirname,'.github/workflows/saju-first-natal-approved-once.yml'),'utf8');
 assert(!/^\s*(?:workflow_dispatch|schedule|pull_request):/m.test(workflow));
 assert(workflow.includes('tori/saju-one-shot-luna-20261222'));
 assert(workflow.includes(guard.MARKER_FILE));assert(workflow.includes(approval.candidateCommit));
 const parent='a'.repeat(40),head='b'.repeat(40),event={name:'push',repository:guard.QA_REPOSITORY,
  ref:guard.QA_BRANCH,runAttempt:1,sha:head,before:parent};
 const git={setupCommit:parent,head,parent,changedFiles:[{status:'A',path:guard.MARKER_FILE}]};
 const webEnv={GITHUB_ACTIONS:'true',GITHUB_EVENT_NAME:'push',GITHUB_REPOSITORY:guard.QA_REPOSITORY,
  GITHUB_REF:guard.QA_BRANCH,GITHUB_SHA:head,GITHUB_RUN_ATTEMPT:'1',
  GITHUB_WORKFLOW_REF:guard.QA_REPOSITORY+'/.github/workflows/saju-first-natal-approved-once.yml@'+guard.QA_BRANCH};
 const webhook={forced:false,deleted:false,ref:guard.QA_BRANCH,after:head,before:parent,
  repository:{full_name:guard.QA_REPOSITORY}};
 assert.deepEqual(adapter.eventFrom(webEnv,webhook),{...event,runAttempt:'1'});
 assert.throws(()=>adapter.eventFrom(webEnv,{...webhook,forced:true}));
 assert.throws(()=>adapter.eventFrom({...webEnv,GITHUB_WORKFLOW_REF:'untrusted'},webhook));
 const binding=adapter.runBinding(event,'129');
 assert.match(binding,/^[a-f0-9]{64}$/);
 assert.throws(()=>adapter.confirmBound(adapter.runBinding(event,'130'),binding),/handoff/);
 assert.throws(()=>adapter.confirmBound(adapter.runBinding({...event,runAttempt:2},'129'),binding),/handoff/);
 assert.throws(()=>adapter.readRemoteClaim({ref:guard.CONSUMED_REF,object:{type:'commit',sha:parent}},head));
 for(const [name,permissions,hasProvider,hasGithub] of [
  ['preflight','read',true,false],['claim','write',false,true],['paid','read',true,true]
 ]){
  const jobs=Object.fromEntries(workflow.split(/^  (?=(?:preflight|claim|paid):$)/m).slice(1)
   .map(block=>[block.split(':')[0],block]));
  const block=jobs[name];
  assert(block,'missing isolated '+name+' job');
  assert(block.includes('contents: '+permissions));
  assert.equal(block.includes('SAJU_QA_PROVIDER_KEY:'),hasProvider);
  assert.equal(block.includes('SAJU_QA_GITHUB_TOKEN:'),hasGithub);
 }
 assert(workflow.includes('needs: [preflight, claim]'));
 // Throwaway process-only RSA pair, not a production approval/delivery key.
 const crypto=require('node:crypto');
 const keys=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
 const encrypted=JSON.parse(adapter.encryptReceipt(keys.publicKey,{rawBody:'synthetic fixture'}));
 assert(!JSON.stringify(encrypted).includes('synthetic fixture'));
 const aes=crypto.privateDecrypt({key:keys.privateKey,padding:crypto.constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},
  Buffer.from(encrypted.wrappedKey,'base64'));
 const decipher=crypto.createDecipheriv('aes-256-gcm',aes,Buffer.from(encrypted.iv,'base64'));
 decipher.setAuthTag(Buffer.from(encrypted.tag,'base64'));
 assert.deepEqual(JSON.parse(Buffer.concat([decipher.update(Buffer.from(encrypted.ciphertext,'base64')),decipher.final()])),
  {rawBody:'synthetic fixture'});
 let claimed=false,calls=[];
 const github=async req=>{
  calls.push(req);
  if(req.method==='POST'){
   assert.deepEqual(req.body,{ref:guard.CONSUMED_REF,sha:head});
   if(claimed)return {status:422};
   claimed=true;return {status:201};
  }
  assert.equal(req.method,'GET');assert(req.path.endsWith('/git/ref/'+guard.CONSUMED_REF.slice(5)));
  return {status:200,data:{ref:guard.CONSUMED_REF,object:{type:'commit',sha:head}}};
 };
 assert.equal((await guard.claimGithub(event,git,github)).markerCommit,head);
 await assert.rejects(guard.claimGithub(event,git,github),/claim refused/);
 assert.deepEqual(calls.map(x=>x.method),['POST','GET','POST']);
 await assert.rejects(guard.claimGithub({...event,runAttempt:2},git,()=>assert.fail('rerun must not claim')));
 await assert.rejects(guard.claimGithub(event,{...git,changedFiles:[]},()=>assert.fail('nonmarker push must not claim')));
 await assert.rejects(guard.claimGithub(event,git,async()=>{throw Error('ambiguous timeout');}),/ambiguous timeout/);
 await assert.rejects(guard.claimGithub(event,git,async req=>req.method==='POST'?{status:201}:
  {status:200,data:{ref:guard.CONSUMED_REF,object:{type:'commit',sha:parent}}}));
 console.log('PASS exact envelope, pre-send private marker, concurrent duplicate, timeout no retry, private receipt; no real transport');
})().catch(e=>{console.error(e);process.exitCode=1;});
