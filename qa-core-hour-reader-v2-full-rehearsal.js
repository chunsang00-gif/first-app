'use strict';
// Private, keyless rehearsal of the actual 1964 normal generation path. No
// provider dispatch, runtime preview option, persisted checkpoint or sale.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const generation=require('./report-generation-request');
const wire=require('./report-wire');
const decoder=require('./report-response-decoder');
const preflight=require('./report-provider-preflight');
const audit=require('./report-instruction-audit');
const original=require('./qa-authored-money64-full-rehearsal');
const V2='core-hour-reader-v2',LEGACY='legacy';
function cleanEnv(){
 assert.equal(process.env.NODE_ENV,'test','test only');
 assert(!Object.keys(process.env).some(k=>
   /^RENDER(?:_|$)|^(?:OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS)(?:_|$)|^REPORT_MODEL(?:_|$)/.test(k)), 'keyless environment required');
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
 assert(Object.keys(options).every(k=>['version','resumeBatches'].includes(k)),'unexpected rehearsal option');
 const {version,resumeBatches}=options;
 assert([LEGACY,V2].includes(version),'unknown rehearsal version');
 assert(Array.isArray(resumeBatches)&&resumeBatches.length===0,'rehearsal does not resume checkpoints');
 const previousFetch=global.fetch;
 let networkAttempts=0,mockCallbacks=0,candidateProof=null;
 const requests=[],checkpoints=[];
 global.fetch=()=>{networkAttempts++;throw Error('CORE_HOUR_FULL_QA_NETWORK_DENIED')};
 try{
  const result=await generate(original.INPUT,async prompt=>{
   assert(++mockCallbacks<=6,'unexpected callback');
   for(const marker of ['qaCoreHourReaderPreview','qaMoneyEarningReaderPreview','qaWorkstyleReaderPreview'])assert(!(marker in prompt),'unexpected upstream marker');
   const marked=version===V2&&mockCallbacks===1&&prompt.stage==='body'&&JSON.stringify(prompt.requestedSections)==='["saju_core"]';
   const q=marked?{...prompt,qaCoreHourReaderPreview:V2}:prompt;
   const {compiled,strict}=compile(q);
   const raw=original.responseFor(compiled,strict,'authored');
   if(marked){
    const baseline=compile(prompt);
    const proof=compiled.task.chapters.saju_core.topics.temperament.qaCoreHourReaderV2;
    assert(proof,'actual first chapter must have exact native candidate');
    const task=structuredClone(compiled.task.chapters);
    delete task.saju_core.topics.temperament.qaCoreHourReaderV2;
    assert.deepEqual(task,baseline.compiled.task.chapters,'other chapter task changed');
    const candidateSchema=structuredClone(strict);
    candidateSchema.properties.chapters.properties.saju_core.properties.paragraphs.properties.temperament=
      baseline.strict.properties.chapters.properties.saju_core.properties.paragraphs.properties.temperament;
    assert.deepEqual(candidateSchema,baseline.strict,'other schema changed');
    const prior=original.responseFor(baseline.compiled,baseline.strict,'authored');
    raw.chapters.saju_core.paragraphs.temperament={label:proof.label,text:proof.text,
      basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
    const ctl=structuredClone(raw);
    ctl.chapters.saju_core.paragraphs.temperament=prior.chapters.saju_core.paragraphs.temperament;
    assert.deepEqual(ctl,prior,'other authored row changed');
    candidateProof=structuredClone(proof);
   }
   requests.push({stage:q.stage,chapters:[...q.requestedSections],marked});
   return decoder.decode(raw,q);
  },()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(networkAttempts,0);assert.equal(mockCallbacks,6);assert.equal(checkpoints.length,5);
  assert.equal(result.status,'ready',JSON.stringify(result.qa?.errors||[]));
  assert.equal(requests.filter(r=>r.marked).length,version===LEGACY?0:1);
  assert.equal(result.report.meta.deliveryContract.saleApproved,false);
  return {kind:'hand-authored-keyless-normal-core-hour-rehearsal',version,result,requests,checkpoints,mockCallbacks,networkAttempts,
   actualModelCalls:0,merchantCalls:0,providerGenerated:false,saleApproved:false,candidateProof};
 }finally{global.fetch=previousFetch;}
}
async function compare(){
 const baseline=await rehearse({version:LEGACY,resumeBatches:[]});
 const intercepted=await original.rehearse('authored');
 assert.equal(JSON.stringify(baseline.result.report),JSON.stringify(intercepted.result.report),'direct baseline differs from intercepted normal path');
 assert.deepEqual(baseline.checkpoints,intercepted.checkpoints,'old checkpoint baseline mismatch');
 const candidate=await rehearse({version:V2,resumeBatches:[]});
 const proof=candidate.candidateProof;
 assert(proof);
 const changed=candidate.result.report.sections.find(s=>s.id==='saju_core');
 const index=changed.bodyTopics.indexOf('temperament');
 assert(index>=0);
 assert.equal(changed.body[index],proof.text);
 assert.equal(changed.bodyLabels[index],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(changed,'temperament'),proof.sourceRefs);
 for(const field of ['interpretation','condition','limit'])assert(changed.evidence[index].includes(proof[field]));
 function changeOnlyRow(old,updated){
  const clone=structuredClone(old),section=clone.sections.find(s=>s.id==='saju_core');
  assert.equal(section.bodyTopics.indexOf('temperament'),index);
  for(const field of ['body','bodyLabels','evidence']){
   assert.notEqual(section[field][index],changed[field][index]);
   section[field][index]=changed[field][index];
  }
  assert.deepEqual(clone,updated);
 }
 changeOnlyRow(baseline.result.report,candidate.result.report);
 changeOnlyRow(baseline.checkpoints[0],candidate.checkpoints[0]);
 for(let i=1;i<baseline.checkpoints.length;i++)assert.deepEqual(baseline.checkpoints[i],candidate.checkpoints[i]);
 assert.deepEqual(baseline.result.qa,candidate.result.qa);
 assert.deepEqual(baseline.result.coverage,candidate.result.coverage);
 assert.deepEqual(baseline.result.report.meta.deliveryContract,candidate.result.report.meta.deliveryContract);
 return {baseline,candidate,intercepted};
}
module.exports={rehearse,compare:(...args)=>require('./qa-legacy-native-reader-scope').historical(()=>compare(...args))};
if(require.main===module)compare().then(({baseline,candidate})=>{
 console.log(JSON.stringify({baseline:baseline.result.status,candidate:candidate.result.status,callbacks:candidate.mockCallbacks,checkpoints:candidate.checkpoints.length,
 chapters:candidate.result.report?.sections.length,topics:candidate.result.report?.sections.flatMap(c=>c.body).length,networkAttempts:candidate.networkAttempts,actualModelCalls:0,saleApproved:false}));
}).catch(e=>{console.error(e);process.exitCode=1});
