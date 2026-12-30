'use strict';
const assert=require('node:assert/strict'),{run}=require('./qa-normal-native-mbti-comparison-rehearsal'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),{usedPaths}=require('./report-source-ledger'),{reopen}=require('./report-native-fixed-normal-tests');
const ID='mbti_contradiction',T='agreement',MARK='paidNativeMbtiComparisonReader',KEY='sourceOwnedNativeMbtiComparisonReader';
function alter(dest,src){
 const a=dest.sections.find(x=>x.id===ID),b=src.sections.find(x=>x.id===ID),i=a.bodyTopics.indexOf(T),e=a.evidence.findIndex(x=>x.startsWith(T+': '));
 assert(i>=0&&e>=0);assert.equal(i,b.bodyTopics.indexOf(T));assert.equal(e,b.evidence.findIndex(x=>x.startsWith(T+': ')));
 for(const k of ['body','bodyLabels','evidence']){const j=k==='evidence'?e:i;assert.notEqual(a[k][j],b[k][j]);a[k][j]=b[k][j];}
}
(async()=>{
 let count=0,negative=0,resumedCount=0;
 const generate=require('./report-server-contract').generate;
 let reads=0,calls=0;const input={get birthDate(){reads++;throw Error('unexpected chart read');}},cp=new Proxy([],{get(){reads++;throw Error('unexpected resume read')}});
 for(const options of [{[MARK]:true},{[MARK]:false},{[MARK]:undefined},Object.create({[MARK]:true}),Object.defineProperty({},MARK,{get(){reads++;throw Error('unexpected getter')}})]){
  await assert.rejects(()=>generate(input,()=>{calls++},()=>{},()=>{},cp,options),/NATIVE.*NOT_GENERATION_OPTION/);negative++;
 }
 assert.equal(reads,0);assert.equal(calls,0);
 for(const kst of [false,true])for(const reverse of [false,true]){
  const old=await run(reverse,kst,true),now=await run(reverse,kst);
  for(const x of [old,now]){
   assert.equal(x.result.status,'ready',JSON.stringify(x.result.qa));assert.equal(x.result.qa.pass,true);
   assert.equal(x.requests.length,6);assert.equal(x.checkpoints.length,5);assert.equal(x.network,0);
   assert.equal(x.result.report.meta.deliveryContract.actualChapterCount,6);assert.equal(x.result.report.meta.deliveryContract.actualTopicCount,14);assert.equal(x.result.report.meta.deliveryContract.saleApproved,false);
  }
  assert.deepEqual(old.requests[0].q,now.requests[0].q);
  assert.deepEqual(old.result.qa,now.result.qa);assert.deepEqual(old.result.coverage,now.result.coverage);
  const expected=structuredClone(old.result.report),cps=structuredClone(old.checkpoints),r=now.result.report,batch=now.requests.find(x=>x.q.requestedSections.includes(ID)),oldBatch=old.requests.find(x=>x.q.requestedSections.includes(ID));
  assert.equal(batch.q[MARK],true);assert.equal(oldBatch.q[MARK],undefined);assert.equal(batch.q.paidNativeMbtiDimensions,true);
  const proof=batch.p.task.chapters[ID].topics[T][KEY],raw=batch.raw.chapters[ID].paragraphs[T];assert(proof);assert.deepEqual(raw.basis.refs,proof.sourceRefs);assert.deepEqual(proof.sourceRefs,['person.mbti','natal.month.stem']);assert.equal(proof.additionalPaidTopic,false);
  // Only the source-owned ordinary anchor can change its chapter header.
  const h=require('./report-native-mbti-header'),task=batch.p.task.chapters[ID],header=task[h.marker],oldTask=oldBatch.p.task.chapters[ID];
  assert.equal(oldTask[h.marker],undefined);assert.deepEqual(h.build(batch.q,task,batch.p.source),header);
  assert.deepEqual(header.priorHeader,{title:'입력한 성격 유형과 출생 풀이',keyJudgment:'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.'});
  assert.deepEqual(header.sourceRefs,['person.mbti','natal.month.stem']);assert.equal(header.additionalPaidTopic,false);assert.equal(header.observedBehavior,false);assert.equal(header.sajuAgreementVerified,false);
  const resolved=require('./report-native-mbti-reader-copy').headerFor(proof.inputType,proof.monthRole);
  const oldSection=expected.sections.find(x=>x.id===ID),nowSection=r.sections.find(x=>x.id===ID),oldCP=cps.find(x=>x.ids.includes(ID));
  for(const k of ['title','keyJudgment']){
   assert.equal(oldSection[k],header.priorHeader[k]);assert.equal(oldCP.sections.find(x=>x.id===ID)[k],header.priorHeader[k]);
   assert.equal(nowSection[k],resolved[k]);assert.equal(nowSection[k],header[k]);assert.notEqual(nowSection[k],oldSection[k]);
   assert.deepEqual(batch.s.properties.chapters.properties[ID].properties[k].enum,[resolved[k]]);
   assert.equal(batch.raw.chapters[ID][k],resolved[k]);oldSection[k]=resolved[k];oldCP.sections.find(x=>x.id===ID)[k]=resolved[k];
  }
  alter(expected,r);alter(oldCP,r);
  const s=r.sections.find(x=>x.id===ID),i=s.bodyTopics.indexOf(T);
  assert.equal(s.body[i],proof.text);assert.equal(s.bodyLabels[i],proof.label);assert.deepEqual(usedPaths(s,T),proof.sourceRefs);
  for(const mutate of [v=>v.text+='!',v=>v.label+='!',v=>v.basis.interpretation+='!',v=>v.basis.condition+='!',v=>v.basis.limit+='!',v=>v.basis.refs.reverse(),v=>v.basis.refs.push(v.basis.refs[0])]){
   const bad=structuredClone(batch.raw);mutate(bad.chapters[ID].paragraphs[T]);assert.throws(()=>decoder.decode(bad,batch.q));negative++;
  }
  const other=structuredClone(batch.s),slot=other.properties.chapters.properties[ID].properties.paragraphs.properties[T];delete (slot.anyOf?.[0]||slot).properties.text.enum;
  assert(preflight.inspect(batch.q,batch.p,other).length);negative++;
  assert.deepEqual(expected,r);assert.deepEqual(cps,now.checkpoints);
  if(!reverse){
   const resumed=await run(reverse,kst,false,now.checkpoints.slice(0,2));assert.deepEqual(resumed.result,now.result);assert.equal(resumed.requests.length,4);assert.equal(resumed.checkpoints.length,3);assert.equal(resumed.network,0);resumedCount++;
   await reopen([old.result,now.result]);
  }
  count+=2;
 }
 console.log(JSON.stringify({ordinaryReports:count,orders:2,clocks:2,changedComparisonRows:1,negative,resumedCount,actualModelCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
