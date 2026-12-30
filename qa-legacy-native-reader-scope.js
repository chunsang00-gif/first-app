'use strict';
// Historical marked compiler rehearsals intentionally preserve their original
// pre-promotion baselines. New ordinary-generation tests never use this helper.
// No public server/transport option; scoped private test stub restored on error.
async function historical(fn){
 if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^RENDER(?:_|$)|^(?:OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL)(?:_|$)/.test(k)))throw Error('keyless environment required');
 const m=require('./report-native-fixed-reader'),previous=m.adapt;
 m.adapt=(_request,result)=>({result,changed:[]});
 try{return await fn();}finally{m.adapt=previous;}
}
module.exports={historical};
