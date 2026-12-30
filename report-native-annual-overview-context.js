'use strict';
// Short annual overview: this exact traditional role was already present
// at birth. No additional example or prediction is manufactured. Keep the
// prior domain comparison and any existing optional annual topic independent.
const eq=require('node:util').isDeepStrictEqual;
const reviewed=Object.freeze({
 식신:{refs:['natal.year.hidden.丁','natal.hour.hidden.丁'],meaning:'배운 것을 써서 결과물을 완성하는 일'},
 상관:{refs:['natal.year.hidden.丁','natal.month.hidden.丁','natal.day.hidden.丁'],meaning:'익숙한 방식을 개선하자는 제안'},
 정인:{refs:['natal.hour.hidden.丁'],meaning:'설명이나 도움을 받아 익히는 일'},
 편관:{refs:['natal.hour.hidden.丁'],meaning:'예상하지 못한 요구에 대응하는 일'}
});
function copyFor(proof){
 if(!proof||proof.kind!=='verified-annual-change-reader-v2'||!eq(proof.sourceRefs,['facts.annualTenGods'])||
    proof.candidateOnly!==true||proof.noEventPrediction!==true||proof.additionalPaidTopic!==false||proof.saleApproved!==false||
    !eq(proof.verifiedKstSeason,{start:'2027-02-04 10:46:18',endExclusive:'2028-02-04 16:31:13'}))return null;
 const row=reviewed[proof.annualGod];if(!row||!eq(proof.exactNatalRepeatRefs,row.refs))return null;
 return ['2027년 사주 풀이에서 다시 나오는 주제는 '+row.meaning+'입니다. 올해 처음 생긴 뜻은 아닙니다.',
 '사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.'].join('\n\n');
}
module.exports={copyFor};
