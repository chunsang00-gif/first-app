'use strict';
// Ordinary paid buyer-spending authoring, selected before model generation.
// No read-time rewrite; historical ordinary requests omit the internal scope.
const eq=require('node:util').isDeepStrictEqual;
const old=require('./report-money-spending-reader-v2');
const KEY='paidNativeBuyerSpending';
const FEE=' 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.';
const anchor='상환에 쓸 돈을 마련한 뒤에도 생활에 필요한 현금이 남는지 살펴보는 것이 기준입니다.';
const awkward='살펴보는 것이 기준입니다.';
const closing='두 전통적 관점은 적금과 대출 중 한쪽을 골라 주는 기준이 아니라, 어느 선택에서든 정기적으로 들어갈 돈과 따로 마련할 돈을 구별해 보는 기준입니다.';
function scope(p){
 return p?.stage==='body'&&
  (Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&
  (eq(p.requestedSections,['money'])||eq(p.requestedSections,['money','career']))&&
  [old.Q1,old.Q2].includes(p.facts?.person?.readerDecision)&&
  !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))&&
  !('paidNativeMbtiDimensions' in p)&&!('paidNativeBuyerSynthesis' in p)&&
  !('paidCoreDepthV2' in p&&p.paidCoreDepthV2!==false)&&
  !!p.facts?.calculationInput&&require('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(KEY in p))return false;
 if(!Object.hasOwn(p,KEY)||p[KEY]!==true||!scope(p))
  throw Error('NATIVE_BUYER_SPENDING_SCOPE_UNVERIFIED');
 return true;
}
function build(packet,topic,source){
 const proof=old.build(packet,topic,source);
 if(!proof)return null;
 if(proof.text.split(anchor).length!==2||proof.text.split(awkward).length!==3||
    proof.text.split(closing).length!==2)throw Error('NATIVE_BUYER_SPENDING_TEXT_DRIFT');
 const {candidateOnly,...fields}=proof;
 const groups=proof.text.replace(anchor,anchor+FEE)
  .replaceAll(awkward,'살펴볼 필요가 있습니다.').split('\n\n');
 if(groups.length!==3||groups[2]!==closing)throw Error('NATIVE_BUYER_SPENDING_EDITORIAL_DRIFT');
 // Keep exact ordered sourceRefs, traditional interpretation, condition and
 // limit. The buyer sees the two actual choices in their original order.
 groups[0]='적금과 대출을 두고 고민하실 때는 매달 들어가는 돈과 필요할 때 한꺼번에 마련해야 할 돈을 나눠 보는 편이 좋습니다. 전통 사주에서는 이 두 가지 돈 관리 방식을 같은 종류의 다른 관점으로 읽습니다. 계산상 한쪽이 다른 쪽에 영향을 주는 관계는 아니며 어느 쪽이 낫다는 뜻도 아닙니다.';
 groups[2]='실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다.';
 return Object.freeze({...fields,kind:'verified-native-buyer-spending-v1',text:groups.join('\n\n')});
}
function qualify(p){
 if(!p||KEY in p||!scope(p))return false;
 const canonical=require('./report-generation-request').compile(p);
 const task=canonical.task?.chapters?.money?.topics?.spending;
 return !!(task?.sourceOwnedInterpretiveThesis&&task.buyerCurrentQuestion&&build(p.facts,task,canonical.source));
}
module.exports={enabled,build,qualify};
