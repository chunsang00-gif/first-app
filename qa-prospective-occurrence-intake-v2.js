'use strict';
// QA-only versioned broader explicit occurrence scope. Never merges without affirmative attestation.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,isProxy=require('node:util').types.isProxy,R=require('./qa-prospective-source-plan-registry-v4'),X=require('./qa-prospective-source-citation-plan-v1');
const sha=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),exact=(x,ks)=>x&&!isProxy(x)&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===ks.length&&ks.every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value')});
function plainData(x,seen=new WeakSet()){if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;if(typeof x!=='object'||isProxy(x)||seen.has(x))return false;seen.add(x);let ok;if(Array.isArray(x)){const n=Object.getOwnPropertyDescriptor(x,'length'),ks=Reflect.ownKeys(x);ok=Object.getPrototypeOf(x)===Array.prototype&&n&&Object.hasOwn(n,'value')&&ks.length===n.value+1;for(let i=0;ok&&i<n.value;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok=!!d&&d.enumerable&&Object.hasOwn(d,'value')&&plainData(d.value,seen)}}else ok=Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).every(k=>{if(typeof k!=='string')return false;const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value')&&plainData(d.value,seen)});seen.delete(x);return !!ok}
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x};

const V1=require('./qa-prospective-occurrence-intake-v1'),definitions=V1.definitions,choices=V1.choices;
const sharedDefinitions=freeze({
 career:V1.career,
 relationshipExperience:{id:'sharedRelationshipExperience',choice:'confirm:shared-relationship-experience:v2',question:'같은 단체 식사 준비 경험에 장소를 정하는 일, 뜻밖의 공동 준비 부탁을 받는 일, 같은 대화 내용을 정리해 공유하는 일이 모두 있었나요? 세 항목의 답을 같은 경험에 관한 풀이에 함께 사용하는 데 동의하시나요?',members:['conflict','expression','coordination']},
 annualEvent:{id:'sharedAnnualEvent',choice:'confirm:shared-annual-event:v2',question:'2027년에 계획 중인 같은 행사에서 기존 두 사람과 추가 참여 계획, 가까운 사람에게 보낼 연락, 두 발표와 별도 전환 시간을 함께 검토하고 있나요? 세 항목의 답을 같은 행사 풀이에 사용하는 데 동의하시나요? 연락할 사람이 실제로 참석한다는 뜻은 아닙니다.',members:['annualRelationship','contact','duration']}
});
const leaves=x=>x!==null&&typeof x==='object'?Object.values(x).reduce((n,v)=>n+leaves(v),0):1;
function offline(){return process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k))}
const blocked=reason=>({status:'HOLD_OCCURRENCE_INTAKE',reason,derivedContexts:null,automaticDefaultCount:0,generationAuthorized:false,normalActivation:false,actualNormalReportCount:0,paidApproved:false});
function build(input,response){try{
 if(!offline())return blocked('offline QA only');
 if(!plainData(input)||!plainData(response)||!exact(response,['kind','groups','sharedScopes'])||response.kind!=='qa-occurrence-intake-v2'||!response.groups||Array.isArray(response.groups)||!exact(response.groups,Object.keys(response.groups))||Object.keys(response.groups).some(k=>!Object.hasOwn(definitions,k))||!response.sharedScopes||Array.isArray(response.sharedScopes)||!exact(response.sharedScopes,Object.keys(response.sharedScopes))||Object.keys(response.sharedScopes).some(k=>!Object.hasOwn(sharedDefinitions,k)))return blocked('invalid intake shape');
 const derived={},occurrenceBindings={},unconfirmed=[],occurrences=new Set(),sharedAccepted=[];let scopeAttestations=0,answerLeaves=0,metadataProjected=0;
 const idok=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x)&&!occurrences.has(x);
 const project=(key,definition,answers,occurrenceId,scopeChoice,scopeDefinition)=>{
  if(!exact(answers,definition.answerKeys)||Object.hasOwn(derived,key))return false;
  const value={...definition.projection,...structuredClone(answers)};
  derived[key]=value;metadataProjected+=Object.keys(definition.projection).length;answerLeaves+=leaves(answers);
  occurrenceBindings[key]={occurrenceId,scopeQuestionId:scopeDefinition.id,scopeChoice,scopeQuestionDigest:sha(scopeDefinition.question),explicitScopeAttestation:true,contextBinding:sha(value),binding:sha({occurrenceId,scopeChoice,scopeQuestion:scopeDefinition.question,key,value}),actualOccurrenceIndependentlyVerified:false};return true;
 };
 for(const [id,v] of Object.entries(response.sharedScopes)){
  const def=sharedDefinitions[id];if(!exact(v,['occurrenceId','scopeChoice','answers'])||!idok(v.occurrenceId))return blocked('invalid shared occurrence shape/key');
  occurrences.add(v.occurrenceId);scopeAttestations++;
  if(v.scopeChoice===def.choice){
   if(def.members.some(k=>Object.hasOwn(response.groups,k))||!exact(v.answers,def.members)||!def.members.every(k=>exact(v.answers[k],definitions[k].answerKeys)))return blocked('same occurrence ambiguous or missing separate answers');
   for(const k of def.members)A(project(k,definitions[k],v.answers[k],v.occurrenceId,v.scopeChoice,def));sharedAccepted.push({id,occurrenceId:v.occurrenceId,members:def.members.slice(),explicitSharedScopeAttestation:true,allIndependentAnswerFieldsRetained:true,actualOccurrenceIndependentlyVerified:false});
  }else if(choices.includes(v.scopeChoice)){for(const k of def.members)if(!Object.hasOwn(response.groups,k))unconfirmed.push({key:k,reason:'shared scope not confirmed; separate occurrence answers required'})}
  else return blocked('unrecognized shared scope choice');
 }
 for(const [key,v] of Object.entries(response.groups)){
  const def=definitions[key];if(!exact(v,['occurrenceId','scopeChoice','answers'])||!idok(v.occurrenceId)||Object.hasOwn(derived,key))return blocked('invalid or ambiguous separate occurrence key');
  occurrences.add(v.occurrenceId);scopeAttestations++;
  if(v.scopeChoice===def.choice){if(!project(key,def,v.answers,v.occurrenceId,v.scopeChoice,def))unconfirmed.push({key,reason:'required answer absent; no value inferred'});}
  else if(choices.includes(v.scopeChoice))unconfirmed.push({key,reason:'scope declined, different or unknown; no context derived'});
  else return blocked('unrecognized occurrence scope choice');
 }
 for(const k of Object.keys(definitions))if(!Object.hasOwn(derived,k)&&!unconfirmed.some(x=>x.key===k))unconfirmed.push({key:k,reason:'no explicit occurrence response'});
 const plan=R.plan(input,derived),graph=X.graph(input,derived,plan);
 return {kind:'qa-occurrence-intake-projection-v2',status:graph.conditionalShapeComplete===true?'HOLD_CURRENT_RUN_OWNERS_UNVERIFIED':'HOLD_MISSING_OR_UNSUPPORTED_OCCURRENCE_CONTEXT',derivedContexts:derived,occurrenceBindings,explicitSharedScopes:sharedAccepted,unconfirmed,sourcePlanStatus:plan.status,registryReviewUpper:plan.compatibleSourceReviewUpper??0,sourceReviewUpper:graph.sourceReviewUpper??0,citationGraphStatus:graph.status,conditionalShapeComplete:graph.conditionalShapeComplete===true,scopeAttestations,semanticAnswerLeaves:answerLeaves,projectedSchemaAndExplicitScopeFields:metadataProjected,readerAnswerLeafCount:scopeAttestations+answerLeaves,occurrenceIdsAreMetadataNotProof:true,automaticDefaultCount:0,separateFactsNotMerged:true,allActualOccurrencesUnverified:true,generationAuthorized:false,normalActivation:false,actualNormalReportCount:0,paidApproved:false,saleApproved:false};
 }catch{return blocked('occurrence response validation failed')}}
function verify(input,response,claimed){try{return plainData(claimed)&&claimed.kind==='qa-occurrence-intake-projection-v2'&&eq(build(input,response),claimed)}catch{return false}}
module.exports=Object.freeze({definitions,sharedDefinitions,choices,build,verify});
