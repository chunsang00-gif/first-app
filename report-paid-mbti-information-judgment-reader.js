'use strict';
// Standalone examples for S/N and T/F as SELF-REPORTED MBTI preferences.
// No natal calculation, cross-framework agreement, personal diagnosis,
// ability estimate, or inferred behavior. These are not extra paid topics.
const eq=require('node:util').isDeepStrictEqual;
const REFS=Object.freeze(['person.mbti']);
const READERS=Object.freeze({
 I:Object.freeze({
  selectedCode:'I',
  dimension:'IE',
  label:'의견을 말하기 전 생각 정리',
  interpretation:type=>`입력하신 ${type}에서 I는 다른 사람과 의견을 나누기 전에 혼자 생각을 정리하는 과정이 더 편안하다는 선호를 뜻합니다.`,
  application:"친구들과 함께 읽은 책에 대해 이야기한다고 해봅시다. 모임 전에 인상 깊었던 부분과 궁금한 점을 짧게 적어 두면 대화를 시작하기가 한결 수월할 수 있습니다. 그렇다고 모든 답을 혼자 정해 갈 필요는 없습니다. 대화에서 생각이 달라지거나 새로운 질문이 생길 수도 있으니까요.",
  limit:"어떤 방식이 더 편안한지에 관한 입력이며, 친구가 많거나 적다는 뜻은 아닙니다."
 }),
 E:Object.freeze({
  selectedCode:'E',
  dimension:'IE',
  label:'이야기를 주고받으며 생각 정리',
  interpretation:type=>`입력하신 ${type}에서 E는 다른 사람과 이야기하거나 활동을 함께하면서 생각을 정리하는 쪽을 선호한다는 뜻입니다.`,
  application:"친구들과 같은 책을 읽고 모인다고 해봅시다. 처음부터 의견을 완성해 가기보다 서로 인상 깊었던 부분을 이야기하는 중에 궁금한 점이나 다른 해석을 발견할 수 있습니다. 하지만 대화에서 떠오른 생각을 모두 결론으로 삼기보다 필요한 내용은 책을 다시 읽으며 확인할 수 있습니다.",
  limit:"이 설명은 대화를 시작하는 방식의 차이를 다룹니다. 실제 말수나 사람을 사귀는 능력에 대한 평가는 아닙니다."
 }),
 J:Object.freeze({
  selectedCode:'J',
  dimension:'JP',
  label:'미리 정한 일정과 남은 정보',
  interpretation:type=>`입력하신 ${type}에서 J는 결정할 일을 미리 정리하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다.`,
  application:"친구와 주말에 전시를 보기로 했는데 전시 장소는 아직 공지되지 않았다고 해봅시다. 예매 마감과 만날 시간을 먼저 정해 두면 당일 서두르지 않을 수 있습니다. 장소나 이동 시간을 모르는 상태에서 모든 일정을 확정하면 다시 계획을 세워야 하므로, 확정 가능한 것과 남겨 둘 것을 나눠 놓는 방법도 있습니다.",
  limit:"계획을 먼저 세우려는 선호를 설명한 것이며, 성실함이나 실제 마감 준수 여부와는 별개입니다."
 }),
 P:Object.freeze({
  selectedCode:'P',
  dimension:'JP',
  label:'새로운 정보에 맞춰 바꿀 여유',
  interpretation:type=>`입력하신 ${type}에서 P는 새 정보가 들어올 때 계획을 바꿀 수 있도록 결정의 여지를 남겨 두는 쪽을 선호한다는 뜻입니다.`,
  application:"친구와 주말에 전시를 보기로 했지만 아직 장소가 확정되지 않았다고 해봅시다. 이동 순서를 미리 확정하지 않으면 장소 공지에 맞춰 일정을 조정하기 쉽습니다. 다만 예매 마감처럼 기다리면 선택 자체가 사라지는 일은 먼저 정해야 합니다. 바꿀 수 있는 일정과 결정해야 할 시점을 나누는 것이 도움이 됩니다.",
  limit:"일정을 정하는 방식에 관한 선호이며, 일을 미루거나 마감을 어긴다는 뜻은 아닙니다."
 }),
 N:Object.freeze({
  selectedCode:'N',dimension:'SN',label:'연결해 읽은 자료와 실제 경로',
  interpretation:type=>'직접 입력한 '+type+'의 N은 정보를 읽을 때 자료 사이의 연결과 가능한 해석을 먼저 떠올리는 선호입니다.',
  application:'가령 처음 가는 장소의 안내문에 건물 이름과 버스 정류장 안내가 따로 적혀 있다고 해봅시다. 두 자료를 연결하면 몇 가지 이동 경로를 생각해 볼 수 있습니다. 그중 실제로 갈 수 있는 길을 고르려면 지도에 표시된 보행로와 현재 이용 가능한 출입구를 따로 알아봐야 합니다. 가능한 경로를 떠올리는 일과 그 경로가 실제로 열려 있는지를 알아보는 일은 다릅니다.',
  limit:'입력한 선호는 실제 길 찾기 능력이나 정보 판단의 정확도를 측정한 결과가 아닙니다.'
 }),
 T:Object.freeze({
  selectedCode:'T',dimension:'TF',label:'두 제안서에 같은 필수 조건 적용',
  interpretation:type=>'직접 입력한 '+type+'의 T는 판단할 때 논리적 일관성과 같은 원칙을 먼저 살피는 선호입니다.',
  application:'가령 모임에서 서로 다른 두 사람의 제안서를 받아 결정해야 한다고 해봅시다. 제출된 사실 자료를 모은 뒤, 두 제안 모두에 적용할 필수 조건을 먼저 정합니다. 한 제안에만 예외를 허용하려면 그 예외를 다른 제안에도 적용할 수 있는지 따져 봅니다. 다만 자료가 부족하다면 같은 기준을 쓰더라도 어느 제안이 적합한지는 아직 알 수 없습니다.',
  limit:'이 선호로 실제 판단의 우열이나 공감 능력, 지능을 판정하지 않습니다.'
 }),
 S:Object.freeze({
  selectedCode:'S',dimension:'SN',label:'확인한 사실과 아직 모르는 사실',
  interpretation:type=>'직접 입력한 '+type+'의 S는 정보를 접할 때 구체적인 사실과 실제 경험을 먼저 살피는 선호입니다.',
  application:'가령 방문 안내문에 주소와 개장 시각은 적혀 있지만 휴무일 안내가 없다고 해봅시다. 적혀 있는 두 사항을 먼저 대조하고, 휴무일처럼 빠진 항목은 방문 전에 따로 알아볼 수 있습니다. 이전에 비슷한 장소가 문을 열었던 경험이 있어도 이번 장소의 휴무일이 같다는 자료가 되지는 않습니다.',
  limit:'이 선호는 실제 기억력이나 정보 판단의 정확도를 측정한 결과가 아닙니다.'
 }),
 F:Object.freeze({
  selectedCode:'F',dimension:'TF',label:'공지 방식이 독자에게 미칠 영향',
  interpretation:type=>'직접 입력한 '+type+'의 F는 판단할 때 중요하게 여기는 가치와 사람에게 미칠 영향을 먼저 살피는 선호입니다.',
  application:'가령 모임 공지를 종이와 화면 중 어느 방식으로 전달할지 고른다고 해봅시다. 공지를 받아야 할 사람이 화면의 작은 글씨를 읽기 어려운지, 종이 안내를 받기 어려운 참여자도 있는지 각 방식의 영향을 살펴볼 수 있습니다. 필요한 안내를 누구도 놓치지 않는 것이 중요한 가치라면, 그 영향에 따라 두 전달 방법을 비교하는 질문입니다.',
  limit:'이 선호가 실제 친절함이나 공감 능력, 논리적 판단 능력을 증명하는 자료는 아닙니다.'
 })
});
function nativeScope(prompt){
 if(!prompt||!('paidNativeMbtiDimensions' in prompt))return false;
 if(!Object.hasOwn(prompt,'paidNativeMbtiDimensions'))throw Error('PAID_NATIVE_MBTI_DIMENSIONS_SCOPE_MISMATCH');
 if(prompt.paidNativeMbtiDimensions!==true||prompt.stage!=='body'||!Array.isArray(prompt.requestedSections)||JSON.stringify(prompt.requestedSections)!=='["mbti_contradiction"]')throw Error('PAID_NATIVE_MBTI_DIMENSIONS_SCOPE_MISMATCH');
 return true;
}
function build(packet,topic,source,topicId=topic?.sourceOwnedMbtiDimension?.topic,native=false){
 if(!packet?.calculationInput||!['information','judgment',...(native?['energy','planning']:[])].includes(topicId))return null;
 const type=packet?.person?.mbti;
 // Select each dimension from the user's actual entered type, even for
 // mixed NF/ST types. Never infer any letter from the computed chart.
 if(typeof type!=='string'||!/^[EI][SN][TF][JP]$/.test(type))return null;
 const reader=READERS[type[{information:1,judgment:2,energy:0,planning:3}[topicId]]];
 if(topic?.mode==='state-limits')return null;
 const fresh=require('./report-paid-mbti-dimension').build(type,topicId);
 const proof=topic?.sourceOwnedMbtiDimension;
 const reference=require('./report-analysis-guidance').forRequest([],type).mbtiReference;
 if(packet.calculationInput?.mbti!==type||!fresh||
    !eq(proof,fresh)||fresh.selectedCode!==reader.selectedCode||
    fresh.dimension!==reader.dimension||fresh.actualBehaviorObserved!==false||
    fresh.relativeAbilityVerified!==false||fresh.sajuAgreementVerified!==false||
    fresh.customerApproved!==false||!eq(fresh.sourceRefs,REFS)||
    !eq(topic.allowedSourceRefs,REFS)||
    !eq(topic.citableFacts,[{id:'person.mbti',inputType:type,interpretationScope:'self-reported-preference-only'}])||
    !eq(source?.['person.mbti'],reference))
  throw Error('PAID_MBTI_INFORMATION_JUDGMENT_SOURCE_DRIFT:'+topicId);
 const interpretation=reader.interpretation(type);
 return Object.freeze({
  kind:'verified-entered-mbti-dimension-applied-reader-v1',
  topic:topicId,inputType:type,selectedCode:reader.selectedCode,sourceRefs:REFS,
  label:reader.label,text:interpretation+' '+reader.application+' '+reader.limit,
  interpretation,condition:fresh.computedCondition,limit:reader.limit,
  additionalPaidTopic:false,independentPaidValueApproved:false,
  natalEvidenceUsed:false,actualBehaviorObserved:false,
  relativeAbilityVerified:false,sajuAgreementVerified:false
 });
}
function header(topics){return topics?.information?.sourceOwnedMbtiAppliedReader||topics?.judgment?.sourceOwnedMbtiAppliedReader||topics?.energy?.sourceOwnedMbtiAppliedReader||topics?.planning?.sourceOwnedMbtiAppliedReader?
 {title:'입력한 성격 유형과 출생 풀이',keyJudgment:'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.'}:null;}
// Only affirmative, explicit claims. A quote of a rejected proposition
// or a comparison between other types is not a claim about this reader.
function unsupportedOutcome(fields,type){
 if(typeof type!=='string'||!/^[EI][SN][TF][JP]$/.test(type))return false;
 const input=(fields||[]).filter(x=>typeof x==='string');
 if(require('./report-paid-mbti-reader-substance').unsupportedAttributedPreference(input,type))return true;
 const clauses=input.flatMap(s=>s.split(/[.!?。！？\n]+/));
 const directAbility=/(?:지능|판단\s*능력|창의력|정보\s*판단\s*능력|공감\s*능력|업무\s*능력|학습\s*능력|사교\s*능력|실행력)(?:이|가|은|는)?\s*(?:더\s*)?(?:높습니다|낮습니다|뛰어납니다|우수합니다|부족합니다|떨어집니다|좋습니다|나쁩니다|높다|낮다|뛰어나다|우수하다|부족하다|떨어진다)/g;
 const frameworkProof=/(?:사주|출생\s*계산)[^.!?。！？\n]{0,30}(?:MBTI|선호|성격\s*유형)[^.!?。！？\n]{0,15}(?:증명합니다|입증합니다|확증합니다|증명한다|입증한다|확증한다)|(?:MBTI|성격\s*유형)[^.!?。！？\n]{0,24}(?:사주|출생\s*계산)[^.!?。！？\n]{0,15}(?:증명합니다|입증합니다|확증합니다|증명한다|입증한다|확증한다)/g;
 // A statement immediately quoted for explicit rejection can be valid;
 // a later unrelated disclaimer cannot undo an affirmative sentence.
 const denied=/^\s*['"”’]?(?:라고|는 말은|는 뜻은|는 뜻이|는 주장은|는 결과는|고)\s*(?:말할 수 없|단정할 수 없|판정할 수 없|주장하지 않|판단하지 않|할 수 없|볼 수 없|확인할 수 없|증명할 수 없|알 수 없|사실이 아니|사실이 아닙니다|뜻이 아니|뜻이 아닙니다|아닙니다|아닌|아니)/;
 const asserted=(pattern,clause)=>[...clause.matchAll(pattern)].some(m=>!denied.test(clause.slice(m.index+m[0].length)));
 return clauses.some(s=>{
  if(asserted(directAbility,s)||asserted(frameworkProof,s))return true;
  // A descriptive phrase before an explicit opposing code still
  // attributes that code to the entered reader. Do not credit a clause
  // that switches to another explicitly named type or another person.
  const opposites=['EI','SN','TF','JP'].map((pair,i)=>pair.replace(type[i],'')).join('');
  const claimedOpposite=new RegExp('(?:^|[^A-Za-z])'+type+'(?:는|은|의|라면|\\s+)([^.!?。！？]{0,45}?)['+opposites+']\\s*(?:유형입니다|선호입니다|유형에 해당합니다|선호에 해당합니다)','g');
  if([...s.matchAll(claimedOpposite)].some(m=>
   !/[EI][SN][TF][JP]|(?:다른 사람|상대방|친구|타인|제삼자)(?:은|는|이|가)/.test(m[1])&&
   !denied.test(s.slice(m.index+m[0].length))))return true;
  // Do not silently accept a reversed definition of two opposing letters.
  for(const pair of ['EI','SN','TF','JP'])for(const [left,right] of [pair,[pair[1],pair[0]]]){
   const reversed=new RegExp('(?:^|[^A-Za-z])'+left+'(?:은|이|의)\\s*[^.!?。！？]{0,45}?'+right+'\\s*(?:선호입니다|선호에 해당합니다|유형입니다)','g');
   if(asserted(reversed,s))return true;
  }
  return false;
 });
}
// The provider already receives the full exact reader as schema enums.
// Do not duplicate its prose in the task; the marker is recomputed from
// the original input and full dimension proof before schema/decoder use.
function marker(reader){return reader?(/^[EI]NT[JP]$/.test(reader.inputType)?'nt-applied-v1':'mb-applied-v1'):null;}
module.exports={build,header,unsupportedOutcome,marker,nativeScope};
