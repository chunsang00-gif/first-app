'use strict';
const assert=require('node:assert/strict'),{run,compile}=require('./qa-normal-spending-summary-rehearsal'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),{reopen}=require('./report-native-fixed-normal-tests'),{usedPaths}=require('./report-source-ledger');
const {Q1,Q2}=require('./report-money-spending-reader-v2');
const eq=require('node:util').isDeepStrictEqual;
function one(a,id){return a.requests.find(r=>id==='synthesis'?r.q.stage==='synthesis':r.q.requestedSections.includes(id));}
function spent(report){const s=report.sections.find(s=>s.id==='money'),i=s.bodyTopics.indexOf('spending');return {s,i};}
function applySpending(dest,src){
 const {s,i}=spent(dest),actual=spent(src);
 assert.equal(i,actual.i);
 for(const field of ['body','bodyLabels','evidence']){
  assert.notEqual(s[field][i],actual.s[field][i]);
  s[field][i]=actual.s[field][i];
 }
}
function applySummary(dest,src){
 for(const [k,fields] of [['cover',['headline','description']],['finalJudgment',['headline','body','closingQuestion','strengths','watchouts']]])for(const f of fields){
  assert(!eq(dest[k][f],src[k][f]),k+'.'+f+' must change');
  dest[k][f]=structuredClone(src[k][f]);
 }
}
async function main(){
 let negative=0;
 const generate=require('./report-server-contract').generate;
 let reads=0,calls=0;
 const invalidInput={get birthDate(){reads++;throw Error('no chart read');}};
 const invalidCheckpoint=new Proxy([],{get(){reads++;throw Error('no checkpoint read');}});
 for(const key of ['paidNativeBuyerSpending','paidNativeBuyerSynthesis']){
  for(const options of [{[key]:true},{[key]:false},{[key]:undefined},Object.create({[key]:true}),Object.defineProperty({},key,{get(){reads++;throw Error('no getter read')}})]){
   await assert.rejects(()=>generate(invalidInput,()=>{calls++},()=>{},()=>{},invalidCheckpoint,options),/NATIVE_BUYER_WRITER_NOT_GENERATION_OPTION/);negative++;
  }
 }
 assert.equal(reads,0);assert.equal(calls,0);
 for(const reverse of [false,true]){
  const old=await run(reverse,'legacy'),spending=await run(reverse,'spending'),both=await run(reverse);
  for(const x of [old,spending,both]){
   assert.equal(x.result.status,'ready');assert.equal(x.result.qa.pass,true);
   assert.equal(x.requests.length,6);assert.equal(x.checkpoints.length,5);assert.equal(x.network,0);
   assert.equal(x.result.report.meta.deliveryContract.actualChapterCount,6);assert.equal(x.result.report.meta.deliveryContract.actualTopicCount,14);assert.equal(x.result.report.meta.deliveryContract.saleApproved,false);
  }
  const o=one(old,'money'),b=one(both,'money'),s=one(both,'synthesis');
  assert.equal(b.q.paidNativeBuyerSpending,true);
  assert.equal(s.q.paidNativeBuyerSynthesis,true);
  assert(s.p.task.sourceOwnedBuyerSynthesis.recap);for(const field of ['strengths','watchouts'])assert.deepEqual(both.result.report.finalJudgment[field],s.p.task.sourceOwnedBuyerSynthesis.recap[field]);
  assert.equal(o.q.paidNativeBuyerSpending,undefined);assert.equal(one(spending,'synthesis').q.paidNativeBuyerSynthesis,undefined);
  assert.deepEqual(old.requests[0].q,both.requests[0].q);
  const expected=structuredClone(old.result.report);applySpending(expected,spending.result.report);
  assert.deepEqual(expected,spending.result.report);
  applySummary(expected,both.result.report);
  assert.deepEqual(expected,both.result.report);
  const cps=structuredClone(old.checkpoints),cp=cps.find(x=>x.ids.includes('money'));
  applySpending(cp,spending.result.report);
  assert.deepEqual(cps,spending.checkpoints);assert.deepEqual(cps,both.checkpoints);
  for(const x of [old,spending]){
   assert.deepEqual(x.result.qa,both.result.qa);assert.deepEqual(x.result.coverage,both.result.coverage);
   assert.deepEqual(x.result.report.meta.deliveryContract,both.result.report.meta.deliveryContract);
  }
  const {s:money,i}=spent(both.result.report),ordered=usedPaths(money,'spending');
  assert.deepEqual(ordered,b.raw.chapters.money.paragraphs.spending.basis.refs);
  assert.equal(b.raw.chapters.money.paragraphs.spending.text,money.body[i]);
  assert.equal(b.q.facts.person.readerDecision,reverse?Q2:Q1);
  // Candidate must be exact canonical authoring from actual normal schema,
  // not post hoc text substitution. Malformed raw fields rejected by decoder.
  for(const [request,mutations] of [[b,[
   raw=>raw.chapters.money.paragraphs.spending.text+='!',
   raw=>raw.chapters.money.paragraphs.spending.label+='!',
   raw=>raw.chapters.money.paragraphs.spending.basis.interpretation+='!',
   raw=>raw.chapters.money.paragraphs.spending.basis.condition+='!',
   raw=>raw.chapters.money.paragraphs.spending.basis.limit+='!',
   raw=>raw.chapters.money.paragraphs.spending.basis.refs.reverse(),
   raw=>raw.chapters.money.paragraphs.spending.basis.refs.push(raw.chapters.money.paragraphs.spending.basis.refs[0])
  ]],[s,[
   raw=>raw.cover.headline+='!',
   raw=>raw.cover.description+='!',
   raw=>raw.finalJudgment.headline+='!',
   raw=>raw.finalJudgment.body.push(raw.finalJudgment.body[0]),
   raw=>raw.finalJudgment.closingQuestion+='!'
  ]]]){
   for(const mutate of mutations){const raw=structuredClone(request.raw);mutate(raw);assert.throws(()=>decoder.decode(raw,request.q));negative++;}
  }
  for(const mutate of [
   q=>q.completedReport.meta.readerDecision=reverse?Q1:Q2,
   q=>q.completedReport.meta.chart.day='甲子',
   q=>spent(q.completedReport).s.body[i]+='!',
   q=>spent(q.completedReport).s.bodyLabels[i]+='!',
   q=>spent(q.completedReport).s.evidence[i]+='!',
   q=>spent(q.completedReport).s.evidence.push(spent(q.completedReport).s.evidence[i]),
   q=>q.completedReport.sections.push(q.completedReport.sections[2]),
   q=>q.qaMoneySpendingSummaryPreview='money-spending-summary-v2',
   q=>q.facts.person.readerDecision='대출과 적금'
  ]){const q=structuredClone(s.q);mutate(q);assert.throws(()=>compile(q),undefined,mutate.toString());negative++;}
  const bodySchema=structuredClone(b.s);const spendingSlot=bodySchema.properties.chapters.properties.money.properties.paragraphs.properties.spending;
  delete (spendingSlot.anyOf?.[0]||spendingSlot).properties.text.enum;
  assert(preflight.inspect(b.q,b.p,bodySchema).length);negative++;
  const invalidSchema=structuredClone(s.s);delete invalidSchema.properties.finalJudgment.properties.body.enum;delete invalidSchema.properties.finalJudgment.properties.body.items.enum;
  assert(preflight.inspect(s.q,s.p,invalidSchema).length);negative++;
  const resumed=await run(reverse,'both',both.checkpoints.slice(0,4));assert.equal(resumed.requests.length,2);assert.equal(resumed.checkpoints.length,1);assert.deepEqual(resumed.result,both.result);
  if(!reverse)await reopen([old.result,both.result]);
 }
 console.log(JSON.stringify({ordinaryReports:6,orders:2,changedSpendingRows:1,changedSummaryFields:7,negative,resumed:2,reopened:2,actualModelCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
