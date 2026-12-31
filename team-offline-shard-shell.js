#!/usr/bin/env node
'use strict';
// Restricted npm script-shell. Trust only the tracked exact npm test text;
// not a general shell, no eval, no shell interpolation or new command.
const fs=require('node:fs'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
try{
 const p=JSON.parse(fs.readFileSync('package.json','utf8')),script=p.scripts.test;
 const argv=process.argv.slice(2);
 if(argv.length!==2||argv[0]!=='-c'||argv[1]!==script||process.env.npm_lifecycle_event!=='test'||process.env.npm_lifecycle_script!==script||
 Object.hasOwn(p.scripts,'pretest')||Object.hasOwn(p.scripts,'posttest'))throw Error('SHARD_LIFECYCLE_REJECTED');
 const a=script.split(' && ');
 if(!a.every(v=>/^node [A-Za-z0-9][A-Za-z0-9._-]*\.js(?: --(?:summary|preflight))?$/.test(v)))throw Error('SHARD_MANIFEST_REJECTED');
 const lo=Number(process.env.SAJU_SHARD_FIRST),hi=Number(process.env.SAJU_SHARD_LAST),out=process.env.SAJU_SHARD_RECEIPT;
 if(!Number.isSafeInteger(lo)||!Number.isSafeInteger(hi)||lo<1||hi<lo||hi>a.length||!out||hash(script)!==process.env.SAJU_SHARD_MANIFEST)throw Error('SHARD_RANGE_REJECTED');
 const env={...process.env};for(const k of Object.keys(env))if(k.startsWith('SAJU_SHARD_'))delete env[k];delete env.npm_config_script_shell;
 const rows=[];
 for(let i=lo;i<=hi;i++){
  const [command,...args]=a[i-1].split(' '),start=Date.now();
  const result=spawnSync(command,args,{env,stdio:'inherit'});
  rows.push({index:i,commandSha256:hash(a[i-1]),exitCode:result.status,signal:result.signal||null,executionError:result.error?.code||null,elapsedMs:Date.now()-start});
  if(result.status!==0||result.signal||result.error)break;
 }
 fs.writeFileSync(out,JSON.stringify(rows),{flag:'wx',mode:0o600});
 const fail=rows.find(x=>x.exitCode!==0||x.signal||x.executionError);
 if(!fail)process.exitCode=rows.length===hi-lo+1?0:1;
 else if(Number.isInteger(fail.exitCode)&&fail.exitCode>0)process.exitCode=fail.exitCode;
 else if(fail.signal&&require('node:os').constants.signals[fail.signal])process.exitCode=128+require('node:os').constants.signals[fail.signal];
 else process.exitCode=fail.executionError==='ENOENT'?127:fail.executionError==='EACCES'?126:1;
}catch{console.error('Restricted offline npm shard failed.');process.exitCode=1}
