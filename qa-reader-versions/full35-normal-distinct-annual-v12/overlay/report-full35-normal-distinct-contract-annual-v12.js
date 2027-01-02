'use strict';
// Prospective server-only contract for a distinct full35-v1 normal product.
// Feature OFF. No HTTP/checkout route, provider, merchant, normal live writer,
// or migration of a private/archive/adaptive proof is enabled by this file.
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),eq=require('node:util').isDeepStrictEqual,isProxy=require('node:util').types.isProxy,F=require('./report-facts-node'),I=require('./report-calculation-integrity'),V=require('./input-validation'),Outline=require('./report-outline'),Coverage=require('./report-product-coverage'),Intake=require('./qa-normal-distinct-intake-v3'),BaseIntake=require('./qa-normal-occurrence-intake-v5'),Planner=require('./qa-normal-distinct-plan-graph-v5'),Graph=Planner,Family=require('./qa-normal-backup83-current-family');
const PRODUCT_MODE='full35-v1',INTAKE_KIND='full35-reader-context-v2',REVIEW_KIND='source-bound-full35-prospective-review-v2',NORMAL_RECEIPT_KIND='full35-normal-live-delivery-v2',productionEnabled=false,sourcePinManifestSha='81a6f09d7346b41112e072ab91b1aa621f2864afcb10b52b8dcef223799efd15',contractCodeDigest=C.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex'),sourceVersion='normal-distinct-source-bound-full35-annual-v12-three-scopes:'+sourcePinManifestSha+':contract:'+contractCodeDigest;
const sha=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),bytesSha=x=>C.createHash('sha256').update(x).digest('hex'),random=()=>C.randomBytes(24).toString('hex'),TTL=20*60*1000;
const DEFS=Object.freeze({integratedMoney:BaseIntake.definitions.integratedMoney,datedHistory:{id:'datedHistory',question:'이번 돈 고민과 다른 과거의 결정 하나에 관한 같은 두 날짜의 기록을 풀이에 쓰는 데 동의하시나요?',choice:'confirm:datedHistory:v1',answerKeys:require('./qa-normal-distinct-intake-v2').keys},recordAction:{id:'recordAction',question:'같은 기록을 두 가지 목적에 사용하는 조건에 관한 직접 입력을 풀이에 쓰는 데 동의하시나요?',choice:Intake.choice,answerKeys:Intake.keys}});
const INPUT_KEYS=Object.freeze(['calendar','birthDate','birthTime','unknownBirthTime','birthCountry','birthplace','gender','mbti','readerDecision']),CHAPTERS=Object.freeze(Object.keys(Outline.topics)),TOPICS=Object.freeze(CHAPTERS.flatMap(ch=>Object.keys(Outline.topics[ch]).map(t=>ch+'.'+t))),GROUP_KEYS=Object.freeze(Object.keys(DEFS).sort());
A.equal(CHAPTERS.length,12);A.equal(TOPICS.length,35);A.equal(new Set(TOPICS).size,35);
const exact=(x,ks)=>!!x&&!isProxy(x)&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===ks.length&&ks.every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value')});
function plain(x,seen=new WeakSet(),depth=0){if(depth>20)return false;if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;if(!x||typeof x!=='object'||isProxy(x)||seen.has(x))return false;seen.add(x);let ok;if(Array.isArray(x)){const n=Object.getOwnPropertyDescriptor(x,'length'),ks=Reflect.ownKeys(x);ok=Object.getPrototypeOf(x)===Array.prototype&&n&&Object.hasOwn(n,'value')&&n.value<=1000&&ks.length===n.value+1;for(let i=0;ok&&i<n.value;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok=!!d&&d.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)}}else ok=Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length<=1000&&Reflect.ownKeys(x).every(k=>{if(typeof k!=='string')return false;const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)});seen.delete(x);return !!ok}
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
const hold=(code,details={})=>freeze({kind:REVIEW_KIND,productMode:PRODUCT_MODE,status:'HOLD',code,...details,productionEnabled:false,normalActivation:false,purchaseEnabled:false,reserveAllowed:false,generationAuthorized:false,actualNormalFull35Count:0,independentPaidValueApproved:false,authenticatedPaidReceipt:false,saleApproved:false});
function offline(){return process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k))}
function sourcePins(){try{const manifest=fs.readFileSync(path.join(__dirname,'full35-normal-distinct-source-pins-annual-v12.json'));if(bytesSha(manifest)!==sourcePinManifestSha||bytesSha(fs.readFileSync(__filename))!==contractCodeDigest)return false;const pins=JSON.parse(manifest.toString('utf8'));return Object.entries(pins).every(([f,d])=>/^(?:[A-Za-z0-9_.-]+|node_modules\/lunar-javascript\/[A-Za-z0-9_.-]+)\.(?:js|json)$/.test(f)&&bytesSha(fs.readFileSync(path.join(__dirname,f)))===d)}catch{return false}}
function canonicalInput(input){try{
 if(!exact(input,INPUT_KEYS)||!plain(input))return null;
 // First normal-route candidate policy is explicit KR solar/known civil time
 // only. Unsupported lunar, historical clock or birth-time ambiguity holds.
 if(input.calendar!=='solar'||input.birthCountry!=='KR'||input.unknownBirthTime!==false||typeof input.birthDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)||typeof input.birthTime!=='string'||!/^\d{2}:\d{2}$/.test(input.birthTime)||typeof input.birthplace!=='string'||!input.birthplace||input.birthplace!==input.birthplace.trim()||input.birthplace.length>60||!['male','female'].includes(input.gender)||typeof input.mbti!=='string'||!/^[EI][SN][TF][JP]$/.test(input.mbti)||typeof input.readerDecision!=='string'||!input.readerDecision||input.readerDecision!==input.readerDecision.trim()||input.readerDecision.length>200)return null;
 const q=Object.fromEntries(INPUT_KEYS.map(k=>[k,input[k]]));if(V.validateInput(q).length)return null;
 const packet=F.build(q,2027);if(!Family.valid(packet)||packet.status!=='ready'||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||packet.calculationInput.birthCountry!=='KR'||packet.calculationInput.unknownBirthTime!==false||packet.facts.solarTermTiming?.status!=='resolved'||packet.facts.solarTermTiming.clockFrame!=='modern-kst-jie-no-longitude-correction')return null;
 return {input:freeze(q),packet:freeze(packet),inputBinding:sha(q),packetBinding:sha(packet)};
 }catch{return null}}
// The owner token is an opaque in-process identity created by an authenticated
// SERVER request/session context. It is not a browser-provided ID or JSON field.
// The feature-off prototype is deliberately not persistent or deployable.
const intakes=new Map(),reviews=new Map(),normalProofs=new WeakMap(),draftRuns=new WeakMap(),normalWriter=require('./qa-normal-distinct-full-three-runner-annual-v12').createRunner();
const serverOwner=o=>typeof o==='symbol';
const alive=o=>!!o&&Date.now()<o.expiresAt;
function beginIntake(owner,input){if(!offline())return hold('FEATURE_OFF');if(!serverOwner(owner))return hold('SERVER_OWNER_REQUIRED');if(!sourcePins())return hold('SOURCE_VERSION_MISMATCH');const q=canonicalInput(input);if(!q)return hold('UNSUPPORTED_OR_INVALID_CANONICAL_INPUT');
 const id=random(),expiresAt=Date.now()+TTL,occurrences=Object.fromEntries(GROUP_KEYS.map(k=>[k,C.randomBytes(16).toString('hex')]));const record={owner,q,id,expiresAt,occurrences:freeze(occurrences),latestReview:null};intakes.set(id,record);
 return freeze({kind:INTAKE_KIND,productMode:PRODUCT_MODE,status:'HOLD_EXPLICIT_CONTEXT_REQUIRED',intakeId:id,expiresAt,groups:GROUP_KEYS.map(k=>({id:k,occurrenceId:occurrences[k],scopeQuestion:DEFS[k].question,confirmChoice:DEFS[k].choice,declineChoices:[...BaseIntake.choices],answerKeys:[...DEFS[k].answerKeys]})),productionEnabled:false,normalActivation:false,purchaseEnabled:false,reserveAllowed:false,automaticDefaultCount:0,actualOccurrencesIndependentlyVerified:false});
}
function canonicalContext(response,record){try{
 if(!exact(response,['kind','intakeId','groups'])||!plain(response)||response.kind!==INTAKE_KIND||response.intakeId!==record.id||!response.groups||Array.isArray(response.groups)||!exact(response.groups,Object.keys(response.groups))||Object.keys(response.groups).some(k=>!GROUP_KEYS.includes(k)))return null;
 const groups={};for(const k of GROUP_KEYS){if(!Object.hasOwn(response.groups,k))continue;const v=response.groups[k],d=DEFS[k];if(!exact(v,['occurrenceId','scopeChoice','answers'])||v.occurrenceId!==record.occurrences[k]||!v.answers||Array.isArray(v.answers)||!exact(v.answers,Object.keys(v.answers))||Object.keys(v.answers).some(x=>!d.answerKeys.includes(x))||Object.entries(v.answers).some(([key,x])=>key==='closePersonSelfIdentified'?typeof x!=='boolean':typeof x!=='string'||x.length>100))return null;
 if(v.scopeChoice!==d.choice){if(!BaseIntake.choices.includes(v.scopeChoice)||Object.keys(v.answers).length)return null;}
 const answers=Object.fromEntries(d.answerKeys.filter(a=>Object.hasOwn(v.answers,a)).map(a=>[a,v.answers[a]]));groups[k]={occurrenceId:v.occurrenceId,scopeChoice:v.scopeChoice,answers};
 }return freeze({kind:INTAKE_KIND,intakeId:record.id,groups});
 }catch{return null}}
function unconfirmedContexts(c){return GROUP_KEYS.filter(k=>{const v=c.groups[k],d=DEFS[k];return !v||v.scopeChoice!==d.choice||!exact(v.answers,d.answerKeys)||Object.values(v.answers).some(x=>['unknown','decline','different-occurrence','not-applicable'].includes(x))})}
function prospective(q,c){try{
 // Deliberate *read-only* adapter. The old QA schema is an internal transport
 // for its validated planning functions; never a normal route or authority.
 const internal={kind:'qa-occurrence-intake-v12-all-six',groups:c.groups,sharedCareer:null};
 const intake=Intake.build(q.input,internal);if(!intake.derivedContexts||!eq(Intake.build(q.input,internal),intake)||intake.automaticDefaultCount!==0||intake.generationAuthorized!==false||intake.normalActivation!==false||intake.actualNormalReportCount!==0)return null;
 const plan=Planner.plan(q.input,intake.derivedContexts),graph=Graph.graph(q.input,intake.derivedContexts,plan);if(!Planner.verifyPlan(q.input,intake.derivedContexts,plan)||!Graph.verifyGraph(q.input,intake.derivedContexts,plan,graph)||!eq(plan.slots.map(x=>x.id),TOPICS)||!eq(graph.slots.map(x=>x.id),TOPICS)||plan.packetBinding!==q.packetBinding||graph.packetBinding!==q.packetBinding||graph.planBinding!==sha(plan)||plan.full35PlanEligible!==false||plan.actualNormalProofAvailable!==false||plan.allOwnerObligationsUnverified!==true||graph.allOwnersUnverified!==true||graph.normalActivation!==false||graph.generationAuthorized!==false||graph.actualNormalReportCount!==0||graph.slots.some(x=>x.actualDeliveryVerified!==false||x.actualCurrentRunOwnerVerified!==false))return null;
 const explicitlyUnconfirmed=unconfirmedContexts(c);
 const shaped=explicitlyUnconfirmed.length===0&&graph.conditionalShapeComplete===false&&graph.sourceReviewUpper===35&&plan.compatibleSourceReviewUpper===35&&graph.explicitKnownKst===true&&plan.missingUnsupported.length===0&&plan.blockedProspectiveDependencies.length===0&&eq(intake.unconfirmed.map(x=>x.key).sort(),['annualRelationship','contact','coordination','history','support'])&&eq(Object.keys(intake.derivedContexts).sort(),['datedHistory','integratedMoney','recordAction'])&&eq([...new Set(graph.slots.map(s=>s.prospective?.requiredExplicitContext).filter(Boolean))].sort(),['datedHistory','integratedMoney','recordAction']);
 return freeze({intake,plan,graph,explicitlyUnconfirmed,conditionalShapeComplete:shaped,planBinding:sha(plan),graphBinding:sha(graph),contextBinding:sha(c),derivedBinding:sha(intake.derivedContexts),occurrenceBinding:sha(intake.occurrenceBindings),ordinaryUpper:plan.ordinarySourceEligibleUpper});
 }catch{return null}}
function prepareReview(owner,intakeId,input,response){if(!offline())return hold('FEATURE_OFF');if(!serverOwner(owner))return hold('SERVER_OWNER_REQUIRED');const rec=intakes.get(intakeId);if(!rec||rec.owner!==owner)return hold('INTAKE_OWNER_MISMATCH');if(!alive(rec))return hold('STALE_INTAKE');
 // Supersede the previous review even if a newly supplied answer is invalid or
 // incomplete; no stale more-complete quote survives a changed-answer attempt.
 if(rec.latestReview){reviews.delete(rec.latestReview);rec.latestReview=null;}
 if(!sourcePins())return hold('SOURCE_VERSION_MISMATCH');const q=canonicalInput(input);if(!q||!eq(q.input,rec.q.input)||q.packetBinding!==rec.q.packetBinding)return hold('INPUT_CHANGED');
 const c=canonicalContext(response,rec);if(!c)return hold('INVALID_EXPLICIT_CONTEXT');
 // Missing/declined/unknown reader answers do not require an expensive or
 // speculative source graph. Null is not a calculated zero or a candidate count.
 const pending=unconfirmedContexts(c);if(pending.length)return hold('MISSING_OR_UNSUPPORTED_35',{ordinarySourceEligibleUpper:null,conditionalSourceReviewUpper:null,conditionalShapeComplete:false,actualNormalReportCount:0,full35PlanEligible:false,missing:null,unconfirmedContextIds:pending,automaticDefaultCount:0,actualOccurrencesIndependentlyVerified:false});
 const v=prospective(q,c);if(!v)return hold('UNVERIFIED_CONDITIONAL_SOURCE_PLAN');
 const summary={ordinarySourceEligibleUpper:v.ordinaryUpper,conditionalSourceReviewUpper:v.graph.sourceReviewUpper,conditionalShapeComplete:v.conditionalShapeComplete,actualNormalReportCount:0,full35PlanEligible:false,missing:v.plan.missingUnsupported.map(x=>({id:x.id,reason:x.reason})),unconfirmedContextIds:[...new Set([...v.intake.unconfirmed.map(x=>x.key).filter(k=>GROUP_KEYS.includes(k)),...v.explicitlyUnconfirmed])],automaticDefaultCount:0,actualOccurrencesIndependentlyVerified:false};
 if(!v.conditionalShapeComplete)return hold('MISSING_OR_UNSUPPORTED_35',{...summary});
 const reviewId=random(),expiresAt=Math.min(Date.now()+TTL,rec.expiresAt),content=freeze({kind:REVIEW_KIND,productMode:PRODUCT_MODE,sourceVersion,catalogVersion:Outline.version,targetYear:2027,reviewId,intakeId,expiresAt,inputBinding:q.inputBinding,packetBinding:q.packetBinding,contextBinding:v.contextBinding,derivedBinding:v.derivedBinding,occurrenceBinding:v.occurrenceBinding,planBinding:v.planBinding,graphBinding:v.graphBinding,chapterCount:12,topicCount:35,actualReportDigest:null,actualLiveReceiptDigest:null,normalActivation:false,purchaseEnabled:false,conditionalOnly:true});
 const reviewDigest=sha(content);reviews.set(reviewId,{owner,rec,q,c,v,content,reviewDigest,expiresAt});rec.latestReview=reviewId;
 return hold('CONDITIONAL_35_ONLY',{...summary,reviewId,reviewDigest,expiresAt,sourceVersion,inputBinding:q.inputBinding,packetBinding:q.packetBinding,contextBinding:v.contextBinding,occurrenceBinding:v.occurrenceBinding,planBinding:v.planBinding,graphBinding:v.graphBinding});
}
function checked(owner,request){if(!offline())return {error:'FEATURE_OFF'};if(!serverOwner(owner))return {error:'SERVER_OWNER_REQUIRED'};
 if(!exact(request,['reviewId','reviewDigest','input','context'])||!plain(request)||typeof request.reviewId!=='string'||typeof request.reviewDigest!=='string')return {error:'INVALID_PRE_RESERVE_REQUEST'};
 const rec=reviews.get(request.reviewId);if(!rec||rec.owner!==owner)return {error:'REVIEW_OWNER_OR_STALE_MISMATCH'};if(!alive(rec)||rec.rec.latestReview!==request.reviewId||!alive(rec.rec))return {error:'STALE_REVIEW'};if(rec.reviewDigest!==request.reviewDigest||sha(rec.content)!==rec.reviewDigest)return {error:'REVIEW_DIGEST_MISMATCH'};
 if(!sourcePins())return {error:'SOURCE_VERSION_MISMATCH'};
 const q=canonicalInput(request.input);if(!q||!eq(q.input,rec.q.input)||q.packetBinding!==rec.q.packetBinding||q.inputBinding!==rec.content.inputBinding)return {error:'INPUT_CHANGED'};
 const c=canonicalContext(request.context,rec.rec);if(!c||!eq(c,rec.c)||sha(c)!==rec.content.contextBinding)return {error:'CONTEXT_CHANGED'};
 const v=prospective(q,c);if(!v||!v.conditionalShapeComplete||!eq(v,rec.v)||v.planBinding!==rec.content.planBinding||v.graphBinding!==rec.content.graphBinding||v.occurrenceBinding!==rec.content.occurrenceBinding)return {error:'PLAN_OR_GRAPH_CHANGED'};
 return {rec,q,c,v};
}
function shape(report){try{if(!plain(report)||!report||!Array.isArray(report.sections)||!eq(report.sections.map(s=>s.id),CHAPTERS))return false;return report.sections.every(s=>eq(s.bodyTopics,Object.keys(Outline.topics[s.id]))&&Array.isArray(s.body)&&s.body.length===s.bodyTopics.length&&s.body.every(t=>typeof t==='string'&&t.trim().length>0)&&Array.isArray(s.bodyLabels)&&s.bodyLabels.length===s.bodyTopics.length&&s.bodyLabels.every(t=>typeof t==='string'&&t.trim().length>0)&&Array.isArray(s.evidence)&&s.evidence.length>=s.bodyTopics.length&&s.bodyTopics.every(t=>s.evidence.some(z=>typeof z==='string'&&z.startsWith(t+': '))));}catch{return false}}
// Internal server artifact audit only. No browser artifact accepted by
// preReserve. Relabeling a private 35, partial adaptive, or copied future
// receipt cannot manufacture a current-run authority record.
function auditArtifact(owner,request,artifact){const x=checked(owner,request);if(x.error)return hold(x.error);if(!shape(artifact))return hold('ACTUAL_REPORT_NOT_EXACT_12_35');
 const d=artifact.meta?.deliveryContract;if(!d||d.kind!==NORMAL_RECEIPT_KIND||d.productMode!==PRODUCT_MODE)return hold('PRIVATE_ADAPTIVE_OR_UNKNOWN_RECEIPT_DENIED');
 // A future dedicated normal compiler/decoder will be responsible for minting
 // a non-serializable current owner proof *inside this module*. This version
 // intentionally has no mint operation; no input or callback can register one.
 const proof=normalProofs.get(x.rec);if(!proof)return hold('NO_LIVE_NORMAL_AUTHORITY');
 // Defensive future binding: even an internal receipt would require exact
 // normal mode, current plan, graph, context and actual artifact identity.
 if(proof.owner!==owner||proof.reviewDigest!==x.rec.reviewDigest||proof.report!==artifact||proof.artifactDigest!==sha(artifact)||proof.planBinding!==x.v.planBinding||proof.graphBinding!==x.v.graphBinding||proof.contextBinding!==x.v.contextBinding||proof.packetBinding!==x.q.packetBinding)return hold('LIVE_NORMAL_AUTHORITY_MISMATCH');
 return hold('FEATURE_OFF_NO_RESERVE');
}
function preReserve(owner,request){const x=checked(owner,request);if(x.error)return hold(x.error);return hold('HOLD_LIVE_NORMAL_REPORT_REQUIRED',{conditionalShapeComplete:true,conditionalSourceReviewUpper:35,reviewDigest:x.rec.reviewDigest,normalCurrentProofAvailable:normalProofs.has(x.rec),boundedDevelopmentRowCount:draftRuns.get(x.rec)?.verifiedDevelopmentRowCount??0});}
async function generateKeylessNormal(owner,request){const x=checked(owner,request);if(x.error)return hold(x.error);
 // Dedicated live bounded normal compiler/decoder; no private selector,
 // adaptive generate path or archived raw/report. A partial current writer
 // cannot mint full35 normal authority. No caller callback/raw/proof accepted.
 const result=normalWriter.run({owner,reviewDigest:x.rec.reviewDigest,input:x.q.input,packet:x.q.packet,context:x.c,plan:x.v.plan,graph:x.v.graph,derivedContexts:x.v.intake.derivedContexts,planBinding:x.v.planBinding,graphBinding:x.v.graphBinding,contextBinding:x.v.contextBinding,occurrenceBinding:x.v.occurrenceBinding,sourceVersion});
 A(result.status==='HOLD'&&result.actualNormalFull35Count===0&&result.normalCurrentProofAvailable===false&&result.reserveAllowed===false);
 // Private current-run diagnostic record is not an actual normal report receipt.
 draftRuns.set(x.rec,result);return hold(result.code,{conditionalShapeComplete:true,conditionalSourceReviewUpper:35,actualNormalCompilerAvailable:result.actualNormalCompilerAvailable,verifiedDevelopmentRowCount:result.verifiedDevelopmentRowCount,verifiedDevelopmentTopicIds:result.verifiedDevelopmentTopicIds,unimplementedTopicIds:result.unimplementedTopicIds,blockedTopicReasons:result.blockedTopicReasons,currentRunDigest:result.currentRunDigest,liveOwnerDiagnostics:result.liveOwnerDiagnostics,keylessAuthorCalls:result.keylessAuthorCalls,normalDevelopmentAssembly:result.normalDevelopmentAssembly??null,developmentCheckpointRows:result.developmentCheckpointRows??[],providerCalls:0,merchantCalls:0,reviewDigest:x.rec.reviewDigest,normalCurrentProofAvailable:false});
}
function closeIntake(owner,id){const v=intakes.get(id);if(!serverOwner(owner)||!v||v.owner!==owner)return false;if(v.latestReview)reviews.delete(v.latestReview);intakes.delete(id);return true}
module.exports=Object.freeze({PRODUCT_MODE,INTAKE_KIND,REVIEW_KIND,NORMAL_RECEIPT_KIND,productionEnabled,sourceVersion,beginIntake,prepareReview,preReserve,auditArtifact,generateKeylessNormal,closeIntake});
