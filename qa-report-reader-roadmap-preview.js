'use strict';
// Development-only adapter around the actual report renderer. This module is
// never loaded by normal browser entry points and receives no URL/state data.
const {previewMoneyDecision}=require('./qa-money-decision-context-v1');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>n.toLocaleString('ko-KR')+'원';
const criteria=new Set(['minimum-repayment-advantage-won','minimum-savings-advantage-won','minimum-accessible-reserve-won']);
function exactData(raw,keys){
 if(!raw||typeof raw!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(raw)))return null;
 if(Reflect.ownKeys(raw).length!==keys.length)return null;
 const result={};
 for(const key of keys){const d=Object.getOwnPropertyDescriptor(raw,key);if(!d||!Object.hasOwn(d,'value')||!d.enumerable)return null;result[key]=d.value;}
 return result;
}
function reviewInput(raw){
 const data=exactData(raw,['date','criterion','thresholdWon']);
 if(!data||typeof data.date!=='string'||!/^2027-\d{2}-\d{2}$/.test(data.date)||!criteria.has(data.criterion)||
    !Number.isSafeInteger(data.thresholdWon)||data.thresholdWon<0||data.thresholdWon>1000000000000)return null;
 const timestamp=Date.parse(data.date+'T00:00:00.000Z');
 if(!Number.isFinite(timestamp)||new Date(timestamp).toISOString().slice(0,10)!==data.date)return null;
 return data;
}
function buildPreview(options){
 try {
  const opt=exactData(options,['enableReaderRoadmapPreview','moneyDecisionContext','review']);
  if(!opt||opt.enableReaderRoadmapPreview!==true)return '';
  const review=reviewInput(opt.review);
  if(!review)return '';
  const model=previewMoneyDecision(opt.moneyDecisionContext);
  if(model.status!=='estimate')return '';
  const [year,month,day]=review.date.split('-').map(Number);
  const date=year+'년 '+month+'월 '+day+'일';
  const threshold=won(review.thresholdWon), qualifies=n=>{const margin=n-review.thresholdWon;return margin===0?'기준과 같음':won(Math.abs(margin))+(margin>0?' 기준 초과':' 부족');};
  let condition,current,refresh;
  if(review.criterion==='minimum-accessible-reserve-won'){
   condition='예금 또는 상환 후 바로 쓸 수 있는 돈이 '+threshold+' 이상인지 확인';
   current='예금 후 '+won(model.savings.accessibleReserveWon)+' ('+qualifies(model.savings.accessibleReserveWon)+'), 상환 후 '+won(model.repayment.accessibleReserveWon)+' ('+qualifies(model.repayment.accessibleReserveWon)+')입니다.';
   refresh='그날 실제로 바로 쓸 수 있는 돈, 비교 금액과 상환 수수료를 다시 입력해 두 선택을 각각 확인해 보세요.';
  } else {
   const repay=review.criterion==='minimum-repayment-advantage-won';
   const first=repay?'상환':'예금',second=repay?'예금':'상환';
   const delta=model.comparison.repaymentMinusSavingsWon*(repay?1:-1);
   condition=first+'의 예상 금액이 '+second+'보다 '+threshold+' 이상 큰지 확인';
   current=first+' 예상 금액에서 '+second+' 예상 금액을 빼면 '+won(delta)+' ('+qualifies(delta)+')입니다.';
   refresh='그날 실제로 적용되는 예금 이율과 세율, 대출 이율 및 중도 상환 수수료를 다시 입력해 같은 기간과 금액을 비교해 보세요.';
  }
  return '<aside class="reader-roadmap-preview" data-share-exclude aria-label="개발용 개인 계획 미리보기">'+
   '<h3>내 선택 비교와 다시 확인할 계획</h3><p>개발용 미리보기 · 직접 입력한 사실과 조건에 따른 계산이며 사주 풀이, 2027년 운세의 결론 또는 별도 유료 풀이가 아닙니다. 보고서 원문에는 포함되지 않습니다. 목돈을 한 번 넣는 예금만 비교하며, 매달 넣는 적금은 계산 대상이 아닙니다.</p>'+
   '<h4>지금 비교한 두 선택</h4><p>'+esc(model.readable.summary)+'</p><p>'+esc(model.readable.reserve)+'</p>'+
   '<h4>내가 정한 다시 확인할 날과 기준</h4><p>다시 확인할 날: '+esc(date)+'</p><p>내 확인 기준: '+esc(condition)+'</p>'+
   '<p>현재 입력한 가정으로 계산하면 '+esc(current)+'</p><p>'+esc(refresh)+'</p>'+
   '<p>입력한 날짜는 스스로 고른 확인 시점이지 사주가 예측한 날이 아닙니다. 날짜에 실제로 어떻게 될지 예측하지 않으며 알림을 등록하거나 어떤 선택을 권하지 않습니다.</p>'+
   '<details><summary>계산의 가정과 한계</summary><ul>'+model.limitations.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details></aside>';
 } catch {return '';}
}
function renderReaderRoadmapPreview(renderer,report,target,options){
 const gate=renderer.render(report,target);
 if(gate?.pass!==true||gate.structuralPass===false)return gate;
 // Actual renderer may withhold a report when the delivery contract is invalid.
 if((report?.meta?.versions?.deliveryContract!==undefined||report?.meta?.deliveryContract!==undefined)&&gate.scopeVerification!=='verified-delivery-contract')return gate;
 const html=buildPreview(options);
 if(!html)return gate;
 const section=target.querySelector('#detail-money');
 if(section&&typeof section.insertAdjacentHTML==='function')section.insertAdjacentHTML('beforeend',html);
 return gate;
}
module.exports={renderReaderRoadmapPreview};
