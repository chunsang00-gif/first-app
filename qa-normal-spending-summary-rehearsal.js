'use strict';
// Keyless, ordinary source-owned generation test. Baseline fixture alone
// scopes private qualifiers before generation, never alters a callback request. No
// public generation switch and no marked-preview contract in native path.
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract'),writer=require('./report-generation-request'),wire=require('./report-wire'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),audit=require('./report-instruction-audit');
const original=require('./qa-authored-money-full-rehearsal'),{Q1,Q2}=require('./report-money-spending-reader-v2');
const strip=x=>Array.isArray(x)?x.map(strip):!x||typeof x!=='object'?x:Object.fromEntries(Object.entries(x).filter(([k,v])=>!['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum','pattern','format'].includes(k)&&!(k==='title'&&typeof v==='string')).map(([k,v])=>[k,strip(v)]));
function compile(q){
 const p=writer.compile(q);audit.assertTransport(q,p);const s=writer.schema(q,wire.schemaFor(q,strip(require('./report-schema.json'))));preflight.assert(q,p,s);return {p,s};
}
function response(p,s){
 const raw=original.responseFor(p,s,'all-dimensions');
 // A normal mocked provider chooses exact enums as it must for the real
 // schema. All other fields use the independent original synthetic response.
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  for(const k of ['headline','description'])if(c[k].enum?.length===1)raw.cover[k]=c[k].enum[0];
  for(const k of ['headline','closingQuestion'])if(f[k].enum?.length===1)raw.finalJudgment[k]=f[k].enum[0];
  if(f.body.enum?.length===1)raw.finalJudgment.body=structuredClone(f.body.enum[0]);
  else if(f.body.items.enum?.length===1)raw.finalJudgment.body=[f.body.items.enum[0]];
 }
 return raw;
}
async function run(reverse=false,mode='both',resume=[]){
 assert.equal(process.env.NODE_ENV,'test');
 assert(!Object.keys(process.env).some(k=>/^RENDER(?:_|$)|^(?:OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL)(?:_|$)/.test(k)));
 assert(['legacy','spending','both'].includes(mode));
 const input={...original.INPUT,readerDecision:reverse?Q2:Q1},requests=[],checkpoints=[];
 let network=0;const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('UNEXPECTED_NETWORK')};
 const spending=require('./report-native-buyer-spending'),summary=require('./report-paid-native-buyer-synthesis');
 const oldSpending=spending.qualify,oldSummary=summary.qualify;
 if(mode==='legacy')spending.qualify=()=>false;
 if(mode!=='both')summary.qualify=()=>null;
 try{
  const result=await generate(input,async actual=>{
   assert.deepEqual(Reflect.ownKeys(actual).filter(k=>typeof k==='string'&&/^qa.*Preview$/.test(k)),[]);
   const q=structuredClone(actual);
   if(mode==='legacy')assert.equal(q.paidNativeBuyerSpending,undefined);
   if(mode!=='both')assert.equal(q.paidNativeBuyerSynthesis,undefined);
   const {p,s}=compile(q),raw=response(p,s),decoded=decoder.decode(raw,q);
   requests.push({actual:structuredClone(actual),q,p,s,raw,decoded:structuredClone(decoded)});
   return decoded;
  },()=>{},b=>checkpoints.push(structuredClone(b)),resume,{paidWholeNatalContext:true,enforceBuyerRoute:true});
  return {result,requests,checkpoints,network,input};
 }finally{spending.qualify=oldSpending;summary.qualify=oldSummary;global.fetch=oldFetch;}
}
module.exports={run,compile,response};
