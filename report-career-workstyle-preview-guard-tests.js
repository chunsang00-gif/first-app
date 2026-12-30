'use strict';
// Explicit internal career preview is never a billable request, even if
// future caller accidentally supplies provider configuration. No network.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const marker='qaWorkstyleReaderPreview';
const fail=/QA_WORKSTYLE_READER_PREVIEW_NEVER_BILLABLE/;
async function run(){
 let networkCalls=0,callbacks=0,blocked=0;
 const mockResponse={ok:true,text:async()=>JSON.stringify({status:'legacy-mock'})};
 for(const env of [{NODE_ENV:'test'},
  {NODE_ENV:'test',OPENAI_API_KEY:'synthetic-do-not-use',REPORT_MODEL:'test-model'},
  {NODE_ENV:'test',REPORT_MODEL_URL:'http://127.0.0.1:1/mock',REPORT_MODEL_KEY:'synthetic-do-not-use'},
  {NODE_ENV:'production',RENDER:'true',OPENAI_API_KEY:'synthetic-do-not-use',REPORT_MODEL:'test-model',
   REPORT_MODEL_URL:'https://invalid.example/report'}]){
  const context={__dirname,require,module:{exports:{}},process:{env},console,
   AbortController,setTimeout,clearTimeout,fetch:async()=>{networkCalls++;return mockResponse;}};
  // Evaluate actual server functions, not a reimplementation. Expose its
  // private dispatcher only in this sandbox; no runtime API or export change.
  vm.runInNewContext(fs.readFileSync(require.resolve('./server'),'utf8')+'\nmodule.exports.callModel=callModel;',context);
  for(const prompt of [{[marker]:'workstyle-reader-v2'},{[marker]:false},{[marker]:null},
   {[marker]:undefined},{[marker]:'unknown'},Object.create({[marker]:'workstyle-reader-v2'})]){
   for(const name of ['callOpenAI','callModel']){
    await assert.rejects(context.module.exports[name](prompt,()=>callbacks++),fail);blocked++;
   }
  }
  assert.equal(networkCalls,0);assert.equal(callbacks,0);
 }
 const generate=require('./report-server-contract').generate;
 // Without a persisted version contract the compiler feature cannot be
 // passed as a generation option, whether a resume is empty or has history.
 for(const resume of [[],[{ids:['career'],sections:[]}]])
  for(const value of ['workstyle-reader-v2',false,undefined,null,'invalid']){
   await assert.rejects(generate(null,()=>callbacks++,()=>callbacks++,()=>callbacks++,resume,{[marker]:value}),
    /QA_WORKSTYLE_READER_PREVIEW_NOT_GENERATION_OPTION/);blocked++;
  }
 assert.equal(networkCalls,0);assert.equal(callbacks,0);
 // Historical exact identity from the preceding normal source tree
 // 5117c7d (legacy clock, mock-restart target). Changed contract must fail
 // closed rather than replay its previously accepted body under new rules.
 const input={calendar:'solar',birthDate:'1990-06-15',birthTime:'12:00',
  gender:'male',mbti:'INFP',name:'offline-check'};
 const identity=require('./report-checkpoint-identity');
 const prior='9969d6b88166956337ef5a474942568f7ad34ced143b77ed2bfc6226a9e01c2a';
 const env={REPORT_MODEL:'mock-restart'};
 assert.notEqual(identity.signature(input,env),prior);
 assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:prior,batches:[]})},
  'historical',input,env),/generation contract changed; no paid resume/);
 assert.deepEqual(identity.resumeBatches({loadCheckpoint:()=>({
  identity:identity.signature(input,env),batches:[{ids:['career'],sections:[]}]})},
  'current',input,env),[{ids:['career'],sections:[]}]);
 console.log(JSON.stringify({status:'pass',forbiddenCalls:blocked,networkCalls,callbacks,historicalResumeBlocked:true,currentIdentityReadable:true}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
