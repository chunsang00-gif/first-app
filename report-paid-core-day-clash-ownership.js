'use strict';
// Resolve a real duplicated source BEFORE the first provider request. The
// month recap stays mandatory; a separately supported optional relationship
// question owns the natal day clash. No assertion that it will be delivered.
function candidate(prompt,source,opening){
 if(prompt?.stage!=='body'||prompt.paidWholeNatalContext!==true||
    prompt.separateReaderQuestionFromCore!==true||prompt.paidCoreDepthV2===true||
    prompt.qaNatalDepthPreview===true||prompt.qaAdditiveDepthPreview===true||
    prompt.qaOfflineEditorialResearchPreview===true||prompt.qaPressureBuyerRoutePreview===true||
    JSON.stringify(opening?.refs)!=='["facts.natalBranchRelations"]'||
    !prompt.facts?.calculationInput||
    !require('./report-paid-core-hour-extension').build(prompt.facts,source))return null;
 const packet=prompt.facts;
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 const eq=require('node:util').isDeepStrictEqual;
 if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.natalClashes,packet.facts.natalClashes)||
    !eq(actual.facts.natalBranchRelations,packet.facts.natalBranchRelations))return null;
 const labels={day:'날',hour:'시간',year:'해',month:'달'};
 const direct=require('./report-paid-natal-day-clash').matching(actual.chart,actual.facts.natalClashes);
 const hit=direct.find(row=>{
  const [a,b]=row.positions.map(p=>labels[p]);
  const join=a==='달'||a==='날'?'과':'와';
  return opening.text==='태어난 '+a+join+' '+b+'의 아랫글자는 서로 맞서는 관계입니다.';
 });
 const risk=require('./report-paid-money-clash-reading').candidate(actual);
 const riskOwns=opening.text==='태어난 달과 시간의 아랫글자는 서로 맞서는 관계입니다.'&&require('./report-paid-money-storage-reader').matches(risk);
 if(!hit&&!riskOwns)return null;
 const plan=require('./report-analysis-guidance').preflight(actual);
 const selection=require('./report-chapter-selection').select(require('./report-paid-batch-plan').chapterGroups,plan,{
  mode:'adaptive-v1',readerQuestion:actual.person?.readerDecision,mbti:actual.person?.mbti
 });
 const conflict=plan.relationship?.topicTasks?.conflict;
 if(riskOwns&&selection.canGenerate&&selection.plannedIds.includes('money')&&plan.money?.topicTasks?.risk?.mode==='use-primary'&&eq(plan.money.topicTasks.risk.allowedSourceRefs,risk.sourceRefs))
  return Object.freeze({kind:'month-recap-storage-clash-ownership-v1',ownedTopic:'money.risk',coreIsFreeRecap:true,optionalLaterDeliveryPromised:false});
 if(!hit||!selection.canGenerate||!selection.plannedIds.includes('relationship')||
    conflict?.mode!=='use-primary'||!conflict.allowedSourceRefs?.includes('facts.natalClashes'))return null;
 return Object.freeze({kind:'month-recap-day-clash-ownership-v1',ownedTopic:'relationship.conflict',
  coreIsFreeRecap:true,optionalLaterDeliveryPromised:false});
}
// Plain two-role recap from the already locally verified month plan.
// The exact optional relationship fact is not repeated or sold here.
function reader(plan){
 const q=plan?.twoSidedScope;
 if(!q||plan?.kind!=='grounded-paid-core-reader-takeaway-v1'||plan.refs?.length!==2||
    !q.visibleQuestion||!q.centralQuestion)return null;
 const meanings=Object.freeze({
  비견:'각자 맡을 자기 몫을 정하는 질문',겁재:'공동 자원을 나누는 질문',
  식신:'결과물을 만들어 완성하는 질문',상관:'기존 방식과 다른 방법을 제안하는 질문',
  정재:'반복되는 비용을 꾸준히 관리하는 질문',편재:'외부에서 필요한 자원을 확보하는 질문',
  정관:'정해진 역할과 규칙을 따르는 질문',편관:'갑작스러운 요구에 대응하는 책임 범위를 정하는 질문',
  정인:'설명이나 도움을 받아 배우는 질문',편인:'낯선 자료의 뜻을 스스로 이해하는 질문'
 });
 const visible=meanings[q.visibleRole],central=meanings[q.mainRole];
 if(!visible||!central)return null;
 const intro=q.sameQuestion?
  '태어난 달의 겉글자와 중심 안쪽 글자는 모두 '+visible+'을 다룹니다.':
  '태어난 달의 겉글자는 '+visible+'이고, 중심 안쪽 글자는 '+central+'입니다.';
 const direction={resource:'안쪽 글자의 뜻이 겉글자의 뜻을 뒷받침하는 방향입니다.',
  output:'겉글자의 뜻이 안쪽 글자의 뜻을 뒷받침하는 방향입니다.',
  'control-on-day':'안쪽 글자의 뜻이 겉글자의 뜻을 제약하는 방향입니다.',
  'day-controls':'겉글자의 뜻이 안쪽 글자의 뜻을 제약하는 방향입니다.',
  'same-element':'같은 성질에 속하는 글자지만 실제 능력이 더 강하다는 뜻은 아닙니다.'}[q.elementDirection];
 if(!direction)return null;
 const interpretation=intro+' 전통 계산에서는 '+direction;
 const limit='이 계산으로 실제 행동이나 성과를 확인하지는 않습니다.';
 return Object.freeze({label:'태어난 달의 두 글자 복습',text:interpretation+' '+limit,
  basis:{refs:plan.refs.slice(),interpretation,condition:'태어난 달에 계산된 두 글자의 뜻만 비교하는 복습입니다.',limit}});
}
module.exports={candidate,reader};
