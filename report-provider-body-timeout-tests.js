'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('./server'),'utf8');
async function check({provider,rejected=false}){
 let timer,consuming,requests=0,journaled=0,cleared=0;
 const started=new Promise(resolve=>{consuming=resolve});
 const context={module:{exports:{}},__dirname,require,AbortController,URL,console,
  process:{env:{REPORT_MODEL:'gpt-4.1',OPENAI_API_KEY:'synthetic',...(provider==='custom'?{REPORT_MODEL_URL:'https://mock.invalid'}:{})}},
  setTimeout(fn){timer=fn;return 1},clearTimeout(){cleared++;timer=null},
  fetch:async(_url,{signal})=>{
   requests++;
   const read=()=>new Promise((_resolve,reject)=>{
    signal.addEventListener('abort',()=>reject(signal.reason),{once:true});consuming();
   });
   return {ok:!rejected,status:rejected?429:200,json:read,text:read};
  }};
 vm.runInNewContext(source,context);
 const promise=(provider==='custom'?context.callModel:context.module.exports.callOpenAI)({},()=>{journaled++});
 await started;
 assert.equal(typeof timer,'function','provider timeout must remain active after the headers arrive');
 timer();
 await assert.rejects(promise,{message:'AI report service timed out'});
 assert.equal(requests,1);assert.equal(journaled,0);assert.equal(cleared,1);
}
(async()=>{
 for(const options of [{provider:'openai'},{provider:'openai',rejected:true},{provider:'custom'}])await check(options);
 console.log('PASS stalled provider body times out after headers without retry or a false completed response');
})().catch(e=>{console.error(e);process.exitCode=1});
