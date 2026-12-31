'use strict';
const A=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process'),M=require('./team-offline-shards');
const m=M.current(),commit='a'.repeat(40);
// Existing later ranges stay identical; only the measured old first range is split.
for(const count of [366,372,377,400]){
 const prev=[0,Math.floor(count*49/366),Math.floor(count*90/366),Math.floor(count*137/366),Math.floor(count*239/366),count].slice(1).map((v,i,a)=>[(i?a[i-1]:0)+1,v]);
 const now=M.ranges(count);A.equal(now.length,6);A.equal(now[0][0],prev[0][0]);A.equal(now[1][1],prev[0][1]);A.deepEqual(now.slice(2),prev.slice(1));
}
for(let count=6;count<=600;count++){
 const rr=M.ranges(count);A.equal(rr.length,6);A(rr.every(([lo,hi])=>lo<=hi));A.deepEqual(rr.flatMap(([lo,hi])=>Array.from({length:hi-lo+1},(_,i)=>lo+i)),Array.from({length:count},(_,i)=>i+1));
}
A.deepEqual(M.ranges(372).slice(0,2),[[1,23],[24,49]]);
A.throws(()=>M.ranges(5));A.throws(()=>M.ranges(6.5));
const yaml=fs.readFileSync(path.join(__dirname,'.github/workflows/team-offline-quality.yml'),'utf8');
A.deepEqual(yaml.match(/^\s+shard: \[([^\]]+)\]$/m)?.[1].split(', ').map(Number),m.ranges.map((_,i)=>i+1));

const receipts=m.ranges.map((range,i)=>({version:1,shard:i+1,range,count:m.a.length,manifestSha256:m.digest,helperSha256:M.helperHash(),runnerSha256:M.runnerHash(),before:{commit,clean:true},after:{commit,clean:true},npmExitCode:0,signal:null,executionError:null,rows:m.a.slice(range[0]-1,range[1]).map((s,j)=>({index:range[0]+j,commandSha256:M.hash(s),exitCode:0,signal:null,executionError:null,elapsedMs:1}))}));
A.equal(receipts.flatMap(x=>x.rows).length,m.a.length);A.deepEqual(receipts.flatMap(x=>x.rows).map(x=>x.index),m.a.map((_,i)=>i+1));A(M.aggregate(receipts,commit,m));
const bad=[x=>x.pop(),x=>x[1]=structuredClone(x[0]),x=>x[1].before.clean=false,x=>x[1].after.commit='b'.repeat(40),x=>x[1].manifestSha256='x',x=>x[1].runnerSha256='x',x=>x[1].helperSha256='x',x=>x[1].npmExitCode=1,x=>x[1].signal='SIGTERM',x=>x[1].executionError='ETIMEDOUT',x=>x[1].rows.pop(),x=>x[1].rows[0].exitCode=1,x=>x[1].rows[0].index++,x=>x[1].rows[0].commandSha256='x',x=>x[1].rows[0].executionError='ENOENT',x=>x[5].before.commit='b'.repeat(40),x=>x[5].range[0]--,x=>x[5].rows[0]=structuredClone(x[0].rows[0]),x=>x[0].range[1]++,x=>x[0].rows.push(structuredClone(x[1].rows[0])),x=>x.push(structuredClone(x[0]))];
for(const mutate of bad){const x=structuredClone(receipts);mutate(x);A.equal(M.aggregate(x,commit,m),false);}
A.throws(()=>M.manifest('node x.js && echo unexpected'));A.throws(()=>M.manifest('node x.js --unknown'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-npm-shard-test-'));
try{
 const evidence=path.join(dir,'evidence');fs.mkdirSync(evidence);
 for(const r of receipts)fs.writeFileSync(path.join(evidence,'shard-'+r.shard+'.json'),JSON.stringify(r));
 const aggregateCli=sha=>spawnSync(process.execPath,[require.resolve('./team-offline-shards'),'aggregate',evidence,sha],{encoding:'utf8'});
 A.equal(aggregateCli(commit).status,0);A.notEqual(aggregateCli('b'.repeat(40)).status,0);
 const extra=path.join(evidence,'shard-7.json');fs.writeFileSync(extra,JSON.stringify(receipts[0]));A.notEqual(aggregateCli(commit).status,0);fs.unlinkSync(extra);
 fs.unlinkSync(path.join(evidence,'shard-6.json'));A.notEqual(aggregateCli(commit).status,0);
 const shell=path.join(dir,'shell'),receipt=path.join(dir,'receipt.json'),script='node a.js && node a.js && node b.js --summary';
 fs.copyFileSync(path.join(__dirname,'team-offline-shard-shell.js'),shell);fs.chmodSync(shell,0o700);
 fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify({scripts:{test:script}}));
 fs.writeFileSync(path.join(dir,'a.js'),"require('assert').strictEqual(process.env.npm_lifecycle_event,'test'); require('assert').strictEqual(process.env.npm_lifecycle_script,'"+script+"');require('assert').strictEqual(process.env.SAJU_SHARD_FIRST,undefined);");
 fs.writeFileSync(path.join(dir,'b.js'),"require('assert').strictEqual(process.argv[2],'--summary');");
 const e={PATH:process.env.PATH,HOME:dir,TMPDIR:dir,NODE_ENV:'test',CI:'true',TZ:'UTC',npm_config_offline:'true',npm_config_script_shell:shell,SAJU_SHARD_FIRST:'1',SAJU_SHARD_LAST:'3',SAJU_SHARD_MANIFEST:M.hash(script),SAJU_SHARD_RECEIPT:receipt};
 let d=spawnSync('npm',['test'],{cwd:dir,env:e,encoding:'utf8'});A.equal(d.status,0,d.stderr);
 const rows=JSON.parse(fs.readFileSync(receipt));A(M.validateRows(rows,[1,3],M.manifest(script)));
 // A real two-range run must retain *both* repeated occurrences and exact args.
 fs.unlinkSync(receipt);d=spawnSync('npm',['test'],{cwd:dir,env:{...e,SAJU_SHARD_LAST:'1'},encoding:'utf8'});A.equal(d.status,0,d.stderr);
 const left=JSON.parse(fs.readFileSync(receipt));A(M.validateRows(left,[1,1],M.manifest(script)));
 fs.unlinkSync(receipt);d=spawnSync('npm',['test'],{cwd:dir,env:{...e,SAJU_SHARD_FIRST:'2'},encoding:'utf8'});A.equal(d.status,0,d.stderr);
 const right=JSON.parse(fs.readFileSync(receipt));A(M.validateRows(right,[2,3],M.manifest(script)));A(M.validateRows([...left,...right],[1,3],M.manifest(script)));

 fs.unlinkSync(receipt);fs.writeFileSync(path.join(dir,'a.js'),'process.exitCode=7');d=spawnSync('npm',['test'],{cwd:dir,env:e,encoding:'utf8'});A.equal(d.status,7);A.equal(JSON.parse(fs.readFileSync(receipt)).length,1);
 fs.unlinkSync(receipt);d=spawnSync(shell,['-c','node b.js'],{cwd:dir,env:e,encoding:'utf8'});A.notEqual(d.status,0);A(!fs.existsSync(receipt));
}finally{fs.rmSync(dir,{recursive:true,force:true});}
console.log('PASS exact '+m.a.length+' occurrence manifest, '+bad.length+' aggregate tamper controls, exact six matrix receipts, 595 range coverage checks, real npm lifecycle/split and early failure.');
