'use strict';
const A=require('node:assert/strict');
const {check}=require('./qa-authored-closure-preflight');
// Exact closing text from rejected and resumed synthetic 1965 report; the
// other fields are intentionally a small non-delivery QA scaffold.
const revised={headline:'확인할 조건',body:['검증을 위한 원고입니다.'],strengths:[],watchouts:[],routines:[],closingQuestion:'실제로 맡고 있는 업무와 배우려는 기술, 지도받을 여건과 필요한 시간을 알아야 두 선택을 비교할 수 있습니다.',afterClosingText:''};
const rejected={...revised,closingQuestion:'실제로 맡고 있는 업무와 배우려는 기술, 지도받을 여건과 필요한 시간을 확인하셨나요?'};
let count=0;
for(const [final,expected,shape,quality] of [
 [rejected,false,'closing conclusion must not be a question','final conclusion must not ask a question'],
 [revised,true,null,null],
 [{...revised,closingQuestion:'이제 어떻게 할까요'},false,null,'final conclusion must not ask a question'],
 [{...revised,closingQuestion:'무엇이 중요합니까？ 다음은 설명입니다.'},false,null,'final conclusion must not ask a question'],
 [{...revised,closingQuestion:'이 보고서는 참고 자료입니다.'},false,null,'final conclusion is disclaimer instead of personal insight'],
 [{...revised,closingQuestion:''},false,'closing conclusion required','final conclusion missing'],
 [{...revised,afterClosingText:'추가 문장'},false,'text after closing conclusion forbidden','text after final conclusion is forbidden'],
 [undefined,false,'closing conclusion required','final conclusion missing']
]){
 const raw=JSON.stringify(final),r=check(final);A.equal(JSON.stringify(final),raw);
 A.equal(r.closurePass,expected);A.deepEqual(r.shapeErrors,shape?[shape]:[]);A.deepEqual(r.qualityErrors,quality?[quality]:[]);
 A.equal(r.wholeReportValidated,false);A.equal(r.saleApproved,false);count++;
}
console.log(JSON.stringify({count,actualProviderCalls:0,merchantCalls:0,wholeReportValidated:false,saleApproved:false}));
