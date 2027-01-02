'use strict';
// A distinct development-only reader question, not an ordinary day-clash admission.
// Pure proof never grants live/current report authority.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,Family=require('./qa-normal-backup83-current-family'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),E=require('./report-paid-interpretive-bridge'),h=Family.h;
const REFS=Object.freeze(['natal.year.stem','natal.day.hidden.丁','facts.natalClashes']),CTX='backup83-relationship-conflict-resource-access-v5',VERSION='normal-distinct-conflict-resource-access-v5';
function source(p){try{if(!Family.valid(p))return null;
 const [a,b]=REFS.slice(0,2).map(id=>B.build(p).find(x=>x.id===id));
 if(!eq([a,b].map(x=>[x.stem,x.tenGod,x.observedBehavior]),[['癸','겁재',false],['丁','정재',false]]))return null;
 const ex=p.facts.stemConnections.exposure.find(x=>x.hiddenId===REFS[1]),edge=E.exactElementRelation(a,b),clashes=p.facts.natalClashes,t=G.preflight(p).relationship.topicTasks.conflict;
 if(ex.position!=='day'||ex.layer!=='main'||ex.exactExposure!==false||!eq(ex.exactVisibleMatches,[])||edge.elementalDirection!=='control-on-day'||edge.relativeStrength!=='not-assessed'||edge.realizedEffect!==false||edge.predictedIncomeOrBehavior!==false)return null;
 if(!eq(clashes.map(x=>[x.type,x.positions,x.branches]),[['충',['month','hour'],'申寅']])||t.mode!=='state-limits'||t.evidencePresent!==false||!eq(t.allowedSourceRefs,[]))return null;
 const proof={kind:VERSION,sourceRefs:REFS.slice(),bindings:[a,b],edge,exposure:ex,natalClashes:clashes,ordinaryDayClashEligible:false,sourceReuseDisclosed:true,actualConflictObserved:false,actualEffectAssessed:false,relativeStrengthAssessed:false,sourceCandidateOnly:true,actualRunOwnershipVerified:false};return {...proof,binding:h({p,proof})};
 }catch{return null}}
function row(p,c){const s=source(p);if(!s||c!==CTX)return null;
 return {topic:'relationship.conflict',label:'먼저 빌린 물건과 나중에 생긴 부탁',text:'친구에게 책을 빌려주기로 했는데 다른 사람이 먼저 읽고 싶다고 부탁하는 장면을 떠올려 보세요. 책 한 권을 두 사람이 원한다는 사실과 처음 빌려주기로 한 약속을 다시 정해야 하는지는 별개의 문제입니다. 이미 약속한 사람에게 언제 돌려받을지 먼저 확인할 수도 있고, 다른 책을 빌릴 방법을 찾아볼 수도 있습니다. 같은 물건을 원한다고 해서 두 사람 사이에 다툼이 있었다는 뜻은 아닙니다.\n\n태어난 해의 겉글자는 여럿이 자원을 나누거나 같은 몫을 원할 때의 뜻이고, 태어난 날의 안쪽 글자는 필요한 것을 꾸준히 관리하는 뜻입니다. 전통 계산에서는 앞의 뜻이 뒤의 뜻에 제한을 두는 관계로 읽습니다. 출생일과 직접 마주 보는 아랫글자는 없으며, 앞서 확인한 달과 시간의 맞섬은 이에 해당하지 않습니다. 실제 친구 사이의 다툼을 계산한 결과가 아닙니다.',basis:{refs:REFS.slice(),interpretation:'태어난 해의 겉 癸 겁재에서 태어난 날의 안쪽 중심 丁 정재로 제한하는 오행 방향을 확인합니다. 丁 자체의 겉 드러남은 없습니다. 달 申과 시간 寅 사이의 충은 출생일 午와 직접 연결되지 않아 기존 갈등 충 조건은 충족하지 못합니다. 해당 두 글자는 앞에서 각각 다룬 역할이며 이 항목에서는 새 위치쌍만 따로 비교합니다.',condition:'한 권의 책에 대한 기존 약속과 새 부탁이 충돌할 수도 있는 가상 장면입니다. 실제 사적 관계 사실이나 물건 보유를 입력받지 않았습니다.',limit:'실제 다툼, 상대 반응, 배신, 손실 또는 관계의 우열을 판정하지 않습니다. 출생일 충이 있다고 해석하지 않습니다.'},provenance:s};
}
module.exports=Object.freeze({source,row,REFS,CTX,VERSION});
