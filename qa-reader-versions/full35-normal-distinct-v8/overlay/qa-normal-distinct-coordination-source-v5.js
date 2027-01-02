'use strict';
// Alternative relational scope reader question, not an ordinary day-harmony admission.
const eq=require('node:util').isDeepStrictEqual,Family=require('./qa-normal-backup83-current-family'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),E=require('./report-paid-interpretive-bridge'),h=Family.h;
const REFS=Object.freeze(['natal.day.hidden.己','natal.year.hidden.壬','facts.natalBranchRelations']),CTX='backup83-relationship-coordination-promise-scope-v5',VERSION='normal-distinct-coordination-promise-scope-v5';
function source(p){try{if(!Family.valid(p))return null;
 const [a,b]=REFS.slice(0,2).map(id=>B.build(p).find(x=>x.id===id));
 if(!eq([a,b].map(x=>[x.stem,x.tenGod,x.observedBehavior]),[['己','정관',false],['壬','비견',false]]))return null;
 const ex=REFS.slice(0,2).map(id=>p.facts.stemConnections.exposure.find(x=>x.hiddenId===id)),edge=E.exactElementRelation(a,b),branch=p.facts.natalBranchRelations,t=G.preflight(p).relationship.topicTasks.coordination;
 if(!eq(ex.map(e=>[e.position,e.layer,e.exactExposure,e.exactVisibleMatches.map(x=>x.id)]),[['day','secondary',false,[]],['year','main',true,['natal.day.stem','natal.hour.stem']]])||edge.elementalDirection!=='control-on-day'||edge.realizedEffect!==false||edge.relativeStrength!=='not-assessed'||edge.predictedIncomeOrBehavior!==false)return null;
 if(!eq(branch.pairs.filter(x=>x.type==='육합').map(x=>[x.branches,x.positions]),[['亥寅',['year','hour']]])||branch.pairs.some(x=>x.positions.includes('day'))||t.mode!=='state-limits'||t.evidencePresent!==false||!eq(t.allowedSourceRefs,[])||t.sourceOwnedDayHarmony!==null)return null;
 const proof={kind:VERSION,sourceRefs:REFS.slice(),bindings:[a,b],edge,exposures:ex,branchRelations:branch,ordinaryDayHarmonyEligible:false,sourceReuseDisclosed:true,actualCoordinationObserved:false,actualConsentVerified:false,actualEffectAssessed:false,relativeStrengthAssessed:false,sourceCandidateOnly:true,actualRunOwnershipVerified:false};return {...proof,binding:h({p,proof})};
 }catch{return null}}
function row(p,c){const s=source(p);if(!s||c!==CTX)return null;
 return {topic:'relationship.coordination',label:'함께 맡은 일에서 비는 시간 찾기',text:'친구 두 사람이 하루 동안 반려동물을 함께 돌보기로 했다고 해 볼까요. 한 사람은 오전에, 다른 사람은 저녁에 방문할 수 있다면 둘 다 참여하더라도 오후 시간이 비어 있을 수 있습니다. 몇 명이 함께하는지보다 중간에 필요한 돌봄이 빠지지 않는지 확인하는 것이 이 상황의 별도 질문입니다.\n\n태어난 날의 안쪽 글자는 맡은 일과 약속한 몫을 살피는 뜻이고, 태어난 해의 안쪽 글자는 나란히 일을 맡거나 함께하는 뜻입니다. 전통 계산에서는 앞의 뜻이 뒤의 뜻에 제한을 두는 관계로 읽습니다. 해의 안쪽 글자는 날의 중심과 시간의 겉에서도 같은 글자로 보이지만 함께하는 사람의 수를 뜻하는 것은 아닙니다. 출생일과 다른 자리 사이의 직접 짝은 없기 때문에 실제 친밀감이나 상대의 동의를 확인한 결과도 아닙니다.',basis:{refs:REFS.slice(),interpretation:'태어난 날의 안쪽 여분 己 정관에서 태어난 해의 안쪽 중심 壬 비견으로 제한하는 오행 방향을 확인합니다. 己의 동일 겉글자는 없고 壬은 날의 중심과 시간의 겉에 같은 글자로 나타납니다. 직접적인 출생일 육합은 없으며 해 亥와 시간 寅의 육합을 사적인 관계의 증거로 바꾸지 않습니다. 앞에서 각각 살핀 글자를 새 위치쌍으로 비교합니다.',condition:'여러 사람이 일시적으로 도움을 주겠다는 장면에서 지원이 필요한 시간과 각 사람이 맡을 수 있는 시간을 구별하는 가상 질문입니다. 인원수, 실제 일정이나 동의를 입력받은 내용은 아닙니다.',limit:'실제 동의, 인원수, 화합, 갈등, 결혼, 책임 배분 또는 좋은 인연을 예측하지 않습니다. 직접 출생일 육합이 있다고 해석하지 않습니다.'},provenance:s};
}
module.exports=Object.freeze({source,row,REFS,CTX,VERSION});
