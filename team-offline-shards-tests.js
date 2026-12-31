'use strict';
const A=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process'),M=require('./team-offline-shards');
const m=M.current(),commit='a'.repeat(40);
const receipts=m.ranges.map((range,i)=>({version:1,shard:i+1,range,count:m.a.length,manifestSha256:m.digest,helperSha256:M.helperHash(),runnerSha256:M.runnerHash(),before:{commit,clean:true},after:{commit,clean:true},npmExitCode:0,signal:null,executionError:null,rows:m.a.slice(range[0]-1,range[1]).map((s,j)=>({index:range[0]+j,commandSha256:M.hash(s),exitCode:0,signal:null,executionError:null,elapsedMs:1}))}));
A.equal(receipts.flatMap(x=>x.rows).length,m.a.length);A.deepEqual(receipts.flatMap(x=>x.rows).map(x=>x.index),m.a.map((_,i)=>i+1));A(M.aggregate(receipts,commit,m));
const bad=[x=>x.pop(),x=>x[1]=structuredClone(x[0]),x=>x[1].before.clean=false,x=>x[1].after.commit='b'.repeat(40),x=>x[1].manifestSha256='x',x=>x[1].runnerSha256='x',x=>x[1].helperSha256='x',x=>x[1].npmExitCode=1,x=>x[1].signal='SIGTERM',x=>x[1].executionError='ETIMEDOUT',x=>x[1].rows.pop(),x=>x[1].rows[0].exitCode=1,x=>x[1].rows[0].index++,x=>x[1].rows[0].commandSha256='x',x=>x[1].rows[0].executionError='ENOENT'];
for(const mutate of bad){const x=structuredClone(receipts);mutate(x);A.equal(M.aggregate(x,commit,m),false);}
A.throws(()=>M.manifest('node x.js && echo unexpected'));A.throws(()=>M.manifest('node x.js --unknown'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-npm-shard-test-'));
try{
 const shell=path.join(dir,'shell'),receipt=path.join(dir,'receipt.json'),script='node a.js && node a.js && node b.js --summary';
 fs.copyFileSync(path.join(__dirname,'team-offline-shard-shell.js'),shell);fs.chmodSync(shell,0o700);
 fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify({scripts:{test:script}}));
 fs.writeFileSync(path.join(dir,'a.js'),"require('assert').strictEqual(process.env.npm_lifecycle_event,'test'); require('assert').strictEqual(process.env.npm_lifecycle_script,'"+script+"');require('assert').strictEqual(process.env.SAJU_SHARD_FIRST,undefined);");
 fs.writeFileSync(path.join(dir,'b.js'),"require('assert').strictEqual(process.argv[2],'--summary');");
 const e={PATH:process.env.PATH,HOME:dir,TMPDIR:dir,NODE_ENV:'test',CI:'true',TZ:'UTC',npm_config_offline:'true',npm_config_script_shell:shell,SAJU_SHARD_FIRST:'1',SAJU_SHARD_LAST:'3',SAJU_SHARD_MANIFEST:M.hash(script),SAJU_SHARD_RECEIPT:receipt};
 let d=spawnSync('npm',['test'],{cwd:dir,env:e,encoding:'utf8'});A.equal(d.status,0,d.stderr);
 const rows=JSON.parse(fs.readFileSync(receipt));A(M.validateRows(rows,[1,3],M.manifest(script)));
 fs.unlinkSync(receipt);fs.writeFileSync(path.join(dir,'a.js'),'process.exitCode=7');d=spawnSync('npm',['test'],{cwd:dir,env:e,encoding:'utf8'});A.equal(d.status,7);A.equal(JSON.parse(fs.readFileSync(receipt)).length,1);
 fs.unlinkSync(receipt);d=spawnSync(shell,['-c','node b.js'],{cwd:dir,env:e,encoding:'utf8'});A.notEqual(d.status,0);A(!fs.existsSync(receipt));
}finally{fs.rmSync(dir,{recursive:true,force:true});}
console.log('PASS exact '+m.a.length+' occurrence manifest, '+bad.length+' aggregate tamper controls, real npm lifecycle and early failure.');
