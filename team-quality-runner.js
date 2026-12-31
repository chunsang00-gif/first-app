'use strict';
// Runs checked-in offline tests only, not agents or release operations.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createHash}=require('node:crypto'),{spawnSync}=require('node:child_process');
const repo=__dirname;
const offlineFailureHint=require('./team-offline-failure-hint');
const checks=[
 // CI’s 354-command run hit the former 20min limit without an assertion.
 // The current 359-command suite keeps its exact npm lifecycle with 30% headroom.
 {id:'offline-suite',command:'npm',args:['test'],timeout:1560000},
 {id:'app-http-smoke',command:'npm',args:['run','smoke']}
];
const browserId='app-chromium-emulation';
const chromiumCandidates=['/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome','/usr/bin/google-chrome-stable'];
function chooseChromium(managed,probe,system=chromiumCandidates){
 const candidates=[...managed,...system].filter(x=>typeof x==='string'&&path.isAbsolute(x));
 return [...new Set(candidates)].find(probe);
}
function managedChromiumPaths(env){
 // Playwright resolves its revision-specific executable; do not guess the
 // revision or inherit PLAYWRIGHT_BROWSERS_PATH/CHROME_PATH from the caller.
 const cacheRoots=['0',path.join(os.userInfo().homedir,'.cache','ms-playwright')];
 const query="const {chromium}=require('playwright-core'); console.log(chromium.executablePath())";
 return cacheRoots.map(cache=>{
  const result=spawnSync(process.execPath,['-e',query],{cwd:repo,
   env:{...env,PLAYWRIGHT_BROWSERS_PATH:cache},encoding:'utf8',timeout:5000});
  return result.status===0?result.stdout.trim():null;
 });
}
function browserCheck(env){
 const file='qa-ui-mobile-actual.js';
 const tracked=spawnSync('git',['ls-files','--error-unmatch',file],{cwd:repo,env,stdio:'ignore'});
 if(tracked.status!==0)return {id:browserId,hold:'BROWSER_HARNESS_NOT_IN_CANDIDATE'};
 const managed=managedChromiumPaths(env);
 if(managed.every(x=>x===null))return {id:browserId,hold:'PLAYWRIGHT_CORE_UNAVAILABLE'};
 const chrome=chooseChromium(managed,x=>spawnSync(x,['--version'],{env,stdio:'ignore',timeout:5000}).status===0);
 if(!chrome)return {id:browserId,hold:'CHROMIUM_UNAVAILABLE'};
 return {id:browserId,command:process.execPath,args:[file],env:{...env,CHROME_PATH:chrome}};
}
function isolatedEnv(parent,home){
 return {PATH:parent.PATH||'/usr/local/bin:/usr/bin:/bin',HOME:home,TMPDIR:home,
  NODE_ENV:'test',CI:'true',TZ:'UTC',npm_config_offline:'true',
  npm_config_audit:'false',npm_config_fund:'false',npm_config_update_notifier:'false',
  npm_config_userconfig:path.join(home,'empty-npmrc')};
}
function resultFor(before,after,rows,required=checks){
 const exact=Boolean(before?.commit&&before.clean&&after?.clean&&before.commit===after.commit);
 const failed=rows.some(row=>row.status==='fail');
 return {status:failed?'REWORK':'HOLD',exitCode:failed?1:2,
  technicalStatus:failed?'FAIL':exact&&required.every(item=>rows.find(row=>row.id===item.id)?.status==='pass')?'PASS':'UNVERIFIED',
  chromiumEmulation:exact&&rows.find(row=>row.id===browserId)?.status==='pass'?'PASS':'UNVERIFIED',
  evidenceCommit:exact?before.commit:null,
  releaseGates:{freshGeneratedReport:'UNVERIFIED',mobileBrowser:'UNVERIFIED',independentReleaseReview:'UNVERIFIED',commercialApproval:'NOT_RUN'}};
}
function snapshot(env){
 const git=(...args)=>spawnSync('git',args,{cwd:repo,env,encoding:'utf8'});
 const head=git('rev-parse','--verify','HEAD'),status=git('status','--porcelain','--untracked-files=no');
 if(head.status!==0||status.status!==0)throw Error('cannot identify candidate checkout');
 return {commit:head.stdout.trim(),clean:status.stdout.trim()===''};
}
function checkRow(item,done,log,testScript){
 const commandHint=item.id==='offline-suite'&&done.status!==null&&done.status!==0&&!done.signal&&!done.error?offlineFailureHint.readHint(log,repo,testScript):null;
 return {id:item.id,status:done.status===0&&!done.signal&&!done.error?'pass':'fail',
  ...(commandHint?{commandHint}:{}),
  exitCode:done.status,signal:done.signal||null,executionError:done.error?.code||null,log:path.basename(log)};
}
function run(browserOnly=false){
 const required=browserOnly?checks.filter(c=>c.id!=='offline-suite'):checks;
 const startedAt=new Date().toISOString();
 const runnerSHA256=createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-team-quality-'));
 const home=path.join(dir,'home');fs.mkdirSync(home,{mode:0o700});
 const env=isolatedEnv(process.env,home);
 fs.writeFileSync(env.npm_config_userconfig,'',{mode:0o600});
 const before=snapshot(env),rows=[];
 for(const item of [...required,browserCheck(env)]){
  if(!before.clean){rows.push({id:item.id,status:'not_run_dirty_candidate'});continue;}
  if(item.hold){rows.push({id:item.id,status:'hold',reason:item.hold});continue;}
  const log=path.join(dir,item.id+'.log'),fd=fs.openSync(log,'wx',0o600);
  let done;
  try{done=spawnSync(item.command,item.args,{cwd:repo,env:item.env||env,stdio:['ignore',fd,fd],timeout:item.timeout??600000});}
  finally{fs.closeSync(fd);}
  rows.push(checkRow(item,done,log,require('./package.json').scripts.test));
 }
 const after=snapshot(env),decision=resultFor(before,after,rows,required);
 const evidence={schemaVersion:1,scope:browserOnly?'smoke-browser-only':'full-offline-suite',startedAt,finishedAt:new Date().toISOString(),
  candidate:{before,after},runnerSHA256,
  networkIntent:'offline application tests only; no provider/payment/deploy credentials passed',
  checks:rows,...decision};
 const tmp=path.join(dir,'evidence.tmp'),out=path.join(dir,'evidence.json');
 fs.writeFileSync(tmp,JSON.stringify(evidence,null,2)+'\n',{mode:0o600});fs.renameSync(tmp,out);
 console.log(JSON.stringify({status:decision.status,technicalStatus:decision.technicalStatus,evidence:out}));
 return decision.exitCode;
}
function selfTest(){
 const assert=require('node:assert/strict');
 const offline=checks.find(c=>c.id==='offline-suite');
 assert.deepEqual(offline,{id:'offline-suite',command:'npm',args:['test'],timeout:1560000},'keep exact npm lifecycle/order with bounded 26-minute budget');
 assert.equal(checks.find(c=>c.id==='app-http-smoke').timeout,undefined,'HTTP timeout stays unchanged');
 const env=isolatedEnv({PATH:'/bin',OPENAI_API_KEY:'x',REPORT_MODEL_URL:'x',TOSS_SECRET_KEY:'x',RENDER_API_KEY:'x',NODE_OPTIONS:'x',NPM_TOKEN:'x'},'/tmp/fake');
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL_URL','TOSS_SECRET_KEY','RENDER_API_KEY','NODE_OPTIONS','NPM_TOKEN'])
  assert(!Object.hasOwn(env,k));
 const probed=[],managed='/home/qa/cache/chrome-linux64/chrome',system='/usr/bin/chromium';
 assert.equal(chooseChromium([null,'relative',managed],x=>(probed.push(x),true),[system]),managed);
 assert.deepEqual(probed,[managed]);
 assert.equal(chooseChromium([managed],x=>x===system,[system]),system);
 assert.equal(chooseChromium([managed],()=>false,[system]),undefined);
 const clean={commit:'same',clean:true},rows=checks.map(c=>({id:c.id,status:'pass'}));
 const hold=resultFor(clean,clean,rows);
 assert.equal(hold.exitCode,2);assert.equal(hold.status,'HOLD');assert.equal(hold.technicalStatus,'PASS');
 assert.equal(resultFor(clean,clean,[...rows,{id:browserId,status:'hold'}]).technicalStatus,'PASS');
 assert.equal(resultFor(clean,clean,[...rows,{id:browserId,status:'pass'}]).chromiumEmulation,'PASS');
 assert.equal(resultFor(clean,clean,[...rows,{id:browserId,status:'pass'}]).releaseGates.mobileBrowser,'UNVERIFIED');
 assert.equal(hold.releaseGates.freshGeneratedReport,'UNVERIFIED');assert.equal(hold.releaseGates.mobileBrowser,'UNVERIFIED');
 const fail=resultFor(clean,clean,[...rows.slice(0,1),{status:'fail'}]);
 assert.equal(fail.exitCode,1);assert.equal(fail.status,'REWORK');assert.equal(fail.technicalStatus,'FAIL');
 assert.equal(resultFor(clean,{commit:'different',clean:true},rows).evidenceCommit,null);
 assert.equal(resultFor({...clean,clean:false},clean,[]).technicalStatus,'UNVERIFIED');
 // Reproduce a genuine bounded timeout on a harmless synthetic process.
 // It must never be labeled as a failed assertion or a technical PASS.
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'saju-team-runner-selftest-'));
 try{
  const log=path.join(temp,'offline-suite.log'),script='node synthetic.js';
  // A valid-looking terminal stack hint in the log remains suppressed for
  // timeout/signal/launch failures; only normal nonzero exit can report it.
  fs.writeFileSync(log,'Error: synthetic\n    at check ('+path.join(repo,'synthetic.js')+':1:2)\n',{mode:0o600});
  const done=spawnSync(process.execPath,['-e','setInterval(()=>{},1000)'],{env,stdio:'ignore',timeout:100});
  assert.equal(done.status,null);assert.equal(done.error?.code,'ETIMEDOUT');assert.equal(done.signal,'SIGTERM');
  const timed=checkRow(offline,done,log,script);
  assert.deepEqual(timed,{id:'offline-suite',status:'fail',exitCode:null,signal:'SIGTERM',executionError:'ETIMEDOUT',log:'offline-suite.log'});
  assert.equal(resultFor(clean,clean,[timed,{id:'app-http-smoke',status:'pass'},{id:browserId,status:'pass'}]).technicalStatus,'FAIL');
  assert.equal(resultFor(clean,clean,[timed]).exitCode,1);
  const nonzero=checkRow(offline,{status:1,signal:null},log,script);
  assert.deepEqual(nonzero.commandHint,{index:1,filename:'synthetic.js',hintKind:'terminal-stack-unique'});
  const passed=checkRow(offline,{status:0,signal:null},log,script);
  assert.equal(passed.status,'pass');assert(!Object.hasOwn(passed,'commandHint'));
  for(const failure of [
   {status:null,signal:'SIGKILL'},
   {status:null,signal:null,error:{code:'ENOENT'}},
   {status:0,signal:'SIGTERM',error:{code:'ETIMEDOUT'}}
  ]){
   const row=checkRow(offline,failure,log,script);
   assert.equal(row.status,'fail');assert(!Object.hasOwn(row,'commandHint'));
  }
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
 console.log('PASS team gate environment allowlist, exact npm lifecycle, real synthetic timeout and exact-commit hold/rework semantics');
}
if(require.main===module){
 try{
  if(process.argv.length===2)process.exitCode=run();
  else if(process.argv.length===3&&process.argv[2]==='--self-test')selfTest();
  else if(process.argv.length===3&&process.argv[2]==='--ci-smoke-browser-only')process.exitCode=run(true);
  else throw Error('usage: node team-quality-runner.js [--self-test]');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
