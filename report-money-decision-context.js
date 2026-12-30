(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.REPORT_MONEY_DECISION_CONTEXT=factory();
})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
// Local factual calculator. No chart, model, provider, bank, payment or
// checkout input/output; this is an optional preview, not financial advice.
const METHOD = 'fixed-simple-interest-static-debt-locked-savings';
const SOURCE = 'self-reported-factual-inputs-only';
const MAX_WON = 1000000000000;
const fields = Object.freeze([
  'method','comparisonAmountWon','accessibleCashWon','minimumReserveWon','termMonths',
  'debtBalanceWon','debtAnnualBps','savingAnnualBps','savingTaxBps','earlyRepayFeeWon'
]);
const limits = Object.freeze([
  '예금과 대출의 연 이율이 비교 기간 동안 고정되어 있고 단리로 계산된다는 가정입니다.',
  '대출 잔액에서 비교 금액만큼을 지금 상환하며, 그 금액이 남은 기간에 걸쳐 그대로 이자를 발생시킨다고 가정합니다. 분할 상환, 복리, 변동금리, 중도 해지나 대출 상환 일정은 반영하지 않습니다.',
  '예금 이자에 입력한 세율이 적용되며, 상환 수수료는 입력한 실제 예상 금액 한 번만 반영합니다. 다른 세금·비용·이자 수취 시점 및 위험은 비교하지 않습니다.',
  '예금 원금은 비교 기간에 사용할 수 없다고 가정하고 즉시 사용 가능한 금액에서 제외합니다. 상환한 원금과 상환 수수료도 제외합니다.',
  '원 단위에 반올림한 예상 금액입니다. 세금 표시값은 세전 예상 이자와 세후 예상 이자의 표시값 차이입니다. 실제 계약 조건과 금액이 다를 수 있습니다.',
  '이 계산은 직접 입력한 가정에만 따릅니다. 사주·성격 유형에 기반한 예측이나 어느 선택을 해야 한다는 권고가 아닙니다.'
]);
function unavailable() {
  return {status:'unavailable',source:SOURCE,astrologyInterpretation:false,editorialApproved:false,saleApproved:false,
    reason:'비교할 수 있는 고정금리·단리 조건과 모든 입력 금액을 확인해 주세요. 입력하지 않은 값은 추정하지 않습니다.'};
}
function readExact(x) {
  if (!x || typeof x !== 'object' || ![Object.prototype,null].includes(Object.getPrototypeOf(x))) return null;
  const keys=Reflect.ownKeys(x);
  if(keys.length!==fields.length || keys.some(k=>!fields.includes(k)))return null;
  const data={};
  for(const name of fields){
    const d=Object.getOwnPropertyDescriptor(x,name);
    if(!d || !Object.hasOwn(d,'value') || !d.enumerable)return null;
    data[name]=d.value;
  }
  if(data.method!==METHOD)return null;
  for (const key of fields.slice(1)) {
    const n=data[key];
    if(!Number.isSafeInteger(n)||n<0)return null;
    const max=key==='termMonths'?60:key.endsWith('Bps')?10000:MAX_WON;
    if(n>max)return null;
  }
  if(data.termMonths===0||data.comparisonAmountWon===0||data.comparisonAmountWon>data.debtBalanceWon||
     data.comparisonAmountWon>data.accessibleCashWon||
     data.earlyRepayFeeWon>data.accessibleCashWon-data.comparisonAmountWon)return null;
  return data;
}
const roundWon=(num,den)=>Number((num+den/2n)/den);
const k=n=>n.toLocaleString('ko-KR')+'원';
function previewMoneyDecision(raw) {
  let input;
  try { input=readExact(raw); } catch { return unavailable(); }
  if(!input)return unavailable();
  const p=BigInt(input.comparisonAmountWon),months=BigInt(input.termMonths);
  const den=120000n;
  const savingGrossNumer=p*months*BigInt(input.savingAnnualBps);
  const savingGross=roundWon(savingGrossNumer,den);
  const savingNet=roundWon(savingGrossNumer*(10000n-BigInt(input.savingTaxBps)),den*10000n);
  const avoided=roundWon(p*months*BigInt(input.debtAnnualBps),den);
  const repayNet=avoided-input.earlyRepayFeeWon;
  const delta=repayNet-savingNet;
  const savingsReserve=input.accessibleCashWon-input.comparisonAmountWon;
  const repayReserve=savingsReserve-input.earlyRepayFeeWon;
  const savingShortfall=Math.max(0,input.minimumReserveWon-savingsReserve);
  const repayShortfall=Math.max(0,input.minimumReserveWon-repayReserve);
  const higher=delta>0?'repayment':delta<0?'savings':'tie';
  return {
    status:'estimate', source:SOURCE, astrologyInterpretation:false, editorialApproved:false,saleApproved:false,
    inputs:input,
    savings:{grossInterestWon:savingGross,interestTaxWon:savingGross-savingNet,netInterestWon:savingNet,
      accessibleReserveWon:savingsReserve,reserveFloorMet:savingShortfall===0,reserveShortfallWon:savingShortfall},
    repayment:{interestAvoidedWon:avoided,earlyRepayFeeWon:input.earlyRepayFeeWon,netBenefitWon:repayNet,
      accessibleReserveWon:repayReserve,reserveFloorMet:repayShortfall===0,reserveShortfallWon:repayShortfall},
    comparison:{repaymentMinusSavingsWon:delta,higherEstimatedBenefit:higher},
    readable:{
      title:'직접 입력한 금액으로 두 선택 비교',
      scope:'사주 풀이와 별개로, 직접 입력한 조건에 따른 단순 계산입니다.',
      summary:'같은 '+k(input.comparisonAmountWon)+'을 '+input.termMonths+'개월 동안 비교하면 예금의 세후 예상 이자는 '+k(savingNet)+', 상환으로 줄이는 이자에서 수수료를 뺀 예상 금액은 '+k(repayNet)+'입니다. '+(higher==='tie'?'원 단위 예상 금액은 같습니다.':(higher==='repayment'?'상환':'예금')+' 쪽 금액이 '+k(Math.abs(delta))+' 더 큽니다.'),
      reserve:'지금 바로 쓸 수 있는 금액은 예금 시 '+k(savingsReserve)+', 상환 시 '+k(repayReserve)+'입니다. 직접 정한 최소 필요 금액 '+k(input.minimumReserveWon)+'과 비교하면, 예금은 '+(savingShortfall?k(savingShortfall)+' 부족':'충족')+', 상환은 '+(repayShortfall?k(repayShortfall)+' 부족':'충족')+'입니다.'
    },
    limitations:[...limits]
  };
}
return {previewMoneyDecision};
});
