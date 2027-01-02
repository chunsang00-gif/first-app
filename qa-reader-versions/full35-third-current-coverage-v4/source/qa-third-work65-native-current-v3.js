'use strict';
// Review-only deterministic adaptation of the *fresh* native compiler task/strict
// schema. Existing fixed enum choices stay exact. No prior report or private raw.
const eq=require('node:util').isDeepStrictEqual,C=require('node:crypto'),B=require('./report-fact-bindings'),Family=require('./qa-third-current-family-v1'),E=require('./report-paid-interpretive-bridge'),Reader=require('./report-reader-policy'),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const get=(p,ref)=>B.build(p).find(a=>a.id===ref)??ref.split('.').reduce((a,k)=>a?.[k],p);
function validate(p,slot,task,leaf,r){try{const b=leaf.basis.properties;
 if(!r||!r.basis.refs.length||new Set(r.basis.refs).size!==r.basis.refs.length||!r.basis.refs.every(ref=>b.refs.items.enum.includes(ref)&&slot.ordinary.sourceEvidence.some(e=>e.ref===ref&&e.digest===h(get(p,ref)))))return null;
 const check=(v,s)=>typeof v==='string'&&v.trim()&&(!s.enum||s.enum.includes(v));
 if(!check(r.label,leaf.label)||!check(r.text,leaf.text)||!['interpretation','condition','limit'].every(k=>check(r.basis[k],b[k]))||Reader.errors([r.label,r.text]).length)return null;
 if(b.refs.minItems!==undefined&&r.basis.refs.length<b.refs.minItems||b.refs.maxItems!==undefined&&r.basis.refs.length>b.refs.maxItems)return null;
 return r;
 }catch{return null}}
function pair(p,task,id,refs,roles,direction){const t=task.sourceOwnedInterpretiveThesis,a=refs.map(r=>get(p,r)),edge=E.exactElementRelation(...a);return t?.topic===id&&eq(t.sourceRoles.map(r=>r.ref),refs)&&eq(t.sourceRoles.map(r=>r.tenGod),roles)&&eq(a.map(r=>r.tenGod),roles)&&eq(edge,t.sourceElementRelation)&&edge.elementalDirection===direction&&edge.relativeStrength==='not-assessed'&&edge.realizedEffect===false&&edge.predictedIncomeOrBehavior===false&&t.claimedRealWorldOutcome===false&&t.traditionalPriorityAssessed===false&&t.exactStemBridge===null}
function single(p,task,id,refs,role){const t=task.sourceOwnedSingleReading;return t?.topic===id&&t.uniqueSubtypeCount===1&&t.source.tenGod===role&&eq(t.sourcePlacements.map(x=>x.ref),refs)&&refs.every(ref=>get(p,ref).tenGod===role)&&t.claimedRealWorldOutcome===false&&t.traditionalPriorityAssessed===false&&t.missingCounterpartInferred===false;}
function row(p,id,slot,task,leaf){try{
 if(!Family.valid(p)||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'})||slot.id!==id||slot.selectedSourceKind!=='ordinary-eligible-only'||slot.actualDeliveryVerified!==false||slot.actualCurrentRunOwnerVerified!==false)return null;
 const raw=(label,text,refs,interpretation,condition,limit)=>({label,text,basis:{refs,interpretation,condition,limit}});let r;
 if(id==='saju_core.strength'){
  const native=task.sourceOwnedDeferredMonthReader,proof=task.sourceOwnedCoreReaderValue,refs=['natal.month.stem','natal.month.hidden.丙'];
  if(!eq(native?.basis?.refs,refs)||!eq(proof?.refs,refs)||proof.scope!=='already-public-month-recap-only-v1'||proof.notAnAdditionalPaidParagraph!==true||proof.additionalTopic!==false||!eq(refs.map(ref=>get(p,ref).tenGod),['비견','정관']))return null;r=native;
 }else if(id==='money.spending'){
  const refs=['natal.year.stem','natal.day.hidden.乙'];if(!single(p,task,id,refs,'편재')||!eq(task.sourceOwnedSingleReading.placementContrast?.refs,refs)||task.sourceOwnedSingleReading.placementContrast.categoryCount!==1)return null;
  r=raw('여러 쓸 곳에 자원을 나누는 기준','가령 집에서 취미 공간을 마련하려고 모아 둔 돈을 장비와 수납에 나누어 쓰려 한다면, 장비 가격부터 정하는 것과 공간 전체에 필요한 물건을 확인한 뒤 금액을 나누는 것은 다릅니다. 필요한 물건이 두 종류라고 두 곳에 돈을 똑같이 써야 하는 건 아닙니다.\n\n태어난 해의 겉과 날의 안쪽에는 필요한 자원을 마련하고 여러 쓰임에 배치하는 같은 뜻이 있습니다. 같은 분류가 두 자리에 있다고 두 배로 강하다는 뜻은 아닙니다. 이 풀이에서는 자원을 마련한 이유와 그 자원을 어디에 쓸지를 구별합니다. 실제 지출 상황을 확인한 것은 아닙니다.',refs,'연간 乙과 일지 숨은 乙은 동일한 편재 분류 한 종류이며 실제 사용 성향의 증폭을 뜻하지 않습니다.','가상 취미 공간에 필요한 장비와 수납 물품의 서로 다른 쓰임을 구별합니다.','실제 자산, 구매, 지출액 또는 금전 성과를 판단하지 않습니다.');
 }else if(id==='career.teamwork'){
  const refs=['natal.year.hidden.庚','natal.year.hidden.丙'];if(!pair(p,task,id,refs,['겁재','정관'],'day-controls'))return null;
  r=raw('작업을 나눈 뒤에도 남는 책임','작업장에서 둘이 검사를 나누어 맡는다고 가정해 봅시다. 검사할 수량은 절반씩 나누더라도 마지막 승인에 필요한 서명은 정해진 담당자가 해야 할 수 있습니다. 한 사람이 다른 사람의 검사를 도왔다고 해서 승인 책임까지 넘겨받는 것은 아닙니다.\n\n태어난 해의 안쪽 두 글자는 동료끼리 나누는 몫과 정해진 역할을 읽는 뜻입니다. 전통 계산에서는 역할에 관한 뜻이 분담의 뜻에 제한을 두는 관계입니다. 일감을 나누기 전에 어느 책임까지 맡길 수 있는지 별도로 구별하는 풀이입니다.',refs,'연지 안쪽 庚 겁재와 丙 정관의 정확한 관계는 두 번째 글자가 첫 번째 글자를 극하는 방향입니다.','검사 업무의 작업량 분담과 최종 승인 책임을 구별하는 가상 상황입니다.','실제 역할, 책임 권한, 동료 관계나 업무 성과를 확인하지 않습니다.');
 }else if(id==='relationship.closeness'){
  const refs=['natal.day.hidden.乙','natal.day.hidden.丁'];if(!pair(p,task,id,refs,['편재','편관'],'resource'))return null;
  r=raw('도움을 마련하는 것과 부탁을 맡는 것','친구가 집 수리를 도와 달라고 한다면 필요한 도구를 빌려 주는 일과 수리 작업을 끝까지 책임지는 일은 같은 부탁이 아닙니다. 도구를 구해 줄 수 있어도 시간이나 경험 때문에 수리까지 맡을 수 없을 수도 있습니다.\n\n태어난 날의 안쪽 두 글자는 도움이나 필요한 물건을 마련하는 뜻과 뜻밖의 부탁을 맡는 뜻입니다. 전통 계산에서는 첫째 뜻이 둘째 뜻을 뒷받침하는 관계로 풀이합니다. 무엇을 마련할 수 있는지와 어느 부탁까지 맡을지 구별해 보는 내용입니다.',refs,'일지 안쪽 乙 편재와 丁 편관은 첫 번째 글자가 두 번째 글자를 생하는 관계입니다.',leaf.basis.properties.condition.enum[0],'실제 부탁, 상대의 반응, 친밀함, 관계 결과를 확인하지 않습니다.');
 }else if(id==='relationship.expression'){
  const refs=['natal.hour.hidden.癸'];if(!single(p,task,id,refs,'식신'))return null;
  r=raw('좋았던 일을 말로 전하기','가까운 사람과 식사를 마친 뒤 마음에 들었던 메뉴가 있었다고 가정해 보세요. 식사가 좋았다고 말하는 것과 어떤 메뉴가 좋았는지 이야기하는 것은 듣는 사람이 알 수 있는 정보가 다릅니다. 고마운 마음을 실제로 어떻게 전할지는 서로의 상황에 따라 달라집니다.\n\n태어난 시간의 안쪽에는 뜻을 드러내고 표현을 만들어 내는 전통적 의미가 있습니다. 이 자료에는 표현에 관한 다른 분류가 제시되지 않아 반대되는 성격이나 서운함에 대한 반응을 새로 만들어 풀이하지 않습니다.',refs,'시지 안쪽 癸 식신 한 종류에서 표현을 살피는 전통 분류입니다.','가상의 식사 후 감상을 전하는 말에서 내용의 구체성을 구별합니다.','실제 표현, 말투, 애정, 서운함, 상대 반응을 판단하지 않습니다.');
 }else if(id==='year_2027.change'){
  const q=task.sourceOwnedAnnualIntegratedScope;if(q?.kind!=='source-owned-2027-general-annual-domain-boundary-v1'||q.annualPillar!=='丁未'||q.annualGod!=='편관'||q.sourceRef!=='facts.annualTenGods'||q.predictedIncome!==false||q.predictedPromotion!==false||q.personalHistoryObserved!==false)return null;
  r=raw('2027년 풀이에서 다루는 질문','2027년에 해당하는 사주의 겉글자는 뜻밖의 요구를 받았을 때 어떻게 대응할지를 살피는 전통적 분류입니다. 그 의미는 갑자기 어려운 사건이 생긴다는 예고가 아니라 이번 해를 해석할 때 살피는 질문입니다.\n\n사주에서 2027년은 2월 4일 입춘부터 이듬해 입춘 직전까지를 뜻합니다. 일상 달력의 1월 1일부터 같은 해가 시작된다고 계산하지 않습니다. 이 기간에 실제 어떤 일이 일어날지는 이 글자 하나로 정할 수 없습니다.', ['facts.annualTenGods'],'세운 겉 丁 편관의 전통 분류 범위를 2027년 입춘 기준으로 해석합니다.','별도 직업 장에 필요한 출생 역할 비교는 복사하지 않고 연도의 분류만 설명합니다.','직업 변화, 승진, 수입, 사건, 실제 성격을 예측하지 않습니다.');
 }else if(id==='year_2027.impact'){
  const q=task.sourceOwnedAnnualDayContext,refs=['facts.targetYearRelations'];if(q?.mode!=='no-direct-day-table'||q.personalRelationshipOutcomeObserved!==false||q.relationStrengthAssessed!==false||!eq(p.facts.targetYearRelations,[{type:'충',between:'hour',branches:'丑未'}]))return null;
  r=raw('2027년에는 어느 출생 자리와 비교했을까','2027년을 나타내는 양 글자와 태어난 시간을 나타내는 소 글자는 전통 관계표에서 서로 마주 보는 배치입니다. 태어난 날을 나타내는 양 글자는 이 배치의 상대가 아닙니다. 어느 출생 위치에서 관계가 확인되었는지 구별한 설명입니다.\n\n태어난 시간을 나타내는 자리의 관계가 확인되었다고 해서 다른 출생 위치의 관계까지 같아지거나 실제 생활에 어떤 사건이 생긴다고 판단하지 않습니다.',refs,'세운 未와 시지 丑의 충만 확인한 현재 계산의 targetYearRelations를 읽으며 일지 직접 관계로 바꾸지 않습니다.','현재 연도 관계표 한 건을 위치별로 구별합니다.','관계의 강약, 실제 사건이나 사람 사이의 관계 변화는 판단하지 않습니다.');
 }else return null;
 return validate(p,slot,task,leaf,r);
 }catch{return null}}
module.exports=Object.freeze({row});
