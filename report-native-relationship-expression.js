'use strict';
// New ordinary literal authoring for the already verified two-position
// expression reader. The legacy symmetric-source decoder is left untouched.
const eq=require('node:util').isDeepStrictEqual,old=require('./report-paid-relationship-expression-reader');
const FLAG='paidNativeRelationshipExpressionReader';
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
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_RELATIONSHIP_EXPRESSION_SCOPE_UNVERIFIED');
 return true;
}
function build(packet,task,source){
 if(!packet?.calculationInput||!task||!source)return null;
 const proof=old.build(packet,task,source);
 if(!eq(proof,task.sourceOwnedExpressionReader??null))throw Error('NATIVE_RELATIONSHIP_EXPRESSION_LEGACY_PROOF_DRIFT');
 if(!proof)return null;
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))throw Error('NATIVE_RELATIONSHIP_EXPRESSION_CALCULATION_DRIFT');
 if(proof.kind!=='verified-expression-message-and-procedure-reader-v1'||!eq(proof.sourceRefs,['natal.year.hidden.丁','natal.day.hidden.丙'])||
   proof.additionalPaidTopic!==false||proof.independentPaidValueApproved!==false||proof.observedCommunication!==false||proof.predictedRelationshipOutcome!==false||
   task.sourceOwnedInterpretiveThesis?.sourceElementRelation?.elementalDirection!=='same-element')
  throw Error('NATIVE_RELATIONSHIP_EXPRESSION_SOURCE_DRIFT');
 const text=[
  '전하고 싶은 내용을 구체적으로 말하는 일과 대화 방식 자체를 바꿔 달라고 요청하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 성질의 표현으로 분류하지만, 한쪽이 다른 쪽을 돕거나 막는 관계는 계산되지 않았습니다.',
  '예를 들어 친구에게 다음에 만나서 여행 계획을 이야기하자고 했다면 그건 만나서 나눌 이야기를 전한 겁니다. 그런데 친구가 늘 내 답을 듣기 전에 날짜를 정했다면 이번에는 내 일정도 듣고 날짜를 잡아 달라고 부탁할 수 있습니다. 여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고, 일정부터 들어 달라는 말만 하면 무엇을 이야기하자는지 알 수 없습니다.',
  '이 사례만으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 알 수는 없습니다.'
 ].join('\n\n');
 return Object.freeze({...proof,kind:'verified-native-relationship-expression-reader-v1',text});
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const c=require('./report-generation-request').compile(p),task=c.task?.chapters?.relationship?.topics?.expression;
 return !!(task?.sourceOwnedExpressionReader&&build(p.facts,task,c.source));
}
module.exports={enabled,qualify,build};
