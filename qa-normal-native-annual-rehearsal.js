'use strict';
// Reuse the actual ordinary source-owned report path, isolating only the
// prospective annual authoring qualifier for the prior-report comparator.
const assert=require('node:assert/strict'),annual=require('./report-native-annual-reader'),domainKst=require('./qa-normal-domain-kst-rehearsal');
async function run(reverse=false,kst=false,baseline=false,resume=[]){
 assert.equal(process.env.NODE_ENV,'test');
 const old=annual.qualify;
 if(baseline)annual.qualify=()=>false;
 try{return await domainKst.run(reverse,kst,false,resume);}
 finally{annual.qualify=old;}
}
module.exports={run};
