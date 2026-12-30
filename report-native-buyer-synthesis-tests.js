'use strict';
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual;
const {generate}=require('./report-server-contract'),original=require('./qa-authored-money-full-rehearsal'),writer=require('./report-generation-request'),wire=require('./report-wire'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),audit=require('./report-instruction-audit'),native=require('./report-native-buyer-spending'),synth=require('./report-paid-native-buyer-synthesis'),{Q1,Q2}=require('./report-money-spending-reader-v2');
const strip=x=>Array.isArray(x)?x.map(strip):!x||typeof x!=='object'?x:Object.fromEntries(Object.entries(x).filter(([k,v])=>!['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum','pattern','format'].includes(k)&&!(k==='title'&&typeof v==='string')).map(([k,v])=>[k,strip(v)]));
const transport=q=>wire.schemaFor(q,strip(require('./report-schema.json')));
function compile(q){const p=writer.compile(q);audit.assertTransport(q,p);const s=writer.schema(q,transport(q));preflight.assert(q,p,s);return {p,s};}
async function fixture(reverse,kst=false,legacySummary=false){
 let actual,network=0,calls=0;const checkpoints=[];const previousQualify=synth.qualify;if(legacySummary)synth.qualify=()=>false;const oldFetch=global.fetch;global.fetch=()=>{network++;throw Error('NETWORK_DENIED')};
 try{
  const result=await generate({...original.INPUT,...(kst?{birthCountry:'KR',birthCity:'서울'}:{}),readerDecision:reverse?Q2:Q1},async q=>{
   calls++;const {p,s}=compile(q),raw=original.responseFor(p,s,'all-dimensions');
   if(q.stage==='body'&&q.requestedSections.includes('money')){
    const proof=native.build(q.facts,p.task.chapters.money.topics.spending,p.source);
    assert(proof);raw.chapters.money.paragraphs.spending={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
   }
   if(q.stage==='synthesis'&&!legacySummary){
    assert.equal(q.paidNativeBuyerSynthesis,true);
    const unmarked={...q};delete unmarked.paidNativeBuyerSynthesis;
    const flag={...unmarked,paidNativeBuyerSynthesis:true},candidate=synth.build(flag);
    assert(candidate);assert(synth.qualify(unmarked));
    actual={flag,unmarked,candidate};
    raw.cover.headline=candidate.coverHeadline;raw.cover.description=candidate.coverDescription;
    raw.finalJudgment.headline=candidate.finalHeadline;raw.finalJudgment.body=candidate.body;raw.finalJudgment.closingQuestion=candidate.closingQuestion;
   }
   return decoder.decode(raw,q);
  },()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(calls,6);assert.equal(network,0);assert.equal(result.status,'ready',JSON.stringify(result.qa.errors));assert.equal(checkpoints.length,5);return {...actual,result,checkpoints};
 }finally{global.fetch=oldFetch;synth.qualify=previousQualify;}
}
async function run(){
 let strict=0,negative=0,unsupported=0;
 for(const reverse of [false,true])for(const kst of [false,true]){
  const {flag,unmarked,candidate,result,checkpoints}=await fixture(reverse,kst);
  const legacy=compile(unmarked),current=compile(flag);
  assert.deepEqual(current.p.task.sourceOwnedBuyerSynthesis,candidate);
  const without=structuredClone(current.p);delete without.task.sourceOwnedBuyerSynthesis;
  assert.deepEqual(without,legacy.p);
  assert(synth.schemaMatches(current.s,candidate));
  if(kst){
   const old=await fixture(reverse,kst,true),expected=structuredClone(old.result.report);
   expected.cover.description=result.report.cover.description;
   expected.finalJudgment.body=result.report.finalJudgment.body;
   expected.finalJudgment.closingQuestion=result.report.finalJudgment.closingQuestion;
   assert(candidate.recap);for(const field of ['strengths','watchouts']){assert.deepEqual(result.report.finalJudgment[field],candidate.recap[field]);assert.notDeepEqual(expected.finalJudgment[field],candidate.recap[field]);expected.finalJudgment[field]=structuredClone(candidate.recap[field]);}
   assert.deepEqual(result.report,expected);assert.deepEqual(checkpoints,old.checkpoints);
   assert.deepEqual(result.qa,old.result.qa);assert.deepEqual(result.coverage,old.result.coverage);
   const headlines=require('./report-kst-synthesis-headlines').canonicalHeadlines(flag);assert(headlines);
   assert.equal(candidate.coverHeadline,headlines.coverHeadline);assert.equal(candidate.finalHeadline,headlines.finalHeadline);
   for(const [section,key] of [['cover','headline'],['finalJudgment','headline']]){
    assert.deepEqual(current.s.properties[section].properties[key],legacy.s.properties[section].properties[key]);
    const drift=structuredClone(legacy.s);drift.properties[section].properties[key].enum=['변경 제목'];
    assert.throws(()=>synth.bindSchema(drift,candidate),/KST_HEADLINE_DRIFT/);negative++;
   }
  }
  const expected=structuredClone(legacy.s);synth.bindSchema(expected,candidate);assert.deepEqual(current.s,expected);
  const raw=original.responseFor(current.p,current.s,'all-dimensions');
  raw.cover.headline=candidate.coverHeadline;raw.cover.description=candidate.coverDescription;
  raw.finalJudgment.headline=candidate.finalHeadline;raw.finalJudgment.body=candidate.body;raw.finalJudgment.closingQuestion=candidate.closingQuestion;
  const decoded=decoder.decode(raw,flag);assert.deepEqual(decoded.cover,result.report.cover);assert.deepEqual(decoded.finalJudgment,result.report.finalJudgment);strict++;
  for(const mutate of [
   x=>x.cover.headline+='!',x=>x.cover.description+='!',x=>x.finalJudgment.headline+='!',x=>x.finalJudgment.body.push('다른 문장'),x=>x.finalJudgment.closingQuestion+='!'
  ]){const x=structuredClone(raw);mutate(x);assert.throws(()=>decoder.decode(x,flag));negative++;}
  for(const mutate of [
   x=>x.task.sourceOwnedBuyerSynthesis.coverDescription='다른 내용',x=>delete x.task.sourceOwnedBuyerSynthesis,
   x=>x.source[candidate.sourceRefs[0]].tenGod='편재'
  ]){const x=structuredClone(current.p);mutate(x);assert(preflight.inspect(flag,x,current.s).length);negative++;}
  for(const mutate of [
   x=>x.properties.cover.properties.headline.enum=['다른 제목'],x=>delete x.properties.cover.properties.description.enum,
   x=>x.properties.finalJudgment.properties.headline.enum=['다른 제목'],x=>delete x.properties.finalJudgment.properties.body.enum,
   x=>delete x.properties.finalJudgment.properties.closingQuestion.enum
  ]){const x=structuredClone(current.s);mutate(x);assert(preflight.inspect(flag,current.p,x).length);negative++;}
  for(const mutate of [
   x=>x.paidNativeBuyerSynthesis=false,x=>x.qaMoneySpendingSummaryPreview='money-spending-summary-v2',
   x=>x.stage='body',x=>x.requestedSections=['money'],x=>x.includeCover=false,x=>x.paidNativeBuyerSpending=true,
   x=>x.completedReport.meta.readerDecision=reverse?Q1:Q2,x=>x.completedReport.meta.chart.day='甲子',
   x=>x.completedReport.sections.find(s=>s.id==='money').body[1]+='!',x=>x.completedReport.sections.find(s=>s.id==='money').bodyLabels[1]='다른 제목',
   x=>x.completedReport.sections.find(s=>s.id==='money').evidence[1]+='!',
   x=>x.completedReport.sections.push(x.completedReport.sections[2])
  ]){const x=structuredClone(flag);mutate(x);assert.throws(()=>writer.compile(x));negative++;}
  assert.equal(synth.build(unmarked),null);assert.equal(result.report.meta.deliveryContract.saleApproved,false);
  // Unsupported unrelated question stays unchanged; tampered KST native row
  // cannot qualify or force the new contract.
  const packet=require('./report-facts-node').build({...original.INPUT,...(kst?{birthCountry:'KR',birthCity:'서울'}:{}),readerDecision:'올해 돈은 어떻게 관리할까요?'},2027);
  assert.equal(packet.status,'ready');
  const other={...unmarked,facts:packet,completedReport:{...unmarked.completedReport,
   meta:{...unmarked.completedReport.meta,readerDecision:packet.person.readerDecision,chart:packet.chart,profileBalance:packet.profileBalance}}};
  assert.equal(synth.qualify(other),false);
  const marked={...other,paidNativeBuyerSynthesis:true};
  assert.equal(synth.build(marked),null);
  assert.deepEqual(writer.compile(marked),writer.compile(other));assert.deepEqual(writer.schema(marked,transport(marked)),writer.schema(other,transport(other)));
  unsupported++;
  if(kst){
   const bad=structuredClone(unmarked);bad.completedReport.sections.find(s=>s.id==='money').body[1]+='!';
   assert.equal(synth.qualify(bad),false);assert.throws(()=>writer.compile({...bad,paidNativeBuyerSynthesis:true}));negative++;
  }
 }
 console.log(JSON.stringify({status:'pass',strict,negative,unsupported,actualProviderCalls:0,saleApproved:false}));
}
if(require.main===module){assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^RENDER(?:_|$)|^(?:OPENAI|REPORT_MODEL|TOSS)(?:_|$)/.test(k)));run().catch(e=>{console.error(e);process.exitCode=1;});}
module.exports={fixture};
