'use strict';
// UI-only labels, no answer is selected. Invalid/unknown choices remain HOLD.
const choice=(key,label,pairs)=>({key,label,type:'choice',choices:pairs.map(([id,label])=>({id,label}))});
const yn=[['yes','예'],['no','아니요'],['unknown','모릅니다']];
const status=[['met','충족했다'],['unmet','충족하지 못했다'],['unknown','모른다']];
const kept=[['kept','같았다'],['changed','달라졌다'],['unknown','모른다']];
const activity=[['garden-care','식물 돌보기'],['personal-journal','개인 일기 쓰기'],['hobby-model-making','개인 모형 만들기']];
const purposes={
 'garden-care':{'regular-care':'정해 둔 식물 돌봄 일정을 이어 가는 것','observe-season':'계절에 따른 식물 모습을 기록하는 것'},
 'personal-journal':{'record-daily-events':'그날 있었던 일을 남기는 것','organize-thoughts':'하루의 생각을 정리하는 것'},
 'hobby-model-making':{'finish-chosen-model':'정해 둔 개인 모형을 완성하는 것','continue-hobby':'취미 활동을 꾸준히 이어 가는 것'}
};
const criteria={
 'garden-care':{'planned-care-record':'정한 날의 돌봄 기록을 남겼는지','planned-observation':'정해 둔 관찰일에 기록을 남겼는지'},
 'personal-journal':{'planned-entry':'정해 둔 날에 일기 한 편을 썼는지','planned-reflection-entry':'정해 둔 항목의 기록을 마쳤는지'},
 'hobby-model-making':{'planned-step':'정해 둔 작업 단계를 마쳤는지','planned-session':'정한 취미 시간을 보냈는지'}
};
const datedHistory=[
 choice('sameOriginalDecision','두 기록은 처음 정한 같은 비금전 활동에 관한 것인가요?',yn),
 choice('criterionSetBeforeFirstObservation','첫 기록을 하기 전에 완료 기준을 정했나요?',yn),
 choice('activity','어떤 활동을 두 시점에서 돌아보나요?',activity),
 {key:'first.date',label:'첫 기록의 날짜',type:'date'},
 {key:'first.purpose',label:'첫 기록에서 활동의 목적',type:'activity-specific-choice',parentKey:'activity',optionsByActivity:purposes},
 {key:'first.criterion',label:'처음 정한 완료 기준',type:'activity-specific-choice',parentKey:'activity',optionsByActivity:criteria},
 choice('first.criterionStatus','첫 기록에서 그 기준을 충족했나요?',status),
 {key:'later.date',label:'나중 기록의 날짜',type:'date'},
 choice('later.condition','두 번째 기록에서 어떤 조건이 달라졌나요?',[['schedule-changed','일정'],['place-changed','장소'],['frequency-changed','활동 횟수'],['no-change','변화 없음'],['unknown','모름']]),
 choice('later.originalCriterionStatus','두 번째 기록에서 처음 기준을 충족했나요?',status),
 choice('later.purposeStatus','처음 목적은 지금도 같은가요?',kept),
 choice('later.methodStatus','처음 방법은 지금도 같은가요?',kept)
];
const recordAction=[
 choice('sameRecord','내부에 남길 기록과 공개할 요약은 같은 기록인가요?',[['same-record-confirmed','같은 기록입니다'],['no','서로 다른 기록'],['unknown','모릅니다']]),
 choice('internalPurpose','내부 기록을 남기는 별도 목적에 본인이 자발적으로 동의했나요?',[['separate-voluntary-internal-record-purpose-reported','별도의 목적에 동의했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('publicSummaryPurpose','공개용 요약에 별도의 목적이 있다고 본인이 동의했나요?',[['separate-voluntary-public-summary-purpose-reported','별도의 목적에 동의했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('safety','기록·공유에 필요한 안전 조건을 살펴봤나요?',[['confirmed','확인했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('willingness','두 사용 목적에 대한 본인 의사를 구별했나요?',[['confirmed','확인했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('compatibility','두 목적의 조건을 함께 적용할 수 있는지 확인했나요?',[['not-checked','아직 확인하지 않았습니다'],['compatible-reported','함께 적용할 수 있다고 확인했습니다'],['shared-restriction-reported','공통으로 지켜야 할 조건을 확인했습니다']])
];
module.exports=Object.freeze({datedHistory,recordAction});
