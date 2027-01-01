const http=require('http');const fs=require('fs');const path=require('path');const facts=require('./report-facts-node');const reportContract=require('./report-server-contract');
const diagnostics=require('./report-diagnostics');
const wire=require('./report-wire');
const {validateInput}=require('./input-validation');
const {resolvePublic}=require('./public-files');
const reportTiming=require('./report-timing').createTiming();
const reportStore=require('./report-job-store').create(process.env.REPORT_STORAGE_DIR);
const checkpointIdentity=require('./report-checkpoint-identity');
const personalPlan=require('./report-annual-personal-plan');
// Direct transport callers cannot bypass the preview-only generation guard.
function assertNoPersonalPlanPrompt(prompt){
 for(const source of [prompt,prompt?.facts,prompt?.facts?.calculationInput,prompt?.facts?.person]){
  if(source&&'annualPersonalPlan' in Object(source))throw Error('ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY');
 }
}
const jobAccess=require('./report-job-access');
const commercialReadiness=require('./report-commercial-readiness');
// Fixed 12×35 has never been deliverable. A chart-scoped adaptive offer is
// a SEPARATE checkout mode and requires a separate explicit launch switch.
// No default, legacy, or single environment flag can silently enable sales.
const adaptiveProductAuthorized=()=>{
 const verdict=commercialReadiness.assessAdaptive();
 return process.env.PREMIUM_PRODUCT_MODE==='adaptive-v1'&&
  process.env.PREMIUM_ADAPTIVE_CONTRACT_APPROVED==='true'&&
  verdict.canPrepareScopeBoundOrder===true&&
  // The only authentic paid first chapter has FAILED reader-value review.
  // A human-review ENV flag is NOT proof of a passing actual manuscript.
  // Requiring source-controlled editorial readiness makes accidentally
  // flipping merchant env switches incapable of opening customer checkout.
  verdict.independentlyReviewedPaidManuscript===true&&
  verdict.humanEditorialReviewStillRequired===false;
};
// One verified merchant order may authorize ONE report job. Sales remain
// disabled unless both separate business and editorial approvals are set.
const paymentLedger=reportStore.enabled&&path.isAbsolute(process.env.REPORT_STORAGE_DIR||'')?require('./report-purchase-ledger').create({
 dir:path.join(process.env.REPORT_STORAGE_DIR,'purchases'),
 priceKRW:Number(process.env.PREMIUM_REPORT_PRICE_KRW),
 salesApproved:process.env.PREMIUM_SALES_APPROVED==='true'&&
  process.env.PREMIUM_EDITORIAL_REVIEW_APPROVED==='true'&&
  adaptiveProductAuthorized(),
 secretKey:process.env.TOSS_SECRET_KEY
}):null;
function tossKeysMatch(env){
 const mode=/^(test|live)_gck_[A-Za-z0-9_-]{8,}$/.exec(env.TOSS_CLIENT_KEY||'')?.[1];
 const confirm=/^(test|live)_gsk_[A-Za-z0-9_-]{8,}$/.exec(env.TOSS_SECRET_KEY||'')?.[1];
 const lookup=/^(test|live)_sk_[A-Za-z0-9_-]{8,}$/.exec(env.TOSS_LOOKUP_SECRET_KEY||'')?.[1];
 return Boolean(mode&&mode===confirm&&mode===lookup);
}
// Operator explicitly designates a PUBLIC support mailbox after verifying it.
// This is configuration attestation, not proof of delivery or staffing.
function supportContact(){
 const email=process.env.PREMIUM_SUPPORT_EMAIL;
 if(process.env.PREMIUM_SUPPORT_CONTACT_APPROVED!=='true'||
    typeof email!=='string'||email.length>254||
    !/^[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(email)||
    /[\r\n]/.test(email))return {};
 return {supportEmail:email};
}
const paymentSalesReady=()=>Boolean(paymentLedger&&
 supportContact().supportEmail&&
 adaptiveProductAuthorized()&&
 process.env.PREMIUM_SALES_APPROVED==='true'&&
 process.env.PREMIUM_EDITORIAL_REVIEW_APPROVED==='true'&&
 Number.isSafeInteger(Number(process.env.PREMIUM_REPORT_PRICE_KRW))&&
 Number(process.env.PREMIUM_REPORT_PRICE_KRW)>0&&
 tossKeysMatch(process.env)&&
 diagnostics.configuration().configured);
function verifiedPurchase(purchase){
 if(!paymentLedger||!purchase||typeof purchase!=='object')return null;
 const {orderId,ownerToken}=purchase;
 if(typeof orderId!=='string'||typeof ownerToken!=='string')return null;
 try{const info=paymentLedger.status({orderId,ownerToken});
  return info.state==='verified-paid'||info.state==='delivery-bound'?info:null;
 }catch{return null}
}
// Only the same paid order and access credential may expose an existing
// job's state. A corrupted occupied binding remains an occupied order but
// the owner must reconcile it rather than see another job or retry/charge.
function ownerDeliveryOutcome(info,token){
 if(info.state!=='delivery-bound')return {jobId:info.jobId,delivery:null};
 const assess=require('./report-paid-delivery-state').assess;
 const review=()=>({jobId:null,delivery:assess({status:'review-required'})});
 if(!info.jobId)return review();
 try{
  const inActiveMemory=JOBS.has(info.jobId);
  const job=inActiveMemory?JOBS.get(info.jobId):reportStore.loadForOwnerStatus(info.jobId);
  if(job!==null&&(!job||job.paidOrderId!==info.orderId||!jobAccess.valid(token,job.accessHash)))return review();
  return {jobId:info.jobId,delivery:assess(job,{inActiveMemory})};
 }catch{return review()}
}
// Mock generation is strictly for non-production local testing, never a public deployment.
function localMockEnabled(req){const remote=req?.socket?.remoteAddress;const loopback=remote==='127.0.0.1'||remote==='::1'||remote==='::ffff:127.0.0.1';return loopback&&process.env.RENDER!=='true'&&process.env.NODE_ENV!=='production'&&/^http:\/\/127\.0\.0\.1:\d+\//.test(process.env.REPORT_MODEL_URL||'')}
const {createQueue,rateLimitKind}=require('./report-request-control');const enqueueModel=createQueue();
const PORT=Number(process.env.PORT||3000),ROOT=__dirname,MODEL_TIMEOUT_MS=Number(process.env.REPORT_MODEL_TIMEOUT_MS||180000),JOB_TTL_MS=45*60*1000,JOBS=new Map(),REQUESTS=new Map();
function cleanupJobs(){const now=Date.now();for(const [id,j] of JOBS)if(now-(j.createdAt||now)>JOB_TTL_MS)JOBS.delete(id);for(const [key,value] of REQUESTS)if(!JOBS.has(value.id))REQUESTS.delete(key)}
function json(res,status,data){res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});res.end(JSON.stringify(data))}
function body(req){return new Promise((ok,fail)=>{let s='';req.on('data',c=>{s+=c;if(s.length>200000){fail(Error('request too large'));req.destroy()}});req.on('end',()=>{try{ok(JSON.parse(s||'{}'))}catch(e){fail(Error('invalid json'))}});req.on('error',fail)})}
function mime(file){return file.endsWith('.webp')?'image/webp':file.endsWith('.png')?'image/png':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':file.endsWith('.json')?'application/json; charset=utf-8':'application/octet-stream'}
function staticHeaders(type){return {'content-type':type,'x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','permissions-policy':'geolocation=(), camera=(), microphone=()'}}
function responseText(x){if(typeof x?.output_text==='string'&&x.output_text.trim())return x.output_text;const fragments=[];for(const item of x?.output||[])for(const c of item?.content||[])if(c?.type==='output_text'&&typeof c.text==='string')fragments.push(c.text);return fragments.join('')}
function assertNoReaderReflectionPrompt(prompt){
 // Stage1 context is never sent to either provider adapter. Reject even
 // malformed/inherited/undefined marker fields before keys, schema or I/O.
 if([prompt,prompt?.facts,prompt?.facts?.calculationInput,prompt?.facts?.person].some(o=>o!=null&&('readerReflection' in Object(o)||'paidNativeMbtiReflectionOffline' in Object(o)||'qa1983MbtiAnnualCompositeLocalV1' in Object(o))))
  throw Error('READER_REFLECTION_PREVIEW_ONLY');
}
async function callOpenAI(prompt,onProviderResponse=null){
 assertNoReaderReflectionPrompt(prompt);
 if(prompt!=null&&'qaAnnualContactPurposeLocalV1' in Object(prompt))throw Error('ANNUAL_CONTACT_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualRelationshipConditionsLocalV1' in Object(prompt))throw Error('ANCHOR19_RELATION_NEVER_BILLABLE');
 if(prompt!=null&&['qaAnchor18VerifiedNegativeLocalV1','qaAnchor18VerifiedNegativeRunV1','qaAnchor18CompositeRunV1'].some(k=>k in Object(prompt)))throw Error('ANCHOR18_NEGATIVE_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualImpactInventoryLocalV2' in Object(prompt))throw Error('ANNUAL_IMPACT_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualRelationshipGroupPlanLocalV1' in Object(prompt))throw Error('ANNUAL_RELATIONSHIP_GROUP_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualMoneySupportLocalV2' in Object(prompt))throw Error('ANNUAL_MONEY_SUPPORT_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualMoneyTransactionLocalV1' in Object(prompt))throw Error('ANNUAL_MONEY_TRANSACTION_NEVER_BILLABLE');
 assertNoPersonalPlanPrompt(prompt);
 if(prompt!=null&&'qaRelationshipClosenessReaderPreview' in Object(prompt))
  throw Error('QA_RELATIONSHIP_CLOSENESS_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualCareerPeerExceptionLocalV1' in Object(prompt))throw Error('QA_CAREER_PEER_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualCareerHandoverRecordLocalV1' in Object(prompt))throw Error('QA_CAREER_HANDOVER_NEVER_BILLABLE');
 if(prompt!=null&&'qaCareerGrowthAssessmentLocalV1' in Object(prompt))throw Error('QA_GROWTH_ASSESSMENT_NEVER_BILLABLE');
 if(prompt!=null&&'qaCareerTeamworkDependencyLocalV1' in Object(prompt))throw Error('QA_TEAMWORK_DEPENDENCY_NEVER_BILLABLE');
 if(prompt!=null&&'qaSecondaryStressCriterionLocalV1' in Object(prompt))throw Error('QA_SECONDARY_STRESS_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualOppositeCareerLocalV1' in Object(prompt))throw Error('QA_OPPOSITE_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaIntegratedSharedOutputLocalV1' in Object(prompt))throw Error('QA_INTEGRATED_LOCAL_NEVER_BILLABLE');
 if([prompt,prompt?.facts,prompt?.facts?.calculationInput,prompt?.facts?.person].some(o=>o!=null&&('qaIntegratedDurationLocalV1' in Object(o)||'readerIntegratedDuration' in Object(o)||'readerIntegratedMoney' in Object(o)||'integratedMoney' in Object(o))))throw Error('INTEGRATED_DURATION_NEVER_BILLABLE');
 if(prompt!=null&&'qaDecisionEvidenceStageLocalV1' in Object(prompt))throw Error('QA_DECISION_STAGE_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneySharedAllocationRiskLocalV1' in Object(prompt))throw Error('QA_OVERLAP_RISK_LOCAL_NEVER_BILLABLE');
 if([prompt,prompt?.facts,prompt?.facts?.calculationInput,prompt?.facts?.person].some(o=>o!=null&&('qaDecisionFollowthroughHistoryLocalV1' in Object(o)||'readerFollowthroughHistory' in Object(o))))throw Error('FOLLOWTHROUGH_HISTORY_NEVER_BILLABLE');
 if(prompt!=null&&'qaRelationshipRoleConflictAlternateV1' in Object(prompt))throw Error('QA_RELATION_ROLE_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaRelationshipExpressionAlternateV1' in Object(prompt))throw Error('QA_RELATION_EXPRESSION_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaRelationshipCoordinationAlternateV1' in Object(prompt))throw Error('QA_COORD_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaCoreSeasonalAdditiveLocalV1' in Object(prompt))throw Error('QA_CORE_SEASONAL_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualOverviewMonthAdditiveLocalV1' in Object(prompt))throw Error('QA_ANNUAL_MONTH_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaMbtiDatedComparisonLocalV1' in Object(prompt))throw Error('QA_MBTI_DATED_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoney95CompositeOfflineV1' in Object(prompt))throw Error('QA_MONEY95_COMPOSITE_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualChangeReaderPreview' in Object(prompt))
  throw Error('QA_ANNUAL_CHANGE_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaTeamworkReaderPreview' in Object(prompt))
  throw Error('QA_TEAMWORK_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneySpendingReaderPreview' in Object(prompt))
  throw Error('QA_MONEY_SPENDING_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneySpendingSummaryPreview' in Object(prompt))
  throw Error('QA_MONEY_SPENDING_SUMMARY_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaCoreHourReaderPreview' in Object(prompt))
  throw Error('QA_CORE_HOUR_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneyEarningReaderPreview' in Object(prompt))
  throw Error('QA_MONEY_EARNING_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaWorkstyleReaderPreview' in Object(prompt))
  throw Error('QA_WORKSTYLE_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt?.qaPressureBuyerRoutePreview===true)
  throw Error('QA_PRESSURE_BUYER_ROUTE_NEVER_BILLABLE');
 // Offline editorial research can be compiled and audited, but never sent
 // through the billable provider boundary, even with a real key configured.
 if(prompt?.qaOfflineEditorialResearchPreview===true)
  throw Error('QA_OFFLINE_EDITORIAL_REFERENCE_NEVER_BILLABLE');
 const key=process.env.OPENAI_API_KEY;if(!key)throw Error('AI report service is not configured');const model=process.env.REPORT_MODEL;if(!model)throw Error('AI report model is not configured');let schema=JSON.parse(fs.readFileSync(path.join(ROOT,'report-schema.json'),'utf8'));
 // OpenAI strict JSON schema supports only a subset: bounds are verified locally.
 function toStrictSchema(value){if(Array.isArray(value))return value.map(toStrictSchema);if(!value||typeof value!=='object')return value;const out={};for(const [k,v] of Object.entries(value)){if(['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum','pattern','format'].includes(k)||(k==='title'&&typeof v==='string'))continue;out[k]=toStrictSchema(v);}return out;}
 schema=toStrictSchema(schema);
 schema=wire.schemaFor(prompt,schema);
 const generation=require('./report-generation-request');
 const compiled=generation.compile(prompt);
 // Compare the REAL compressed provider JSON with the upstream editorial
 // contract before issuing a billable request. Auditing only the original
 // prompt previously missed dropped depth, scope and MBTI instructions.
 if(compiled)require('./report-instruction-audit').assertTransport(prompt,compiled);
 schema=generation.schema(prompt,schema);
 if(compiled)require('./report-provider-preflight').assert(prompt,compiled,schema);
 // Scope-limited V2 provider view is built ONLY AFTER complete unmodified
 // evidence, policy and schema preflight. Ordinary requests are identical.
 const providerPayload=compiled?
  require('./report-paid-core-v2-provider-projection').project(prompt,compiled):null;
 const compact=compiled?require('./report-paid-core-compact-transport')
  .project(prompt,providerPayload,schema):null;
 const domainPayload=providerPayload?require('./report-paid-domain-compact-transport')
  .project(prompt,providerPayload,schema):null;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),MODEL_TIMEOUT_MS);let r,x;try{try{r=await fetch('https://api.openai.com/v1/responses',{method:'POST',signal:controller.signal,headers:{'content-type':'application/json','authorization':`Bearer ${key}`},body:JSON.stringify({model,store:false,max_output_tokens:require('./report-paid-batch-plan').outputLimit(model,prompt),...require('./report-provider-model-options').requestFields(model),input:[{role:'system',content:'Return only the requested premium report JSON. '+(compact?.instruction||(compiled?generation.policyFor(prompt):require('./report-reader-policy').systemInstruction)+' '+wire.instruction)},{role:'user',content:JSON.stringify(compact?.payload||domainPayload||prompt)}],text:{format:{type:'json_schema',name:'saju_mbti_premium_report',strict:true,schema:compact?.schema||schema}}})});}catch(e){if(e?.name==='AbortError')throw Error('AI report service timed out');throw Error('AI report service request failed')}if(!r.ok){let detail='',errorCode='';try{const err=await r.json();errorCode=err?.error?.code||'';detail=String(err?.error?.message||err?.error?.type||'').replace(/[\r\n]+/g,' ').slice(0,500)}catch(e){if(controller.signal.aborted)throw e;}if(r.status===429)throw Error('AI report service '+rateLimitKind(detail,errorCode));console.error('[OpenAI API error]',{status:r.status,model,error:detail||'no error detail'});throw Error(`AI report service error (${r.status})`)}x=await r.json();}catch(e){if(controller.signal.aborted)throw Error('AI report service timed out');throw e}finally{clearTimeout(timer)}if(x.status==='incomplete'){console.error('[OpenAI incomplete response]',{reason:x.incomplete_details?.reason||'unknown',model,stage:prompt?.stage||'unknown',sectionIds:prompt?.requestedSections||[],outputTokens:x.usage?.output_tokens||null,tokenLimit:require('./report-paid-batch-plan').outputLimit(model,prompt)});if(onProviderResponse)await onProviderResponse({status:'incomplete',incomplete_details:x.incomplete_details||null,usage:x.usage||null,partialOutput:x.output||null});throw Error(x.incomplete_details?.reason==='max_output_tokens'?'AI report service output token limit':x.incomplete_details?.reason==='content_filter'?'AI report service content filter':'AI report service returned incomplete report data')}const text=responseText(x);
if(!text){
 // The provider may have charged for an empty response. Retain private
 // diagnostic metadata before any downstream error or retry decision.
 if(onProviderResponse)await onProviderResponse({status:'empty_output',usage:x.usage||null,output:x.output||null});
 throw Error('AI report service returned no output');
}
let value;
try{value=JSON.parse(text)}catch{
 // Store malformed paid text privately: without this record a billable call
 // cannot be replayed or diagnosed without paying again. Never log its text.
 if(onProviderResponse)await onProviderResponse({status:'invalid_json',rawOutput:text,usage:x.usage||null});
 throw Error('AI report service returned invalid report data');
}
// Preserve provider-reported token usage for PRIVATE operator QA. The
// optional second callback argument does not change decoder input or the
// model request; old response-only observers keep working unchanged.
if(onProviderResponse)await onProviderResponse(value,{usage:x.usage||null,model});
return require('./report-response-decoder').decode(value,prompt)}
async function callModel(prompt,onProviderResponse=null){
 assertNoReaderReflectionPrompt(prompt);
 if(prompt!=null&&'qaAnnualContactPurposeLocalV1' in Object(prompt))throw Error('ANNUAL_CONTACT_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualRelationshipConditionsLocalV1' in Object(prompt))throw Error('ANCHOR19_RELATION_NEVER_BILLABLE');
 if(prompt!=null&&['qaAnchor18VerifiedNegativeLocalV1','qaAnchor18VerifiedNegativeRunV1','qaAnchor18CompositeRunV1'].some(k=>k in Object(prompt)))throw Error('ANCHOR18_NEGATIVE_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualImpactInventoryLocalV2' in Object(prompt))throw Error('ANNUAL_IMPACT_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualRelationshipGroupPlanLocalV1' in Object(prompt))throw Error('ANNUAL_RELATIONSHIP_GROUP_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualMoneySupportLocalV2' in Object(prompt))throw Error('ANNUAL_MONEY_SUPPORT_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualMoneyTransactionLocalV1' in Object(prompt))throw Error('ANNUAL_MONEY_TRANSACTION_NEVER_BILLABLE');
 assertNoPersonalPlanPrompt(prompt);
 if(prompt!=null&&'qaRelationshipClosenessReaderPreview' in Object(prompt))
  throw Error('QA_RELATIONSHIP_CLOSENESS_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualCareerPeerExceptionLocalV1' in Object(prompt))throw Error('QA_CAREER_PEER_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualCareerHandoverRecordLocalV1' in Object(prompt))throw Error('QA_CAREER_HANDOVER_NEVER_BILLABLE');
 if(prompt!=null&&'qaCareerGrowthAssessmentLocalV1' in Object(prompt))throw Error('QA_GROWTH_ASSESSMENT_NEVER_BILLABLE');
 if(prompt!=null&&'qaCareerTeamworkDependencyLocalV1' in Object(prompt))throw Error('QA_TEAMWORK_DEPENDENCY_NEVER_BILLABLE');
 if(prompt!=null&&'qaSecondaryStressCriterionLocalV1' in Object(prompt))throw Error('QA_SECONDARY_STRESS_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualOppositeCareerLocalV1' in Object(prompt))throw Error('QA_OPPOSITE_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaIntegratedSharedOutputLocalV1' in Object(prompt))throw Error('QA_INTEGRATED_LOCAL_NEVER_BILLABLE');
 if([prompt,prompt?.facts,prompt?.facts?.calculationInput,prompt?.facts?.person].some(o=>o!=null&&('qaIntegratedDurationLocalV1' in Object(o)||'readerIntegratedDuration' in Object(o)||'readerIntegratedMoney' in Object(o)||'integratedMoney' in Object(o))))throw Error('INTEGRATED_DURATION_NEVER_BILLABLE');
 if(prompt!=null&&'qaDecisionEvidenceStageLocalV1' in Object(prompt))throw Error('QA_DECISION_STAGE_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneySharedAllocationRiskLocalV1' in Object(prompt))throw Error('QA_OVERLAP_RISK_LOCAL_NEVER_BILLABLE');
 if([prompt,prompt?.facts,prompt?.facts?.calculationInput,prompt?.facts?.person].some(o=>o!=null&&('qaDecisionFollowthroughHistoryLocalV1' in Object(o)||'readerFollowthroughHistory' in Object(o))))throw Error('FOLLOWTHROUGH_HISTORY_NEVER_BILLABLE');
 if(prompt!=null&&'qaRelationshipRoleConflictAlternateV1' in Object(prompt))throw Error('QA_RELATION_ROLE_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaRelationshipExpressionAlternateV1' in Object(prompt))throw Error('QA_RELATION_EXPRESSION_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaRelationshipCoordinationAlternateV1' in Object(prompt))throw Error('QA_COORD_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaCoreSeasonalAdditiveLocalV1' in Object(prompt))throw Error('QA_CORE_SEASONAL_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualOverviewMonthAdditiveLocalV1' in Object(prompt))throw Error('QA_ANNUAL_MONTH_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaMbtiDatedComparisonLocalV1' in Object(prompt))throw Error('QA_MBTI_DATED_LOCAL_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoney95CompositeOfflineV1' in Object(prompt))throw Error('QA_MONEY95_COMPOSITE_NEVER_BILLABLE');
 if(prompt!=null&&'qaAnnualChangeReaderPreview' in Object(prompt))
  throw Error('QA_ANNUAL_CHANGE_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaTeamworkReaderPreview' in Object(prompt))
  throw Error('QA_TEAMWORK_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneySpendingReaderPreview' in Object(prompt))
  throw Error('QA_MONEY_SPENDING_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneySpendingSummaryPreview' in Object(prompt))
  throw Error('QA_MONEY_SPENDING_SUMMARY_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaCoreHourReaderPreview' in Object(prompt))
  throw Error('QA_CORE_HOUR_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaMoneyEarningReaderPreview' in Object(prompt))
  throw Error('QA_MONEY_EARNING_READER_PREVIEW_NEVER_BILLABLE');
 if(prompt!=null&&'qaWorkstyleReaderPreview' in Object(prompt))
  throw Error('QA_WORKSTYLE_READER_PREVIEW_NEVER_BILLABLE');
if(process.env.REPORT_MODEL_URL){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),MODEL_TIMEOUT_MS);let r,raw;try{try{r=await fetch(process.env.REPORT_MODEL_URL,{method:'POST',signal:controller.signal,headers:{'content-type':'application/json',...(process.env.REPORT_MODEL_KEY?{'authorization':`Bearer ${process.env.REPORT_MODEL_KEY}`}:{})},body:JSON.stringify(prompt)});}catch(e){if(e?.name==='AbortError')throw Error('AI report service timed out');throw Error('AI report service request failed')}if(!r.ok)throw Error(`AI report service error (${r.status})`);
raw=await r.text();}catch(e){if(controller.signal.aborted)throw Error('AI report service timed out');throw e}finally{clearTimeout(timer)}

if(!raw){if(onProviderResponse)await onProviderResponse({status:'empty_output'});
 throw Error('AI report service returned no output')}
let value;
try{value=JSON.parse(raw)}catch{
 if(onProviderResponse)await onProviderResponse({status:'invalid_json',rawOutput:raw});
 throw Error('AI report service returned invalid report data');
}
if(onProviderResponse)await onProviderResponse(value);
return value;}return callOpenAI(prompt,onProviderResponse)}

// Private operator QA: never enabled without a separate secret; no customer report bypass.
const qaCrypto=require('node:crypto');
let qaJob=null;
function qaAuthorized(req){
 const secret=process.env.REPORT_QA_ADMIN_TOKEN||'';
 const provided=req.headers['x-report-qa-token'];
 if(secret.length<32||typeof provided!=='string')return false;
 const a=Buffer.from(secret),b=Buffer.from(provided);
 return a.length===b.length&&qaCrypto.timingSafeEqual(a,b);
}
function qaEnabled(){return process.env.REPORT_QA_ENABLED==='true'&&process.env.REPORT_QA_ADMIN_TOKEN?.length>=32&&process.env.RENDER==='true'&&reportStore.enabled&&path.isAbsolute(process.env.REPORT_STORAGE_DIR||'')&&process.env.REPORT_QA_MARKER_FILE?.startsWith(path.resolve(process.env.REPORT_STORAGE_DIR)+path.sep)}
const qaSample={calendar:'solar',birthDate:'1990-05-15',birthTime:'10:30',gender:'male',birthplace:'서울',mbti:'INTJ',name:'검증용'};
async function qaHandler(req,res){
 if(!qaEnabled())return json(res,404,{status:'missing'});
 if(!qaAuthorized(req))return json(res,403,{status:'blocked'});
 if(req.method==='GET'){
  if(qaJob)return json(res,200,{...qaJob,report:qaJob.result?.report||null,qa:qaJob.result?.qa||null,result:undefined});
  // An old QA run must NOT look idle after an instance restart.
  const marker=process.env.REPORT_QA_MARKER_FILE;
  let recorded=null;
  try{recorded=JSON.parse(fs.readFileSync(marker,'utf8'))}
  catch(e){if(e.code!=='ENOENT')throw e}
  if(recorded?.jobId){
   const prior=reportStore.load(recorded.jobId);
   const saved=reportStore.loadCheckpoint(recorded.jobId);
   const state=prior?.status==='processing'?'interrupted':prior?.status||'interrupted';
   return json(res,200,{status:state,id:recorded.jobId,calls:prior?.calls||0,
    validatedBatches:saved?.batches?.length||0,
    report:prior?.result?.report||null,qa:prior?.result?.qa||null,
    errorCode:prior?.errorCode||null,automaticResumeAllowed:false});
  }
  return json(res,200,{status:recorded?'interrupted':'idle',automaticResumeAllowed:false});
 }
 if(req.method!=='POST')return json(res,405,{status:'blocked'});
 if(qaJob)return json(res,409,{status:'blocked',message:'This server instance has already used its one QA attempt',state:qaJob.status});
 // Persist the spent marker before the first paid call; fail closed across restarts.
 const marker=process.env.REPORT_QA_MARKER_FILE;
 if(!marker||!path.isAbsolute(marker))return json(res,503,{status:'blocked',message:'Persistent QA marker path is required'});
 const qaId=require('node:crypto').randomUUID();
 const startedAt=Date.now();
 try{fs.mkdirSync(path.dirname(marker),{recursive:true});fs.writeFileSync(marker,JSON.stringify({startedAt:new Date(startedAt).toISOString(),jobId:qaId}),{flag:'wx',mode:0o600});}
 catch(err){return json(res,409,{status:'blocked',message:'QA already used or marker storage unavailable'});}
 const c=diagnostics.configuration();
 if(!c.configured)return json(res,503,{status:'failed',issues:c.issues});
 qaJob={id:qaId,status:'processing',createdAt:startedAt,calls:0};
 try{reportStore.save(qaId,{status:'processing',createdAt:startedAt,calls:0})}
 catch(e){qaJob=null;return json(res,503,{status:'blocked',message:'QA private job storage unavailable; no model called'})}
 reportContract.generate(qaSample,async prompt=>{
  if(qaJob.calls>=7)throw Error('QA model call cap reached');
  const callNumber=++qaJob.calls;
  return enqueueModel(async()=>{
   reportStore.startProviderCall(qaId,callNumber,{
    stage:prompt.stage,requestedSections:prompt.requestedSections||[],
    identity:checkpointIdentity.signature(qaSample)
   });
   return callOpenAI(prompt,(raw,receipt)=>reportStore.saveProviderResponse(qaId,callNumber,raw,receipt));
  });
 },progress=>{qaJob.progress=progress},async batch=>{
  const saved=reportStore.loadCheckpoint(qaId);
  reportStore.saveCheckpoint(qaId,{identity:checkpointIdentity.signature(qaSample),
   batches:[...(saved?.batches||[]),batch]});
 }).then(result=>{
  qaJob.status=result.status;qaJob.result=result;qaJob.finishedAt=Date.now();
  try{reportStore.save(qaId,{status:result.status,createdAt:startedAt,
   finishedAt:qaJob.finishedAt,calls:qaJob.calls,result})}
  catch(e){console.error('[QA journal write failure]',e?.code||'write failure')}
 }).catch(err=>{
  qaJob.status='failed';qaJob.errorCode=diagnostics.failureCode(err?.message);qaJob.finishedAt=Date.now();
  try{reportStore.save(qaId,{status:'failed',createdAt:startedAt,
   finishedAt:qaJob.finishedAt,calls:qaJob.calls,errorCode:qaJob.errorCode})}
  catch(e){console.error('[QA journal write failure]',e?.code||'write failure')}
  console.error('[Operator QA]',qaJob.errorCode);
 });
 return json(res,202,{status:'processing',message:'One QA attempt started; no automatic retry'});
}


// Internal editorial-only preview. The caller supplies original input and
// pending author drafts, never a trusted calculation packet or paid job.
// Keep all safeguards independent of the live report / checkout path.
const V6_PREVIEW_PATH='/api/internal/v6-editorial-preview',V6_PREVIEW_MAX_BYTES=200000;
const V6_INPUT_FIELDS=new Set(['calendar','gender','mbti','birthDate','birthTime','unknownBirthTime','leapMonth','readerDecision','decisionContext','birthCountry','name','birthplace']);
function v6PreviewAllowed(req){
 const socket=req.socket,headers=req.headers||{};
 const loopback=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(socket?.remoteAddress);
 const host=String(headers.host||'').toLowerCase();
 const expectedHosts=['127.0.0.1','localhost','[::1]'].map(h=>h+':'+socket?.localPort);
 return req.url===V6_PREVIEW_PATH&&process.env.V6_EDITORIAL_PREVIEW_ENABLED==='1'&&
  ['test','development'].includes(process.env.NODE_ENV)&&
  !Object.keys(process.env).some(k=>k==='RENDER'||k.startsWith('RENDER_'))&&
  loopback&&Number.isSafeInteger(socket?.localPort)&&expectedHosts.includes(host)&&
  !Object.keys(headers).some(k=>k==='origin'||k==='forwarded'||k.startsWith('x-forwarded-')||k==='x-real-ip'||k.startsWith('access-control-request-'))&&
  !['cross-site','same-site'].includes(headers['sec-fetch-site']);
}
function readV6PreviewBody(req){
 return new Promise((resolve,reject)=>{
  const fail=code=>{reject(code);req.resume()};
  if(Number(req.headers['content-length'])>V6_PREVIEW_MAX_BYTES)return fail('too-large');
  let bytes=0,chunks=[],stopped=false;
  req.on('data',chunk=>{
   if(stopped)return;
   bytes+=chunk.length;
   if(bytes>V6_PREVIEW_MAX_BYTES){stopped=true;chunks=[];return fail('too-large')}
   chunks.push(chunk);
  });
  req.on('error',()=>reject('invalid-json'));
  req.on('aborted',()=>reject('invalid-json'));
  req.on('end',()=>{
   if(stopped)return;
   try{resolve(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks))))}
   catch{reject('invalid-json')}
  });
 });
}
const v6Plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
async function v6PreviewHandler(req,res){
 if(!v6PreviewAllowed(req))return json(res,404,{status:'not-found'});
 if(req.method!=='POST')return json(res,405,{status:'blocked',code:'METHOD_NOT_ALLOWED'});
 if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type']||'')||
    (req.headers['content-encoding']&&req.headers['content-encoding']!=='identity'))
  return json(res,415,{status:'blocked',code:'JSON_REQUIRED'});
 let value;
 try{value=await readV6PreviewBody(req)}
 catch(code){return json(res,code==='too-large'?413:400,{status:'blocked',code:code==='too-large'?'PREVIEW_TOO_LARGE':'INVALID_JSON'})}
 const fixtureMode=v6Plain(value)&&Object.hasOwn(value,'reviewedFixture');
 const fixture=fixtureMode?require('./report-v6-coherent-fixture'):null;
 if(!v6Plain(value)||!Object.hasOwn(value,'analysisInput')||
    (fixtureMode?(Object.keys(value).length!==2||value.reviewedFixture!==fixture.fixtureId||!fixture.shape(value.analysisInput)):
      (Object.keys(value).some(k=>!['analysisInput','authors','buyerContext'].includes(k))||!Object.hasOwn(value,'authors')||
       !Array.isArray(value.authors)||value.authors.length>35))||
    !v6Plain(value.analysisInput)||
    Object.keys(value.analysisInput).some(k=>!V6_INPUT_FIELDS.has(k))||
    (Object.hasOwn(value.analysisInput,'mbti')&&typeof value.analysisInput.mbti!=='string'))
  return json(res,400,{status:'blocked',code:'INVALID_PREVIEW_REQUEST'});
 try{
  const input={...value.analysisInput};
  if(validateInput(input).length)return json(res,422,{status:'blocked',code:'INVALID_CALCULATION_INPUT'});
  if(fixtureMode&&!fixture.exactInput(input))return json(res,422,{status:'blocked',code:'EDITORIAL_PREVIEW_UNAVAILABLE'});
  if(input.unknownBirthTime)input.birthTime='12:00';
  const packet=facts.build(input,2027);
  if(packet.status!=='ready')return json(res,422,{status:'blocked',code:'CALCULATION_UNAVAILABLE'});
  if(fixtureMode){
   const candidate=fixture.prepare(packet);
   if(!candidate)return json(res,422,{status:'blocked',code:'EDITORIAL_PREVIEW_UNAVAILABLE'});
   return json(res,200,{status:'editorial-preview',kind:candidate.kind,counts:candidate.counts,
    editorialStatus:candidate.editorialStatus,saleApproved:false,verifiedDelivery:false,
    completedNormalReport:false,additionalPaidTopicCount:0,html:candidate.html});
  }
  const preview=require('./report-v6-editorial-preview'),candidate=preview.compose(packet,value.authors,value.buyerContext);
  if(!candidate||candidate.saleApproved!==false||candidate.verifiedDelivery!==false||
     candidate.completedNormalReport!==false||candidate.additionalPaidTopicCount!==0)
   return json(res,422,{status:'blocked',code:'EDITORIAL_PREVIEW_UNAVAILABLE'});
  const html=preview.render(packet,value.authors,value.buyerContext);
  if(typeof html!=='string')return json(res,422,{status:'blocked',code:'EDITORIAL_PREVIEW_UNAVAILABLE'});
  // No input, source packet, customer record, payment/job IDs or raw draft
  // JSON in the reply. Only escaped editorial HTML and non-sale metadata.
  return json(res,200,{status:'editorial-preview',kind:candidate.kind,counts:candidate.counts,
   editorialStatus:candidate.editorialStatus,saleApproved:false,verifiedDelivery:false,
   completedNormalReport:false,additionalPaidTopicCount:0,html});
 }catch{return json(res,500,{status:'error',code:'EDITORIAL_PREVIEW_ERROR'})}
}

const REFLECTION_PREVIEW_CONFIG='/api/internal/reader-reflection-preview-config';
function reflectionPreviewConfigAllowed(req){
 const socket=req.socket,h=req.headers||{};
 return req.method==='GET'&&req.url===REFLECTION_PREVIEW_CONFIG&&process.env.READER_REFLECTION_PREVIEW_UI_ENABLED==='1'&&
  ['test','development'].includes(process.env.NODE_ENV)&&!Object.keys(process.env).some(k=>k==='RENDER'||k.startsWith('RENDER_'))&&
  ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(socket?.remoteAddress)&&Number.isSafeInteger(socket?.localPort)&&
  ['127.0.0.1','localhost','[::1]'].map(x=>x+':'+socket.localPort).includes(String(h.host||'').toLowerCase())&&
  !Object.keys(h).some(k=>k==='origin'||k==='forwarded'||k.startsWith('x-forwarded-')||k==='x-real-ip'||k.startsWith('access-control-request-'))&&
  !['cross-site','same-site'].includes(h['sec-fetch-site']);
}
async function handler(req,res){try{if(req.url.split('?')[0]===REFLECTION_PREVIEW_CONFIG)return reflectionPreviewConfigAllowed(req)?json(res,200,{status:'ready',previewOnly:true,purchaseEnabled:false}):json(res,404,{status:'not-found'});if(req.url.split('?')[0]===V6_PREVIEW_PATH)return await v6PreviewHandler(req,res);if(req.url.split('?')[0]==='/api/internal/report-qa')return await qaHandler(req,res);if(req.method==='GET'&&req.url.split('?')[0]==='/api/health'){const c=diagnostics.configuration();return json(res,200,{status:'ok',reportServiceConfigured:c.configured,premiumSalesReady:paymentSalesReady(),reportGenerationEnabled:(localMockEnabled(req)||paymentSalesReady())&&c.configured,configurationIssues:c.issues,deployCommit:process.env.RENDER_GIT_COMMIT||process.env.GIT_COMMIT||null})}if(req.method==='GET'&&req.url==='/api/checkout/config'){
 // Client key is publishable. Merchant secret and API tokens stay server-only.
 // Never advertise an active checkout unless every existing approval passes.
 if(!paymentSalesReady())return json(res,200,{enabled:false,productMode:'adaptive-v1'});
 return json(res,200,{enabled:true,productMode:'adaptive-v1',
  clientKey:process.env.TOSS_CLIENT_KEY,
  amount:Number(process.env.PREMIUM_REPORT_PRICE_KRW),currency:'KRW',
  scopeMustMatchOrder:true,fixed12x35Promised:false,...supportContact()});
}
if(req.method==='POST'&&req.url==='/api/checkout/start'){
 if(!paymentSalesReady())return json(res,403,{status:'blocked',code:'PREMIUM_SALES_NOT_APPROVED'});
 // Never accept browser-supplied chart, topic count, amount or price.
 // Compute the exact preview contract again on the server before reserving.
 const payload=await body(req);
 const sourceInput=payload?.analysisInput?.calculationInput;
 if(!sourceInput)return json(res,422,{status:'blocked',code:'ADAPTIVE_OFFER_INPUT_REQUIRED'});
 try{if(require('./report-reader-reflection-context').fromInput(sourceInput))return json(res,422,{status:'blocked',code:'READER_REFLECTION_PREVIEW_ONLY'});}catch{return json(res,422,{status:'blocked',code:'READER_REFLECTION_INVALID'});}
 // Preserve real sales/first chapter gates. Even if sales were approved,
 // the optional personal arithmetic preview cannot reserve an order.
 try{if(personalPlan.fromInput(sourceInput))return json(res,422,{status:'blocked',code:'ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY'});}
 catch{return json(res,422,{status:'blocked',code:'ANNUAL_PERSONAL_PLAN_INVALID'});}
 // No pending order may be reserved when the existing normal paid first
 // chapter has no guaranteed independent, source-cited interpretation beyond
 // the free month. This is completely offline; no provider or merchant call.
 // The free preview and scope/fingerprint builders must remain usable.
 let firstChapter;
 try{firstChapter=require('./report-paid-core-precharge-value').inspect(sourceInput)}
 catch{return json(res,422,{status:'blocked',code:'FIRST_CHAPTER_PROOF_UNVERIFIABLE'})}
 if(firstChapter.eligible!==true||firstChapter.customerSaleApproved!==false||
    firstChapter.additionalModelCalls!==0){
  // Report only a fixed server-owned reason, never the customer's raw
  // question or unreviewed chart details. Nothing is charged or reserved.
  const reason=firstChapter.reason;
  if(['buyer-pressure-comparison-route-unavailable','buyer-stress-comparison-route-unavailable','buyer-work-skill-comparison-route-unavailable'].includes(reason))
   return json(res,422,{status:'blocked',code:'FIRST_CHAPTER_VALUE_NOT_READY',reason,
    message:'입력한 고민에 대한 서로 다른 두 선택의 답변을 현재 검증할 수 없어 유료 보고서를 제공하지 않습니다. 무료 풀이는 이용할 수 있습니다. 주문과 결제는 진행되지 않았습니다.'});
  if(require('./report-paid-core-precharge-value').isBuyerRouteUnavailable(reason))
   return json(res,422,{status:'blocked',code:'FIRST_CHAPTER_VALUE_NOT_READY',reason,
    message:'현재는 두 가지 선택의 비교만 검증할 수 있습니다. 고민을 두 선택으로 정리해 주세요. 무료 풀이는 이용할 수 있으며 주문과 결제는 진행되지 않았습니다.'});
  const buyerQuestionUnverifiable=
   reason==='buyer-question-cannot-pass-first-chapter-reader-gate';
  return json(res,422,{
   status:'blocked',code:'FIRST_CHAPTER_VALUE_NOT_READY',
   reason:buyerQuestionUnverifiable?'buyer-question-needs-clarification':
    'first-chapter-interpretation-unavailable',
   message:buyerQuestionUnverifiable?
    '현재 적은 고민은 두 선택을 구분하거나 핵심 질문을 확인하기 어려워 유료 보고서를 준비할 수 없습니다. 한 가지 구체적인 고민 또는 비교할 두 선택을 분명히 적어 주세요. 주문과 결제는 진행되지 않았습니다.':
    '이번 입력에서는 유료 첫 장을 제공할 근거를 아직 확인하지 못했습니다. 주문과 결제는 진행되지 않았습니다.'
  });
 }
 let offer;
 try{offer=require('./report-checkout-offer').build(sourceInput)}
 catch{return json(res,422,{status:'blocked',code:'ADAPTIVE_OFFER_NOT_VERIFIABLE'})}
 try{return json(res,201,{status:'pending',...paymentLedger.reserve({offer})})}
 catch{return json(res,409,{status:'blocked',code:'PAYMENT_RESERVATION_FAILED'})}
}
if(req.method==='POST'&&req.url==='/api/checkout/confirm'){
 if(!paymentSalesReady())return json(res,403,{status:'blocked',code:'PREMIUM_SALES_NOT_APPROVED'});
 const p=await body(req);
 try{return json(res,200,{status:'verified-paid',...await paymentLedger.confirm({
  orderId:p.orderId,ownerToken:p.ownerToken,paymentKey:p.paymentKey,
  claimedAmount:p.amount
 })})}
 catch(e){return json(res,409,{status:'blocked',code:
  /^PAYMENT_[A-Z_]+$/.test(e?.message||'')?e.message:'PAYMENT_CONFIRMATION_UNCERTAIN'})}
}
if(req.method==='POST'&&req.url==='/api/checkout/status'){
 // The owner can inspect pending, uncertain, paid and refunded orders even
 // after sales close. Entitlement checks elsewhere remain paid-only.
 if(!paymentLedger)return json(res,503,{status:'blocked',code:'PAYMENT_ORDER_STORAGE_UNAVAILABLE'});
 const p=await body(req);
 try{
  const info=paymentLedger.status({orderId:p?.orderId,ownerToken:p?.ownerToken});
  // This is a financial status plus an OWNER-ONLY delivery outcome.
  // A paid but FAILED report must not masquerade as a completed delivery.
  // The underlying payment stays verified until an operator checks/refunds it.
  const {jobId,delivery}=ownerDeliveryOutcome(info,p.ownerToken);
  return json(res,200,{status:'ready',...info,jobId,...(delivery||{}),...supportContact()});
 }catch{
  // Avoid distinguishing a missing order from an invalid owner token.
  return json(res,403,{status:'blocked',code:'PAYMENT_ORDER_OWNER_DENIED'});
 }
}
if(req.method==='POST'&&req.url==='/api/calculate'){const input=await body(req),errors=validateInput(input);if(errors.length)return json(res,422,{status:'blocked',errors});if(input.unknownBirthTime)input.birthTime='12:00';const packet=facts.build(input,2027);return json(res,packet.status==='ready'?200:422,packet)}if(req.method==='POST'&&req.url==='/api/report-coverage'){const input=await body(req),errors=validateInput(input);if(errors.length)return json(res,422,{status:'blocked',errors});if(input.unknownBirthTime)input.birthTime='12:00';const summary=require('./report-product-coverage').calculate(input);return json(res,summary.status==='ready'?200:422,require('./report-product-coverage').purchasePreview(summary))}if(req.method==='POST'&&req.url==='/api/report'){
 const localMock=localMockEnabled(req);
 const payload=await body(req);
 // Closing NEW sales must not revoke a previously verified customer's
 // entitlement. New order creation still requires paymentSalesReady().
 // Refunds, wrong owners, and unconfirmed orders remain ineligible.
 const paid=!localMock?verifiedPurchase(payload.purchase):null;
 if(!localMock&&!paid)return json(res,403,{status:'blocked',code:'PAYMENT_NOT_CONFIGURED',message:'본인 명의의 결제 완료 주문이 확인되지 않았습니다. 비용 발생 없이 중단했습니다.'});
 if(paid?.state==='delivery-bound')return json(res,409,{status:'blocked',
  code:'PAYMENT_ALREADY_USED_FOR_ANOTHER_REPORT',jobId:ownerDeliveryOutcome(paid,payload.purchase.ownerToken).jobId,
  message:'기존 주문이 보고서 한 건에 이미 연결되었습니다. 주문 상태에서 기존 결과를 조회하세요.'});
 const a=payload.analysisInput;if(a?.status!=='ready'||!a.calculationInput)return json(res,422,{status:'blocked',errors:['validated calculation input is missing']});const errors=validateInput(a.calculationInput);if(errors.length)return json(res,422,{status:'blocked',errors});if(a.calculationInput.unknownBirthTime)a.calculationInput.birthTime='12:00';if(paid){
  // A verified charge is not permission to generate a DIFFERENT report.
  // Check this before binding the one-use paid entitlement or any API call.
  let scope;
  try{scope=require('./report-checkout-offer').build(a.calculationInput)}
  catch{return json(res,422,{status:'blocked',code:'ADAPTIVE_OFFER_RECALCULATION_FAILED'})}
  try{paymentLedger.verifyOffer({
   orderId:payload.purchase.orderId,ownerToken:payload.purchase.ownerToken,offer:scope
  })}
  catch{return json(res,409,{status:'blocked',code:'PAYMENT_ORDER_REPORT_SCOPE_MISMATCH'})}
 }
 if(require('./report-reader-reflection-context').fromInput(a.calculationInput))return json(res,422,{status:'blocked',code:'READER_REFLECTION_PREVIEW_ONLY'});
 // Matching a hypothetical context-bound offer does not approve a paid
 // delivery. Check after the old order's scope comparison and before job
 // persistence, access-token issuance, binding or any provider call.
 if(personalPlan.fromInput(a.calculationInput))
  return json(res,422,{status:'blocked',code:'ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY'});
const config=diagnostics.configuration();if(!config.configured)return json(res,503,{status:'failed',code:config.issues[0],message:diagnostics.messageFor(config.issues[0])});cleanupJobs();const requestId=payload.requestId;if((paid&&!requestId)||(requestId!==undefined&&(typeof requestId!=='string'||!/^[a-zA-Z0-9-]{16,100}$/.test(requestId))))return json(res,422,{status:'blocked',errors:['invalid request id']});const fingerprint=checkpointIdentity.requestFingerprint(a.calculationInput);const previous=requestId&&(REQUESTS.get(requestId)||reportStore.loadRequest(requestId));if(previous){if(previous.fingerprint!==fingerprint)return json(res,409,{status:'blocked',errors:['request id already used for different input']});const existing=JOBS.get(previous.id)||reportStore.load(previous.id);if(!existing)return json(res,409,{status:'blocked',code:'REPORT_REQUEST_ALREADY_USED',message:'기존 요청 기록이 있으나 생성 상태를 확인할 수 없습니다. 자동 재생성을 막았습니다.'});
// A duplicate idempotency key is NOT proof of ownership. Only the browser
// holding the original unguessable credential may resume the same job.
if(!localMock&&existing.paidOrderId!==payload.purchase?.orderId)
 return json(res,403,{status:'blocked',code:'PAYMENT_ORDER_JOB_MISMATCH'});
if(!jobAccess.valid(req.headers?.['x-report-access-token'],existing.accessHash))
 return json(res,403,{status:'blocked',code:'REPORT_ACCESS_DENIED'});
if(existing.status==='processing'&&!JOBS.has(previous.id)){
 const saved=reportStore.loadCheckpoint(previous.id);
 return json(res,409,{status:'failed',code:'REPORT_INTERRUPTED',jobId:previous.id,
  validatedBatches:saved?.batches?.length||0,
  message:'중단된 작업을 새 작업으로 착각하지 않도록 차단했습니다. 검증된 장은 별도 보관되지만 유료 생성은 자동 재개하지 않습니다.'});
}
return json(res,202,{status:'processing',jobId:previous.id,timing:reportTiming.snapshot(existing.createdAt)})}
// Existing paid and bound recovery paths above remain unchanged. If an
// older verified-paid but unbound order has the impossible question route,
// retain its payment/entitlement and do not bind a new generation job.
if(paid){
 let checked;
 try{checked=require('./report-paid-core-precharge-value').inspect(a.calculationInput)}
 catch{return json(res,422,{status:'blocked',code:'PAID_REPORT_PREFLIGHT_UNVERIFIABLE',
  message:'기존 결제는 그대로이며 보고서를 새로 만드는 작업은 시작하지 않았습니다.'});}
 if(checked.reason==='buyer-stress-comparison-route-unavailable')
  return json(res,422,{status:'blocked',code:'BUYER_STRESS_ROUTE_UNAVAILABLE',
   message:'휴식과 계속하기에 관한 서로 다른 조건을 현재 검증할 수 없습니다. 기존 결제는 그대로이며 새 보고서 생성은 시작하지 않았습니다.'});
 if(checked.reason==='buyer-work-skill-comparison-route-unavailable')
  return json(res,422,{status:'blocked',code:'BUYER_WORK_SKILL_ROUTE_UNAVAILABLE',
   message:'현재 일과 새로운 기술을 배우는 두 선택의 답변을 지금 검증할 수 없습니다. 기존 결제는 그대로이며 새 보고서 생성은 시작하지 않았습니다.'});
 if(checked.reason==='buyer-pressure-comparison-route-unavailable')
  return json(res,422,{status:'blocked',code:'BUYER_PRESSURE_ROUTE_UNAVAILABLE',
   message:'입력한 고민에 대한 서로 다른 두 선택의 답변을 현재 검증할 수 없습니다. 기존 결제는 그대로이며 새 보고서 생성은 시작하지 않았습니다.'});
 if(require('./report-paid-core-precharge-value').isBuyerRouteUnavailable(checked.reason))
  return json(res,422,{status:'blocked',code:'BUYER_QUESTION_ROUTE_UNAVAILABLE',
   message:'현재 입력한 선택들을 빠뜨리지 않고 검증할 수 없습니다. 기존 결제는 그대로이며 새 보고서 생성은 시작하지 않았습니다.'});
}
const id=require('crypto').randomUUID(),startedAt=Date.now();
const accessToken=paid?payload.purchase.ownerToken:jobAccess.issue();
const accessHash=jobAccess.digest(accessToken);
const paidOrderId=paid?payload.purchase.orderId:null;
if(paid){
 try{paymentLedger.bindDelivery({orderId:paidOrderId,ownerToken:accessToken,jobId:id})}
 catch{return json(res,409,{status:'blocked',code:'PAYMENT_DELIVERY_BINDING_FAILED'})}
}
if(reportStore.enabled){reportStore.save(id,{status:'processing',createdAt:startedAt,startedAt,accessHash,paidOrderId});if(requestId)reportStore.saveRequest(requestId,{id,fingerprint})}if(requestId)REQUESTS.set(requestId,{id,fingerprint});JOBS.set(id,{status:'processing',createdAt:startedAt,accessHash,paidOrderId});let attemptedCalls=0;
reportContract.generate(a.calculationInput,prompt=>enqueueModel(async()=>{
 const n=++attemptedCalls;
 if(reportStore.enabled)reportStore.startProviderCall(id,n,{
  stage:prompt.stage,requestedSections:prompt.requestedSections||[],
  identity:checkpointIdentity.signature(a.calculationInput)});
 return callModel(prompt,async(response,receipt)=>{
  if(reportStore.enabled)reportStore.saveProviderResponse(id,n,response,receipt)
 });
}),progress=>{
 const job=JOBS.get(id);if(job?.status==='processing')job.progress=progress
},async batch=>{
 if(!reportStore.enabled)return;
 const existing=reportStore.loadCheckpoint(id);
 const identity=checkpointIdentity.signature(a.calculationInput);
 reportStore.saveCheckpoint(id,{identity,batches:[...(existing?.batches||[]),batch]});
 const job=JOBS.get(id);
 if(job?.status==='processing')job.validatedBatches=(existing?.batches.length||0)+1;
},[],{paidWholeNatalContext:Boolean(paid),enforceBuyerRoute:Boolean(paid)}).then(result=>{if(result.status==='ready')reportTiming.record(startedAt);const completed={status:result.status,result,createdAt:Date.now(),startedAt,accessHash,paidOrderId};if(reportStore.enabled)reportStore.save(id,completed);JOBS.set(id,completed)}).catch(e=>{const m=String(e?.message||'');console.error('[Report job error]',{type:e?.name||'Error',message:/^AI report service/.test(m)?m:'report generation failed'});const failed={status:'failed',progress:JOBS.get(id)?.progress||null,code:diagnostics.failureCode(m),message:/^AI report service/.test(m)?m:'report generation failed',createdAt:Date.now(),accessHash,paidOrderId};JOBS.set(id,failed);if(reportStore.enabled)try{reportStore.save(id,failed)}catch(err){console.error('[Report storage error]',err?.code||'storage failure')}});return json(res,202,{status:'processing',jobId:id,accessToken,timing:reportTiming.snapshot(startedAt)})}if(req.method==='GET'&&req.url.startsWith('/api/report-status?')){
 const localMock=localMockEnabled(req);
 if(!localMock&&(!paymentLedger||
   !/^[a-f0-9]{64}$/.test(req.headers?.['x-report-access-token']||'')))
  return json(res,403,{status:'blocked',code:'PURCHASE_VERIFICATION_REQUIRED'});
 cleanupJobs();const id=new URL(req.url,'http://localhost').searchParams.get('id');
 // Preserve the explicit local QA path, but paid owner retrieval must use
 // the same non-following persisted-entry read as checkout owner status.
 // Unsafe/corrupt entries cannot establish ownership; only a true absence
 // retains the historical 404 recovery. In-memory jobs are unchanged.
 let job=JOBS.get(id);
 if(!job){
  if(localMock)job=reportStore.load(id);
  else{
   if(!/^[a-f0-9-]{36}$/.test(id||''))return json(res,404,{status:'missing'});
   try{job=reportStore.loadForOwnerStatus(id)}
   catch{return json(res,403,{status:'blocked',code:'PURCHASE_VERIFICATION_REQUIRED'})}
  }
 }
if(!job)return json(res,404,{status:'missing'});
if(!localMock){
 // Previously paid reports remain recoverable even if new sales are closed.
 const token=req.headers?.['x-report-access-token'];
 const order=job.paidOrderId&&verifiedPurchase({orderId:job.paidOrderId,ownerToken:token});
 if(!order||order.state!=='delivery-bound'||order.jobId!==id)
  return json(res,403,{status:'blocked',code:'PURCHASE_VERIFICATION_REQUIRED'});
}
// Legacy jobs have no credential. They are deliberately inaccessible;
// never serve a saved paid manuscript to anyone who guesses a job id.
if(!jobAccess.valid(req.headers?.['x-report-access-token'],job.accessHash))
 return json(res,403,{status:'blocked',code:'REPORT_ACCESS_DENIED'});if(job.status==='processing'){if(!JOBS.has(id)){
 // The paid owner receives a safe count only. Explicit loopback/local
 // QA keeps its historical checkpoint behavior and does not affect payment.
 const progress=localMock?{validatedBatches:reportStore.loadCheckpoint(id)?.batches?.length||0}:
  reportStore.checkpointCountForOwnerStatus(id);
 const unavailable=progress.checkpointCountStatus==='unavailable';
 return json(res,503,{status:'failed',code:'REPORT_INTERRUPTED',...progress,
  message:'서버 재시작으로 기존 분석이 중단됐습니다. '+(unavailable?'저장된 작업 수를 확인하지 못했습니다. ':'')+'저장된 장이 있어도 추가 API 비용 방지를 위해 자동 재생성하지 않습니다.'});
}return json(res,200,{status:'processing',progress:job.progress||null,timing:reportTiming.snapshot(job.createdAt)})}if(job.status==='ready'){
 const gate=job.result?.qa?.releaseGate;
 // Old or corrupted persisted jobs cannot bypass the current technical
 // completion check by retaining a historical 'ready' status on disk.
 if(gate?.technicalChecks!=='passed'||gate.releaseVerdict!=='not-approved'){
  if(!localMock){
   console.warn('[Paid stored report unavailable]');
   return json(res,422,{status:'unavailable',code:'PAID_REPORT_STORED_UNAVAILABLE',
    jobId:id,canRetryExisting:true,
    ...supportContact(),...(supportContact().supportEmail?{orderId:job.paidOrderId}:{}),
    message:'저장된 보고서를 확인하는 과정에서 문제가 발견됐습니다. 다시 결제하지 말고 기존 주문을 확인해 주세요.'});
  }
  return json(res,422,{status:'rejected',code:'REPORT_TECHNICAL_GATE_INCOMPLETE',
   message:'보고서의 출고 기술 검사가 확인되지 않았습니다. 자동 재생성하지 않습니다.'});
 }
 return json(res,200,{status:'ready',report:job.result.report,
  ...(job.result.deliveryContractRequired===true||job.result.report?.meta?.versions?.deliveryContract?{deliveryContractRequired:true}:{}),
  technicalChecks:'passed',humanReviewRequired:true,
  releaseVerdict:'not-approved',customerSaleApproved:false});
}if(job.status==='rejected'){
 // The verified owner has a retained paid order, not an approved manuscript.
 // Only the explicit, non-production loopback QA path may export a rejected
 // draft and its internal diagnostics. Neither branch makes a new charge,
 // generates again, changes order state, or claims a refund.
 if(!localMock){
  console.warn('[Paid report quality unavailable]',{errorCount:job.result?.qa?.errors?.length||0,issueCount:job.result?.qa?.issues?.length||0});
  return json(res,422,{status:'unavailable',code:'PAID_REPORT_QUALITY_UNAVAILABLE',
   jobId:id,canRetryExisting:true,
   ...supportContact(),...(supportContact().supportEmail?{orderId:job.paidOrderId}:{}),
   message:'보고서 품질 검사를 통과하지 못해 아직 제공할 수 없습니다. 다시 결제하지 말고 기존 주문을 확인해 주세요.'});
 }
 console.warn('[Report quality rejected]',{errors:job.result?.qa?.errors||[],issues:job.result?.qa?.issues||[]});
 return json(res,422,{status:'rejected',code:'REPORT_QUALITY_REJECTED',jobId:id,report:job.result.report,qa:job.result.qa,headingRepairs:job.result.headingRepairs||[],message:'풀이에서 수정할 문장이 발견됐습니다. 원문과 검사 내용을 저장할 수 있습니다. 다시 생성할 필요 없이 문제 부분부터 확인하세요.'})
}if(job.status==='failed'&&!localMock){
 console.warn('[Paid report generation unavailable]');
 return json(res,422,{status:'unavailable',code:'PAID_REPORT_GENERATION_UNAVAILABLE',
  jobId:id,canRetryExisting:true,
  ...supportContact(),...(supportContact().supportEmail?{orderId:job.paidOrderId}:{}),
  message:'보고서 작성 과정에서 문제가 발생해 완료하지 못했습니다. 다시 결제하지 말고 기존 주문을 확인해 주세요.'});
}console.error('[Report quality failure]',job.message||job.result?.qa?.errors||'report generation failed');const code=job.code||'REPORT_GENERATION_FAILED';return json(res,422,{status:'failed',code,progress:job.progress||null,message:diagnostics.messageFor(code)})}if(req.method==='GET'){const file=resolvePublic(ROOT,req.url);if(!file||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end('Not found')}res.writeHead(200,staticHeaders(mime(file)));return fs.createReadStream(file).pipe(res)}res.writeHead(405);res.end('Method not allowed')}catch(e){const safe=/^(AI report service|invalid json|request too large)/.test(String(e.message||''))?e.message:'server error';json(res,500,{status:'error',message:safe})}}
if(require.main===module)http.createServer(handler).listen(PORT,()=>console.log(`saju-mbti server listening on ${PORT}`));
module.exports={handler,callOpenAI};

