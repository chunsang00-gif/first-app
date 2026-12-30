'use strict';
// Optional customer-reported plan. Browser/Node share exact input validation.
// This is separate from natal evidence and does not enable a paid topic.
(function(root){
 const FIELDS=Object.freeze(['project','targetDate','oneTimeCostWon','monthlyCostWon','months','budgetCapWon']);
 const PROJECTS=Object.freeze({'home-organization':'집 정리 계획','photo-album':'사진 앨범 만들기','hobby-project':'취미 작품 완성','learning-project':'개인 학습 결과물 정리','family-event-preparation':'가족 행사 준비','other-personal-project':'그 밖의 개인 계획 완성'});
 // Label explicitly Gregorian 2027 while also wholly within verified Korean
 // annual seasonal context. Feb 4 boundary date is excluded (partial day).
 const MIN_DATE='2027-02-05',MAX_DATE='2027-12-31',MAX_WON=100000000;
 const DISCLAIMER='직접 입력한 계획과 비용의 산술 비교입니다. 실제 청구액, 별도 지출, 수입, 계획 달성 여부를 사주가 확인하거나 예측한 것이 아닙니다.';
 const invalid=code=>({status:'invalid',valid:false,code});
 function exactDate(value){
  if(typeof value!=='string'||!/^2027-\d{2}-\d{2}$/.test(value)||value<MIN_DATE||value>MAX_DATE)return false;
  const [y,m,d]=value.split('-').map(Number),date=new Date(Date.UTC(y,m-1,d));
  return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d;
 }
 function inspect(input){
  // Explicit null, empty object and undefined-own fields are NOT absent.
  if(input===undefined)return {status:'not-provided',valid:true};
  try{
   if(!input||typeof input!=='object'||Array.isArray(input)||
      Object.getPrototypeOf(input)!==Object.prototype||Reflect.ownKeys(input).length!==FIELDS.length)
    return invalid('ANNUAL_PERSONAL_PLAN_FORMAT');
   const data={};
   for(const key of FIELDS){
    const d=Object.getOwnPropertyDescriptor(input,key);
    if(!d?.enumerable||!Object.hasOwn(d,'value'))return invalid('ANNUAL_PERSONAL_PLAN_FORMAT');
    data[key]=d.value;
   }
   if(typeof data.project!=='string'||!Object.hasOwn(PROJECTS,data.project)||!exactDate(data.targetDate))
    return invalid('ANNUAL_PERSONAL_PLAN_PROJECT_DATE');
   for(const key of ['oneTimeCostWon','monthlyCostWon','budgetCapWon'])
    if(!Number.isSafeInteger(data[key])||Object.is(data[key],-0)||data[key]<0||data[key]>MAX_WON)
     return invalid('ANNUAL_PERSONAL_PLAN_COST');
   if(data.budgetCapWon===0||data.oneTimeCostWon===0&&data.monthlyCostWon===0||
      !Number.isSafeInteger(data.months)||data.months<1||data.months>12)
    return invalid('ANNUAL_PERSONAL_PLAN_COST');
   return {status:'ready',valid:true,data:Object.freeze(data)};
  }catch{return invalid('ANNUAL_PERSONAL_PLAN_FORMAT');}
 }
 function checked(input){
  const state=inspect(input);if(!state.valid)throw Error(state.code);
  return state.status==='ready'?state.data:undefined;
 }
 // Optional property-level wrapper for normal request/receipt validation.
 // Explicit own undefined is not possible in JSON; reject in direct JS too.
 function fromInput(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('ANNUAL_PERSONAL_PLAN_INPUT');
  const desc=Object.getOwnPropertyDescriptor(input,'annualPersonalPlan');
  if(!desc){if('annualPersonalPlan' in input)throw Error('ANNUAL_PERSONAL_PLAN_INHERITED');return undefined;}
  if(!desc.enumerable||!Object.hasOwn(desc,'value')||desc.value===undefined)throw Error('ANNUAL_PERSONAL_PLAN_FORMAT');
  return checked(desc.value);
 }
 function readerTask(input){
  const data=checked(input);if(!data)return undefined;
  const total=data.oneTimeCostWon+data.monthlyCostWon*data.months;
  return Object.freeze({kind:'buyer-self-reported-annual-personal-plan-v1',context:data,projectLabel:PROJECTS[data.project],
   arithmetic:Object.freeze({estimatedTotalWon:total,capMinusEstimatedTotalWon:data.budgetCapWon-total}),
   calculatedNatalFact:false,observedOutcome:false,actualExpenseVerified:false,independentPaidValueApproved:false,
   interpretationLimits:DISCLAIMER});
 }
 const api=Object.freeze({FIELDS,PROJECTS,MIN_DATE,MAX_DATE,MAX_WON,DISCLAIMER,inspect,checked,fromInput,readerTask});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root?.document)root.REPORT_ANNUAL_PERSONAL_PLAN=api;
})(typeof window!=='undefined'?window:null);
