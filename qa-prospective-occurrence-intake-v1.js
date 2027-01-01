'use strict';
// QA-only consent/scope compression. No guessed personal answer or merged occurrence.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,isProxy=require('node:util').types.isProxy,R=require('./qa-prospective-source-plan-registry-v4'),X=require('./qa-prospective-source-citation-plan-v1');
const sha=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),exact=(x,ks)=>x&&!isProxy(x)&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===ks.length&&ks.every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value')});
function plainData(x,seen=new WeakSet()){if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;if(typeof x!=='object'||isProxy(x)||seen.has(x))return false;seen.add(x);let ok;if(Array.isArray(x)){const n=Object.getOwnPropertyDescriptor(x,'length'),ks=Reflect.ownKeys(x);ok=Object.getPrototypeOf(x)===Array.prototype&&n&&Object.hasOwn(n,'value')&&ks.length===n.value+1;for(let i=0;ok&&i<n.value;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok=!!d&&d.enumerable&&Object.hasOwn(d,'value')&&plainData(d.value,seen)}}else ok=Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).every(k=>{if(typeof k!=='string')return false;const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value')&&plainData(d.value,seen)});seen.delete(x);return !!ok}
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
const d=(key,kind,text,scope,answers)=>({id:key,choice:'confirm:'+key+':v1',question:text,projection:{kind,...scope},answerKeys:answers});
const definitions=freeze({
 contact:d('contact','prospective-contact-v2','가까운 사람에게 보낼 같은 연락을 생각하며, 그 연락의 목적과 답변 요청 여부를 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameContemplatedMessage:true},['closePersonSelfIdentified','greetingOrUpdatePurpose','explicitReplyRequestContentPlan']),
 growth:d('growth','prospective-growth-v2','실제로 계획 중인 같은 교육과 평가에 관해, 공동 결과물 제출과 개인 과정 기록에 답하고 두 답을 풀이에 사용하는 데 동의하시나요?',{optIn:true,samePlannedTrainingAssessment:true},['jointArtifactSubmittedTogether','individualProcessRecordedSeparately']),
 teamwork:d('teamwork','prospective-teamwork-v2','실제로 계획 중인 같은 작업의 분업에 관해, 작업 순서와 마지막 연결 여부를 풀이에 사용하는 데 동의하시나요?',{optIn:true,samePlannedWork:true},['otherPartMustFinishBeforeMineStarts','separatePartsMustMergeAtEnd']),
 coordination:d('coordination','prospective-coordination-v2','같은 대화 내용을 정리한 경험에서 참석자와 비참석자에게 공유하기로 한 범위를 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameDiscussionSummary:true},['attendeeSharingAgreed','nonattendeeSharingSeparatelyAgreed']),
 support:d('support','prospective-support-v2','현재 검토하는 같은 지원 제도의 신청 전 비용과 본인 부담금 조건에 관한 답을 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameContemplatedProgram:true},['expenseBeforeApplicationIsEligible','separateOwnContributionAmountSpecified']),
 expression:d('expression','prospective-expression-v2','같은 예고 없는 공동 준비 부탁을 받은 경험에 관해 감사와 불편하다는 뜻을 각각 전했는지 답하고, 그 답을 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameUnexpectedSharedPreparation:true},['gratitudeExpressed','disappointmentExpressed']),
 handover:d('handover','prospective-handover-v2','계획 중인 같은 인수인계 기록에 대해 다음 사람이 볼 기록과 원본 위치를 풀이에 사용하는 데 동의하시나요?',{optIn:true,samePlannedHandover:true},['nextWorkerCanAccessPlannedRecord','originalMaterialLocationSeparateFromOwnNote']),
 dated:d('dated','prospective-dated-mbti-v2','지난 검사와 최근 검사가 모두 본인의 결과이며, 같은 출생 정보와 같은 앱 계산 방식으로 비교하는 데 동의하시나요?',{optIn:true,sameOwnResults:true,sameNatalInputAndMethod:true},['prior','current']),
 risk:d('risk','prospective-risk-v3','같은 외부 물품이나 자원에 대해 함께 쓰기로 한 몫과 별도로 쓸 몫을 구분한 경험의 답을 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameExternalResource:true},['sharedAllocationConfirmed','separateAvailabilityClassified','overlapConfirmed']),
 approach:d('approach','prospective-decision-approach-v3','같은 기준이 알려진 정기 결과물을 만드는 두 가상 방식을 비교하며, 두 방식에서 확인한 결과와 반복 여건의 답을 풀이에 사용하는 데 동의하시나요?',{optIn:true,comparisonScope:'hypothetical-same-recurring-output-same-known-criterion-v1'},['optionA','optionB']),
 history:d('history','prospective-decision-followthrough-v3','같은 과거의 비금전 결정에 관한 두 시점의 자신의 기록을 비교하여, 최초 기준과 이후 조건·목적·방법을 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameOriginalDecision:true},['criterionSetBeforeFirstObservation','activity','first','later']),
 stress:d('stress','prospective-stress-v3','같은 문서의 기준과 같은 새 요청에 관해 충돌 여부와 해당 조항의 설명 여부를 별개로 답하고 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameWrittenCriterionAndRequest:true},['existingWrittenCriterion','newRequestContradictsCriterion','clarificationOfSpecificClauseReceived']),
 conflict:d('conflict','prospective-conflict-v4','같은 단체 식사 장소를 정한 경험에서 자신의 장소 선호와 명시적인 참석 요청 여부를 별개로 답하고 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameGroupMeal:true},['preferredPlaceDiffers','explicitSamePlaceRequest']),
 annualMoney:d('annualMoney','prospective-annual-money-change-v4','같은 결과물의 수정 범위와 원래 금액 포함 여부, 별도 금액 및 정산 조건의 명시에 관한 답을 풀이에 사용하는 데 동의하시나요?',{optIn:true,sameDeliverable:true},['includedInOriginalAmount','separateAmountAndSettlementSpecified']),
 annualRelationship:d('annualRelationship','prospective-annual-relationship-change-v4','같은 모임 활동 계획에서 기존 두 사람과 추가 참여자의 계획 포함 여부를 별개로 답하고 풀이에 사용하는 데 동의하시나요?',{optIn:true,samePlannedActivity:true},['originalPairIncludedInPlan','additionalParticipantInSamePlan']),
 duration:d('duration','prospective-integrated-duration-v4','같은 행사 계획의 두 발표와 별도 전환 시간, 행사 한도의 답을 풀이에 사용하는 데 동의하시나요?',{consent:true,sameActivity:'yes'},['activity','firstChoice','secondChoice','firstMinutes','secondMinutes','transitionMinutes','transitionSeparate','transitionLengthFixed','eventSlotMinutes','firstLengthFixed','secondLengthFixed','eventSlotFixed'])
});
const career=freeze({id:'sharedCareer',choice:'confirm:shared-career:v1',question:'2027년에 실제 계획 중인 같은 작업에 동료와의 분업, 배운 내용의 평가, 다음 담당자에게 인수인계하는 과정이 모두 포함되어 있고 세 풀이에 각 답을 함께 사용하는 데 동의하시나요?',members:['growth','teamwork','handover']});
const choices=freeze(['different-occurrence','not-applicable','unknown','decline']);
const leaves=x=>x!==null&&typeof x==='object'?Object.values(x).reduce((n,v)=>n+leaves(v),0):1;
function offline(){return process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k))}
const blocked=reason=>({status:'HOLD_OCCURRENCE_INTAKE',reason,derivedContexts:null,automaticDefaultCount:0,generationAuthorized:false,normalActivation:false,actualNormalReportCount:0,paidApproved:false});
function build(input,response){try{
 if(!offline())return blocked('offline QA only');
 if(!plainData(input)||!plainData(response)||!exact(response,['kind','groups','sharedCareer'])||response.kind!=='qa-occurrence-intake-v1'||!response.groups||Array.isArray(response.groups)||!exact(response.groups,Object.keys(response.groups))||Object.keys(response.groups).some(k=>!Object.hasOwn(definitions,k)))return blocked('invalid intake shape');
 const derived={},occurrenceBindings={},unconfirmed=[],occurrences=new Set();let scopeAttestations=0,answerLeaves=0,metadataProjected=0;
 const idok=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x)&&!occurrences.has(x);
 const project=(key,definition,answers,occurrenceId,scopeChoice,scopeDefinition)=>{
  if(!exact(answers,definition.answerKeys))return false;
  const value={...definition.projection,...structuredClone(answers)};
  derived[key]=value;metadataProjected+=Object.keys(definition.projection).length;answerLeaves+=leaves(answers);
  occurrenceBindings[key]={occurrenceId,scopeQuestionId:scopeDefinition.id,scopeChoice,scopeQuestionDigest:sha(scopeDefinition.question),explicitScopeAttestation:true,contextBinding:sha(value),binding:sha({occurrenceId,scopeChoice,scopeQuestion:scopeDefinition.question,key,value}),actualOccurrenceIndependentlyVerified:false};return true;
 };
 const shared=response.sharedCareer;
 if(shared!==null){
  if(!exact(shared,['occurrenceId','scopeChoice','answers'])||!idok(shared.occurrenceId)||career.members.some(k=>Object.hasOwn(response.groups,k)))return blocked('ambiguous or duplicate shared-work occurrence');
  occurrences.add(shared.occurrenceId);scopeAttestations++;
  if(shared.scopeChoice===career.choice){
   if(!exact(shared.answers,career.members)||!career.members.every(k=>exact(shared.answers[k],definitions[k].answerKeys)))return blocked('same-work attestation missing separate answers');
   for(const k of career.members)A(project(k,definitions[k],shared.answers[k],shared.occurrenceId,shared.scopeChoice,career));
  }else if(choices.includes(shared.scopeChoice)){for(const k of career.members)unconfirmed.push({key:k,reason:'shared scope not confirmed; separate occurrence answers required'})}
  else return blocked('unrecognized shared scope choice');
 }
 for(const [key,v] of Object.entries(response.groups)){
  const def=definitions[key];if(!exact(v,['occurrenceId','scopeChoice','answers'])||!idok(v.occurrenceId))return blocked('invalid or ambiguous occurrence key');
  occurrences.add(v.occurrenceId);scopeAttestations++;
  if(v.scopeChoice===def.choice){if(!project(key,def,v.answers,v.occurrenceId,v.scopeChoice,def))unconfirmed.push({key,reason:'required answer absent; no value inferred'});}
  else if(choices.includes(v.scopeChoice))unconfirmed.push({key,reason:'scope declined, different or unknown; no context derived'});
  else return blocked('unrecognized occurrence scope choice');
 }
 for(const k of Object.keys(definitions))if(!Object.hasOwn(derived,k)&&!unconfirmed.some(x=>x.key===k))unconfirmed.push({key:k,reason:'no explicit occurrence response'});
 const plan=R.plan(input,derived),graph=X.graph(input,derived,plan);
 return {kind:'qa-occurrence-intake-projection-v1',status:graph.conditionalShapeComplete===true?'HOLD_CURRENT_RUN_OWNERS_UNVERIFIED':'HOLD_MISSING_OR_UNSUPPORTED_OCCURRENCE_CONTEXT',derivedContexts:derived,occurrenceBindings,unconfirmed,sourcePlanStatus:plan.status,registryReviewUpper:plan.compatibleSourceReviewUpper??0,sourceReviewUpper:graph.sourceReviewUpper??0,citationGraphStatus:graph.status,conditionalShapeComplete:graph.conditionalShapeComplete===true,scopeAttestations,semanticAnswerLeaves:answerLeaves,projectedSchemaAndExplicitScopeFields:metadataProjected,readerAnswerLeafCount:scopeAttestations+answerLeaves,occurrenceIdsAreMetadataNotProof:true,automaticDefaultCount:0,separateFactsNotMerged:true,allActualOccurrencesUnverified:true,generationAuthorized:false,normalActivation:false,actualNormalReportCount:0,paidApproved:false,saleApproved:false};
 }catch{return blocked('occurrence response validation failed')}}
function verify(input,response,claimed){try{return plainData(claimed)&&claimed.kind==='qa-occurrence-intake-projection-v1'&&eq(build(input,response),claimed)}catch{return false}}
module.exports=Object.freeze({definitions,career,choices,build,verify});
