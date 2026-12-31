'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const repo=__dirname,SHARDS=6;
function manifest(script){if(typeof script!=='string')throw Error('manifest');const a=script.split(' && ');if(!a.every(v=>/^node [A-Za-z0-9][A-Za-z0-9._-]*\.js(?: --(?:summary|preflight))?$/.test(v)))throw Error('manifest');return a;}
function ranges(n){
 if(!Number.isSafeInteger(n)||n<SHARDS)throw Error('count');
 // Previous green receipt 18343090927, run 52994244659: 1–23 = 306323ms,
 // 24–49 = 308103ms. Split only the old first range at that measured ratio.
 const first=Math.floor(n*49/366),targets=[Math.floor(first*23/49),first,Math.floor(n*90/366),Math.floor(n*137/366),Math.floor(n*239/366)];
 // Preserve existing later cuts for real manifests; keep even small test manifests nonempty.
 const cut=[0];for(const [i,target] of targets.entries())cut.push(Math.max(cut[i]+1,Math.min(target,n-(SHARDS-1-i))));cut.push(n);
 return cut.slice(1).map((v,i)=>[cut[i]+1,v]);
}
function current(){const p=require('./package.json');if(Object.hasOwn(p.scripts,'pretest')||Object.hasOwn(p.scripts,'posttest'))throw Error('lifecycle');const script=p.scripts.test,a=manifest(script);return {script,a,digest:hash(script),ranges:ranges(a.length)};}
const helperHash=()=>hash(fs.readFileSync(path.join(repo,'team-offline-shard-shell.js'))),runnerHash=()=>hash(fs.readFileSync(__filename));
function snap(env){const git=(...a)=>spawnSync('git',a,{cwd:repo,env,encoding:'utf8'});const h=git('rev-parse','--verify','HEAD'),s=git('status','--porcelain','--untracked-files=no');if(h.status!==0||s.status!==0)throw Error('git');return {commit:h.stdout.trim(),clean:s.stdout.trim()===''};}
function env(home){return {PATH:process.env.PATH||'/usr/bin:/bin',HOME:home,TMPDIR:home,NODE_ENV:'test',CI:'true',TZ:'UTC',npm_config_offline:'true',npm_config_audit:'false',npm_config_fund:'false',npm_config_update_notifier:'false',npm_config_userconfig:path.join(home,'empty-npmrc')};}
function validateRows(rows,range,a){return Array.isArray(rows)&&rows.length===range[1]-range[0]+1&&rows.every((x,i)=>x.index===range[0]+i&&x.commandSha256===hash(a[x.index-1])&&x.exitCode===0&&x.signal===null&&x.executionError===null&&Number.isSafeInteger(x.elapsedMs)&&x.elapsedMs>=0);}
function aggregate(receipts,commit,m=current()){
 if(!/^[a-f0-9]{40}$/.test(commit)||!Array.isArray(receipts)||receipts.length!==SHARDS)return false;
 return m.ranges.every((range,i)=>{
  const hits=receipts.filter(x=>x?.shard===i+1);if(hits.length!==1)return false;const x=hits[0];
  return x.version===1&&x.manifestSha256===m.digest&&x.helperSha256===helperHash()&&x.runnerSha256===runnerHash()&&x.count===m.a.length&&
   x.before?.commit===commit&&x.before.clean===true&&x.after?.commit===commit&&x.after.clean===true&&x.npmExitCode===0&&x.signal===null&&x.executionError===null&&
   JSON.stringify(x.range)===JSON.stringify(range)&&validateRows(x.rows,range,m.a);
 });
}
function run(shard,out){
 const m=current(),range=m.ranges[shard-1];if(!range||!path.isAbsolute(out)||fs.existsSync(out))throw Error('args');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-offline-shard-')),home=path.join(dir,'home');fs.mkdirSync(home,{mode:0o700});const e=env(home);fs.writeFileSync(e.npm_config_userconfig,'',{mode:0o600});
 const before=snap(e);if(!before.clean)throw Error('dirty');
 const shell=path.join(dir,'script-shell'),raw=path.join(dir,'receipt.json'),log=path.join(dir,'private.log');fs.copyFileSync(path.join(repo,'team-offline-shard-shell.js'),shell);fs.chmodSync(shell,0o700);
 const fd=fs.openSync(log,'wx',0o600);let done;
 try{done=spawnSync('npm',['test'],{cwd:repo,env:{...e,npm_config_script_shell:shell,SAJU_SHARD_FIRST:String(range[0]),SAJU_SHARD_LAST:String(range[1]),SAJU_SHARD_MANIFEST:m.digest,SAJU_SHARD_RECEIPT:raw},stdio:['ignore',fd,fd],timeout:1560000});}finally{fs.closeSync(fd);}
 let rows=[];try{rows=JSON.parse(fs.readFileSync(raw,'utf8'));}catch{}
 // Only static allowlisted manifest index and normalized status, no raw output.
 const safe=Array.isArray(rows)?rows.map(x=>({index:x.index,commandSha256:x.commandSha256,exitCode:x.exitCode,signal:x.signal,executionError:x.executionError,elapsedMs:x.elapsedMs})):[];const after=snap(e);
 const r={version:1,shard,range,count:m.a.length,manifestSha256:m.digest,helperSha256:helperHash(),runnerSha256:runnerHash(),before,after,npmExitCode:done.status,signal:done.signal||null,executionError:done.error?.code||null,rows:safe};
 const pass=done.status===0&&!done.signal&&!done.error&&after.clean&&before.commit===after.commit&&validateRows(safe,range,m.a);
 if(!pass){
  const bad=safe.find((x,i)=>x.index===range[0]+i&&x.index<=range[1]&&x.commandSha256===hash(m.a[x.index-1])&&(x.exitCode!==0||x.signal||x.executionError));
  console.error(JSON.stringify({shard,status:'fail',completed:safe.filter(x=>x.exitCode===0&&!x.signal&&!x.executionError).length,expected:range[1]-range[0]+1,
   failedIndex:bad?.index??null,failedFilename:bad?m.a[bad.index-1].split(' ')[1]:null,npmExitCode:done.status,
   signal:['SIGTERM','SIGKILL','SIGABRT'].includes(done.signal)?done.signal:null,executionError:['ETIMEDOUT','ENOENT','EACCES'].includes(done.error?.code)?done.error.code:null}));return 1;
 }
 fs.writeFileSync(out,JSON.stringify(r),{flag:'wx',mode:0o600});console.log(JSON.stringify({shard,status:'pass',commands:safe.length}));return 0;
}
if(require.main===module){try{let [mode,x,y]=process.argv.slice(2);if(mode==='run')process.exitCode=run(Number(x),y);else if(mode==='aggregate'){const names=Array.from({length:SHARDS},(_,i)=>'shard-'+(i+1)+'.json');assert.deepEqual(fs.readdirSync(x).sort(),names.slice().sort(),'unexpected or missing shard receipt');const receipts=names.map(name=>JSON.parse(fs.readFileSync(path.join(x,name),'utf8')));assert(aggregate(receipts,y),'offline shard evidence incomplete');console.log('All offline npm command occurrences verified.');}else throw Error('mode');}catch{console.error('Offline shard gate failed.');process.exitCode=1;}}
module.exports={manifest,ranges,current,aggregate,hash,helperHash,runnerHash,validateRows};
