'use strict';
// Conservative diagnostic only. npm's original command/flags/lifecycle,
// environment, timeout and status remain authoritative. No child output
// is ever printed; a unique manifest filename is only a stack hint.
const fs=require('node:fs'),path=require('node:path');
const MAX_TAIL=65536;
function commandManifest(script){
 if(typeof script!=='string'||!script)return null;
 const parts=script.split(' && ');
 if(!parts.every(v=>/^node [A-Za-z0-9][A-Za-z0-9._-]*\.js(?: --(?:summary|preflight))?$/.test(v)))return null;
 return parts.map((part,index)=>({index:index+1,filename:part.split(' ')[1]}));
}
function safeHint(value,script){
 const list=commandManifest(script);
 if(!list||!value||!Number.isSafeInteger(value.index)||value.hintKind!=='terminal-stack-unique')return null;
 const found=list.find(row=>row.index===value.index);
 if(!found||found.filename!==value.filename||list.filter(row=>row.filename===found.filename).length!==1)return null;
 return {...found,hintKind:'terminal-stack-unique'};
}
function terminalStackHint(tail,repo,script){
 const list=commandManifest(script);
 if(!list||typeof tail!=='string'||!path.isAbsolute(repo)||tail.length>MAX_TAIL)return null;
 const lines=tail.split(/\r?\n/);
 // Do not inspect npm's echoed package command, arbitrary markers or
 // message payloads. Only an error header and normal stack-frame lines
 // in the terminal segment are considered. If more than one test appears,
 // the logged error is ambiguous (test fixtures can call other tests).
 const headers=[];
 for(let i=0;i<lines.length;i++)if(/^(?:AssertionError(?: \[[A-Z_]+\])?|(?:[A-Za-z]+)?Error)(?::|$)/.test(lines[i]))headers.push(i);
 if(headers.length!==1)return null;
 const start=headers[0],segment=lines.slice(start+1);
 const prefix=path.resolve(repo)+path.sep;
 const candidates=new Set();
 for(const line of segment){
  // Node absolute-path frames only, e.g. at async check (/repo/test.js:1:2).
  // No loose basename match, no source snippets, no arbitrary markers.
  const m=/^\s+at (?:[^()\r\n]* \()?([^()\r\n]+\.js):\d+:\d+\)?\s*$/.exec(line);
  if(!m||!m[1].startsWith(prefix))continue;
  const file=m[1].slice(prefix.length);
  if(list.some(row=>row.filename===file))candidates.add(file);
 }
 if(candidates.size!==1)return null;
 const filename=[...candidates][0],hits=list.filter(row=>row.filename===filename);
 if(hits.length!==1)return null;
 return safeHint({...hits[0],hintKind:'terminal-stack-unique'},script);
}
function readHint(log,repo,script){
 let fd;
 try{
  const stat=fs.lstatSync(log);if(!stat.isFile())return null;
  fd=fs.openSync(log,'r');const size=Math.min(stat.size,MAX_TAIL),buf=Buffer.alloc(size);
  const n=fs.readSync(fd,buf,0,size,stat.size-size);
  return terminalStackHint(buf.subarray(0,n).toString('utf8'),repo,script);
 }catch{return null;}finally{if(fd!==undefined)fs.closeSync(fd);}
}
module.exports={commandManifest,safeHint,terminalStackHint,readHint};
