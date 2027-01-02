'use strict';
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),R=require('./report-branch-relations'),Edge=require('./report-paid-interpretive-bridge'),Reader=require('./report-reader-policy'),Intake=require('./qa-third-work65-relation-intake-v5'),h=require('./qa-normal-backup83-current-family').h;
const deepFreeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))deepFreeze(v);Object.freeze(x);}return x;};
const specs=deepFreeze({
 'relationship.coordination':{key:'relationHandoff',refs:['natal.hour.hidden.癸','natal.day.hidden.乙'],owners:[{topicId:'relationship.expression',refs:['natal.hour.hidden.癸']},{topicId:'relationship.closeness',refs:['natal.day.hidden.乙','natal.day.hidden.丁']}],question:'같은 물품이나 자료를 넘기는 계획에서 받을 사람과 시점을 각각 정했는가?'},
 'year_2027_relationship.change':{key:'annualRelationPlan',refs:['facts.targetYearBranchContext.annualContext.day','facts.natalClashes','facts.targetYearRelations'],owners:[{topicId:'relationship.conflict',refs:['facts.natalClashes']},{topicId:'year_2027.impact',refs:['facts.targetYearRelations']}],question:'같은 2027년 활동에서 기존 두 사람과 추가 참여자의 계획 포함 여부를 각각 어떻게 답했는가?'},
 'year_2027_relationship.action':{key:'annualRecordAction',refs:['natal.hour.hidden.癸','annual.stem','natal.day.hidden.丁'],owners:[{topicId:'relationship.expression',refs:['natal.hour.hidden.癸']},{topicId:'relationship.closeness',refs:['natal.day.hidden.乙','natal.day.hidden.丁']},{topicId:'year_2027.change',refs:['facts.annualTenGods']},{topicId:'year_2027_relationship.change',refs:['facts.targetYearBranchContext.annualContext.day','facts.natalClashes','facts.targetYearRelations']}],question:'같은 기록을 내부용 및 공개 요약용으로 사용하고 싶다는 두 목적을 자발적으로 구별했으며 조건의 양립 여부는 확인했는가?'}
});
function evidence(p,refs){const atoms=B.build(p);return refs.map(ref=>{const v=atoms.find(a=>a.id===ref)??ref.split('.').reduce((a,k)=>a?.[k],p);A(v!==undefined);return {ref,digest:h(v)}});}
function source(p,id){try{
 const s=specs[id];if(!s||!Intake.fit(p)||!I.verify(p).pass||!eq(p,F.build(p.calculationInput,2027)))return null;
 const map=new Map(B.build(p).map(a=>[a.id,a])),atom=x=>map.get(x),hz=atom('natal.hour.hidden.癸'),yr=atom('natal.day.hidden.乙'),dr=atom('natal.day.hidden.丁'),ar=atom('annual.stem');A([hz,yr,dr,ar].every(a=>a?.observedBehavior===false));A.deepEqual([hz.tenGod,yr.tenGod,dr.tenGod,ar.tenGod],['식신','편재','편관','편관']);
 let proof;
 if(id==='relationship.coordination'){
  const rel=Edge.exactElementRelation(hz,yr);A(rel?.elementalDirection==='resource'&&rel.realizedEffect===false&&rel.predictedIncomeOrBehavior===false);
  proof={edge:rel,currentRolePair:['expression','resource-provision'],priorSourceRolesReused:true,actualHandoffObserved:false};
 }else if(id==='year_2027_relationship.change'){
  const a=p.facts.targetYearBranchContext.annualContext,day=a.day;A.deepEqual([p.chart.day[1],p.chart.hour[1],p.targetYear.pillar,a.annualBranch,day.dayBranch,day.annualBranch],['未','丑','丁未','未','未','未']);A.deepEqual(R.pairRelations('未','未'),[]);A.deepEqual(day.directTypes,[]);A.deepEqual(day.directPairs,[]);A.equal(day.eligibleForLimitedDescription,false);A.deepEqual(R.pairRelations('未','丑'),['충','형']);
  A.equal(p.facts.natalClashes.length,1);A.deepEqual([p.facts.natalClashes[0].type,p.facts.natalClashes[0].positions,p.facts.natalClashes[0].branches],['충',['day','hour'],'未丑']);A.deepEqual(p.facts.targetYearRelations,[{type:'충',between:'hour',branches:'丑未'}]);
  A.deepEqual(p.facts.targetYearBranchRelations.pairs.map(x=>[x.type,x.between]),[['충','hour'],['형','hour']]);A.equal(day.meaningStrength,'not-assessed');A.equal(day.realWorldRelationshipOutcome,'not-assessable');
  proof={dayAndAnnualSameBranch:true,dayAnnualDirectPair:false,natalDayHourClash:true,annualHourClash:true,annualHourAdditionalPairTableFlag:'형',sameGlyphNotSamePeople:true,actualAttendanceObserved:false};
 }else{
  const rel=Edge.exactElementRelation(hz,ar);A(rel?.elementalDirection==='control-on-day'&&rel.realizedEffect===false&&rel.predictedIncomeOrBehavior===false);A(ar.stem===dr.stem&&ar.id!==dr.id&&ar.position!==dr.position&&p.targetYear.pillar==='丁未');A.equal(p.facts.annualTenGods.stemTenGod,'편관');
  proof={edge:rel,natalDayHiddenAndAnnualSameStem:true,separatePositions:true,annualVsNatalDifferentOccurrence:true,actualPermissionObserved:false,actualPublicationObserved:false};
 }
 return {kind:'work65-current-relation-source-v5',id,key:s.key,refs:s.refs,owners:s.owners,sourceEvidence:evidence(p,s.refs),proof,packetBinding:h(p),actualPersonObserved:false,sourceReuseDisclosed:true,newIndependentTraditionalMethod:false,archiveAuthority:false,paidApproved:false};
}catch{return null}}
function row(p,id,c){try{
 const s=source(p,id),d=specs[id];if(!s||!Intake.canonicalRelationDerived(d.key,c))return null;
 let label,text,interpretation,condition,limit;
 if(id==='relationship.coordination'){
  label='받을 사람과 전달 시점 확인';
  const a=c.recipientDesignated==='yes'?'받을 사람은 정했다고':'받을 사람은 아직 정하지 않았다고',b=c.handoffTimeSpecified==='yes'?'전달 시점은 정했다고':'전달 시점은 아직 정하지 않았다고';
  text='함께 일을 준비할 때 물품이나 자료를 마련한 것만으로 다음 사람에게 건네는 과정까지 정해진 것은 아닙니다. 받는 사람을 정했더라도 언제 건넬지 정해지지 않을 수 있습니다. 반대로 전달할 시간이 정해져 있어도 그때 누구에게 건넬지는 확인해야 합니다.\n\n이번에 같은 전달 계획을 두고 '+a+' 답하셨고, '+b+' 답하셨습니다. 받는 사람과 전달 시점이 모두 정해져야 하는 일이라면 두 조건을 따로 확인할 수 있습니다.\n\n출생 때의 풀이에서는 생각을 구체적으로 전하는 의미와 필요한 물품을 마련하는 의미가 연결됩니다. 앞서 살핀 두 위치를 실제 전달 과정의 질문으로 다시 읽은 것입니다. 실제로 물품을 넘겼거나 상대가 맡겠다고 동의했다는 뜻은 아닙니다.';
  interpretation='시지 癸 식신의 표현과 일지 乙 편재의 자원 분류에서 첫째 오행이 둘째를 생하는 관계를 확인합니다. 앞의 표현·가까운 관계 풀이에서 사용한 현재 자료를 다시 비교합니다.';
  condition='같은 예정된 전달에서 받을 사람과 전달 시점을 정했는지 각각 직접 입력으로 확인한 범위입니다.';
  limit='실제 전달, 상대의 동의, 신뢰나 친밀감 또는 협업 성과를 알아내거나 예측하지 않습니다.';
 }else if(id==='year_2027_relationship.change'){
  label='기존 참여 계획과 추가 요청 구분';
  const a=c.originalPairIncludedInPlan==='yes'?'먼저 생각한 두 사람이 같은 계획에 포함되어 있다고':'먼저 생각한 두 사람을 모두 같은 계획에 넣은 건 아니라고',b=c.additionalParticipantInSamePlan==='yes'?'추가 참여자도 같은 계획에 포함되어 있다고':'추가 참여자는 같은 계획에 포함되어 있지 않다고';
  text='2027년에 함께할 활동을 생각할 때, 먼저 정리한 참여 범위와 새로 들어온 참여 요청은 별개로 살필 수 있습니다. 먼저 생각한 두 사람을 계획에 넣었다고 해서 추가 참여자도 자동으로 같은 계획에 들어가는 것은 아닙니다.\n\n입력하신 같은 활동에 대해 '+a+' 답하셨습니다. '+b+' 답하셨습니다. 현재 계획에 포함했는지에 관한 답이며 참여가 확정됐거나 실제 참석한다는 뜻은 아닙니다.\n\n전통 사주에서 출생일과 2027년은 모두 양을 나타내지만 출생일과 올해 사이에 직접 짝을 이루거나 마주 보는 관계는 확인되지 않습니다. 출생일과 태어난 시간, 올해와 태어난 시간 사이에 마주 보는 배치가 각각 표시됩니다. 앞에서 본 출생과 올해의 위치 비교를 여기에 적용했습니다. 같은 양 표시가 있다고 같은 사람을 뜻하거나 실제 만남·변화를 예고하는 것은 아닙니다.';
  interpretation='출생일 未와 세운 未는 동일 글자지만 직접 충·육합이 없으며, 출생일 未-시지 丑의 충과 세운 未-시지 丑의 충은 별개의 위치쌍입니다.';
  condition='2027년 입춘 이후 생각 중인 같은 활동의 기존 두 사람 및 추가 참여 계획 상태를 별도로 입력한 조건입니다.';
  limit='사람 수와 지지의 위치를 대응시키거나 실제 참석, 합의, 친밀함, 만남 또는 이별을 판단하지 않습니다.';
 }else{
  label='기록을 남기는 목적과 공개용 요약의 조건';
  const status={'not-checked':'두 목적의 조건을 함께 지킬 수 있는지는 아직 확인하지 않았다고 답하셨습니다.','compatible-reported':'두 목적의 조건을 함께 적용할 수 있다고 답하셨습니다.','shared-restriction-reported':'두 목적에 공통으로 적용할 제한이 있다고 답하셨습니다.'}[c.compatibility];
  text='2027년에 모임 내용을 정리할 계획이 있다고 해 보세요. 나중에 기억하려고 기록을 남기는 일과 다른 사람도 읽을 공개용 요약을 만드는 일은 목적이 다릅니다. 기록에 담은 이름이나 개인적인 내용까지 공개할 수 있는지는 또 다른 조건입니다.\n\n두 목적은 각각 본인이 선택했고 현재 조건을 검토할 의사가 있으며 안전하다고 답하셨습니다. '+status+' 이는 같은 기록에 관한 본인 답변이며, 다른 사람의 동의나 실제 공개 권한을 확인한 것은 아닙니다.\n\n올해의 겉글자에는 뜻밖의 요구에 대응하는 의미가 있고 출생시간 안쪽에는 뜻을 전하는 의미가 있습니다. 전통 풀이에서는 뜻을 전하는 쪽이 그 요구의 의미에 제한을 두는 관계로 읽습니다. 올해 겉과 태어난 날 안에 같은 글자가 있지만 실제 요청이나 약속이 두 번 생긴다는 뜻은 아닙니다. 앞에서 참여 범위를 확인한 질문과 달리 여기서는 기록의 사용 목적과 제한 조건을 나누어 살펴봤습니다.';
  interpretation='시지 癸 식신과 세운 丁 편관의 첫째 오행이 둘째를 극하는 관계를 확인합니다. 출생일 안쪽 丁 편관과 세운 丁은 같은 글자이나 서로 다른 위치입니다. 표현과 가까운 관계, 연도 의미와 올해 참여 계획에서 쓴 현재 자료에 다시 연결합니다.';
  condition='같은 기록에 대해 서로 별개의 자발적 내부용·공개용 목적과 안전 및 검토 의사를 직접 응답한 범위에서 조건 확인 상태를 따로 정리합니다.';
  limit='실제 타인의 동의, 공개 권한, 안전의 객관적 검증, 실제 게시, 관계 결과나 실제 요청 발생을 알아내거나 어느 방식으로 공개하라고 권하지 않습니다.';
 }
 if(!statusOk(label,text)||Reader.errors([label,text]).length)return null;
 return {raw:{label,text,basis:{refs:s.refs.slice(),interpretation,condition,limit}},proof:s,contextBinding:h(c)};
 }catch{return null}}
function statusOk(l,t){return typeof l==='string'&&l.trim()&&typeof t==='string'&&t.length>150}
module.exports=Object.freeze({specs,source,row,evidence});
