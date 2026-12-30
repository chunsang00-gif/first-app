'use strict';
// Ordinary source-owned reader; independently derived canonical birth-month
// category and explicitly entered MBTI only. No additional paid topic.
const eq=require('node:util').isDeepStrictEqual;
const draft=require('./report-native-mbti-comparison-copy.json'),copy=require('./report-native-mbti-reader-copy');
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
 const literal=copy.comparisonFor(type,role);
 if(!literal||literal.label!==f.label||!literal.text.includes(f.meaning)||!literal.text.includes(f.question))throw Error('NATIVE_MBTI_SHARED_COPY_DRIFT');
 return Object.freeze({kind:'verified-native-mbti-comparison-reader-v1',sourceRefs:REFS.slice(),inputType:type,monthStem:month.stem,monthRole:role,
  ...literal,additionalPaidTopic:false,actualBehaviorObserved:false,sajuAgreementVerified:false});
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const c=require('./report-generation-request').compile(p);
 return !!build(p.facts,c.task?.chapters?.mbti_contradiction?.topics?.agreement,c.source);
}
module.exports={enabled,qualify,build};
