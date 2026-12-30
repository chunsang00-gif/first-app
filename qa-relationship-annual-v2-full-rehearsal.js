'use strict';
// Private keyless normal-path rehearsal. No provider dispatch, no saved jobs.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const writer=require('./report-generation-request'),wire=require('./report-wire'),decoder=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),audit=require('./report-instruction-audit');
const original=require('./qa-authored-money-full-rehearsal');
const priorTeamwork=require('./qa-career-teamwork-v2-full-rehearsal');
const {Q1,Q2}=require('./report-money-spending-reader-v2');
const marks={qaWorkstyleReaderPreview:'workstyle-reader-v2',qaMoneyEarningReaderPreview:'money-earning-reader-v2',qaMoneySpendingReaderPreview:'money-spending-reader-v2',qaTeamworkReaderPreview:'teamwork-reader-v2'};
const summaryMark='qaMoneySpendingSummaryPreview';
const relationshipMark='qaRelationshipClosenessReaderPreview',annualMark='qaAnnualChangeReaderPreview';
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
 assert(Object.keys(options).every(k=>['reverse','summaryVariant','includeSummary','includeRelationship','includeAnnual','resumeBatches'].includes(k)),'unexpected rehearsal option');
 const {reverse=false,summaryVariant='all-dimensions',includeSummary=true,includeRelationship=true,includeAnnual=true,resumeBatches}=options;
 assert.equal(typeof reverse,'boolean');assert.equal(typeof includeSummary,'boolean');assert.equal(typeof includeRelationship,'boolean');assert.equal(typeof includeAnnual,'boolean');
 assert(['authored','all-dimensions'].includes(summaryVariant));
 assert(Array.isArray(resumeBatches)&&resumeBatches.length===0,'rehearsal does not resume checkpoints');
 const input={...original.INPUT,readerDecision:reverse?Q2:Q1};
 const previousFetch=global.fetch;
 let networkAttempts=0,mockCallbacks=0,teamworkCandidateProof=null,summaryCandidateProof=null,relationshipCandidateProof=null,annualCandidateProof=null;
 const requests=[],checkpoints=[];
 global.fetch=()=>{networkAttempts++;throw Error('RELATIONSHIP_ANNUAL_FULL_QA_NETWORK_DENIED')};
 try{
  const result=await generate(input,async prompt=>{
   assert(++mockCallbacks<=6,'unexpected callback');
   assert([...Object.keys(marks),summaryMark,relationshipMark,annualMark].every(k=>!(k in prompt)),'unexpected upstream marker');
   const marked=prompt.stage==='body'&&JSON.stringify(prompt.requestedSections)==='["money","career"]';
   const markedSummary=prompt.stage==='synthesis'&&includeSummary;
   const markedRelationship=includeRelationship&&prompt.stage==='body'&&JSON.stringify(prompt.requestedSections)==='[\"relationship\"]';
   const markedAnnual=includeAnnual&&prompt.stage==='body'&&JSON.stringify(prompt.requestedSections)==='[\"year_2027\"]';
   assert([marked,markedSummary,markedRelationship,markedAnnual].filter(Boolean).length<=1);
   const q=marked?{...prompt,...marks}:markedSummary?{...prompt,[summaryMark]:'money-spending-summary-v2'}:markedRelationship?{...prompt,[relationshipMark]:'relationship-closeness-reader-v2'}:markedAnnual?{...prompt,[annualMark]:'annual-change-reader-v2'}:prompt;
   const {compiled,strict}=compile(q);
   const raw=original.responseFor(compiled,strict,summaryVariant);
   if(marked){
    const priorQ={...prompt,qaWorkstyleReaderPreview:marks.qaWorkstyleReaderPreview,qaMoneyEarningReaderPreview:marks.qaMoneyEarningReaderPreview,qaMoneySpendingReaderPreview:marks.qaMoneySpendingReaderPreview};
    const prior=compile(priorQ);
    const work=compiled.task.chapters.career.topics.workstyle.qaWorkstyleReaderV2;
    const earning=compiled.task.chapters.money.topics.earning.qaMoneyEarningReaderV2;
    const spending=compiled.task.chapters.money.topics.spending.qaMoneySpendingReaderV2;
    const teamwork=compiled.task.chapters.career.topics.teamwork.qaTeamworkReaderV2;
    assert(work&&earning&&spending&&teamwork,'candidate proofs missing');
    const task=structuredClone(compiled.task);
    delete task.chapters.career.topics.teamwork.qaTeamworkReaderV2;
    assert.deepEqual(task,prior.compiled.task,'other task changed');
    const schema=structuredClone(strict);
    schema.properties.chapters.properties.career.properties.paragraphs.properties.teamwork=prior.strict.properties.chapters.properties.career.properties.paragraphs.properties.teamwork;
    assert.deepEqual(schema,prior.strict,'other schema changed');
    const priorRaw=original.responseFor(prior.compiled,prior.strict,summaryVariant);
    raw.chapters.career.paragraphs.workstyle=row(work);
    raw.chapters.money.paragraphs.earning=row(earning);
    raw.chapters.money.paragraphs.spending=row(spending);
    raw.chapters.career.paragraphs.teamwork=row(teamwork);
    const ctl=structuredClone(raw);
    ctl.chapters.career.paragraphs.teamwork=priorRaw.chapters.career.paragraphs.teamwork;
    priorRaw.chapters.career.paragraphs.workstyle=row(work);
    priorRaw.chapters.money.paragraphs.earning=row(earning);
    priorRaw.chapters.money.paragraphs.spending=row(spending);
    assert.deepEqual(ctl,priorRaw,'other authored row changed');
    teamworkCandidateProof=structuredClone(teamwork);
   }
   if(markedRelationship||markedAnnual){
    const [id,topic,key]=markedRelationship?['relationship','closeness','qaRelationshipClosenessReaderV2']:['year_2027','change','qaAnnualChangeReaderV2'];
    const proof=compiled.task.chapters[id].topics[topic][key];
    assert(proof,'candidate proof missing: '+id);
    const prior=compile(prompt);
    const task=structuredClone(compiled.task);
    delete task.chapters[id].topics[topic][key];
    assert.deepEqual(task,prior.compiled.task,'other body task changed: '+id);
    const schema=structuredClone(strict);
    schema.properties.chapters.properties[id].properties.paragraphs.properties[topic]=prior.strict.properties.chapters.properties[id].properties.paragraphs.properties[topic];
    assert.deepEqual(schema,prior.strict,'other schema changed: '+id);
    const priorRaw=original.responseFor(prior.compiled,prior.strict,summaryVariant);
    raw.chapters[id].paragraphs[topic]=row(proof);
    const ctl=structuredClone(raw);
    ctl.chapters[id].paragraphs[topic]=priorRaw.chapters[id].paragraphs[topic];
    assert.deepEqual(ctl,priorRaw,'other authored row changed: '+id);
    if(markedRelationship)relationshipCandidateProof=structuredClone(proof);
    else annualCandidateProof=structuredClone(proof);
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
   requests.push({stage:q.stage,chapters:[...q.requestedSections],marked,markedSummary,markedRelationship,markedAnnual});
   return decoder.decode(raw,q);
  },()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(result.status,'ready',JSON.stringify(result.qa?.errors||[]));
  assert.equal(mockCallbacks,6);assert.equal(checkpoints.length,5);
  assert.equal(networkAttempts,0);
  assert.equal(result.report.meta.deliveryContract.saleApproved,false);
  assert.deepEqual(requests.map(r=>r.marked),[false,false,true,false,false,false]);
  assert.deepEqual(requests.map(r=>r.markedSummary),[false,false,false,false,false,includeSummary]);
  assert.deepEqual(requests.map(r=>r.markedRelationship),[false,false,false,includeRelationship,false,false]);
  assert.deepEqual(requests.map(r=>r.markedAnnual),[false,false,false,false,includeAnnual,false]);
  return {kind:'hand-authored-keyless-normal-relationship-annual-rehearsal',reverse,summaryVariant,result,requests,checkpoints,mockCallbacks,networkAttempts,actualModelCalls:0,merchantCalls:0,providerGenerated:false,saleApproved:false,teamworkCandidateProof,summaryCandidateProof,relationshipCandidateProof,annualCandidateProof};
 }finally{global.fetch=previousFetch;}
}
async function compare(reverse=false,summaryVariant='all-dimensions',includeRelationship=true,includeAnnual=true){
 const {candidate:baseline,intercepted,legacy}=await priorTeamwork.compare(reverse,summaryVariant,true);
 const candidate=await rehearse({reverse,summaryVariant,includeSummary:true,includeRelationship,includeAnnual,resumeBatches:[]});
 const rows=[...(includeRelationship?[['relationship','closeness',candidate.relationshipCandidateProof,3]]:[]),...(includeAnnual?[['year_2027','change',candidate.annualCandidateProof,4]]:[])];
 const expected=structuredClone(baseline.result.report),expectedCheckpoints=structuredClone(baseline.checkpoints);
 for(const [id,topic,proof,checkpoint] of rows){
  const next=candidate.result.report.sections.find(s=>s.id===id),i=next.bodyTopics.indexOf(topic);
  assert(i>=0);assert.equal(next.body[i],proof.text);assert.equal(next.bodyLabels[i],proof.label);
  assert.deepEqual(require('./report-source-ledger').usedPaths(next,topic),proof.sourceRefs);
  for(const k of ['interpretation','condition','limit'])assert(next.evidence[i].includes(proof[k]));
  for(const doc of [expected,expectedCheckpoints[checkpoint]]){
   const section=doc.sections.find(s=>s.id===id);
   for(const k of ['body','bodyLabels','evidence']){
    assert.notEqual(section[k][i],next[k][i],id+' '+k);
    section[k][i]=next[k][i];
   }
  }
 }
 assert.deepEqual(expected,candidate.result.report);
 assert.deepEqual(expectedCheckpoints,candidate.checkpoints);
 for(const k of ['qa','coverage'])assert.deepEqual(candidate.result[k],baseline.result[k]);
 assert.deepEqual(candidate.summaryCandidateProof,baseline.summaryCandidateProof);
 assert.deepEqual(candidate.result.report.meta.deliveryContract,baseline.result.report.meta.deliveryContract);
 return {baseline,candidate,intercepted,legacy};
}
module.exports={rehearse,compare:(...args)=>require('./qa-legacy-native-reader-scope').historical(()=>compare(...args))};
