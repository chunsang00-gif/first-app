'use strict';
// Evaluate actual provider and runtime boundaries in isolated no-network
// fixtures. The compiler flag is private research, never a persisted option.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const marker='qaTeamworkReaderPreview';
const providerError=/QA_TEAMWORK_READER_PREVIEW_NEVER_BILLABLE/;
const optionError=/QA_TEAMWORK_READER_PREVIEW_NOT_GENERATION_OPTION/;
const poisoned=()=>Object.defineProperty({},marker,{get(){throw Error('marker getter must not run')}});
const cases=()=>[
 { [marker]:'teamwork-reader-v2' },{ [marker]:false },{ [marker]:null },{ [marker]:undefined },
 { [marker]:'invalid' },{ [marker]:{} },{ [marker]:[] },{ [marker]:0 },
 Object.create({[marker]:undefined}),Object.create({[marker]:'teamwork-reader-v2'}),poisoned()
];
async function run(){
 let cfgReads=0,networkCalls=0,callbacks=0,checkpointReads=0,chartReads=0,blocked=0;
 for(const env of [{NODE_ENV:'test'},
  {NODE_ENV:'test',OPENAI_API_KEY:'synthetic-do-not-use',REPORT_MODEL:'test-model'},
  {NODE_ENV:'test',REPORT_MODEL_URL:'http://127.0.0.1:1/mock',REPORT_MODEL_KEY:'synthetic-do-not-use'},
  {NODE_ENV:'production',RENDER:'true',OPENAI_API_KEY:'synthetic-do-not-use',REPORT_MODEL:'test-model',
   REPORT_MODEL_URL:'https://invalid.example/report'}]){
  const context={__dirname,require,module:{exports:{}},process:{env},console,
   AbortController,setTimeout,clearTimeout,fetch:async()=>{networkCalls++;return {ok:true,text:async()=>JSON.stringify({status:'legacy-mock'})}}};
  vm.runInNewContext(fs.readFileSync(require.resolve('./server'),'utf8')+'\nmodule.exports.callModel=callModel;',context);
  // Count sensitive config reads only after server module init.
  context.process.env=new Proxy(env,{get(t,k){if(['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_URL','REPORT_MODEL_KEY'].includes(k))cfgReads++;return Reflect.get(t,k)}});
  for(const prompt of cases())for(const name of ['callOpenAI','callModel']){
   await assert.rejects(context.module.exports[name](prompt,()=>callbacks++),providerError);blocked++;
  }
  for(const name of ['callOpenAI','callModel']){
   await assert.rejects(context.module.exports[name]({[marker]:'teamwork-reader-v2',qaCoreHourReaderPreview:'core-hour-reader-v2',qaWorkstyleReaderPreview:'workstyle-reader-v2',qaMoneyEarningReaderPreview:'money-earning-reader-v2',qaMoneySpendingReaderPreview:null,qaMoneySpendingSummaryPreview:undefined},()=>callbacks++),providerError);blocked++;
  }
 }
 const generate=require('./report-server-contract').generate;
 const inputPoison=new Proxy({},{get(){chartReads++;throw Error('chart input accessed before guard')}});
 const resumePoison=new Proxy([],{get(){checkpointReads++;throw Error('resume accessed before guard')}});
 for(const resume of [[],[{ids:['money','career'],sections:[]}],resumePoison])
  for(const options of [...cases(),{[marker]:'teamwork-reader-v2',qaCoreHourReaderPreview:'core-hour-reader-v2',qaWorkstyleReaderPreview:'workstyle-reader-v2',qaMoneyEarningReaderPreview:'money-earning-reader-v2',qaMoneySpendingReaderPreview:null,qaMoneySpendingSummaryPreview:undefined}]){
   await assert.rejects(generate(inputPoison,()=>callbacks++,()=>callbacks++,()=>callbacks++,resume,options),optionError);blocked++;
  }
 assert.equal(cfgReads,0);assert.equal(networkCalls,0);assert.equal(callbacks,0);assert.equal(checkpointReads,0);assert.equal(chartReads,0);
 const identity=require('./report-checkpoint-identity');
 const input={calendar:'solar',birthDate:'1990-06-15',birthTime:'12:00',gender:'male',mbti:'INFP',name:'offline-check'};
 const env={REPORT_MODEL:'mock-restart'};
 // Actual previous normal contract from local HEAD e669241 (remote 1762c6f).
 const prior='9462d27d6310ed682e81e7429add0faa0d90db2668977e2748e661ef9f268e6a';
 assert.notEqual(identity.signature(input,env),prior);
 assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:prior,batches:[]})},'historical',input,env),/generation contract changed; no paid resume/);
 const batches=[{ids:['money','career'],sections:[]}];
 assert.deepEqual(identity.resumeBatches({loadCheckpoint:()=>({identity:identity.signature(input,env),batches})},'current',input,env),batches);
 console.log(JSON.stringify({status:'pass',forbiddenCalls:blocked,cfgReads,networkCalls,callbacks,checkpointReads,chartReads,historicalResumeBlocked:true,currentIdentityReadable:true}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
