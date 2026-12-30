'use strict';
// Source-owned ordinary day-pair reader; no new relationship topic, no
// historical manuscript rewrite and no inferred partner/relationship result.
const eq=require('node:util').isDeepStrictEqual;
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),B=require('./report-paid-interpretive-bridge'),old=require('./report-paid-day-closeness-reader'),copy=require('./report-native-relationship-pair-copy.json');
const FLAG='paidNativeRelationshipPairReader';
function scope(p){
 return p?.stage==='body'&&(Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&
  eq(p.requestedSections,['relationship'])&&
  !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))&&
  !['paidNativeBuyerSpending','paidNativeBuyerSynthesis','paidNativeMbtiDimensions','paidNativeMbtiComparisonReader','paidNativeAnnualChangeReader','paidNativeEarningReader','paidNativeWorkstyleReader'].some(k=>k in p)&&
  !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&
  !!p.facts?.calculationInput&&require('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_RELATIONSHIP_PAIR_SCOPE_UNVERIFIED');
 return true;
}
function buildPrior(packet,task,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!task||!source)return null;
 const actual=F.build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))throw Error('NATIVE_RELATIONSHIP_PAIR_CALCULATION_DRIFT');
 const plan=G.preflight(actual).relationship.topicTasks.closeness;
 if(!plan||task.mode!==plan.mode||!eq(task.allowedSourceRefs,plan.allowedSourceRefs)||!Array.isArray(task.citableFacts))throw Error('NATIVE_RELATIONSHIP_PAIR_PLAN_DRIFT');
 if(plan.mode==='state-limits')return null;
 const ledger=require('./report-fact-bindings').build(actual),rows=plan.allowedSourceRefs.map(ref=>ledger.find(r=>r.id===ref));
 const citable=task.citableFacts.filter(r=>r?.id?.startsWith('natal.'));
 if(rows.length!==citable.length||rows.some((r,i)=>!r||!eq(source[r.id],r)||!['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>r[k]===citable[i]?.[k])))throw Error('NATIVE_RELATIONSHIP_PAIR_LEDGER_DRIFT');
 const thesis=B.build({chapterId:'relationship',topicId:'closeness',topic:{...plan,citableFacts:rows},packet:actual});
 if(!eq(thesis,task.sourceOwnedInterpretiveThesis??null))throw Error('NATIVE_RELATIONSHIP_PAIR_SELECTION_DRIFT');
 const triad=old.buildTriad(actual,task,source);
 if(!eq(triad,task.sourceOwnedClosenessTriad??null))throw Error('NATIVE_RELATIONSHIP_PAIR_TRIAD_DRIFT');
 if(triad||thesis?.exactStemBridge||thesis?.classicalMonthQuestion)return null;
 const proof=thesis?.relationshipClosenessCondition;if(!proof)return null;
 if(thesis.kind!=='paid-source-owned-interpretive-thesis-v1'||thesis.topic!=='relationship.closeness'||
   thesis.claimedRealWorldOutcome!==false||thesis.traditionalPriorityAssessed!==false||
   proof.kind!=='verified-day-closeness-two-question-reading-v1'||
   proof.realRelationshipObserved!==false||proof.partnerMindKnown!==false||proof.relationshipOutcomePredicted!==false||proof.traditionalPrioritySelected!==false)
  throw Error('NATIVE_RELATIONSHIP_PAIR_PROOF_DRIFT');
 const key=proof.categories.join('|')+'|'+proof.relation,variant=copy[key];
 if(!variant)return null;
 const selected=proof.sourceRefs.map(ref=>rows.find(r=>r.id===ref));
 if(selected.length!==2||new Set(proof.sourceRefs).size!==2||
    selected.some((r,i)=>!r||!r.id.startsWith('natal.day.hidden.')||r.tenGod!==proof.categories[i]||r.stem!==proof.sourceStems[i])||
    !eq(thesis.sourceRoles.map(r=>r.ref),proof.sourceRefs))throw Error('NATIVE_RELATIONSHIP_PAIR_DIRECTION_DRIFT');
 const relation=B.exactElementRelation(...selected);
 if(!eq(relation,thesis.sourceElementRelation)||relation.elementalDirection!==proof.relation||
    relation.realizedEffect!==false||relation.predictedIncomeOrBehavior!==false||
    !eq(old.build(...selected,relation),proof))throw Error('NATIVE_RELATIONSHIP_PAIR_DIRECTION_DRIFT');
 return Object.freeze({kind:'verified-native-relationship-pair-reader-v1',sourceRefs:Object.freeze([...proof.sourceRefs]),
  label:variant.label,text:variant.text,interpretation:'두 출처의 전통적 의미를 구별합니다.',condition:proof.computedCondition,limit:'실제 사건을 예측하지 않습니다.',
  categories:proof.categories.slice(),relation:proof.relation,additionalPaidTopic:false,realRelationshipObserved:false,partnerMindKnown:false,relationshipOutcomePredicted:false,traditionalPrioritySelected:false});
}
function build(packet,task,source){
 const old=buildPrior(packet,task,source);if(!old)return null;
 if(!eq(old.categories,['정재','정관'])||old.relation!=='resource')return old;
 return Object.freeze({...old,text:"함께하기로 한 일을 계속하려면 그때마다 필요한 돈이나 물건도 꾸준히 마련해야 합니다. 이 사주에서는 함께 쓰는 비용과 물품을 관리하는 일이 서로 정한 약속을 지키는 데 도움이 된다고 풀이합니다.\n\n친구들과 정기적으로 만나 여행을 준비한다고 해 볼까요. 함께 쓰는 공간의 이용료나 준비물을 누가 얼마나 부담할지 정하면 모임을 이어 가기가 쉬워집니다. 그렇다고 비용을 나눈 사람들 중 누가 예약하거나 정리를 맡을지까지 저절로 정해지는 것은 아닙니다. 반대로 예약이나 정리 담당자만 정했다면 필요한 돈이나 물품을 어떻게 마련할지도 따로 정해야 합니다.\n\n이는 함께할 일을 준비하는 가상의 상황입니다. 실제 관계나 상대의 마음을 알 수는 없습니다."});
}
function effectiveHeader(p,chapter,source){
 const prior=require('./report-paid-natal-day-clash').canonicalHeader(chapter?.topics);
 if(!enabled(p)||!require('./report-native-relationship-expression').enabled(p))return prior;
 const pair=build(p.facts,chapter.topics.closeness,source),ex=require('./report-native-relationship-expression').build(p.facts,chapter.topics.expression,source);
 if(!pair||!eq(pair,chapter.topics.closeness.sourceOwnedNativeRelationshipPairReader)||!ex||!eq(ex,chapter.topics.expression.sourceOwnedNativeRelationshipExpressionReader))throw Error('NATIVE_RELATIONSHIP_COHERENT_HEADER_PROOF');
 if(!eq(pair.categories,['정재','정관'])||pair.relation!=='resource')return prior;
 if(!eq(prior,{title:'가까운 관계에서 살펴볼 조건',keyJudgment:'출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.'}))throw Error('NATIVE_RELATIONSHIP_COHERENT_PRIOR_HEADER');
 return {"title":"함께 정한 약속과 서로 전할 말","keyJudgment":"함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다."};
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const c=require('./report-generation-request').compile(p),task=c.task?.chapters?.relationship?.topics?.closeness;
 return !!(task?.sourceOwnedInterpretiveThesis&&build(p.facts,task,c.source));
}
module.exports={enabled,qualify,build,buildPrior,effectiveHeader};
