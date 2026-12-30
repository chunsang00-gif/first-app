'use strict';
// Operator-only, source-bound workstyle rehearsal. No server runtime option,
// provider credential, transport or persistent checkpoint. Hand-authored mocks
// do not prove human interpretation quality or approve actual paid delivery.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const generation=require('./report-generation-request');
const wire=require('./report-wire');
const decoder=require('./report-response-decoder');
const preflight=require('./report-provider-preflight');
const audit=require('./report-instruction-audit');
const original=require('./qa-authored-money-full-rehearsal');
const V2='workstyle-reader-v2',LEGACY='legacy';
function cleanEnv(){
 assert.equal(process.env.NODE_ENV,'test','test only');
 assert(!Object.keys(process.env).some(k=>
   /^RENDER(?:_|$)|^(?:OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS)(?:_|$)|^REPORT_MODEL(?:_|$)/.test(k)), 'keyless environment required');
}
// Exact same strict-bounds stripping used in server.callOpenAI, but never
// invoke that provider dispatcher for this test-only marker.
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
function compile(prompt){
 const compiled=generation.compile(prompt);
 assert(compiled);
 audit.assertTransport(prompt,compiled);
 const strict=generation.schema(prompt,wire.schemaFor(prompt,toStrictSchema(require('./report-schema.json'))));
 preflight.assert(prompt,compiled,strict);
 return {compiled,strict};
}
async function rehearse(options){
 cleanEnv();
 assert(options&&typeof options==='object'&&!Array.isArray(options),'explicit private rehearsal options required');
 assert(Object.keys(options).every(k=>['version','summaryVariant','resumeBatches'].includes(k)),'unexpected rehearsal option');
 const {version,summaryVariant='all-dimensions',resumeBatches}=options;
 assert([LEGACY,V2].includes(version),'unknown rehearsal version');
 assert(['authored','all-dimensions'].includes(summaryVariant),'unknown rehearsal variant');
 assert(Array.isArray(resumeBatches)&&resumeBatches.length===0,'rehearsal does not resume checkpoints');
 const previousFetch=global.fetch;
 let networkAttempts=0,mockCallbacks=0,candidateProof=null,authoredSummary=null;
 const requests=[],checkpoints=[];
 global.fetch=()=>{networkAttempts++;throw Error('WORKSTYLE_FULL_QA_NETWORK_DENIED')};
 try{
  const result=await generate(original.INPUT,async prompt=>{
   assert(++mockCallbacks<=6,'unexpected callback');
   assert(!('qaWorkstyleReaderPreview' in prompt),'unexpected upstream marker');
   const marked=version===V2&&prompt.stage==='body'&&JSON.stringify(prompt.requestedSections)==='["money","career"]';
   const q=marked?{...prompt,qaWorkstyleReaderPreview:V2}:prompt;
   const {compiled,strict}=compile(q);
   const raw=original.responseFor(compiled,strict,summaryVariant);
   if(marked){
    const baseline=compile(prompt);
    const proof=compiled.task.chapters.career.topics.workstyle.qaWorkstyleReaderV2;
    assert(proof,'actual combined batch must have verified workstyle candidate');
    const task=structuredClone(compiled.task.chapters);
    delete task.career.topics.workstyle.qaWorkstyleReaderV2;
    assert.deepEqual(task,baseline.compiled.task.chapters,'other task changed');
    const candidateSchema=structuredClone(strict);
    candidateSchema.properties.chapters.properties.career.properties.paragraphs.properties.workstyle=
      baseline.strict.properties.chapters.properties.career.properties.paragraphs.properties.workstyle;
    assert.deepEqual(candidateSchema,baseline.strict,'other schema changed');
    const prior=original.responseFor(baseline.compiled,baseline.strict,summaryVariant);
    raw.chapters.career.paragraphs.workstyle={label:proof.label,text:proof.text,
      basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
    const ctl=structuredClone(raw);
    ctl.chapters.career.paragraphs.workstyle=prior.chapters.career.paragraphs.workstyle;
    assert.deepEqual(ctl,prior,'other authored row changed');
    candidateProof=structuredClone(proof);
   }
   if(q.stage==='synthesis')authoredSummary=structuredClone(raw.finalJudgment);
   requests.push({stage:q.stage,chapters:[...q.requestedSections],marked});
   return decoder.decode(raw,q);
  },()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(networkAttempts,0);
  assert.equal(mockCallbacks,6);
  assert.equal(checkpoints.length,5);
  assert.equal(result.status,'ready');
  assert.equal(requests.filter(r=>r.marked).length,version===V2?1:0);
  assert.equal(result.report.meta.deliveryContract.saleApproved,false);
  return {kind:'hand-authored-keyless-normal-workstyle-rehearsal',version,summaryVariant,result,requests,checkpoints,mockCallbacks,networkAttempts,
   actualModelCalls:0,merchantCalls:0,providerGenerated:false,saleApproved:false,candidateProof,authoredSummary};
 }finally{global.fetch=previousFetch;}
}
async function compare(summaryVariant='all-dimensions'){
 const baseline=await rehearse({version:LEGACY,summaryVariant,resumeBatches:[]});
 const intercepted=await original.rehearse(summaryVariant);
 assert.equal(baseline.result.status,'ready');
 assert.equal(JSON.stringify(baseline.result.report),JSON.stringify(intercepted.result.report),'direct baseline differs from actual intercepted normal path');
 const candidate=await rehearse({version:V2,summaryVariant,resumeBatches:[]});
 assert.equal(candidate.result.status,'ready');
 const proof=candidate.candidateProof;
 assert(proof);
 const changed=candidate.result.report.sections.find(s=>s.id==='career');
 const index=changed.bodyTopics.indexOf('workstyle');
 assert(index>=0);
 assert.equal(changed.body[index],proof.text);
 assert.equal(changed.bodyLabels[index],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(changed,'workstyle'),proof.sourceRefs);
 assert(changed.evidence[index].includes(proof.interpretation));
 assert(changed.evidence[index].includes(proof.condition));
 assert(changed.evidence[index].includes(proof.limit));
 function changeOnlyWorkstyleRow(old,updated){
  const clone=structuredClone(old);
  const section=clone.sections.find(s=>s.id==='career');
  assert.equal(section.bodyTopics.indexOf('workstyle'),index);
  for(const field of ['body','bodyLabels','evidence']){
   assert.notEqual(section[field][index],changed[field][index]);
   section[field][index]=changed[field][index];
  }
  assert.deepEqual(clone,updated);
 }
 changeOnlyWorkstyleRow(baseline.result.report,candidate.result.report);
 const checkpointIndex=baseline.checkpoints.findIndex(c=>c.sections.some(s=>s.id==='career'));
 assert(checkpointIndex>=0);
 changeOnlyWorkstyleRow(baseline.checkpoints[checkpointIndex],candidate.checkpoints[checkpointIndex]);
 for(let i=0;i<baseline.checkpoints.length;i++)if(i!==checkpointIndex)
  assert.deepEqual(baseline.checkpoints[i],candidate.checkpoints[i]);
 assert.deepEqual(baseline.result.qa,candidate.result.qa);
 assert.deepEqual(baseline.result.coverage,candidate.result.coverage);
 assert.deepEqual(baseline.result.report.meta.deliveryContract,candidate.result.report.meta.deliveryContract);
 return {baseline,candidate,intercepted};
}
module.exports={rehearse,compare};
if(require.main===module)compare(process.argv[2]||'all-dimensions').then(({baseline,candidate})=>{
 console.log(JSON.stringify({baseline:baseline.result.status,candidate:candidate.result.status,errors:candidate.result.qa?.errors||[],callbacks:candidate.mockCallbacks,checkpoints:candidate.checkpoints.length,
  chapters:candidate.result.report?.sections.length,topics:candidate.result.report?.sections.flatMap(c=>c.body).length,networkAttempts:candidate.networkAttempts,actualModelCalls:0,saleApproved:false}));
}).catch(e=>{console.error(e);process.exitCode=1});
