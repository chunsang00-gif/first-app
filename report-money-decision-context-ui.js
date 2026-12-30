(function(root){
'use strict';
const doc=root.document,g=id=>doc.getElementById(id);
const fields=['comparisonAmountWon','accessibleCashWon','minimumReserveWon','termMonths','debtBalanceWon','debtAnnualBps','savingAnnualBps','savingTaxBps','earlyRepayFeeWon'];
const toggle=g('moneyDecisionToggle'),panel=g('moneyDecisionPanel'),confirm=g('moneyDecisionConfirm'),result=g('moneyDecisionResult'),status=g('moneyDecisionStatus');
if(!toggle||!panel||!confirm||!result||!status)return;
const clearResult=message=>{result.hidden=true;result.textContent='';status.textContent=message};
const initial='모든 조건을 입력하고 확인란을 선택해 주세요.';
function clear(){
 for(const id of fields){const input=g('money-'+id);input.value='';input.setAttribute('aria-invalid','false')}
 confirm.checked=false;clearResult(initial);
}
function reset(){
 clear();panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='비교 도구 열기';
}
function parse(raw,rate){
 if(rate){if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(raw))return null;const [whole,frac='']=raw.split('.');return Number(whole)*100+Number(frac.padEnd(2,'0'))}
 if(!/^\d{1,13}$/.test(raw))return null;return Number(raw)
}
function render(){
 if(panel.hidden)return;
 const data={method:'fixed-simple-interest-static-debt-locked-savings'};let incomplete=false,invalid=false;
 for(const id of fields){
  const el=g('money-'+id),raw=el.value.trim(),n=parse(raw,id.endsWith('Bps'));
  incomplete ||= raw==='';invalid ||= raw!==''&&n===null;
  el.setAttribute('aria-invalid',String(raw!==''&&n===null));data[id]=n;
 }
 if(invalid)return clearResult('입력 형식이 올바르지 않습니다. 숫자를 확인해 주세요.');
 if(incomplete||!confirm.checked)return clearResult(initial);
 const r=root.REPORT_MONEY_DECISION_CONTEXT.previewMoneyDecision(data);
 if(r.status!=='estimate')return clearResult(r.reason);
 clearResult('입력 조건의 단순 비교 결과입니다.');
 result.textContent=[r.readable.summary,r.readable.reserve,'계산의 한계',...r.limitations].join('\n\n');
 result.hidden=false;
}
toggle.addEventListener('click',()=>{
 if(!panel.hidden){reset();return}
 clear();panel.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.textContent='비교 도구 닫기';
});
g('moneyDecisionCalculate').addEventListener('click',render);
g('moneyDecisionClear').addEventListener('click',clear);
for(const id of fields)g('money-'+id).addEventListener('input',()=>clearResult('입력값이 변경되었습니다. 다시 비교해 주세요.'));
confirm.addEventListener('change',()=>clearResult('확인 조건이 변경되었습니다. 다시 비교해 주세요.'));
const profileIds=new Set(['birthYear','birthMonth','birthDay','birth','time','unknownTime','leapMonth','city','birthCountry','name','mbti','readerDecision','currentWork','targetSkill']);
for(const event of ['input','change'])doc.addEventListener(event,e=>{if(profileIds.has(e.target?.id))reset()});
doc.addEventListener('click',e=>{if(e.target?.closest?.('[data-choice] .chip'))reset()});
root.addEventListener('pagehide',reset);root.addEventListener('pageshow',reset);
root.REPORT_MONEY_DECISION_UI={reset};
reset();
})(globalThis);
