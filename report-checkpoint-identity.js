'use strict';
// Checkpoint compatibility is tied to the exact calculation input, model
// target and material that can change the generation/validation contract.
// It NEVER grants authorization for another paid API call.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const files=[
 'report-server-contract.js','report-generation-request.js',
 'report-analysis-guidance.js','report-facts-node.js',
 'report-chapter-selection.js','report-wire.js','report-schema.json',
 'report-reader-policy.js','report-quality-node.js',
 'report-provider-preflight.js','report-response-decoder.js',
 'report-interpretation-overlap.js','report-source-ledger.js',
 'report-grounding-review.js','report-editorial.js',
 // A validated checkpoint now contains the source-owned reader adaptation.
 // Fingerprint its full fixed-source proof material, not only its caller.
 'report-native-fixed-reader.js','report-career-teamwork-reader-v2.js',
 'report-relationship-closeness-reader-v2.js','report-paid-career-teamwork-reader.js',
 'report-paid-day-closeness-reader.js','report-paid-concrete-readings.js',
 'report-paid-career-decade-reading.js',
 'report-paid-interpretive-bridge.js','report-fact-bindings.js','report-calculation-integrity.js',
 'report-seasonal-evidence.js','report-stem-connections.js','report-branch-relations.js',
 'report-reading-sample.js',
 'report-paid-mbti-information-judgment-reader.js','report-paid-mbti-dimension.js',
 'report-native-buyer-spending.js','report-paid-native-buyer-synthesis.js',
 'report-money-spending-reader-v2.js','report-paid-reader-question-domain.js',
 'report-paid-core-two-choice-value.js','report-paid-final-choice-application.js',
 'report-kst-synthesis-headlines.js',
 'report-native-domain-readers.js','report-native-domain-reader-copy.json','report-money-earning-reader-v2.js',
 'report-career-workstyle-reader-v2.js',
 'report-native-annual-reader.js','report-native-annual-reader-copy.json',
 'report-annual-change-reader-v2.js','report-paid-annual-integrated-scope.js',
 'report-paid-annual-time-layer.js','report-paid-annual-reading.js','report-annual-personal-plan.js','report-native-mbti-comparison.js','report-native-mbti-comparison-copy.json','report-native-buyer-recap.js',
 'report-native-relationship-pair.js','report-native-relationship-pair-copy.json','report-native-annual-domain-reader.js','report-native-annual-domain-reader-copy.json',
 'report-native-relationship-expression.js','report-paid-relationship-expression-reader.js','report-native-buyer-earning-recap.js','report-native-mbti-difference-omission.js',
 'report-native-work-stress-synthesis.js','report-native-fixed-reader-first.js','report-delivery-scope.js','report-release-gate.js','report-native-career-header.js','report-native-annual-header.js',
 // Enforced precharge work/skill route and direct proof/scope dependencies.
 'report-paid-core-precharge-value.js','report-buyer-work-skill-scope.js','report-buyer-decision-context-application.js','report-buyer-decision-context.js',
 'report-paid-core-choice-application.js','report-product-coverage.js','report-paid-batch-plan.js',
 'report-paid-core-hour-cross-pillar-audit.js','report-paid-core-hour-choice-meaning.js','report-stress-rest-continue-scope.js',
 'report-native-mbti-header.js','report-native-mbti-reader-copy.js','report-native-stress-reader.js','report-native-nonbuyer-money-reader.js','report-native-relationship-singleton-reader.js','report-native-career-growth-reader.js','report-paid-career-growth-reader.js','report-native-annual-domain-reader-first.js','report-native-annual-overview-context.js'
];
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
// Preserve exact historical no-context request ID bytes. Canonicalize only
// the new optional own-data field, so order of six JSON keys is immaterial.
function normalizedInput(input){
 const plan=require('./report-annual-personal-plan').fromInput(input);
 let normalized=input;
 if(plan){const copy={...input};delete copy.annualPersonalPlan;normalized={...copy,annualPersonalPlan:plan};}
 return normalized&&typeof normalized==='object'&&!Array.isArray(normalized)?require('./report-reader-reflection-context').normalizedInput(normalized):normalized;
}
function requestFingerprint(input){return sha(JSON.stringify(normalizedInput(input)));}
function signature(input,env=process.env){
 input=normalizedInput(input);
 const material=files.map(f=>[f,sha(fs.readFileSync(path.join(__dirname,f)))]);
 // Only the separately verified Korean clock gets the calculation code
 // fingerprint extension. Keep the prior unverified-clock identity intact
 // for historical offline fixtures; a changed KST policy cannot resume.
 if(Object.hasOwn(input,'readerReflection'))for(const f of ['report-reader-reflection-context.js','report-mbti-reflection-source.js','report-mbti-reflection-receipt-proof.js','report-mbti-late-offline-planner.js','report-native-mbti-reflection-offline.js'])material.push([f,sha(fs.readFileSync(path.join(__dirname,f)))]);
 const computed=require('./calendar-provider-node').calculate({
  ...input,birthTime:input.unknownBirthTime?'12:00':input.birthTime
 });
 if(computed.status==='complete'&&computed.source.solarTermClock==='Asia/Seoul')
  for(const f of ['calendar-provider-node.js','report-solar-term-timing.js','production-pipeline-node.js','report-kst-decade.js','report-calculation-integrity.js'])
   material.push([f,sha(fs.readFileSync(path.join(__dirname,f)))]);
 const model=String(env.REPORT_MODEL_URL||'').trim()?
  'external:'+String(env.REPORT_MODEL_URL).trim():'openai:'+String(env.REPORT_MODEL||'');
 return sha(JSON.stringify({format:'validated-body-v19-verified-reverse-generic-learning-route',input,model,material,targetYear:2027}));
}
function resumeBatches(store,jobId,input,env=process.env){
 const record=store.loadCheckpoint(jobId);
 if(!record)return [];
 if(record.identity!==signature(input,env))
  throw Error('Checkpoint input, model or generation contract changed; no paid resume');
 return structuredClone(record.batches);
}
module.exports={signature,resumeBatches,normalizedInput,requestFingerprint};
