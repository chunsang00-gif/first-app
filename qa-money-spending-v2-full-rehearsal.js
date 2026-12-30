'use strict';
// Private keyless normal-path rehearsal. No provider dispatch, no saved jobs.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const writer=require('./report-generation-request'),wire=require('./report-wire'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),audit=require('./report-instruction-audit');
const original=require('./qa-authored-money-full-rehearsal');
const dual=require('./qa-career-workstyle-v2-full-rehearsal');
const {Q1,Q2}=require('./report-money-spending-reader-v2');
const marks={qaWorkstyleReaderPreview:'workstyle-reader-v2',qaMoneyEarningReaderPreview:'money-earning-reader-v2',qaMoneySpendingReaderPreview:'money-spending-reader-v2'};
const summaryMark='qaMoneySpendingSummaryPreview';
function cleanEnv(){
 assert.equal(process.env.NODE_ENV,'test','test only');
 assert(!Object.keys(process.env).some(k=>/^RENDER(?:_|$)|^(?:OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS)(?:_|$)|^REPORT_MODEL(?:_|$)/.test(k)),'keyless environment required');
}
function toStrictSchema(value){
 if(Array.isArray(value))return value.map(toStrictSchema);
 if(!value||typeof value!=='object')return value;
 const out={};
 for(const [k,v] of Object.entries(value)){
  if(['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum','pattern','format'].includes(k)||(k==='title'&&typeof v==='string'))continue;
  out[k]=toStrictSchema(v);
 }
 return out;
}
function compile(q){
 const compiled=writer.compile(q);
 audit.assertTransport(q,compiled);
 const strict=writer.schema(q,wire.schemaFor(q,toStrictSchema(require('./report-schema.json'))));
 preflight.assert(q,compiled,strict);
 return {compiled,strict};
}
function row(proof){
 return {label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
}
async function rehearse(options){
 cleanEnv();
 assert(options&&typeof options==='object'&&!Array.isArray(options),'explicit private rehearsal options required');
 assert(Object.keys(options).every(k=>['reverse','summaryVariant','includeSummary','resumeBatches'].includes(k)),'unexpected rehearsal option');
 const {reverse=false,summaryVariant='all-dimensions',includeSummary=true,resumeBatches}=options;
 assert.equal(typeof reverse,'boolean');assert.equal(typeof includeSummary,'boolean');
 assert(['authored','all-dimensions'].includes(summaryVariant));
 assert(Array.isArray(resumeBatches)&&resumeBatches.length===0,'rehearsal does not resume checkpoints');
 const input={...original.INPUT,readerDecision:reverse?Q2:Q1};
 const previousFetch=global.fetch;
 let networkAttempts=0,mockCallbacks=0,spendingCandidateProof=null,summaryCandidateProof=null;
 const requests=[],checkpoints=[];
 global.fetch=()=>{networkAttempts++;throw Error('SPENDING_FULL_QA_NETWORK_DENIED')};
 try{
  const result=await generate(input,async prompt=>{
   assert(++mockCallbacks<=6,'unexpected callback');
   assert([...Object.keys(marks),summaryMark].every(k=>!(k in prompt)),'unexpected upstream marker');
   const marked=prompt.stage==='body'&&JSON.stringify(prompt.requestedSections)==='["money","career"]';
   const markedSummary=prompt.stage==='synthesis'&&includeSummary;
   const q=marked?{...prompt,...marks}:markedSummary?{...prompt,[summaryMark]:'money-spending-summary-v2'}:prompt;
   const {compiled,strict}=compile(q);
   const raw=original.responseFor(compiled,strict,summaryVariant);
   if(marked){
    const priorQ={...prompt,qaWorkstyleReaderPreview:marks.qaWorkstyleReaderPreview,qaMoneyEarningReaderPreview:marks.qaMoneyEarningReaderPreview};
    const prior=compile(priorQ);
    const work=compiled.task.chapters.career.topics.workstyle.qaWorkstyleReaderV2;
    const earning=compiled.task.chapters.money.topics.earning.qaMoneyEarningReaderV2;
    const spending=compiled.task.chapters.money.topics.spending.qaMoneySpendingReaderV2;
    assert(work&&earning&&spending,'candidate proofs missing');
    const task=structuredClone(compiled.task);
    delete task.chapters.money.topics.spending.qaMoneySpendingReaderV2;
    assert.deepEqual(task,prior.compiled.task,'other task changed');
    const schema=structuredClone(strict);
    schema.properties.chapters.properties.money.properties.paragraphs.properties.spending=prior.strict.properties.chapters.properties.money.properties.paragraphs.properties.spending;
    assert.deepEqual(schema,prior.strict,'other schema changed');
    const priorRaw=original.responseFor(prior.compiled,prior.strict,summaryVariant);
    raw.chapters.career.paragraphs.workstyle=row(work);
    raw.chapters.money.paragraphs.earning=row(earning);
    raw.chapters.money.paragraphs.spending=row(spending);
    const ctl=structuredClone(raw);
    ctl.chapters.money.paragraphs.spending=priorRaw.chapters.money.paragraphs.spending;
    priorRaw.chapters.career.paragraphs.workstyle=row(work);
    priorRaw.chapters.money.paragraphs.earning=row(earning);
    assert.deepEqual(ctl,priorRaw,'other authored row changed');
    spendingCandidateProof=structuredClone(spending);
   }
   if(markedSummary){
    const proof=compiled.task.qaMoneySpendingSummaryV2;
    assert(proof,'summary proof missing');
    const prior=compile(prompt),priorRaw=original.responseFor(prior.compiled,prior.strict,summaryVariant);
    const task=structuredClone(compiled.task);
    delete task.qaMoneySpendingSummaryV2;
    assert.deepEqual(task,prior.compiled.task,'other synthesis task changed');
    const schema=structuredClone(strict);
    for(const k of ['body','closingQuestion'])schema.properties.finalJudgment.properties[k]=prior.strict.properties.finalJudgment.properties[k];
    assert.deepEqual(schema,prior.strict,'other synthesis schema changed');
    raw.finalJudgment.body=[...proof.body];
    raw.finalJudgment.closingQuestion=proof.closingQuestion;
    const ctl=structuredClone(raw);
    ctl.finalJudgment.body=priorRaw.finalJudgment.body;
    ctl.finalJudgment.closingQuestion=priorRaw.finalJudgment.closingQuestion;
    assert.deepEqual(ctl,priorRaw,'other summary fields changed');
    summaryCandidateProof=structuredClone(proof);
   }
   requests.push({stage:q.stage,chapters:[...q.requestedSections],marked,markedSummary});
   return decoder.decode(raw,q);
  },()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(result.status,'ready',JSON.stringify(result.qa?.errors||[]));
  assert.equal(mockCallbacks,6);assert.equal(checkpoints.length,5);
  assert.equal(networkAttempts,0);
  assert.equal(result.report.meta.deliveryContract.saleApproved,false);
  assert.deepEqual(requests.map(r=>r.marked),[false,false,true,false,false,false]);
  assert.deepEqual(requests.map(r=>r.markedSummary),[false,false,false,false,false,includeSummary]);
  return {kind:'hand-authored-keyless-normal-spending-rehearsal',reverse,summaryVariant,result,requests,checkpoints,mockCallbacks,networkAttempts,actualModelCalls:0,merchantCalls:0,providerGenerated:false,saleApproved:false,spendingCandidateProof,summaryCandidateProof};
 }finally{global.fetch=previousFetch;}
}
async function compare(reverse=false,summaryVariant='all-dimensions',includeSummary=true){
 const {candidate:baseline,intercepted,baseline:legacy}=await dual.compareDual(summaryVariant,reverse);
 const candidate=await rehearse({reverse,summaryVariant,includeSummary,resumeBatches:[]});
 const proof=candidate.spendingCandidateProof;
 const next=candidate.result.report.sections.find(s=>s.id==='money'),i=next.bodyTopics.indexOf('spending');
 assert(i>=0);assert.equal(next.body[i],proof.text);assert.equal(next.bodyLabels[i],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(next,'spending'),proof.sourceRefs);
 for(const k of ['interpretation','condition','limit'])assert(next.evidence[i].includes(proof[k]));
 function changed(old,updated,summary=false){
  const clone=structuredClone(old),section=clone.sections.find(s=>s.id==='money');
  for(const k of ['body','bodyLabels','evidence']){assert.notEqual(section[k][i],next[k][i]);section[k][i]=next[k][i];}
  if(summary&&includeSummary){
    const final=candidate.summaryCandidateProof;
    assert.deepEqual(updated.finalJudgment.body,final.body);
    assert.equal(updated.finalJudgment.closingQuestion,final.closingQuestion);
    clone.finalJudgment.body=updated.finalJudgment.body;
    clone.finalJudgment.closingQuestion=updated.finalJudgment.closingQuestion;
  }
  assert.deepEqual(clone,updated);
 }
 changed(baseline.result.report,candidate.result.report,true);
 changed(baseline.checkpoints[2],candidate.checkpoints[2]);
 for(const i of [0,1,3,4])assert.deepEqual(candidate.checkpoints[i],baseline.checkpoints[i]);
 for(const k of ['qa','coverage'])assert.deepEqual(candidate.result[k],baseline.result[k]);
 assert.deepEqual(candidate.result.report.meta.deliveryContract,baseline.result.report.meta.deliveryContract);
 return {baseline,candidate,intercepted,legacy};
}
module.exports={rehearse,compare:(...args)=>require('./qa-legacy-native-reader-scope').historical(()=>compare(...args))};
