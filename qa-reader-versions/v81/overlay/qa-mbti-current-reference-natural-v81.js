'use strict';
// Separate reader wording refinement, unchanged source proof; no actual owner yet.
const V8=require('./qa-mbti-current-reference-source');
function plan(p){const old=V8.plan(p);if(!old)return null;const q=old.sourceProof,t=q.currentInput,pref=t[3]==='P'?'계획을 조정할 여지를 남기는 쪽':'계획을 미리 정리하는 쪽',label=t[3]==='P'?'P인데 참고값이 '+q.actual+'인 이유':'현실·계획 참고값 '+q.actual+'의 계산 방식';
const because=q.bonus?(t[1]==='S'&&t[3]==='J'?'현재는 S와 J가 모두 있지만, 7을 한 번만 더합니다.':('현재는 '+(t[1]==='S'?'S':'J')+'가 들어 있어 7을 더합니다.')):'현재 입력에는 S와 J가 없어 기본값이 그대로 표시됩니다.';
const body='앱의 ‘현실/계획’에 표시된 숫자는 계획 능력을 재는 점수가 아닙니다. 입력하신 '+t+'의 '+t[3]+'는 '+pref+'을 선호한다는 뜻입니다.\n\n출생표 겉글자로 계산한 기본값은 '+q.base+'입니다. MBTI 입력에 S 또는 J가 있으면 앱은 7을 한 번만 더합니다. '+because+' 그래서 현재 참고값은 '+q.actual+'입니다. '+(t[3]==='P'?'P 자체 때문에 이 값이 나온 것은 아닙니다.':'J가 계산에 쓰여도 실제 계획 능력을 뜻하는 점수는 아닙니다.')+'\n\n이 숫자는 현재 앱의 표시 방식에 따른 계산 결과일 뿐, 실제 계획 능력이나 이전 검사 결과를 뜻하지 않습니다.';
return {...old,variant:'current-planning-reference-explanation-v1-natural-v81',label,body,sourceProof:old.sourceProof};}
module.exports={plan};
