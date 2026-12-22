'use strict';
// Standalone examples for N and T as SELF-REPORTED MBTI preferences.
// No natal calculation, cross-framework agreement, personal diagnosis,
// ability estimate, or inferred behavior. These are not extra paid topics.
const eq=require('node:util').isDeepStrictEqual;
const REFS=Object.freeze(['person.mbti']);
const READERS=Object.freeze({
 information:Object.freeze({
  selectedCode:'N',dimension:'SN',label:'연결해 읽은 자료와 실제 경로',
  interpretation:type=>'직접 입력한 '+type+'의 N은 정보를 읽을 때 자료 사이의 연결과 가능한 해석을 먼저 떠올리는 선호입니다.',
  application:'가령 처음 가는 장소의 안내문에 건물 이름과 버스 정류장 안내가 따로 적혀 있다고 해봅시다. 두 자료를 연결하면 몇 가지 이동 경로를 생각해 볼 수 있습니다. 그중 실제로 갈 수 있는 길을 고르려면 지도에 표시된 보행로와 현재 이용 가능한 출입구를 따로 알아봐야 합니다. 가능한 경로를 떠올리는 일과 그 경로가 실제로 열려 있는지를 알아보는 일은 다릅니다.',
  limit:'입력한 선호는 실제 길 찾기 능력이나 정보 판단의 정확도를 측정한 결과가 아닙니다.'
 }),
 judgment:Object.freeze({
  selectedCode:'T',dimension:'TF',label:'두 제안서에 같은 필수 조건 적용',
  interpretation:type=>'직접 입력한 '+type+'의 T는 판단할 때 논리적 일관성과 같은 원칙을 먼저 살피는 선호입니다.',
  application:'가령 모임에서 서로 다른 두 사람의 제안서를 받아 결정해야 한다고 해봅시다. 제출된 사실 자료를 모은 뒤, 두 제안 모두에 적용할 필수 조건을 먼저 정합니다. 한 제안에만 예외를 허용하려면 그 예외를 다른 제안에도 적용할 수 있는지 따져 봅니다. 다만 자료가 부족하다면 같은 기준을 쓰더라도 어느 제안이 적합한지는 아직 알 수 없습니다.',
  limit:'이 선호로 실제 판단의 우열이나 공감 능력, 지능을 판정하지 않습니다.'
 })
});
function build(packet,topic,source,topicId=topic?.sourceOwnedMbtiDimension?.topic){
 if(!packet?.calculationInput||!Object.hasOwn(READERS,topicId))return null;
 const reader=READERS[topicId];
 const type=packet?.person?.mbti;
 // Narrow reader set: all explicitly supplied NT types, not an inference
 // from an unspecified type or from a computed chart.
 if(typeof type!=='string'||!/^[EI]NT[JP]$/.test(type))return null;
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
function header(topics){return topics?.information?.sourceOwnedMbtiAppliedReader||topics?.judgment?.sourceOwnedMbtiAppliedReader?
 {title:'입력한 성격 유형과 출생 풀이',keyJudgment:'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.'}:null;}
function unsupportedOutcome(fields,type){
 if(typeof type!=='string'||!/^[EI]NT[JP]$/.test(type))return false;
 const known=/[EI][SN][TF][JP]/g;
 return (fields||[]).filter(x=>typeof x==='string').flatMap(s=>s.split(/[.!?。！？]+/)).some(s=>{
  if(/(?:입력한|직접 입력한)\s*[EI][SN][TF][JP]/.test(s)&&[...s.matchAll(known)].some(m=>m[0]!==type))return true;
  if(new RegExp(type+'(?:는|은|의)?[^.!?。！？]{0,45}[SF]\\s*(?:유형입니다|선호입니다|유형에 해당합니다|선호에 해당합니다)').test(s))return true;
  return /(?:지능|판단 능력|창의력|정보 판단 능력|공감 능력)(?:이|가|은|는)?\s*(?:더\s*)?(?:높습니다|낮습니다|뛰어납니다|우수합니다|부족합니다|떨어집니다)|(?:사주|출생 계산)[^.!?。！？]{0,30}(?:MBTI|선호|성격 유형)[^.!?。！？]{0,12}(?:증명합니다|입증합니다|확증합니다)|(?:N은|N이|N의)[^.!?。！？]{0,45}S\s*(?:선호입니다|선호에 해당합니다)|(?:T는|T가|T의)[^.!?。！？]{0,45}F\s*(?:선호입니다|선호에 해당합니다)/.test(s);
 });
}
// The provider already receives the full exact reader as schema enums.
// Do not duplicate its prose in the task; the marker is recomputed from
// the original input and full dimension proof before schema/decoder use.
function marker(reader){return reader?'nt-applied-v1':null;}
module.exports={build,header,unsupportedOutcome,marker};
