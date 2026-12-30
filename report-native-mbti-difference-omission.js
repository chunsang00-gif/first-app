'use strict';
// One current ordinary sale-scope safety omission. The original 35-topic
// catalogue and historical/QA blueprint remain unchanged. A real MBTI type
// and an unused natal position do not establish a new paid comparison.
const eq=require('node:util').isDeepStrictEqual;
const ID='mbti_contradiction',TOPIC='difference',FLAG='paidNativeMbtiDifferenceOmission';
const REASON='기존 풀이와 구별되는 추가 비교 해석을 검증하지 못해 현재 이 질문은 제공하지 않습니다.';
const BOUNDARY='기존 무료 풀이와 입력 선호에서 구별되는 독립적인 비교 해석은 검증되지 않았습니다. 새 성격이나 차이를 만들어 내지 않고 이 항목은 비웁니다.';
const known=packet=>typeof packet?.person?.mbti==='string'&&/^[EI][SN][TF][JP]$/.test(packet.person.mbti)&&packet.calculationInput?.mbti===packet.person.mbti;
function ordinaryPlan(packet,plan){
 // No inferred MBTI preference, no change to the older unknown-type plan.
 if(!known(packet))return plan;
 if(!require('./report-calculation-integrity').verify(packet).pass)throw Error('NATIVE_MBTI_DIFFERENCE_CALCULATION_UNVERIFIED');
 const chapter=plan?.[ID],task=chapter?.topicTasks?.[TOPIC];
 if(!task||task.mode!=='use-primary'||task.evidencePresent!==true||task.primaryEvidencePath!=='facts.tenGods.month'||
    chapter.anchorTopic!=='agreement'||chapter.hasGroundedTopic!==true||
    !Array.isArray(chapter.activeTopicKeys)||!chapter.activeTopicKeys.includes(TOPIC)||
    chapter.activeTopicKeys.filter(t=>t===TOPIC).length!==1)
  throw Error('NATIVE_MBTI_DIFFERENCE_BASE_PLAN_UNVERIFIED');
 const out=structuredClone(plan),copy=out[ID];
 Object.assign(copy.topicTasks[TOPIC],{mode:'state-limits',evidencePresent:false,negativeEvidence:false,
  allowedSourceRefs:[],verifiedFallbackPaths:[],requiredSourceKinds:[],interpretationBoundary:BOUNDARY});
 copy.activeTopicKeys=copy.activeTopicKeys.filter(t=>t!==TOPIC);
 return out;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||p.stage!=='body'||
    (Object.getPrototypeOf(p)!==Object.prototype&&Object.getPrototypeOf(p)!==null)||
    !eq(p.requestedSections,[ID])||
    !Object.hasOwn(p,'paidNativeMbtiDimensions')||p.paidNativeMbtiDimensions!==true||
    ('paidNativeMbtiComparisonReader'in p&&(!Object.hasOwn(p,'paidNativeMbtiComparisonReader')||p.paidNativeMbtiComparisonReader!==true))||
    Reflect.ownKeys(p).some(k=>typeof k==='string'&&(/^qa.*Preview$/.test(k)||
      /^paidNative/.test(k)&&![FLAG,'paidNativeMbtiDimensions','paidNativeMbtiComparisonReader'].includes(k)))||
    ['paidCompactDomainContext','paidAnnualNatalRepeat','annualWorkInYearRef','paidWholeNatalContext','separateReaderQuestionFromCore'].some(k=>k in p)||
    ('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)||
    !known(p.facts)||!require('./report-calculation-integrity').verify(p.facts).pass)
  throw Error('NATIVE_MBTI_DIFFERENCE_OMISSION_SCOPE_UNVERIFIED');
 const expected=ordinaryPlan(p.facts,require('./report-analysis-guidance').preflight(p.facts))[ID];
 if(!eq(p.analysisGuidance?.editorialBlueprint?.[ID],expected))
  throw Error('NATIVE_MBTI_DIFFERENCE_OMISSION_PLAN_DRIFT');
 return true;
}
module.exports={ordinaryPlan,enabled,REASON};
