'use strict';
// Fresh Money68 source-only decision comparison, no archived manuscript or buyer choice.
const C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),B=require('./report-fact-bindings'),I=require('./report-calculation-integrity'),E=require('./report-paid-interpretive-bridge'),Family=require('./qa-third-current-family-v1'),RP=require('./report-reader-policy'),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const refs=['natal.day.hidden.丁','natal.year.hidden.庚','natal.year.hidden.壬'];
function moneyDecision(p){try{
 if(!Family.valid(p)||!eq(p.chart,{year:'戊申',month:'辛酉',day:'戊戌',hour:'丙辰'}))return null;
 const atoms=refs.map(ref=>B.build(p).find(x=>x.id===ref));if(!eq(atoms.map(a=>[a.id,a.stem,a.tenGod,a.position,a.layer,a.interpretationScope,a.observedBehavior]),[[refs[0],'丁','정인','일지','지장간','traditional-symbol-only',false],[refs[1],'庚','식신','연지','지장간','traditional-symbol-only',false],[refs[2],'壬','편재','연지','지장간','traditional-symbol-only',false]]))return null;
 const edges=[E.exactElementRelation(atoms[0],atoms[1]),E.exactElementRelation(atoms[1],atoms[2])];
 if(!eq(edges.map(e=>[e.refs,e.elementalDirection,e.relativeStrength,e.realizedEffect,e.predictedIncomeOrBehavior]),[[refs.slice(0,2),'control-on-day','not-assessed',false,false],[refs.slice(1),'resource','not-assessed',false,false]]))return null;
 const raw={label:'시험 결과와 다시 할 수 있는 여건',text:'동호회 사진을 인화하는 두 업체를 비교한다고 가정해 보죠. 한 업체는 시험 사진의 색과 크기를 부탁한 대로 맞췄습니다. 다만 사진이 늘어나도 같은 비용과 시간으로 주문할 수 있는지는 아직 모릅니다. 다른 업체는 정기 주문에 필요한 비용과 시간을 제시했지만 시험 사진을 확인하지 못했습니다. 시험 결과가 좋은지, 그 결과를 다시 얻을 여건이 갖춰졌는지는 따로 살펴야 합니다.\n\n앞의 일하는 방식 풀이에서 배운 지침과 결과물의 관계를, 수입 풀이에서 결과물과 필요한 자원의 관계를 설명했습니다. 태어난 날 안쪽의 글자 하나와 해 안쪽의 두 글자를 연결한 기존 풀이입니다. 두 업체 중 어디가 더 낫다는 뜻은 아닙니다.',basis:{refs:refs.slice(),interpretation:'일지 안쪽 丁 정인에서 연지 안쪽 庚 식신으로 제한을 두고, 같은 연지 안쪽 庚 식신에서 壬 편재를 뒷받침하는 방향을 전통 계산에서 비교합니다. 앞의 일하는 방식 및 수입 풀이의 두 관계를 다시 활용합니다.',condition:'가상의 인화 주문에서 시험 사진의 색과 크기, 반복 주문 비용과 시간을 각각 비교합니다.',limit:'실제 업체, 주문, 수입, 능력, 선택 또는 결과는 확인하지 않았습니다.'}};
 if(RP.errors([raw.label,raw.text]).length)return null;
 return {raw,sourceProof:{atoms,edges,newIndependentTraditionalMechanism:false,actualBehaviorObserved:false,sourceReuseDisclosed:true},owners:[{topicId:'career.workstyle',refs:refs.slice(0,2),actualRunOwnershipVerified:false},{topicId:'money.earning',refs:refs.slice(1),actualRunOwnershipVerified:false}]};
 }catch{return null}}
function workDecision(p){try{
 if(!Family.valid(p)||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'}))return null;
 const refs=['natal.year.hidden.戊','natal.hour.hidden.癸','natal.year.stem'],atoms=refs.map(ref=>B.build(p).find(x=>x.id===ref));
 if(!eq(atoms.map(a=>[a.id,a.stem,a.tenGod,a.position,a.layer,a.interpretationScope,a.observedBehavior]),[[refs[0],'戊','정인','연지','지장간','traditional-symbol-only',false],[refs[1],'癸','식신','시지','지장간','traditional-symbol-only',false],[refs[2],'乙','편재','연간','천간','traditional-symbol-only',false]]))return null;
 const edges=[E.exactElementRelation(atoms[0],atoms[1]),E.exactElementRelation(atoms[1],atoms[2])];
 if(!eq(edges.map(e=>[e.refs,e.elementalDirection,e.relativeStrength,e.realizedEffect,e.predictedIncomeOrBehavior]),[[refs.slice(0,2),'control-on-day','not-assessed',false,false],[refs.slice(1),'resource','not-assessed',false,false]]))return null;
 const raw={label:'결과를 한 번 얻는 일과 다시 할 수 있는 여건',text:'두 가지 방법으로 자료를 정리한다고 가정해 봅시다. 한 방법은 시험 삼아 만든 목록의 번호가 원본과 모두 맞았지만 다음 자료가 쌓여도 쓸 시간과 도구가 충분한지는 아직 모릅니다. 다른 방법은 충분한 시간과 도구를 확보했지만 시험 목록의 번호가 맞는지는 아직 확인하지 못했습니다. 어느 방법을 선택하기 전에 시험 결과와 계속할 여건을 따로 비교할 수 있습니다.\n\n앞의 일하는 방식에서는 배운 지침과 결과물의 관계를, 수입 풀이에서는 결과물과 필요한 자원의 관계를 설명했습니다. 태어난 해의 안쪽 글자와 시간의 안쪽 글자, 해의 겉글자를 연결한 관계입니다. 기존 일을 계속할지 새 기술을 배울지에 관한 답은 두 방법의 실제 조건을 따로 살펴야 합니다.',basis:{refs:refs.slice(),interpretation:'연지 안쪽 戊 정인에서 시지 안쪽 癸 식신으로 제약을 두고, 시지 안쪽 癸 식신에서 연간 乙 편재를 뒷받침하는 방향의 전통 계산을 비교합니다. 앞의 기존 두 풀이를 선택 비교에 활용한 것입니다.',condition:'가상 자료 정리에서 원본과 시험 목록의 일치 여부 및 계속 작업할 시간과 도구를 따로 비교합니다.',limit:'실제 작업 성과, 업무, 학습 능력, 시간, 도구, 선택 결과를 판단하지 않습니다.'}};
 if(RP.errors([raw.label,raw.text]).length)return null;
 return{raw,sourceProof:{atoms,edges,newIndependentTraditionalMechanism:false,actualBehaviorObserved:false,sourceReuseDisclosed:true},owners:[{topicId:'career.workstyle',refs:refs.slice(0,2),actualRunOwnershipVerified:false},{topicId:'money.earning',refs:refs.slice(1),actualRunOwnershipVerified:false}]};
 }catch{return null}}
const decision=p=>moneyDecision(p)??workDecision(p);
module.exports=Object.freeze({decision});
