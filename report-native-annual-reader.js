'use strict';
// Ordinary future source-owned annual authoring, preserving original annual
// and fallback source contracts and never replacing archived report text.
const eq=require('node:util').isDeepStrictEqual;
const H=require('./report-annual-change-reader-v2'),draft=require('./report-native-annual-reader-copy.json');
const FLAG='paidNativeAnnualChangeReader';
function scope(p){
 return p?.stage==='body'&&(Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&
 (eq(p.requestedSections,['year_2027'])||
  (eq(p.requestedSections,['year_2027','year_2027_money'])&&Object.hasOwn(p,'paidNativeAnnualDomainReader')&&p.paidNativeAnnualDomainReader===true))&&p.paidAnnualNatalRepeat===true&&
 !('paidNativeAnnualDomainReader'in p&&(!Object.hasOwn(p,'paidNativeAnnualDomainReader')||p.paidNativeAnnualDomainReader!==true||!eq(p.requestedSections,['year_2027','year_2027_money'])))&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))&&
 !['paidNativeBuyerSpending','paidNativeBuyerSynthesis','paidNativeMbtiDimensions','paidNativeEarningReader','paidNativeWorkstyleReader'].some(k=>k in p)&&
 !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&
 !!p.facts?.calculationInput&&require('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_ANNUAL_READER_SCOPE_UNVERIFIED');
 return true;
}
function build(packet,task,source){
 const proof=H.build(packet,task,source);if(!proof)return null;
 const copy=draft[proof.annualGod];if(!copy)throw Error('NATIVE_ANNUAL_READER_ROLE_DRIFT');
 const intro=copy.opening+(proof.exactNatalRepeatRefs.length?' 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.':'');
 const season=proof.verifiedKstSeason?'사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다.':'사주에서 2027년은 입춘부터 이듬해 입춘 직전까지를 뜻합니다.';
 const text=require('./report-native-annual-overview-context').copyFor(proof)||[intro,copy.scene,season+' 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.'].join('\n\n');
 // The evidence stores the actual canonical annual role explicitly; the
 // customer-facing body stays jargon-free. Never invent an element.
 return Object.freeze({...proof,kind:'verified-native-annual-change-reader-v1',label:copy.label,text,
  interpretation:'2027년의 전통 분류 '+proof.annualGod+': '+copy.meaning+(proof.exactNatalRepeatRefs.length?' (출생 시 같은 글자와 분류가 반복됨)':'')+'.'});
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const canonical=require('./report-generation-request').compile(p);
 const task=canonical.task?.chapters?.year_2027?.topics?.change;
 return !!(task?.sourceOwnedAnnualIntegratedScope&&build(p.facts,task,canonical.source));
}
module.exports={enabled,qualify,build};
