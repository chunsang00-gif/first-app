'use strict';
const assert=require('node:assert/strict'),mbti=require('./report-native-mbti-comparison'),{generate}=require('./report-server-contract'),decoder=require('./report-response-decoder');
const original=require('./qa-authored-money-full-rehearsal'),{compile,response}=require('./qa-normal-spending-summary-rehearsal'),{Q1,Q2}=require('./report-money-spending-reader-v2'),domain=require('./report-native-domain-readers');
async function run(reverse=false,kst=false,baseline=false,resume=[]){
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(?:RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL)(?:_|$)/.test(k)));
 const input={...original.INPUT,...(kst?{birthCountry:'KR',birthCity:'서울'}:{}),readerDecision:reverse?Q2:Q1},requests=[],checkpoints=[];
 const old=mbti.qualify,fetch=global.fetch;let network=0;global.fetch=()=>{network++;throw Error('NETWORK_DENIED')};if(baseline)mbti.qualify=()=>false;
 try{
  const result=await generate(input,async actual=>{
   assert.deepEqual(Reflect.ownKeys(actual).filter(k=>typeof k==='string'&&/^qa.*Preview$/.test(k)),[]);
   const q=structuredClone(actual),{p,s}=compile(q),raw=response(p,s);
   for(const [id,spec] of Object.entries(domain.specs)){
    const proof=p.task?.chapters?.[id]?.topics?.[spec.topic]?.[spec.key];if(proof)raw.chapters[id].paragraphs[spec.topic].basis.refs=[...proof.sourceRefs];
   }
   for(const [id,topic,key] of [['year_2027','change','sourceOwnedNativeAnnualChangeReader'],['mbti_contradiction','agreement','sourceOwnedNativeMbtiComparisonReader']]){
    const proof=p.task?.chapters?.[id]?.topics?.[topic]?.[key];if(proof)raw.chapters[id].paragraphs[topic].basis.refs=[...proof.sourceRefs];
   }
   const decoded=decoder.decode(raw,q);requests.push({q,p,s,raw,decoded:structuredClone(decoded)});return decoded;
  },()=>{},b=>checkpoints.push(structuredClone(b)),resume,{paidWholeNatalContext:true,enforceBuyerRoute:true});
  return {result,requests,checkpoints,input,network};
 }finally{mbti.qualify=old;global.fetch=fetch;}
}
module.exports={run};
