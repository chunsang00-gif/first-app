(function(root){
'use strict';
const doc=root.document,g=id=>doc.getElementById(id);
const fields=['comparisonAmountWon','accessibleCashWon','minimumReserveWon','termMonths','debtBalanceWon','debtAnnualBps','savingAnnualBps','savingTaxBps','earlyRepayFeeWon'];
const toggle=g('moneyDecisionToggle'),panel=g('moneyDecisionPanel'),confirm=g('moneyDecisionConfirm'),result=g('moneyDecisionResult'),status=g('moneyDecisionStatus'),method=g('moneyDecisionMethod'),fieldGroup=g('moneyDecisionFields');
if(!toggle||!panel||!confirm||!result||!status||!method||!fieldGroup)return;
const component=g('moneyDecisionComponent'),home=g('moneyDecisionHome'),dialog=g('moneyDecisionDialog'),host=g('moneyDecisionReportHost'),close=g('moneyDecisionClose');
const clearResult=message=>{result.hidden=true;result.textContent='';status.textContent=message};
const initial='모든 조건을 입력하고 확인란을 선택해 주세요.';
const choose='실제 계약 조건이 모두 해당하는지 먼저 선택해 주세요.';
const unavailable='이 도구로는 비교할 수 없습니다. 금융기관에서 같은 금액과 기간의 실제 세후 이자(적금·예금 중도 해지 시 해지 이자 포함), 상환으로 줄어드는 대출 이자와 수수료, 각 선택 후 바로 쓸 수 있는 돈을 확인해 주세요.';
let reportTrigger=null,registeredTrigger=null;
function clearNumbers(){
 for(const id of fields){const input=g('money-'+id);input.value='';input.setAttribute('aria-invalid','false')}
 confirm.checked=false;
}
function selected(){
 clearNumbers();fieldGroup.hidden=method.value!=='fixed-simple';
 clearResult(method.value==='fixed-simple'?initial:method.value?unavailable:choose);
}
function clear(){
 method.value='';selected();
}
function reset(){
 const opener=reportTrigger;reportTrigger=null;
 clear();panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='비교 도구 열기';
 if(dialog?.open)dialog.close();
 if(component&&home&&component.parentNode!==home)home.appendChild(component);
 if(opener?.isConnected)opener.focus?.();
}
function openPanel(){
 clear();panel.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.textContent='비교 도구 닫기';
}
function openReport(trigger){
 const body=g('reportBody');
 if(!dialog||!component||!home||!host||typeof dialog.showModal!=='function'||
    !trigger||trigger!==registeredTrigger||trigger.id!=='openReportMoneyDecision'||!body?.contains(trigger)||
    !body.closest('.screen')?.classList.contains('active'))return false;
 reset();
 reportTrigger=trigger;host.appendChild(component);openPanel();
 try{dialog.showModal();close?.focus();return true}catch{reset();return false}
}
function unmountReport(){registeredTrigger=null;reset();}
function mountReport(trigger,report){
 unmountReport();
 const body=g('reportBody');
 if(!trigger||trigger.id!=='openReportMoneyDecision'||!body?.contains(trigger)||
    body.querySelector('#openReportMoneyDecision')!==trigger||!trigger.closest('.report-question-guide'))return;
 const gate=root.REPORT_VALIDATOR?.validate?.(report),link=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered?.(report)?.related;
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1'||
    !['적금을 유지할지 대출을 상환할지 고민입니다.','대출을 상환할지 적금을 유지할지 고민입니다.'].includes(report.meta.readerDecision)||
    link?.chapterId!=='money'||link.topicId!=='spending')return;
 registeredTrigger=trigger;trigger.addEventListener('click',()=>openReport(trigger));
}
function parse(raw,rate){
 if(rate){if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(raw))return null;const [whole,frac='']=raw.split('.');return Number(whole)*100+Number(frac.padEnd(2,'0'))}
 if(!/^\d{1,13}$/.test(raw))return null;return Number(raw)
}
function render(){
 if(panel.hidden)return;
 if(method.value!=='fixed-simple')return clearResult(method.value?unavailable:choose);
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
 openPanel();
});
method.addEventListener('change',selected);
g('moneyDecisionCalculate').addEventListener('click',render);
g('moneyDecisionClear').addEventListener('click',clear);
for(const id of fields)g('money-'+id).addEventListener('input',()=>clearResult('입력값이 변경되었습니다. 다시 비교해 주세요.'));
confirm.addEventListener('change',()=>clearResult('확인 조건이 변경되었습니다. 다시 비교해 주세요.'));
close?.addEventListener('click',reset);
dialog?.addEventListener('cancel',e=>{e.preventDefault();reset()});
dialog?.addEventListener('close',()=>{if(!dialog.open&&reportTrigger)reset()});
const reportBody=g('reportBody');
if(reportBody&&typeof root.MutationObserver==='function'){
 new root.MutationObserver(()=>{if(registeredTrigger&&!reportBody.contains(registeredTrigger))unmountReport()}).observe(reportBody,{childList:true,subtree:true});
 const screen=reportBody.closest('.screen');
 if(screen)new root.MutationObserver(()=>{if(registeredTrigger&&!screen.classList.contains('active'))unmountReport()}).observe(screen,{attributes:true,attributeFilter:['class']});
}
const profileIds=new Set(['birthYear','birthMonth','birthDay','birth','time','unknownTime','leapMonth','city','birthCountry','name','mbti','readerDecision','currentWork','targetSkill']);
for(const event of ['input','change'])doc.addEventListener(event,e=>{if(profileIds.has(e.target?.id))unmountReport()});
doc.addEventListener('click',e=>{if(e.target?.closest?.('[data-choice] .chip'))unmountReport()});
for(const event of ['pagehide','pageshow','popstate','hashchange'])root.addEventListener(event,reset);
root.REPORT_MONEY_DECISION_UI={reset,mountReport,unmountReport};
reset();
})(globalThis);
