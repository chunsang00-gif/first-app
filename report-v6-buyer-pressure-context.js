'use strict';
// Factual timing comparison from explicitly entered conditions. The actual
// canonical chart question determines applicability, never the arithmetic.
// Local editorial preview only: not a paid topic or proof of consent.
const {QUESTION}=require('./report-paid-pressure-choice-conditions');
const minuteFields=['committedWorkRemainingMinutes','requestedWorkMinutes','availableBeforeOriginalDeadlineMinutes','additionalAvailableIfRevisedMinutes'];
const statuses={
 revisedDeadlineApproval:['confirmed','declined','unknown'],
 requestResponsibility:['within','outside','unknown'],
 refusalAgreement:['confirmed','declined','unknown'],
 handover:['confirmed','not-required-confirmed','not-confirmed','unknown']
};
const keys=[...minuteFields,...Object.keys(statuses)];
function checked(context){
 if(!context||typeof context!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(context)))return false;
 if(Reflect.ownKeys(context).length!==keys.length)return false;
 for(const key of keys){
  const descriptor=Object.getOwnPropertyDescriptor(context,key);
  if(!descriptor||!descriptor.enumerable||!Object.hasOwn(descriptor,'value'))return false;
  const v=descriptor.value;
  if(minuteFields.includes(key)){
   if(v!==null&&(!Number.isSafeInteger(v)||v<0||v>10080))return false;
  }else if(!statuses[key].includes(v))return false;
 }
 return true;
}
const duration=n=>n===0?'0분':[Math.floor(n/60)?Math.floor(n/60)+'시간':'',n%60?n%60+'분':''].filter(Boolean).join(' ');
const sum=(a,b)=>a===null||b===null?null:a+b;
function difference(required,available){
 if(required===null||available===null)return '아직 시간이 얼마나 남거나 부족한지 알 수 없습니다.';
 if(required===available)return '입력한 작업 시간과 쓸 수 있는 시간이 딱 맞습니다.';
 return available>required?'계산상 '+duration(available-required)+' 남습니다.':'계산상 '+duration(required-available)+' 부족합니다.';
}
const confirmed={
 confirmed:'마감 변경 승인을 받았다고 입력하셨습니다. 변경한 마감까지 쓸 수 있는 시간으로 계산했습니다.',
 declined:'마감 변경 승인을 받지 못했다고 입력하셨습니다. 따라서 아래 시간은 마감이 바뀐다고 가정한 계산일 뿐입니다.',
 unknown:'마감 변경 승인을 받았는지는 아직 확인되지 않았습니다. 따라서 아래 시간은 마감이 바뀐다고 가정한 계산일 뿐입니다.'
};
const responsibility={
 within:'새 요청은 맡은 책임 범위 안에 있다고 입력하셨습니다.',
 outside:'새 요청은 맡은 책임 범위 밖이라고 입력하셨습니다.',
 unknown:'새 요청이 맡은 책임 범위에 들어가는지는 아직 확인되지 않았습니다.'
};
const agreement={
 confirmed:'새 요청을 맡지 않기로 합의했다고 입력하셨습니다.',
 declined:'새 요청을 맡지 않기로 합의하지 못했다고 입력하셨습니다. 아래 계산은 업무를 실제로 맡지 않아도 된다는 뜻은 아닙니다.',
 unknown:'새 요청을 맡지 않아도 되는지 아직 합의가 확인되지 않았습니다. 아래 계산은 업무를 실제로 맡지 않아도 된다는 뜻은 아닙니다.'
};
const handover={
 confirmed:'업무 인계를 확인했다고 입력하셨습니다.',
 'not-required-confirmed':'업무 인계가 필요하지 않다고 확인하셨습니다.',
 'not-confirmed':'업무 인계를 확인하지 못했다고 입력하셨습니다.',
 unknown:'업무 인계 조건은 아직 확인되지 않았습니다.'
};
function build(packet,context){
 if(packet?.status!=='ready'||packet?.person?.readerDecision!==QUESTION||packet?.calculationInput?.readerDecision!==QUESTION||!checked(context))return null;
 const {
  committedWorkRemainingMinutes:committed,requestedWorkMinutes:requested,
  availableBeforeOriginalDeadlineMinutes:original,additionalAvailableIfRevisedMinutes:additional,
  revisedDeadlineApproval,requestResponsibility,refusalAgreement,handover:handoverState
 }=context;
 const total=sum(committed,requested),revised=sum(original,additional);
 const requiredText=total!==null?
  '기존 업무를 마치는 데 '+duration(committed)+', 새 요청에 '+duration(requested)+'이 필요하므로 모두 '+duration(total)+'이 필요합니다.':
  (committed===null?'기존 업무를 마치는 데 얼마나 걸릴지는 아직 모릅니다.':'기존 업무를 마치는 데 '+duration(committed)+'이 필요합니다.')+' '+(requested===null?'새 요청에 걸리는 시간은 아직 모릅니다.':'새 요청에는 '+duration(requested)+'이 필요합니다.')+' 전체 작업 시간은 아직 알 수 없습니다.';
 const roleText=requestResponsibility==='unknown'&&refusalAgreement==='unknown'&&handoverState==='unknown'?
  '새 요청이 본인의 책임 범위에 들어가는지, 새 요청을 맡지 않아도 되기로 합의했는지, 업무 인계 조건이 마련됐는지 모두 확인되지 않았습니다. 아래 계산은 업무를 실제로 맡지 않아도 된다는 뜻은 아닙니다.':
  responsibility[requestResponsibility]+' '+agreement[refusalAgreement]+' '+handover[handoverState];

 return {
  title:'직접 입력한 업무 조건으로 두 선택 비교 · 사주와 별개',
  sections:[
   {title:'마감 일정 조정',paragraphs:[
    confirmed[revisedDeadlineApproval],
    requiredText,
    (original===null?'원래 마감까지 얼마나 일할 수 있는지는 아직 모릅니다.':'원래 마감까지 '+duration(original)+'을 쓸 수 있습니다.')+' '+(additional===null?'마감이 바뀌면 시간을 얼마나 더 쓸 수 있을지는 아직 모릅니다.':'마감이 바뀌면 '+duration(additional)+'을 더 쓸 수 있다고 하셨습니다.')+' '+(revised===null?'변경된 마감까지 쓸 수 있는 시간은 아직 알 수 없습니다.':(revisedDeadlineApproval==='confirmed'?'변경된 마감까지':'마감이 바뀐다면')+' 모두 '+duration(revised)+'을 쓸 수 있습니다.')+' '+difference(total,revised),
    '입력하신 시간만 비교한 결과입니다. 실제 마감 날짜와 변경 합의는 별도로 확인해야 합니다.'
   ]},
   {title:'업무 요청 거절',paragraphs:[
    roleText,
    '새 요청을 더는 맡지 않게 된다는 가정으로 계산했습니다. '+(committed===null?'기존 업무를 마치는 데 얼마나 걸릴지는 아직 모릅니다.':'기존 업무를 마치는 데 '+duration(committed)+'이 필요합니다.')+' '+(original===null?'원래 마감까지 얼마나 일할 수 있는지는 아직 모릅니다.':'원래 마감까지 '+duration(original)+'을 쓸 수 있습니다.')+' '+difference(committed,original),
    '담당 범위와 합의 내용을 입력하셨더라도 실제로 업무를 거절할 수 있는지는 별도로 확인해야 합니다. 이 시간 계산만으로 어떤 선택을 해야 할지 결정할 수는 없습니다.'
   ]}
  ]
 };
}
module.exports={build};
