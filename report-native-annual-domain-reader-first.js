'use strict';
// Reader-first editorial refinement for existing verified annual domain native
// authoring. Only the three reviewed role pairs with explicit natal repeat
// get new text. No new topic, prediction, basis, labels, headers or scope.
const reviewed=Object.freeze({
 'year_2027_money:상관|식신':Object.freeze([
  '작업 시간을 줄일 방법을 생각하는 일과 약속한 물건을 만들어 끝내는 일은 다릅니다. 출생 때의 사주에서는 익숙한 방식을 바꾸자는 뜻을, 2027년 풀이에서는 필요한 결과물을 마치는 뜻을 읽습니다.',
  '가령 작은 주문을 받아 물건을 만든다면 작업 순서를 바꿔 시간이 줄더라도 주문자가 원하는 수량과 완성 상태는 그대로 맞춰야 합니다. 작업 순서를 고르는 것과 그 물건을 약속대로 끝내는 데 드는 비용과 시간은 따로 계산해 볼 수 있습니다.'
 ]),
 'year_2027_career:편인|정인':Object.freeze([
  '처음 보는 작업 문서를 혼자 읽어 이해하는 것과 모르는 부분을 다른 사람에게 물어 배우는 것은 다릅니다. 출생 때의 사주에서는 낯선 자료에서 뜻을 알아내는 부분을, 2027년 풀이에서는 필요한 설명을 받아 익히는 부분을 읽습니다.',
  '가령 새 기술의 작업 설명서를 읽고 작업 순서를 짐작했다고 해 봅시다. 문서가 허용하는 작업 범위까지 정확히 알게 된 것인지는 별개입니다. 혼자 알아낸 부분과 설명이 더 필요한 부분을 나눠 적고 이전 담당자에게 물어볼 수 있습니다. 받은 설명대로 적용해 보면 어디까지 배웠는지 살펴보기 쉬워집니다.'
 ]),
 'year_2027_career:정관|편관':Object.freeze([
  '2027년의 전통 풀이에서 읽는 뜻은 예상하지 못한 요청을 받아들일 때의 책임입니다. 출생 풀이에 나온 정해진 역할과 절차에 관한 뜻과 비교한 내용이며, 올해 실제 부탁이 늘어난다는 뜻은 아닙니다.',
  '예를 들어 오늘 마감할 업무가 남아 있는데 당일 처리해 달라는 일이 더 들어왔다고 해 봅시다. 원래 일의 남은 분량과 새로 부탁받은 일의 마감이 언제인지 함께 적어 볼 수 있습니다. 두 일을 한꺼번에 마치기 어렵다면 일정을 조정할 수 있는 사람이 누구인지 살펴야 합니다.'
 ])
});
const repeated=' 두 뜻은 출생 풀이에도 있어 2027년에 처음 생긴 뜻은 아닙니다.';
function read(packet,task,source,id,old){
 if(!old)return old;
 const proof=task?.sourceOwnedAnnualReading,variant=reviewed[id+':'+proof?.natalSource?.tenGod+'|'+proof?.annualSource?.tenGod];
 if(!variant||!Array.isArray(proof.repeatedNatalSourceIds)||!proof.repeatedNatalSourceIds.length)return old;
 if(old.kind!=='verified-native-annual-domain-reader-v1'||old.chapter!==id||old.topic!=='change'||
   JSON.stringify(old.sourceRefs)!==JSON.stringify(proof.sourceRefs)||
   old.text.split('\n\n').length!==3||!old.text.endsWith(old.limit)||!old.text.includes('2027년에 처음 생긴 뜻은 아닙니다.'))
  throw Error('ANNUAL_EDITORIAL_NATIVE_PROOF_DRIFT');
 return Object.freeze({...old,text:[variant[0]+repeated,variant[1],old.limit].join('\n\n')});
}
module.exports={reviewed,repeated,read};
