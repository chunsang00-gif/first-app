'use strict';
const assert=require('node:assert/strict'),{run}=require('./qa-normal-domain-kst-rehearsal'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),{usedPaths}=require('./report-source-ledger'),{reopen}=require('./report-native-fixed-normal-tests'),{specs}=require('./report-native-domain-readers');
function alter(dest,src,id,topic){const a=dest.sections.find(x=>x.id===id),b=src.sections.find(x=>x.id===id),i=a.bodyTopics.indexOf(topic);assert(i>=0);assert.equal(i,b.bodyTopics.indexOf(topic));for(const field of ['body','bodyLabels','evidence']){assert.notEqual(a[field][i],b[field][i]);a[field][i]=b[field][i];}}
async function main(){
 let count=0,negative=0;
 const generate=require('./report-server-contract').generate;
 let reads=0,calls=0;
 const input={get birthDate(){reads++;throw Error('unexpected chart read');}};
 const cp=new Proxy([],{get(){reads++;throw Error('unexpected resume read')}});
 for(const {flag} of Object.values(specs))for(const options of [{[flag]:true},{[flag]:false},{[flag]:undefined},Object.create({[flag]:true}),Object.defineProperty({},flag,{get(){reads++;throw Error('unexpected getter')}})]){
  await assert.rejects(()=>generate(input,()=>{calls++},()=>{},()=>{},cp,options),/NATIVE_DOMAIN_WRITER_NOT_GENERATION_OPTION/);negative++;
 }
 assert.equal(reads,0);assert.equal(calls,0);
 for(const kst of [false,true])for(const reverse of [false,true]){
  const old=await run(reverse,kst,true),now=await run(reverse,kst);
  for(const x of [old,now]){
   assert.equal(x.result.status,'ready');assert.equal(x.result.qa.pass,true);
   assert.equal(x.requests.length,6);assert.equal(x.checkpoints.length,5);assert.equal(x.network,0);
   assert.equal(x.result.report.meta.deliveryContract.actualChapterCount,6);assert.equal(x.result.report.meta.deliveryContract.actualTopicCount,14);assert.equal(x.result.report.meta.deliveryContract.saleApproved,false);
  }
  assert.deepEqual(old.requests[0].q,now.requests[0].q);
  assert.deepEqual(old.result.qa,now.result.qa);assert.deepEqual(old.result.coverage,now.result.coverage);
  const expected=structuredClone(old.result.report),cps=structuredClone(old.checkpoints),r=now.result.report;
  if(!kst){
   const batch=now.requests.find(x=>x.q.requestedSections.includes('money'));
   for(const [id,spec] of Object.entries(specs)){
    assert.equal(batch.q[spec.flag],true);
    const proof=batch.p.task.chapters[id].topics[spec.topic][spec.key],raw=batch.raw.chapters[id].paragraphs[spec.topic];assert(proof);
    alter(expected,r,id,spec.topic);alter(cps.find(x=>x.ids.includes(id)),r,id,spec.topic);
    assert.deepEqual(raw.basis.refs,proof.sourceRefs);
    const s=r.sections.find(x=>x.id===id),i=s.bodyTopics.indexOf(spec.topic);
    assert.equal(s.body[i],proof.text);assert.equal(s.bodyLabels[i],proof.label);assert.deepEqual(usedPaths(s,spec.topic),proof.sourceRefs);
    for(const mutate of [v=>v.text+='!',v=>v.label+='!',v=>v.basis.interpretation+='!',v=>v.basis.condition+='!',v=>v.basis.limit+='!',v=>v.basis.refs.reverse(),v=>v.basis.refs.push(v.basis.refs[0])]){
     const x=structuredClone(batch.raw);mutate(x.chapters[id].paragraphs[spec.topic]);assert.throws(()=>decoder.decode(x,batch.q));negative++;
    }
    const s2=structuredClone(batch.s),slot=s2.properties.chapters.properties[id].properties.paragraphs.properties[spec.topic];delete (slot.anyOf?.[0]||slot).properties.text.enum;
    assert(preflight.inspect(batch.q,batch.p,s2).length);negative++;
   }
   const {current}=require('./qa-normal-domain-kst-rehearsal').careerHeaderDelta(old,now);
   Object.assign(expected.sections.find(x=>x.id==='career'),current);
   Object.assign(cps.flatMap(x=>x.sections).find(x=>x.id==='career'),current);
  }else{
   const synth=now.requests.find(x=>x.q.stage==='synthesis'),prior=old.requests.find(x=>x.q.stage==='synthesis');
   assert.equal(synth.q.paidNativeBuyerSynthesis,true);assert.equal(prior.q.paidNativeBuyerSynthesis,undefined);
   assert.equal(r.cover.headline,'사주와 MBTI를 함께 살펴본 풀이');assert.equal(r.finalJudgment.headline,'돈에 관한 두 선택의 판단 조건');
   for(const [k,fields] of [['cover',['description']],['finalJudgment',['body','closingQuestion']]])for(const f of fields){
    assert.notDeepEqual(expected[k][f],r[k][f]);expected[k][f]=structuredClone(r[k][f]);
   }
   for(const mutate of [x=>x.cover.headline+='!',x=>x.cover.description+='!',x=>x.finalJudgment.headline+='!',x=>x.finalJudgment.body.push('!'),x=>x.finalJudgment.closingQuestion+='!']){
    const raw=structuredClone(synth.raw);mutate(raw);assert.throws(()=>decoder.decode(raw,synth.q));negative++;
   }
  }
  const synthesis=now.requests.find(x=>x.q.stage==='synthesis').p.task.sourceOwnedBuyerSynthesis;const recap=synthesis.recap;assert(recap&&synthesis.earningRecap);
  const currentSummary=require('./qa-normal-domain-kst-rehearsal').assertCurrentMoneySummary(now,reverse);
  if(!kst){
   const prior=old.requests.find(x=>x.q.stage==='synthesis').p.task.sourceOwnedBuyerSynthesis;assert(prior);assert.equal(prior.earningRecap,undefined);
   assert.deepEqual(expected.finalJudgment.body,prior.body);assert.equal(expected.finalJudgment.closingQuestion,prior.closingQuestion);
   assert.notDeepEqual(expected.finalJudgment.body,currentSummary.body);assert.notEqual(expected.finalJudgment.closingQuestion,currentSummary.closingQuestion);
   Object.assign(expected.finalJudgment,structuredClone(currentSummary));
  }
  for(const field of ['strengths','watchouts']){assert.notDeepEqual(expected.finalJudgment[field],r.finalJudgment[field]);assert.deepEqual(r.finalJudgment[field],recap[field]);expected.finalJudgment[field]=structuredClone(recap[field]);}
  assert.deepEqual(expected,r);assert.deepEqual(cps,now.checkpoints);
  if(!reverse){const resumed=await run(reverse,kst,false,now.checkpoints.slice(0,4));assert.deepEqual(resumed.result,now.result);assert.equal(resumed.requests.length,2);assert.equal(resumed.checkpoints.length,1);assert.equal(resumed.network,0);await reopen([old.result,now.result]);}
  count+=2;
 }
 console.log(JSON.stringify({ordinaryReports:count,orders:2,changedDomainRows:2,changedKstSummaryFields:5,negative,actualModelCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
