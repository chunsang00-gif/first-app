'use strict';
const assert=require('node:assert/strict'),{isDeepStrictEqual:eq}=require('node:util');
const generation=require('./report-generation-request'),wire=require('./report-wire'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),audit=require('./report-instruction-audit');
const summary=require('./report-money-spending-summary-v2'),spending=require('./report-money-spending-reader-v2');
const original=require('./qa-authored-money-full-rehearsal');
const schema=require('./report-schema.json');
const {generate}=require('./report-server-contract');
const compile=p=>{
 const c=generation.compile(p),s=generation.schema(p,wire.schemaFor(p,schema));
 preflight.assert(p,c,s);audit.assertTransport(p,c);return {c,s};
};
async function main(){
 assert.equal(process.env.NODE_ENV,'test');
 const oldFetch=global.fetch;let calls=0,negative=0;
 global.fetch=()=>{calls++;throw Error('NETWORK_DENIED')};
 try{
 for(const q of [spending.Q1,spending.Q2]){
  let callbacks=0,checked=0,checkpoints=0;
  const r=await generate({...original.INPUT,readerDecision:q},async p=>{
   callbacks++;
   const body=p.stage==='body'&&eq(p.requestedSections,['money','career']);
   const synth=p.stage==='synthesis';
   const marked=body?{...p,qaMoneySpendingReaderPreview:'money-spending-reader-v2'}:synth?{...p,[summary.MARK]:summary.VERSION}:p;
   const {c,s}=compile(marked),raw=original.responseFor(c,s,'all-dimensions');
   if(body){
    const proof=c.task.chapters.money.topics.spending.qaMoneySpendingReaderV2;
    assert(proof);
    raw.chapters.money.paragraphs.spending={label:proof.label,text:proof.text,basis:{refs:proof.sourceRefs,interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
   }
   if(synth){
    const proof=c.task.qaMoneySpendingSummaryV2,baseline=compile(p),orig=original.responseFor(baseline.c,baseline.s,'all-dimensions');
    assert(proof);assert.equal(proof.question,q);
    const candidateTask=structuredClone(c);delete candidateTask.task.qaMoneySpendingSummaryV2;assert.deepEqual(candidateTask,baseline.c);
    const candidateSchema=structuredClone(s);
    for(const key of ['body','closingQuestion'])candidateSchema.properties.finalJudgment.properties[key]=baseline.s.properties.finalJudgment.properties[key];
    assert.deepEqual(candidateSchema,baseline.s);
    for(const key of ['body','closingQuestion'])raw.finalJudgment[key]=proof[key];
    const restored=structuredClone(raw);Object.assign(restored.finalJudgment,{body:orig.finalJudgment.body,closingQuestion:orig.finalJudgment.closingQuestion});
    assert.deepEqual(restored,orig);
    for(const edit of [
      x=>{x[summary.MARK]=true},x=>{x[summary.MARK]=undefined},x=>{x.stage='body'},x=>{x.requestedSections=['money']},
      x=>{x.completedReport.meta.readerDecision='other'},x=>{x.completedReport.meta.chart.hour='甲子'},
      x=>{x.completedReport.meta.name='다른 사람'},x=>{x.completedReport.meta.mbti='INTJ'},x=>{x.completedReport.meta.targetYear=2028},
      x=>{delete x.completedReport.meta.profileBalance},x=>{x.completedReport.sections=x.completedReport.sections.filter(s=>s.id!=='money')},
      x=>{x.completedReport.sections.push(x.completedReport.sections[0])},x=>{const m=x.completedReport.sections.find(s=>s.id==='money');m.body[m.bodyTopics.indexOf('spending')]+='.'},
      x=>{const m=x.completedReport.sections.find(s=>s.id==='money');m.bodyLabels[m.bodyTopics.indexOf('spending')]='변조'},
      x=>{const m=x.completedReport.sections.find(s=>s.id==='money');const i=m.evidence.findIndex(e=>e.startsWith('spending: '));m.evidence[i]+='변조'},
      x=>{const m=x.completedReport.sections.find(s=>s.id==='money');m.evidence.push(m.evidence.find(e=>e.startsWith('spending: ')))},
      x=>{x.factBindings=[]},x=>{x.qaMoneySpendingReaderPreview='money-spending-reader-v2'},x=>{x.includeFinal=false},x=>{x.includeCover=false}
    ]){
      const broken=structuredClone(marked);edit(broken);
      assert.throws(()=>generation.compile(broken));negative++;
    }
    for(const field of ['body','closingQuestion']){
      const bad=structuredClone(raw);bad.finalJudgment[field]=field==='body'?['가짜']: '가짜';
      assert.throws(()=>decoder.decode(bad,marked),/QA_SPENDING_SUMMARY_RESPONSE_DRIFT/);negative++;
      const loose=structuredClone(s);delete loose.properties.finalJudgment.properties[field].enum;
      assert(preflight.inspect(marked,c,loose).includes('money-spending-summary-v2-strict-fields-drift'));negative++;
    }
    const fake=structuredClone(c);fake.task.qaMoneySpendingSummaryV2.sourceRefs.reverse();
    assert(preflight.inspect(marked,fake,s).includes('money-spending-summary-v2-proof-drift'));negative++;
    const corrupt=structuredClone(c);delete corrupt.source[proof.sourceRefs[0]];
    assert(preflight.inspect(marked,corrupt,s).includes('money-spending-summary-v2-source-ledger-drift'));negative++;
    checked++;
   }
   return decoder.decode(raw,marked);
  },()=>{},()=>{checkpoints++},[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(r.status,'ready',JSON.stringify(r.qa));assert.equal(callbacks,6);assert.equal(checkpoints,5);assert.equal(checked,1);
 }
 }finally{global.fetch=oldFetch}
 assert.equal(calls,0);
 console.log(JSON.stringify({status:'pass',actualFullKeyless:2,strictSynthesis:2,negative,providerCalls:0,saleApproved:false}));
}
require('./qa-legacy-native-reader-scope').historical(main).catch(e=>{console.error(e);process.exitCode=1});
