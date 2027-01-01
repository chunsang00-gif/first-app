'use strict';
// QA-only function-bounded test helper: no production import/export changes,
// no real provider, no keys, no network. Execute the actual internal function
// source with only unrelated guards stubbed and both dispatches instrumented.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
async function assertGuard(flag,code){
 const source=fs.readFileSync(path.join(__dirname,'server.js'),'utf8');
 const start=source.indexOf('\nasync function callModel('),end=source.indexOf('\n// Private operator QA:',start);
 A(start>=0&&end>start,'exact internal callModel boundary missing');
 const body=source.slice(start+1,end).trim();
 const guard="if(prompt!=null&&'"+flag+"' in Object(prompt))throw Error('"+code+"');";
 const at=body.indexOf(guard),externalAt=body.indexOf('if(process.env.REPORT_MODEL_URL)'),fetchAt=body.indexOf('await fetch('),fallbackAt=body.indexOf('return callOpenAI(prompt,onProviderResponse)');
 A(at>=0&&externalAt>at&&fetchAt>externalAt&&fallbackAt>at,'private marker guard must precede both provider routes');
 for(const configured of [false,true]){
  let fetchCalls=0,openAICalls=0,providerResponses=0;
  const mock={mockPath:configured?'custom':'openai'};
  const sandbox={process:{env:configured?{REPORT_MODEL_URL:'https://mock.invalid'}:{}},assertNoReaderReflectionPrompt:()=>{},assertNoPersonalPlanPrompt:()=>{},MODEL_TIMEOUT_MS:1000,AbortController,setTimeout,clearTimeout,
   fetch:async()=>{fetchCalls++;return {ok:true,text:async()=>JSON.stringify(mock)}},
   callOpenAI:async()=>{openAICalls++;return mock}};
  const callModel=vm.runInNewContext('('+body+'\n)',sandbox);
  for(const marker of [true,false,undefined])await A.rejects(()=>callModel({[flag]:marker},()=>{providerResponses++;}),e=>e?.message===code);
  await A.rejects(()=>callModel(Object.create({[flag]:true}),()=>{providerResponses++;}),e=>e?.message===code);
  A.equal(fetchCalls+openAICalls+providerResponses,0,'private marker must not reach either mock provider or response callback');
  // Positive harness control proves the unmarked function reaches exactly
  // the intended mocked path, not a stub that always throws the guard.
  const output=await callModel({});A.equal(output.mockPath,mock.mockPath);
  A.equal(fetchCalls,configured?1:0);A.equal(openAICalls,configured?0:1);
 }
}
module.exports={assertGuard};
