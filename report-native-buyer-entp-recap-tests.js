'use strict';
// Actual ordinary exact report contrast. No live provider or sale.
const assert=require('node:assert/strict'),N=require('./report-paid-native-buyer-synthesis'),recap=require('./report-native-buyer-recap'),D=require('./report-response-decoder'),P=require('./report-provider-preflight'),server=require('./server');
const orig=server.callOpenAI,captured=[];
server.callOpenAI=async(q,...args)=>{
 if(q.stage!=='synthesis'||!N.build(q)?.recap)return orig(q,...args);
 const old=global.fetch;global.fetch=async(...a)=>{const res=await old(...a);return {...res,json:async()=>{const data=await res.json(),request=JSON.parse(a[1].body);captured.push({q:structuredClone(q),raw:JSON.parse(data.output_text),payload:JSON.parse(request.input[1].content),schema:request.text.format.schema});return data;}};};
 try{return await orig(q,...args);}finally{global.fetch=old;}
};
const E=require('./qa-authored-money94entp-full-rehearsal'),I=require('./qa-normal-native-mbti-comparison-rehearsal');
(async()=>{
 const old=recap.qualify;let before;
 recap.qualify=(q,base)=>{const result=old(q,base);return result?.strengths[0].startsWith('일의 순서를 배웠다면')?null:result;};
 try{before=await E.rehearse();}finally{recap.qualify=old;}
 const after=await E.rehearse();assert.equal(after.result.status,'ready');assert.equal(after.actualModelCalls,0);assert.equal(after.merchantCalls,0);
 const expected=structuredClone(before.result.report);
 for(const field of ['strengths','watchouts']){assert.notDeepEqual(expected.finalJudgment[field],after.result.report.finalJudgment[field]);expected.finalJudgment[field]=after.result.report.finalJudgment[field];}
 assert.deepEqual(expected,after.result.report);assert.deepEqual(before.result.qa,after.result.qa);assert.deepEqual(before.result.coverage,after.result.coverage);assert.deepEqual(before.checkpoints,after.checkpoints);
 const x=captured.at(-1),c=N.build(x.q);assert(c.recap);assert.deepEqual(P.inspect(x.q,x.payload,x.schema),[]);assert.deepEqual(c.recap,recap.build(x.q,c));
 assert(c.recap.strengths[0].startsWith('일의 순서를 배웠다면'));assert(c.recap.watchouts[0].includes('누가 정리할지'));assert.equal(c.recap.additionalPaidTopic,false);
 assert.deepEqual(D.decode(x.raw,x.q).finalJudgment,after.result.report.finalJudgment);
 let negative=0;
 for(const [id,t] of [['career','workstyle'],['relationship','closeness']]){
  for(const edit of [s=>s.body[s.bodyTopics.indexOf(t)]+='변조',s=>s.bodyLabels[s.bodyTopics.indexOf(t)]+='변조',s=>s.evidence[s.evidence.findIndex(e=>e.startsWith(t+': '))]+='변조',s=>s.evidence.push(s.evidence.find(e=>e.startsWith(t+': '))),s=>s.keyJudgment+='변조']){
   const bad=structuredClone(x.q);edit(bad.completedReport.sections.find(s=>s.id===id));assert.equal(recap.qualify(bad,c),null);assert(P.inspect(bad,x.payload,x.schema).length);negative++;
  }
 }
 for(const field of ['strengths','watchouts']){
  const raw=structuredClone(x.raw);raw.finalJudgment[field]=['변조'];assert.throws(()=>D.decode(raw,x.q));negative++;
  const schema=structuredClone(x.schema);delete schema.properties.finalJudgment.properties[field].enum;assert(P.inspect(x.q,x.payload,schema).length);negative++;
 }
 const i=await I.run(false,true,false);assert.equal(i.result.status,'ready');assert(i.result.report.finalJudgment.strengths[0].startsWith('새 방법을 제안할 때'));assert.equal(i.network,0);
 assert.equal(after.result.report.meta.deliveryContract.saleApproved,false);
 console.log(JSON.stringify({ordinaryReports:3,changedFields:2,negative,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
