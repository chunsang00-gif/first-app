'use strict';
// Isolated editorial / product feasibility prototype. No production
// import, chart, MBTI, checkout, provider, storage or customer-facing route.
// The post-trial check is a user-reported arithmetic adjunct, NOT paid
// traditional interpretation. Do not count it towards the 35 topics.
const scope=require('./report-buyer-work-skill-scope');
const context=require('./report-buyer-decision-context');
const {chosenDomain}=require('./report-paid-reader-question-domain');
const {isDeepStrictEqual}=require('node:util');
const required=['trialOption','reviewAfterDays','criterion','targetCount','ifNotMet'];
const allowed=[...required,'reportedCount'];
const criteria=Object.freeze({
 'current-work':{key:'documented-work-result',label:'기록한 업무 결과물'},
 'target-skill':{key:'completed-practice-result',label:'완료한 연습 결과물'}
});
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
function build(input={}){
 const review=input.decisionReview;
 if(review===undefined)return null;
 const q=input.readerDecision;
 const endings=typeof q==='string'?[...q.matchAll(/[가-힣]지(?=\s|[,.!?。！？]|$)/g)]:[];
 const tail=endings.length===2?q.slice(endings[1].index+endings[1][0].length).trim():null;
 if(typeof q!=='string'||/[<>\r\n\u0000-\u001f\u007f]|https?:\/\/|www\.|@/i.test(q)||
    chosenDomain(q)!=='career'||!scope.orderFor(q)||
    tail===null||! /^(?:[,，]?\s*(?:고민(?:입니다|합니다| 중입니다)|생각 중입니다))?[.!?。！？]?$/.test(tail))
  throw Error('FOLLOWTHROUGH_ONLY_EXACT_TWO_CHOICE_WORK_SKILL');
 const labels=context.checked(input.decisionContext);
 const normalizedLabel=v=>v.normalize('NFC').replace(/\s+/g,' ').trim();
 if(!labels||normalizedLabel(labels.currentWork)===normalizedLabel(labels.targetSkill))
  throw Error('FOLLOWTHROUGH_REQUIRES_DISTINCT_LABELS');
 if(!review||Object.getPrototypeOf(review)!==Object.prototype||
    Object.keys(review).some(k=>!allowed.includes(k))||
    required.some(k=>!Object.hasOwn(review,k))||
    typeof review.trialOption!=='string'||!Object.hasOwn(criteria,review.trialOption)||
    !integer(review.reviewAfterDays,1,90)||
    review.criterion!==criteria[review.trialOption].key||
    !integer(review.targetCount,1,10000)||
    !['pause','reassess'].includes(review.ifNotMet)||
    (Object.hasOwn(review,'reportedCount')&&!integer(review.reportedCount,0,10000)))
  throw Error('FOLLOWTHROUGH_INVALID_SELF_REPORTED_REVIEW');
 const criterion=criteria[review.trialOption];
 const choice=review.trialOption==='target-skill'?'새 기술':'현재 일';
 const reported=Object.hasOwn(review,'reportedCount')?review.reportedCount:null;
 const status=reported===null?'not-reviewed':reported<review.targetCount?'below-entered-target':'entered-target-met';
 const shortfall=reported===null?null:Math.max(0,review.targetCount-reported);
 const action=review.ifNotMet==='pause'?'시험을 멈추고 입력한 조건을 다시 확인합니다.':'시험 조건을 다시 확인합니다.';
 const outcome=status==='not-reviewed'?'결과는 아직 확인하지 않았으므로 기준 충족 여부도 알 수 없습니다.':
   status==='below-entered-target'?'직접 기록한 결과는 '+reported+'개로 입력 기준보다 '+shortfall+'개 부족합니다. 정해 둔 대응은 다음과 같습니다. '+action:
   '직접 기록한 결과는 '+reported+'개로 입력 기준을 충족했습니다.';
 return Object.freeze({
  kind:'qa-self-reported-post-trial-review-v1',
  subject:review.trialOption==='target-skill'?labels.targetSkill:labels.currentWork,
  trialOption:review.trialOption,reviewAfterDays:review.reviewAfterDays,criterion:criterion.key,
  ifNotMet:review.ifNotMet,targetCount:review.targetCount,reportedCount:reported,status,shortfall,
  text:choice+'을 시험해 보기로 직접 적었습니다. '+review.reviewAfterDays+'일 뒤 확인할 기준은 '+criterion.label+' '+review.targetCount+'개입니다. '+outcome+
   ' 이 비교는 직접 정한 기준과 기록에만 해당하며 실제 능력이나 취업, 기존 일의 포기를 확인하지 않습니다.',
  evidenceKind:'self-reported-only',natalEvidenceUsed:false,mbtiEvidenceUsed:false,independentResultVerified:false,
  premiumValueApproved:false,saleApproved:false,providerCalls:0
 });
}
function verify(proof,input){
 if(!isDeepStrictEqual(proof,build(input)))throw Error('FOLLOWTHROUGH_PROOF_MISMATCH');
 return true;
}
module.exports={build,verify};
