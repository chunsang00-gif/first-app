'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process'),H=require('./team-offline-failure-hint');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'saju-offline-stack-test-'));
try{
 const script='node first.js --summary && node middle.js --preflight && node last.js',env={PATH:process.env.PATH||'/usr/bin:/bin',HOME:dir,NODE_ENV:'test',CI:'true',TZ:'UTC',npm_config_offline:'true'};
 const pkg={name:'offline-diagnostic',version:'1.0.0',scripts:{test:script}};
 fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify(pkg));
 fs.writeFileSync(path.join(dir,'first.js'),"require('node:assert/strict').equal(process.argv[2],'--summary');require('fs').appendFileSync('seen','first,');console.log('OFFLINE_COMMAND_FAILURE=3 last.js');");
 fs.writeFileSync(path.join(dir,'middle.js'),"require('node:assert/strict').equal(process.argv[2],'--preflight');require('fs').appendFileSync('seen','middle,');require('node:assert/strict').equal('private diagnostic value','expected');");
 fs.writeFileSync(path.join(dir,'last.js'),"require('fs').appendFileSync('seen','last,');");
 const log=path.join(dir,'npm.log');
 function run(){const fd=fs.openSync(log,'w',0o600);try{return spawnSync('npm',['test'],{cwd:dir,env,stdio:['ignore',fd,fd],timeout:20000});}finally{fs.closeSync(fd)}}
 let r=run();A.equal(r.status,1);A.equal(fs.readFileSync(path.join(dir,'seen'),'utf8'),'first,middle,');
 const hint=H.readHint(log,dir,script);A.deepEqual(hint,{index:2,filename:'middle.js',hintKind:'terminal-stack-unique'});
 A(!JSON.stringify(hint).includes('private'));A(!JSON.stringify(hint).includes(dir));
 // Fake markers, wrong root paths, two known test frames, repeated errors,
 // invalid manifests and forged structured summaries all fail closed.
 for(const text of [
  'OFFLINE_COMMAND_FAILURE=2 middle.js',
  'Error: marker\n at Object.<anonymous> (/elsewhere/middle.js:1:2)',
  'Error: marker\n at Object.<anonymous> ('+dir+'/middle.js:1:2)\n at Object.<anonymous> ('+dir+'/last.js:1:2)',
  'Error: marker\n at '+dir+'/middle.js:1:2\nError: another\n at '+dir+'/middle.js:1:2',
  'Error: marker\n at '+dir+'/unknown.js:1:2',
  'Error: marker\n at '+dir+'/nested/middle.js:1:2'
 ])A.equal(H.terminalStackHint(text,dir,script),null);
 A.equal(H.safeHint({...hint,filename:'private.js'},script),null);A.equal(H.safeHint({...hint,index:999},script),null);
 A.equal(H.safeHint({...hint,hintKind:'user-text'},script),null);A.equal(H.commandManifest('node first.js && echo secret'),null);
 A.equal(H.terminalStackHint('Error: marker\n at '+dir+'/middle.js:1:2',dir,'node middle.js && node middle.js --preflight'),null);
 fs.unlinkSync(path.join(dir,'seen'));fs.writeFileSync(path.join(dir,'middle.js'),"require('fs').appendFileSync('seen','middle,');console.log('OFFLINE_COMMAND_FAILURE=3 last.js');");
 r=run();A.equal(r.status,0);A.equal(fs.readFileSync(path.join(dir,'seen'),'utf8'),'first,middle,last,');A.equal(H.readHint(log,dir,script),null);
 const manifest=H.commandManifest(require('./package.json').scripts.test);A(manifest&&manifest.length>300);for(const row of manifest)A(fs.existsSync(path.join(__dirname,row.filename)));
 console.log(JSON.stringify({failure:1,success:1,negative:11,manifestCount:manifest.length,rawOutputPublished:false}));
}finally{fs.rmSync(dir,{recursive:true,force:true});}
