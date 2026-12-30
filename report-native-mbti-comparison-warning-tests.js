'use strict';
const assert=require('node:assert/strict'),reader=require('./report-native-mbti-comparison');
const files=['money-full','money00-full','money64-full','money90-full','money94entp-full','pressure-full','stress86-full','work62-full'];
async function run(file,old){
 const original=reader.qualify,D=require('./report-response-decoder'),decode=D.decode;
 let batch=null;
 if(old)reader.qualify=()=>false;
 D.decode=(raw,q)=>{const out=decode(raw,q);if(q.stage==='body'&&q.requestedSections?.includes('mbti_contradiction'))batch={q:structuredClone(q),raw:structuredClone(raw)};return out;};
 try{const r=await require('./qa-authored-'+file+'-rehearsal').rehearse(file==='money-full'?'all-dimensions':'authored');assert(batch);return {...r,batch};}
 finally{reader.qualify=original;D.decode=decode;}
}
(async()=>{
 let unchanged=0,changed=0;const rows=[];
 for(const f of files){
  const a=await run(f,true),b=await run(f,false);
  assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready');
  assert.equal(a.actualModelCalls,0);assert.equal(b.actualModelCalls,0);
  const prior=a.result.report.sections.find(x=>x.id==='mbti_contradiction'),next=b.result.report.sections.find(x=>x.id==='mbti_contradiction');
  const i=prior?.bodyTopics?.indexOf('agreement')??-1;
  assert.equal(i,next?.bodyTopics?.indexOf('agreement')??-1);
  const diff=i>=0&&prior.body[i]!==next.body[i];if(diff)changed++;else unchanged++;
  rows.push({fixture:f,changed:diff,warningsBefore:a.result.qa.warnings,warningsAfter:b.result.qa.warnings});
  assert.deepEqual(a.result.qa,b.result.qa, f+' QA warning drift');
  assert.deepEqual(a.result.coverage,b.result.coverage,f+' coverage drift');
  const expected=structuredClone(a.result.report);
  const H=require('./report-native-mbti-header'),W=require('./report-generation-request'),p=W.compile(b.batch.q),before=W.compile(a.batch.q),ch=p.task.chapters.mbti_contradiction,header=ch[H.marker];
  assert.equal(before.task.chapters.mbti_contradiction[H.marker],undefined);
  if(diff){
   let s=expected.sections.find(x=>x.id==='mbti_contradiction'),e=s.evidence.findIndex(x=>x.startsWith('agreement: '));assert(e>=0);
   const proof=ch.topics.agreement.sourceOwnedNativeMbtiComparisonReader;
   assert(proof);assert.equal(next.body[i],proof.text);assert.deepEqual(require('./report-source-ledger').usedPaths(next,'agreement'),proof.sourceRefs);
   if(b.batch.q.paidNativeMbtiDifferenceOmission===true){
    assert(header);assert.deepEqual(header,H.build(b.batch.q,ch,p.source));
    assert.deepEqual(header.priorHeader,{title:'입력한 성격 유형과 출생 풀이',keyJudgment:'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.'});
    assert.deepEqual(header.sourceRefs,['person.mbti','natal.month.stem']);assert.equal(header.additionalPaidTopic,false);
    const literal=require('./report-native-mbti-reader-copy').headerFor(header.inputType,header.monthRole);
    for(const k of ['title','keyJudgment']){
     assert.equal(s[k],header.priorHeader[k]);assert.equal(a.batch.raw.chapters.mbti_contradiction[k],header.priorHeader[k]);
     assert.equal(next[k],header[k]);assert.equal(next[k],literal[k]);assert.equal(b.batch.raw.chapters.mbti_contradiction[k],literal[k]);s[k]=literal[k];
    }
   }else{
    assert.equal(f,'pressure-full');assert.equal(header,undefined);
    assert.equal(next.title,'입력한 성격 유형과 출생 풀이');assert.equal(prior.title,next.title);
    assert.equal(next.keyJudgment,'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.');assert.equal(prior.keyJudgment,next.keyJudgment);
   }
   s.body[i]=next.body[i];s.bodyLabels[i]=next.bodyLabels[i];s.evidence[e]=next.evidence[e];
  }else assert.equal(header,undefined);
  assert.deepEqual(expected,b.result.report,f+' report drift');
 }
 console.log(JSON.stringify({status:'pass',profiles:files.length,changed,unchanged,rows,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
