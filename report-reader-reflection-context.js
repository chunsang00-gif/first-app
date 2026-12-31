'use strict';
// Scratch-only opt-in transport contract. Customer self reports are never
// calculated facts, evidence refs, observed behaviors or sale approvals.
(function(root){
 const KEY='readerReflection',KIND='reader-reflection-v1',
  Q1='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',
  Q2='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.';
 const data=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d?.enumerable&&Object.hasOwn(d,'value')?d:null};
 function ownKeys(o,required,optional=[]){
  if(!o||Object.getPrototypeOf(o)!==Object.prototype)return false;
  const keys=Reflect.ownKeys(o);
  return required.every(k=>keys.includes(k))&&keys.every(k=>[...required,...optional].includes(k)&&data(o,k));
 }
 function trainingRow(o){
  if(!ownKeys(o,['procedure','understanding'])||!['known','unclear'].includes(o.procedure)||!['own','help'].includes(o.understanding))throw Error('READER_REFLECTION_INVALID_TRAINING');
  return Object.freeze({procedure:o.procedure,understanding:o.understanding});
 }
 function training(o){
  if(!ownKeys(o,['commonTiming','first','second'])||!['fixed','open'].includes(o.commonTiming))throw Error('READER_REFLECTION_INVALID_TRAINING');
  return Object.freeze({commonTiming:o.commonTiming,first:trainingRow(o.first),second:trainingRow(o.second)});
 }
 function followthrough(o){
  if(!ownKeys(o,['chosen','metric','total','threshold','observed','criterionSetBeforeObservation'])||
   o.chosen!=='learn-skill'||o.metric!=='reviewable-practice-items'||o.criterionSetBeforeObservation!==true||
   !Number.isSafeInteger(o.total)||o.total<1||o.total>100||
   !Number.isSafeInteger(o.threshold)||o.threshold<1||o.threshold>o.total||
   (o.observed!==null&&(!Number.isSafeInteger(o.observed)||o.observed<0||o.observed>o.total||Object.is(o.observed,-0))))
   throw Error('READER_REFLECTION_INVALID_FOLLOWTHROUGH');
  return Object.freeze({chosen:o.chosen,metric:o.metric,total:o.total,threshold:o.threshold,observed:o.observed,criterionSetBeforeObservation:true});
 }
 function annualGoal(o){
  if(!ownKeys(o,['kind','goal','guidanceStatus'])||o.kind!=='annual-career-instruction-clarification-v1'||
   o.goal!=='work-instruction-clarification'||!['confirmed','not-confirmed','unknown'].includes(o.guidanceStatus))
   throw Error('READER_REFLECTION_INVALID_ANNUAL_GOAL');
  return Object.freeze({kind:o.kind,goal:o.goal,guidanceStatus:o.guidanceStatus});
 }
 function fromInput(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('READER_REFLECTION_INVALID_INPUT');
  const field=Object.getOwnPropertyDescriptor(input,KEY);
  if(!field){if(KEY in input)throw Error('READER_REFLECTION_INHERITED');return undefined;}
  if(!field.enumerable||!Object.hasOwn(field,'value'))throw Error('READER_REFLECTION_INVALID_INPUT');
  const o=field.value;
  if(!ownKeys(o,['kind'],['mbtiTraining','decisionFollowthrough','annualGoal'])||o.kind!==KIND||
   (!Object.hasOwn(o,'mbtiTraining')&&!Object.hasOwn(o,'decisionFollowthrough')&&!Object.hasOwn(o,'annualGoal')))throw Error('READER_REFLECTION_INVALID_ENVELOPE');
  const result={kind:KIND};
  if(Object.hasOwn(o,'mbtiTraining')){
   const type=data(input,'mbti');
   if(!type||typeof type.value!=='string'||!(/^[EI][SN][TF][JP]$/).test(type.value))throw Error('READER_REFLECTION_MBTI_REQUIRED');
   result.mbtiTraining=training(o.mbtiTraining);
  }
  if(Object.hasOwn(o,'decisionFollowthrough')){
   const q=data(input,'readerDecision');
   if(!q||![Q1,Q2].includes(q.value))throw Error('READER_REFLECTION_DECISION_REQUIRED');
   result.decisionFollowthrough=followthrough(o.decisionFollowthrough);
  }
  if(Object.hasOwn(o,'annualGoal'))result.annualGoal=annualGoal(o.annualGoal);
  return Object.freeze(result);
 }
 // Only input identity normalization; this does NOT authorize usage.
 // Existing absent-marker input passes through unchanged, including field
 // ordering. Context-bearing input gets one canonical envelope appended.
 function normalizedInput(input){
  const context=fromInput(input);
  if(!context)return input;
  const result={...input};delete result[KEY];result[KEY]=context;return result;
 }
 function readyFlags(input){
  const c=fromInput(input);
  return Object.freeze({mbtiObservationProvided:!!c?.mbtiTraining,followthroughObservationProvided:!!c?.decisionFollowthrough&&c.decisionFollowthrough.observed!==null,
   annualGuidanceObservationProvided:!!c?.annualGoal&&c.annualGoal.guidanceStatus!=='unknown',
   sourceVerified:false,additionalPaidTopicCount:0,saleApproved:false});
 }
 const api=Object.freeze({KEY,KIND,fromInput,normalizedInput,readyFlags});
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.REPORT_READER_REFLECTION_CONTEXT=api;
})(typeof window==='object'?window:null);
