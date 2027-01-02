'use strict';
// UI-only labels, no answer is selected. Invalid/unknown choices remain HOLD.
const choice=(key,label,pairs)=>({key,label,type:'choice',choices:pairs.map(([id,label])=>({id,label}))});
const yn=[['yes','예'],['no','아니요'],['unknown','모릅니다']];
const status=[['met','기준을 지켰어요'],['unmet','기준을 지키지 못했어요'],['unknown','아직 모르겠어요']];
const kept=[['kept','그대로예요'],['changed','달라졌어요'],['unknown','아직 모르겠어요']];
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
 choice('sameOriginalDecision','두 기록은 돈 문제가 아닌, 처음 정한 같은 활동에 관한 것인가요?',yn),
 choice('criterionSetBeforeFirstObservation','첫 기록을 남기기 전, 목표를 달성했다고 볼 기준을 정했나요?',yn),
 choice('activity','어떤 활동이었나요?',activity),
 {key:'first.date',label:'첫 기록의 날짜',type:'date'},
 {key:'first.purpose',label:'처음 이 활동을 한 이유',type:'activity-specific-choice',parentKey:'activity',optionsByActivity:purposes},
 {key:'first.criterion',label:'처음 정한 목표 달성 기준',type:'activity-specific-choice',parentKey:'activity',optionsByActivity:criteria},
 choice('first.criterionStatus','첫 기록대로라면 목표를 달성했나요?',status),
 {key:'later.date',label:'나중 기록의 날짜',type:'date'},
 choice('later.condition','두 번째 기록을 남길 무렵, 무엇이 달라졌나요?',[['schedule-changed','일정'],['place-changed','장소'],['frequency-changed','활동 횟수'],['no-change','변화 없음'],['unknown','모름']]),
 choice('later.originalCriterionStatus','두 번째 기록대로라면 처음 정한 기준을 지켰나요?',status),
 choice('later.purposeStatus','처음 활동을 한 이유는 지금도 같은가요?',kept),
 choice('later.methodStatus','처음 활동을 하던 방법은 지금도 같은가요?',kept)
];
const recordAction=[
 choice('sameRecord','내부에 둘 기록과 다른 사람에게 보여 줄 요약은 같은 기록에서 나온 것인가요?',[['same-record-confirmed','같은 기록입니다'],['no','서로 다른 기록'],['unknown','모릅니다']]),
 choice('internalPurpose','내부에 기록을 남기는 별도의 이유에 스스로 동의했나요?',[['separate-voluntary-internal-record-purpose-reported','별도의 목적에 동의했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('publicSummaryPurpose','다른 사람에게 보여 줄 요약을 만드는 별도의 이유에 스스로 동의했나요?',[['separate-voluntary-public-summary-purpose-reported','별도의 목적에 동의했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('safety','기록을 남기고 공유할 때 필요한 안전 조건을 확인했나요?',[['confirmed','확인했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('willingness','각각의 용도로 쓰는 데 대한 내 의사를 따로 확인했나요?',[['confirmed','확인했습니다'],['no','아니요'],['unknown','모릅니다']]),
 choice('compatibility','두 용도의 조건을 함께 지킬 수 있는지 확인했나요?',[['not-checked','아직 확인하지 않았습니다'],['compatible-reported','함께 지킬 수 있다고 확인했습니다'],['shared-restriction-reported','공통으로 지켜야 할 조건을 확인했습니다']])
];
module.exports=Object.freeze({datedHistory,recordAction});
