'use strict';
const A=require('assert/strict'),fs=require('fs'),vm=require('vm'),F=require('./report-facts-node'),H=require('./qa-money95-composite-run'),Author=require('./qa-money-overlap-risk-normal-author'),{ctx}=require('./run-v29-compact-both35'),p=F.build(Author.INPUT,2027),old=structuredClone(vm.runInNewContext(fs.readFileSync('run-v27-growth35.js','utf8').match(/^const ctx=.*;$/m)[0]+'\nctx',{H,require,P:require('./qa-decision-followthrough-history-proof')}));
const onlyH={...old,kind:H.V28_KIND,history:ctx.history},onlyM={...ctx,kind:H.V28_MONEY_KIND,history:old.history};for(const x of [ctx,old,onlyH,onlyM])A(H.contextRow(p,x));
let n=0;for(const [f,owner,other] of [
 ['qa-decision-followthrough-compact-proof.js',onlyH,onlyM],['qa-decision-followthrough-compact-v2-proof.js',onlyH,onlyM],
 ['qa-integrated-duration-local.js',onlyM,onlyH],['qa-integrated-money-current-proof.js',onlyM,onlyH],['qa-compact-integrated-money-v3.js',onlyM,onlyH]]){
 const buf=fs.readFileSync(f);try{fs.appendFileSync(f,'\n// wrong pin\n');A.equal(H.contextRow(p,ctx),null);A.equal(H.contextRow(p,owner),null);A(H.contextRow(p,other));A(H.contextRow(p,old));fs.unlinkSync(f);A.equal(H.contextRow(p,ctx),null);A.equal(H.contextRow(p,owner),null);A(H.contextRow(p,other));A(H.contextRow(p,old));n++;}finally{fs.writeFileSync(f,buf)}}
console.log(JSON.stringify({status:'PASS',fiveIndependentSourcePins:n,tamperAndMissingDenied:true,oppositeLaneAndOldRemainAccepted:true}));
