'use strict';
// Dedicated one-shot workflow entry. No CLI invocation can bypass event, setup,
// exact-request, model availability, or the durable GitHub claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const guard=require('./qa-first-natal-approved-once-guard');
const CANDIDATE='4956eb82946ce0d9a4d0af077d1311e0be5adb32';
const CALL_URL='https://api.openai.com/v1/responses';
const SETUP=__dirname;
const requireGit=(dir,...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8'}).trim();
function eventFrom(env,webhook){
 assert.equal(env.GITHUB_ACTIONS,'true');
 assert.equal(env.GITHUB_WORKFLOW_REF,guard.QA_REPOSITORY+'/.github/workflows/saju-first-natal-approved-once.yml@'+guard.QA_BRANCH);
 assert.equal(webhook?.ref,env.GITHUB_REF);assert.equal(webhook?.after,env.GITHUB_SHA);
 assert.equal(webhook?.repository?.full_name,env.GITHUB_REPOSITORY);
 assert(webhook?.forced===false&&webhook?.deleted===false);
 return {name:env.GITHUB_EVENT_NAME,repository:env.GITHUB_REPOSITORY,ref:env.GITHUB_REF,
  sha:env.GITHUB_SHA,runAttempt:env.GITHUB_RUN_ATTEMPT,before:webhook.before};
}
function approvalFrom(marker){
 const approval={authorizationVerified:true,singleAttempt:true,noRetries:true,
  candidateCommit:CANDIDATE,model:guard.MODEL,requestSha256:guard.SHA,maxOutputTokens:18000};
 assert.deepEqual(marker,approval,'approval marker does not match the exact reviewed object');
 return approval;
}
async function captureSource(source,fetcher=global.fetch){
 const {generate}=require(path.join(source,'report-server-contract'));
 const {callOpenAI}=require(path.join(source,'server'));
 for(const k of ['REPORT_MODEL','REPORT_MODEL_URL','REPORT_MODEL_KEY','OPENAI_API_KEY'])
  assert(!Object.hasOwn(process.env,k),'actual application provider config must not be inherited');
 let body,count=0;
 global.fetch=async(url,options)=>{
  assert.equal(url,CALL_URL);
  assert.equal(++count,1);
  body=options.body;
  throw Error('OFFLINE_STOP');
 };
 process.env.OPENAI_API_KEY='synthetic-placeholder';
 process.env.REPORT_MODEL=guard.MODEL;
 const input={calendar:'solar',birthDate:'1994-10-15',birthTime:'02:20',gender:'male',mbti:'ISFP',
  readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
 try{
  await assert.rejects(generate(input,p=>callOpenAI(p),()=>{},()=>{},[],{paidWholeNatalContext:true}),
   /AI report service request failed/);
  assert.equal(count,1);return body;
 }finally{
  global.fetch=fetcher;
  delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;
 }
}
function encryptReceipt(publicKey,receipt){
 const key=crypto.randomBytes(32),iv=crypto.randomBytes(12);
 const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
 const wrapped=crypto.publicEncrypt({key:publicKey,oaepHash:'sha256',padding:crypto.constants.RSA_PKCS1_OAEP_PADDING},key);
 const ciphertext=Buffer.concat([cipher.update(JSON.stringify(receipt)),cipher.final()]);
 return JSON.stringify({cipher:'aes-256-gcm+rsa-oaep-sha256',wrappedKey:wrapped.toString('base64'),
  iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),ciphertext:ciphertext.toString('base64')});
}
function runBinding(event,id){
 assert(/^[1-9][0-9]*$/.test(id||''),'missing trusted GitHub run ID');
 return crypto.createHash('sha256').update(JSON.stringify([
  id,event.name,event.repository,event.ref,event.sha,event.before,String(event.runAttempt),CANDIDATE,guard.MODEL,guard.SHA
 ])).digest('hex');
}
function confirmBound(received,expected){assert.equal(received,expected,'job handoff was not made by this exact run');}
function writeBound(name,binding){fs.appendFileSync(process.env.GITHUB_OUTPUT,name+'='+binding+'\n');}
function readRemoteClaim(data,marker){
 assert.equal(data?.ref,guard.CONSUMED_REF);assert.equal(data?.object?.type,'commit');
 assert.equal(data?.object?.sha,marker);
}
async function main(){
 const event=eventFrom(process.env,JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')));
 const head=requireGit(SETUP,'rev-parse','HEAD');
 const parent=requireGit(SETUP,'rev-parse','HEAD^');
 const changedFiles=requireGit(SETUP,'diff','--name-status',parent,head).split('\n').filter(Boolean)
  .map(line=>{const [status,name,...rest]=line.split('\t');assert.equal(rest.length,0);return {status,path:name};});
 const git={head,parent,changedFiles,setupCommit:process.env.SAJU_QA_REVIEWED_SETUP_SHA};
 guard.verifyGithubEvent(event,git);
 const approval=approvalFrom(JSON.parse(fs.readFileSync(path.join(SETUP,guard.MARKER_FILE),'utf8')));
 const mode=process.argv[2];
 assert(['preflight','claim','paid'].includes(mode)&&process.argv.length===3);
 const binding=runBinding(event,process.env.GITHUB_RUN_ID);
 const io=(url,init)=>fetch(url,{...init,redirect:'error',signal:AbortSignal.timeout(180000)});
 async function github(req){
  assert(process.env.SAJU_QA_GITHUB_TOKEN?.length>=16,'missing GitHub credential');
  const response=await io('https://api.github.com'+req.path,{method:req.method,
   headers:{authorization:'Bearer '+process.env.SAJU_QA_GITHUB_TOKEN,accept:'application/vnd.github+json',
    'content-type':'application/json','x-github-api-version':'2022-11-28'},
   ...(req.body?{body:JSON.stringify(req.body)}:{})});
  return {status:response.status,...(req.method==='GET'&&response.status===200?{data:await response.json()}:{})};
 }
 if(mode==='claim'){
  assert(!Object.hasOwn(process.env,'SAJU_QA_PROVIDER_KEY'),'claim job must not receive a provider secret');
  confirmBound(process.env.SAJU_QA_PREFLIGHT_BOUND,binding);
  await guard.claimGithub(event,git,github);
  writeBound('claim_bound',binding);
  return;
 }
 const src=path.resolve(SETUP,'../approved-source');
 assert.equal(requireGit(src,'rev-parse','HEAD'),CANDIDATE);
 assert.equal(requireGit(src,'status','--porcelain','--untracked-files=no'),'');
 const publicKey=crypto.createPublicKey(fs.readFileSync(path.join(SETUP,'qa-first-natal-public.pem')));
 assert.equal(publicKey.asymmetricKeyType,'rsa');assert(publicKey.asymmetricKeyDetails.modulusLength>=2048);
 const apiKey=process.env.SAJU_QA_PROVIDER_KEY;
 assert(apiKey?.length>=24,'missing provider credential');
 const body=await captureSource(src);
 guard.verifyEnvelope(body,approval);
 if(mode==='preflight'){
  const metadata=await io('https://api.openai.com/v1/models/'+guard.MODEL,
   {method:'GET',headers:{authorization:'Bearer '+apiKey}});
  assert.equal(metadata.status,200,'model not confirmed in this account');
  assert.equal((await metadata.json()).id,guard.MODEL);
  writeBound('preflight_bound',binding);
  return;
 }
 confirmBound(process.env.SAJU_QA_PREFLIGHT_BOUND,binding);
 confirmBound(process.env.SAJU_QA_CLAIM_BOUND,binding);
 const ref=await github({method:'GET',path:'/repos/'+guard.QA_REPOSITORY+'/git/ref/'+guard.CONSUMED_REF.slice(5)});
 assert.equal(ref.status,200,'the permanent consumed ref is not verifiable');
 readRemoteClaim(ref.data,event.sha);
 const dir=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'saju-one-shot-private-'));
 try{
  // Only this one guarded POST contains the exact reviewed request. The
  // consumed remote ref is permanent, including interruption or failure.
  const result=await guard.runOnce({body,approval,journal:dir,transport:async exact=>{
   const reply=await io(exact.url,{method:'POST',headers:{
    authorization:'Bearer '+apiKey,'content-type':'application/json'},body:exact.body});
   return {status:reply.status,rawBody:await reply.text(),requestId:reply.headers.get('x-request-id')};
  }});
  const receipt=JSON.parse(fs.readFileSync(path.join(dir,guard.SHA+'.receipt.json'),'utf8'));
  const out=path.join(SETUP,'qa-first-natal-encrypted-result.json');
  fs.writeFileSync(out,encryptReceipt(publicKey,receipt),{mode:0o600,flag:'wx'});
  console.log(result.status==='response-received'?'one response received; encrypted evidence only':'attempt outcome unknown; do not retry');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
if(require.main===module)main().catch(()=>{console.error('QA stopped without retry; if claim exists, do not re-run');process.exitCode=1;});
module.exports={eventFrom,approvalFrom,encryptReceipt,runBinding,confirmBound,readRemoteClaim};
