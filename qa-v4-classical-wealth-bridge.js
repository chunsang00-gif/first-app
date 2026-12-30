'use strict';
// V4 editorial review candidate only. No changes to the normal delivery,
// paid eligibility, or model's source vocabulary. A classical conditional
// structure is not a finding that the whole chart satisfies that method.
const eq=require('node:util').isDeepStrictEqual;
const facts=require('./report-facts-node');
const free=require('./report-reading-sample');
const bindings=require('./report-fact-bindings');
const {direction}=require('./report-core-paid-natal-visible-relation-bridge');
const CLASSICAL_SOURCE=Object.freeze({work:'子平真詮',chapter:'論用神成敗救應',volume:1,url:'https://www.donglishuzhai.net/chapter/3722.html',scope:'conditional-wealth-rival-output-or-rule-structure-only'});
const REFS=Object.freeze(['natal.month.hidden.丙','natal.year.stem','natal.month.stem','natal.hour.stem','facts.structuralEvidence.monthCommand','facts.stemConnections','facts.natalBranchRelations']);
function candidate(p){
 if(p?.status!=='ready'||p.calculationInput?.birthCountry!=='KR'||p.calculationInput.unknownBirthTime!==false||
 p.calculationPolicy?.solarTermClock!=='Asia/Seoul'||p.targetYear?.year!==2027||!p.chart?.hour)return null;
 let q;try{q=facts.build(p.calculationInput,2027)}catch{return null}
 if(q.status!=='ready'||!['calculationInput','person','chart','targetYear','calculationPolicy','fortune','facts'].every(k=>eq(q[k],p[k])))return null;
 // Only the exact independently selected natal three-pillar case + reviewed
 // hour alternatives are covered; do not generalize the classical rule.
 const {year,month,day,hour}=q.chart;
 if(year!=='丙子'||month!=='癸巳'||day!=='壬戌'||!['甲辰','己酉'].includes(hour))return null;
 const isOutput=hour==='甲辰',structure=isOutput?'expression-mediation':'role-constraint';
 const rows=Object.fromEntries(bindings.build(q).map(x=>[x.id,x]));
 const monthMain=q.facts.structuralEvidence.monthCommand;
 const hidden=rows[REFS[0]],wealth=rows[REFS[1]],rival=rows[REFS[2]],third=rows[REFS[3]];
 if(monthMain?.mainHiddenStem!=='丙'||monthMain.mainHiddenStemTenGod!=='편재'||
 !hidden||hidden.stem!=='丙'||hidden.tenGod!=='편재'||!wealth||wealth.stem!==hidden.stem||wealth.tenGod!==hidden.tenGod||
 !rival||rival.stem!=='癸'||rival.tenGod!=='겁재'||!third||third.stem!==hour[0]||third.tenGod!==(isOutput?'식신':'정관'))return null;
 if([hidden,wealth,rival,third].some(x=>x.observedBehavior!==false||x.interpretationScope!=='traditional-symbol-only'))return null;
 const exposure=q.facts.stemConnections.exposure.find(x=>x.hiddenId===hidden.id);
 if(!exposure?.exactExposure||!exposure.exactVisibleMatches.some(x=>x.id===wealth.id))return null;
 const edge=(from,to)=>({from:from.id,to:to.id,direction:direction(from.stem,to.stem)});
 const direct=edge(rival,wealth),route=isOutput?[edge(rival,third),edge(third,wealth)]:[edge(wealth,third),edge(third,rival)];
 if(direct.direction!=='left-controls-right'||route[0].direction!=='left-generates-right'||
 route[1].direction!==(isOutput?'left-generates-right':'left-controls-right'))return null;
 const relations=q.facts.natalBranchRelations;
 if(relations.groups.length||!relations.pairs.length)return null;
 return {kind:'v4-classical-wealth-rival-limited-contrast',structure,source:CLASSICAL_SOURCE,sourceRefs:[...REFS],
  chartFingerprint:[year,month,day,hour].join('/'),monthMainExactExposure:{hiddenId:hidden.id,visibleId:wealth.id},
  observedRows:[hidden,wealth,rival,third],directions:[direct,...route],competingBranchPairs:relations.pairs,
  wholePatternEstablished:false,monthMethodEstablished:false,seasonalPriorityAssessed:false,realizedMediationAssessed:false,relativeStrengthAssessed:false,
  actualOutcomePredicted:false,observedBehavior:false,independentPaidValueApproved:false};
}
function compose(p){
 const proof=candidate(p);if(!proof)return null;
 const isOutput=proof.structure==='expression-mediation';
 const common='태어난 달에는 서로의 몫을 따지는 뜻과 바깥의 기회나 자원을 활용하는 뜻이 함께 놓여 있습니다. 자원을 활용하는 글자는 태어난 해에도 그대로 드러납니다. 전통 사주에서는 이 두 뜻이 서로 제약하는 경우, 태어난 시간에 나타난 또 다른 글자가 어떤 방향으로 연결되는지도 따로 살핍니다.';
 const contrast=isOutput?
 '이 사례에서 태어난 시간의 글자는 표현하고 결과를 만들어 내는 뜻입니다. 계산 관계상 서로의 몫을 따지는 쪽에서 표현과 결과로, 다시 자원 활용 쪽으로 연결됩니다. 예를 들어 작업대 하나를 함께 쓰는 상황에 빗대면, 각자의 사용 몫을 나누는 문제에서 그 작업대로 무엇을 만들어 공동 자원에 보탤 수 있는가라는 별도 질문이 생깁니다. 이 시간에는 태어난 날과 시간이 서로 맞서는 별도의 관계도 있어, 이 연결 하나로 실제 갈등이 줄거나 이익이 생긴다고 판단할 수는 없습니다.':
 '이 사례에서 태어난 시간의 글자는 맡은 역할과 지켜야 할 규칙을 뜻합니다. 계산 관계상 자원 활용에서 역할과 규칙으로 연결되고, 역할과 규칙은 서로의 몫을 따지는 쪽을 제약합니다. 같은 작업대 상황에 빗대면, 사용 차례와 책임을 정한 조건이 각자의 요구를 구분할 수 있는가라는 별도 질문이 생깁니다. 이 시간에는 태어난 해와 시간, 태어난 날과 시간 사이에도 별도의 관계가 있어, 이 연결만으로 실제 갈등이 해결되거나 어느 방법이 낫다고 판단할 수는 없습니다.';
 return {kind:'v4-classical-reader-review-candidate',proof,chapter:{id:'saju_core',title:'공동 자원을 살피는 두 조건',body:[common,contrast]},
 free:free.build(p),additionalPaidTopic:false,paidValueApproved:false,saleApproved:false,editorialReview:'pending'};
}
module.exports={candidate,compose};
