'use strict';
const {usedPaths}=require('./report-source-ledger');
// Match the entire cited pair, including its position. A role elsewhere
// in the chart cannot supply a missing source for a paragraph.
const readings={
 'money.earning':[['day.hidden.상관','month.hidden.정재'],
  '납품가에 빠진 돈',
  '첫 주문에서 돈을 받아도 다음 물량을 만들 돈이 없다면 납품을 이어가기 어렵습니다.',
  '태어난 날에는 기존 제품을 고쳐 가치를 더하는 뜻이, 달에는 비용을 꾸준히 관리하는 뜻이 있습니다. 사주에서는 앞의 힘이 뒤를 돕는다고 풉니다. 제품을 고쳐 단가를 올렸다고 해보죠. 매번 손질에 두 시간이 더 든다면 그 두 시간도 원가입니다. 그 몫을 빼고도 다음 주문에 쓸 재료비가 남아야 단가를 올린 보람이 있습니다.'],
 'career.workstyle':[['year.hidden.편인','day.hidden.상관'],
  '작업 순서를 바꾸기 전에',
  '한 단계를 없애면 일은 빨라집니다. 그 단계가 걸러 내던 실수까지 사라지는 건 아닙니다.',
  '태어난 해에 담긴 원리를 파고드는 힘이, 태어난 날의 변화 욕구을 제약하는 구조입니다. 검사를 한 번 줄이는 경우를 보죠. 기존 검사가 어떤 불량을 잡았는지 모르면 새 방식의 약점도 보이지 않습니다. 같은 수량을 작업해 걸린 시간과 놓친 불량을 나란히 비교해야 개선인지 판단할 수 있습니다.'],
 'career.teamwork':[['year.stem.겁재','year.hidden.편관'],null,null,
  '태어난 해에는 동료와 일의 몫을 나누려 해도 책임 때문에 뜻대로 나누기 어려운 면이 있다고 풉니다. 둘이 일을 절반씩 나눠도 마감 직전의 수정 요청을 한 사람만 받는다면 부담까지 반으로 나뉘지는 않습니다. 처음 나눈 일의 양보다 마지막에 누가 다시 손을 대는지 보십시오.'],
 'career.growth':[['month.stem.정인','year.hidden.편인'],null,null,
  '태어난 달의 배움은 누군가에게 기준을 익히는 쪽이고, 해의 배움은 그 이유를 스스로 알아내는 쪽입니다. 새 기술을 배운다면 수업에서 본 예제를 한 군데만 바꿔 보십시오. 조건이 달라졌을 때 막힌다면, 익힌 것은 아직 예제를 따라 하는 순서까지입니다.'],
 'relationship.closeness':[['day.hidden.상관','day.hidden.정재'],
  '좋은 제안이 부담이 될 때',
  '자주 만나자는 말에 두 사람이 동의해도 매번 드는 수고까지 나누기로 한 건 아닙니다.',
  '태어난 날에는 약속을 바꾸자는 표현이 함께 쓸 돈과 수고를 조율하는 데 힘을 보태는 관계가 있습니다. 한 달에 한 번 만나던 사이에 매주 보자는 말이 나왔다고 해보죠. 늘 같은 사람이 먼 길을 온다면 그 사람의 교통비와 이동 시간만 늘어납니다. “이번엔 내가 갈게”라는 한마디가 만나자는 말을 한 번 더 하는 것보다 구체적입니다.']
};
// Normal authored rows may overlap a legacy positional pair below. Preserve
// them only after independently recompiling the original request and
// verifying the complete decoded row; a caller-supplied skip list is unsafe.
function isExactNormalReader(section,index,topic,request){
 const spec=section.id==='money'&&topic==='earning'
  ?['paidNativeEarningReader','sourceOwnedNativeEarningReader']
  :section.id==='career'&&topic==='workstyle'
   ?['paidNativeWorkstyleReader','sourceOwnedNativeWorkstyleReader']
   :section.id==='relationship'&&topic==='closeness'
    ?['paidNativeRelationshipPairReader','sourceOwnedNativeRelationshipPairReader']:null;
 if(!spec||!request||!(spec[0] in request))return false;
 const eq=require('node:util').isDeepStrictEqual;
 const helper=section.id==='relationship'?require('./report-native-relationship-pair'):require('./report-native-domain-readers');
 if(!helper.enabled(request,section.id))throw Error('NATIVE_DOMAIN_CONCRETE_SCOPE');
 const compiled=require('./report-generation-request').compile(request);
 const task=compiled.task?.chapters?.[section.id]?.topics?.[topic];
 const proof=helper.build(request.facts,task,compiled.source,section.id);
 if(!proof||!eq(task?.[spec[1]],proof))throw Error('NATIVE_DOMAIN_CONCRETE_PROOF');
 const refs=usedPaths(section,topic);
 const evidence=topic+': '+proof.sourceRefs.map(ref=>{
  const row=compiled.source[ref];
  if(!row)throw Error('NATIVE_DOMAIN_CONCRETE_SOURCE');
  return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;
 }).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 if(!eq(refs,proof.sourceRefs)||section.bodyTopics.filter(x=>x===topic).length!==1||
    !eq(section.evidence?.filter(x=>typeof x==='string'&&x.startsWith(topic+': ')),[evidence])||
    section.bodyLabels?.[index]!==proof.label||section.body[index]!==proof.text)
  throw Error('NATIVE_DOMAIN_CONCRETE_ROW_DRIFT');
 return true;
}
function edit(section,roles,request){
 const changed=[];
 for(const [i,topic] of (section.bodyTopics||[]).entries()){
  const row=readings[section.id+'.'+topic];
  if(!row||!section.body?.[i])continue;
  const paths=usedPaths(section,topic);
  const keys=paths.map(ref=>ref.replace(/^natal\./,'').replace(/hidden\..+$/,'hidden')+'.'+roles.get(ref));
  if(keys.length!==2||!row[0].every(k=>keys.includes(k)))continue;
  if(isExactNormalReader(section,i,topic,request))continue;
  if(row[1]&&i===0){section.title=row[1];section.keyJudgment=row[2];}
  section.body[i]=row[3];
  changed.push(topic);
 }
 return changed;
}
module.exports={edit};
