'use strict';
// Ordinary source-owned reader; independently derived canonical birth-month
// category and explicitly entered MBTI only. No additional paid topic.
const eq=require('node:util').isDeepStrictEqual;
const draft=require('./report-native-mbti-comparison-copy.json');
const FLAG='paidNativeMbtiComparisonReader',KEY='sourceOwnedNativeMbtiComparisonReader',REFS=['person.mbti','natal.month.stem'];
function scope(p){
 return p?.stage==='body'&&(Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&
 eq(p.requestedSections,['mbti_contradiction'])&&Object.hasOwn(p,'paidNativeMbtiDimensions')&&p.paidNativeMbtiDimensions===true&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))&&
 !['paidNativeBuyerSpending','paidNativeBuyerSynthesis','paidNativeAnnualChangeReader','paidNativeEarningReader','paidNativeWorkstyleReader'].some(k=>k in p)&&
 !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&
 !!p.facts?.calculationInput&&require('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_MBTI_COMPARISON_SCOPE_UNVERIFIED');
 return true;
}
function build(packet,task,source){
 const type=packet?.person?.mbti;
 if(!packet?.calculationInput||packet.calculationInput.mbti!==type||!/^[EI][SN][TF][JP]$/.test(type||'')||
    !require('./report-calculation-integrity').verify(packet).pass||task?.mode!=='use-primary'||task.sourcePath!=='person.mbti')return null;
 const month=require('./report-fact-bindings').build(packet).find(row=>row.id==='natal.month.stem');
 const mbti=require('./report-analysis-guidance').forRequest([],type).mbtiReference;
 const role=month?.tenGod,f=draft[role];
 if(!f||!eq(source?.[REFS[0]],mbti)||!eq(source?.[REFS[1]],month)||month.observedBehavior!==false)return null;
 const citable=[{id:'person.mbti',inputType:type,interpretationScope:'self-reported-preference-only'},
  {id:month.id,position:month.position,layer:month.layer,stem:month.stem,tenGod:month.tenGod,traditionalMeaning:month.traditionalMeaning}];
 if(!eq(task.citableFacts?.filter(row=>REFS.includes(row.id)),citable)||
    !eq(task.mbtiFocus?.preferences,mbti.preferences.filter(row=>[type[1],type[2]].includes(row.code)))||
    task.mbtiFocus?.sourceRef!=='person.mbti'||task.mbtiFocus?.verdict!=='not-computed'||task.mbtiFocus?.sharedBehavior!=='unobserved'||task.mbtiFocus?.sajuRelation!=='traditional-interpretation-only'||
    task.allowedSourceRefs!==null)return null;
 // Do not replace the original three-source integrated reading.
 const hidden=require('./report-chart-contrast').build(packet)?.monthTenGodContext?.monthMainHidden;
 if(type==='ISFP'&&role==='정인'&&hidden?.tenGod==='정재')return null;
 const scenes={
 SF:'입력하신 '+type+'의 S와 F는 구체적인 사실과 사람에게 미칠 영향을 먼저 살피는 선호를 뜻합니다. 행사에서 실제로 맡을 일이 무엇인지 살펴본 뒤 가족이나 함께 준비하는 사람이 받을 부담도 생각해 볼 수 있겠지요.',
 ST:'입력하신 '+type+'의 S와 T는 구체적인 사실과 일관된 기준을 먼저 살피는 선호를 뜻합니다. 행사 준비에 필요한 시간과 비용을 살피고, 다른 참가자와 같은 참여 조건인지 비교해 볼 수 있겠지요.',
 NF:'입력하신 '+type+'의 N과 F는 정보 사이의 연결과 사람에게 미칠 영향을 먼저 살피는 선호를 뜻합니다. 행사에서 새로 해 볼 만한 활동을 떠올려 보고, 그것이 참가자에게 어떤 도움이 될지도 생각해 볼 수 있겠지요.',
 NT:'입력하신 '+type+'의 N과 T는 정보 사이의 연결과 일관된 기준을 먼저 살피는 선호를 뜻합니다. 행사에서 새로 해 볼 만한 활동을 생각한 뒤, 여러 활동 중 어떤 것을 택할지 같은 기준으로 비교해 볼 수 있겠지요.'
 };
 const limit='사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다.';
 return Object.freeze({kind:'verified-native-mbti-comparison-reader-v1',sourceRefs:REFS.slice(),inputType:type,monthStem:month.stem,monthRole:role,
  label:f.label,text:['지인이 주말 행사 준비를 같이하자고 했다고 해 볼까요. '+scenes[type.slice(1,3)],'태어난 달의 전통 사주 풀이에서는 '+f.meaning+'에 주목합니다. '+f.question,limit].join('\n\n'),
  interpretation:'직접 입력한 정보·판단 선호와 태어난 달의 전통 분류 '+role+' ('+f.meaning+')는 서로 별개의 해석입니다.',
  condition:'가정한 행사 준비에서 참여 조건과 별도로 확인할 준비 사항을 살피는 경우입니다.',limit,
  additionalPaidTopic:false,actualBehaviorObserved:false,sajuAgreementVerified:false});
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const c=require('./report-generation-request').compile(p);
 return !!build(p.facts,c.task?.chapters?.mbti_contradiction?.topics?.agreement,c.source);
}
module.exports={enabled,qualify,build};
