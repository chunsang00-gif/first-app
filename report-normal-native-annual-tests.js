'use strict';
const assert=require('node:assert/strict'),{run}=require('./qa-normal-native-annual-rehearsal'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),{usedPaths}=require('./report-source-ledger'),{reopen}=require('./report-native-fixed-normal-tests');
const ID='year_2027',KEY='sourceOwnedNativeAnnualChangeReader',MARK='paidNativeAnnualChangeReader';
function alter(dest,src){
 const a=dest.sections.find(x=>x.id===ID),b=src.sections.find(x=>x.id===ID),i=a.bodyTopics.indexOf('change'),ei=a.evidence.findIndex(x=>x.startsWith('change: '));
 assert(i>=0&&ei>=0);assert.equal(i,b.bodyTopics.indexOf('change'));assert.equal(ei,b.evidence.findIndex(x=>x.startsWith('change: ')));
 for(const field of ['body','bodyLabels']){assert.notEqual(a[field][i],b[field][i]);a[field][i]=b[field][i];}
 assert.notEqual(a.evidence[ei],b.evidence[ei]);a.evidence[ei]=b.evidence[ei];
}
async function main(){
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
   assert.equal(x.result.status,'ready');assert.equal(x.result.qa.pass,true);
   assert.equal(x.requests.length,6);assert.equal(x.checkpoints.length,5);assert.equal(x.network,0);
   assert.equal(x.result.report.meta.deliveryContract.actualChapterCount,6);assert.equal(x.result.report.meta.deliveryContract.actualTopicCount,14);assert.equal(x.result.report.meta.deliveryContract.saleApproved,false);
  }
  assert.deepEqual(old.requests[0].q,now.requests[0].q);
  assert.deepEqual(old.result.qa,now.result.qa);assert.deepEqual(old.result.coverage,now.result.coverage);
  const expected=structuredClone(old.result.report),cps=structuredClone(old.checkpoints),r=now.result.report,
   batch=now.requests.find(x=>x.q.requestedSections.includes(ID)),oldBatch=old.requests.find(x=>x.q.requestedSections.includes(ID));
  assert.equal(batch.q[MARK],true);assert.equal(oldBatch.q[MARK],undefined);
  const proof=batch.p.task.chapters[ID].topics.change[KEY],raw=batch.raw.chapters[ID].paragraphs.change;
  assert(proof);assert.deepEqual(raw.basis.refs,proof.sourceRefs);assert.deepEqual(proof.sourceRefs,['facts.annualTenGods']);
  assert.equal(Boolean(proof.verifiedKstSeason),kst);
  alter(expected,r);alter(cps.find(x=>x.ids.includes(ID)),r);
  const s=r.sections.find(x=>x.id===ID),i=s.bodyTopics.indexOf('change');
  assert.equal(s.body[i],proof.text);assert.equal(s.bodyLabels[i],proof.label);assert.deepEqual(usedPaths(s,'change'),proof.sourceRefs);
  for(const mutate of [v=>v.text+='!',v=>v.label+='!',v=>v.basis.interpretation+='!',v=>v.basis.condition+='!',v=>v.basis.limit+='!',v=>v.basis.refs=['natal.year.stem'],v=>v.basis.refs.push(v.basis.refs[0])]){
   const bad=structuredClone(batch.raw);mutate(bad.chapters[ID].paragraphs.change);assert.throws(()=>decoder.decode(bad,batch.q));negative++;
  }
  const other=structuredClone(batch.s),slot=other.properties.chapters.properties[ID].properties.paragraphs.properties.change;
  delete (slot.anyOf?.[0]||slot).properties.text.enum;
  assert(preflight.inspect(batch.q,batch.p,other).length);negative++;
  assert.deepEqual(expected,r);assert.deepEqual(cps,now.checkpoints);
  if(!reverse){
   const resumed=await run(reverse,kst,false,now.checkpoints.slice(0,4));
   assert.deepEqual(resumed.result,now.result);assert.equal(resumed.requests.length,2);assert.equal(resumed.checkpoints.length,1);assert.equal(resumed.network,0);resumedCount++;
   await reopen([old.result,now.result]);
  }
  count+=2;
 }
 console.log(JSON.stringify({ordinaryReports:count,orders:2,clocks:2,changedAnnualRows:1,negative,resumedCount,actualModelCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
