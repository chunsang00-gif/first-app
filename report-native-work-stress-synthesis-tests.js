'use strict';
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual;
const N=require('./report-paid-native-buyer-synthesis'),helper=require('./report-native-work-stress-synthesis'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),server=require('./server');
const orig=server.callOpenAI,captured=[];
server.callOpenAI=async(q,...args)=>{
 if(q.stage!=='synthesis'||!N.build(q))return orig(q,...args);
 const old=global.fetch;
 global.fetch=async(...a)=>{const res=await old(...a);return {...res,json:async()=>{const data=await res.json(),request=JSON.parse(a[1].body);captured.push({q:structuredClone(q),raw:JSON.parse(data.output_text),payload:JSON.parse(request.input[1].content),schema:request.text.format.schema});return data;}};};
 try{return await orig(q,...args);}finally{global.fetch=old;}
};
const W=require('./qa-authored-work62-full-rehearsal'),S=require('./qa-authored-stress86-full-rehearsal');
(async()=>{
 const q=N.qualify, pairs=[];let negative=0;
 for(const [f,reverse] of [[W,false],[S,false],[S,true]]){
  N.qualify=()=>false;
  let before;try{before=await f.rehearse('authored',reverse);}finally{N.qualify=q;}
  const after=await f.rehearse('authored',reverse);
  assert.equal(after.result.status,'ready');
  assert.equal(after.actualModelCalls,0);assert.equal(after.merchantCalls,0);
  const old=structuredClone(before.result.report),report=after.result.report;
  assert.match(report.finalJudgment.body[0],f===W?/실제 작업 기록/:/처음부터 맡기로 한 일과 새로 들어온 부탁/);
  assert.equal(report.finalJudgment.closingQuestion,f===W?'실제로 하는 일과 배우려는 기술, 배울 여건을 아직 모르므로 어느 선택이 더 나을지 이 풀이만으로 정할 수는 없습니다.':'실제 스트레스의 원인과 건강 상태를 알지 못하므로 이 사주만으로 어느 쪽을 선택해야 할지 정할 수는 없습니다.');
  for(const [k,v] of [['cover',['description']],['finalJudgment',['body','closingQuestion','strengths','watchouts']]])for(const field of v){assert(!eq(old[k][field],report[k][field]));old[k][field]=report[k][field];}
  assert.deepEqual(report,old);assert.deepEqual(after.result.qa,before.result.qa);assert.deepEqual(after.result.coverage,before.result.coverage);assert.deepEqual(after.checkpoints,before.checkpoints);
  assert.equal(report.meta.deliveryContract.saleApproved,false);
  const x=captured.at(-1),candidate=helper.build(x.q);assert(candidate);assert.deepEqual(x.payload.task.sourceOwnedBuyerSynthesis,candidate);assert.deepEqual(P.inspect(x.q,x.payload,x.schema),[]);
  assert.deepEqual(D.decode(x.raw,x.q).finalJudgment,report.finalJudgment);
  for(const [key,fields] of [['cover',['headline','description']],['finalJudgment',['headline','body','closingQuestion','strengths','watchouts']]])for(const field of fields){
   const bad=structuredClone(x.raw);bad[key][field]=Array.isArray(bad[key][field])?['변조']:bad[key][field]+' 변조';assert.throws(()=>D.decode(bad,x.q));negative++;
   const schema=structuredClone(x.schema);delete schema.properties[key].properties[field].enum;assert(P.inspect(x.q,x.payload,schema).length);negative++;
  }
  for(const [id,topic] of f===W?[['career','growth']]:[['stress','trigger'],['stress','response']]){
   const original=x.q.completedReport.sections.find(s=>s.id===id),i=original.bodyTopics.indexOf(topic),ei=original.evidence.findIndex(e=>e.startsWith(topic+': '));
   for(const edit of [s=>s.body[i]+=' 변조',s=>s.bodyLabels[i]+=' 변조',s=>s.evidence[ei]+=' 변조',s=>s.evidence.splice(ei,1),s=>s.bodyTopics[i]='fake']){
    const bad=structuredClone(x.q);edit(bad.completedReport.sections.find(s=>s.id===id));assert.equal(helper.build(bad),null);assert(P.inspect(bad,x.payload,x.schema).length);negative++;
   }
  }
  for(const edit of [q=>q.facts.chart.hour='甲子',q=>q.completedReport.meta.readerDecision='다른 고민',q=>q.completedReport.meta.chart.day='甲子',q=>q.qaFakePreview=true,q=>q.requestedSections=['career'],q=>q.includeFinal=false,q=>q.factBindings=[]]){
   const bad=structuredClone(x.q);edit(bad);assert.equal(helper.build(bad),null);negative++;
  }
  for(const ref of candidate.sourceRefs){const bad=structuredClone(x.payload);bad.source[ref].stem='변조';assert(P.inspect(x.q,bad,x.schema).length);negative++;}
  pairs.push({profile:f.INPUT.birthDate,reverse,body:report.finalJudgment.body});
 }
 const f=require('./report-facts-node'),bad=structuredClone(captured[0].q),rev='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.';
 bad.facts=f.build({...bad.facts.calculationInput,readerDecision:rev},2027);bad.completedReport.meta.readerDecision=rev;assert.equal(helper.build(bad),null);negative++;
 console.log(JSON.stringify({pairs,changedFields:5,negative,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
