'use strict';
// Isolated natal day-branch 육합: a traditional pair table, NOT a prediction.
const relations=require('./report-branch-relations');
const SOURCE='facts.natalBranchRelations';
const label={year:'태어난 해',month:'태어난 달',hour:'태어난 시간'};
function candidate(packet){
 const chart=packet?.chart,ledger=packet?.facts?.natalBranchRelations;
 if(!chart?.day||!Array.isArray(ledger?.pairs)||!Array.isArray(ledger?.groups))return null;
 const actual=relations.natal(chart);
 if(JSON.stringify(ledger)!==JSON.stringify(actual))return null;
 const rows=actual.pairs.filter(x=>x.type==='육합'&&x.positions.includes('day'));
 if(rows.length!==1)return null;
 const pair=rows[0],other=pair.positions.find(x=>x!=='day');
 if(!label[other]||!chart[other]||pair.positions.length!==2)return null;
 if(actual.pairs.some(x=>x!==pair&&x.positions.some(p=>pair.positions.includes(p)))||
    actual.groups.some(x=>x.positions.some(p=>pair.positions.includes(p))))return null;
 const condition='태어난 날의 '+chart.day[1]+'와 '+label[other]+'의 '+
  chart[other][1]+' 사이에 육합 관계 한 쌍이 계산되었습니다. '+
  '이 두 출생 위치를 연결하는 다른 관계가 없어 결합 조건만 따로 검토합니다. '+
  '전통 관계표는 실제 관계가 잘 맞는지 또는 결혼할지 증명하지 않습니다. 합화 여부는 판단하지 않습니다.';
 return Object.freeze({kind:'verified-isolated-natal-day-harmony-question-v1',
  chapter:'relationship',topic:'coordination',sourceRefs:Object.freeze([SOURCE]),
  dayBranch:chart.day[1],otherPosition:other,otherBranch:chart[other][1],
  pair:chart.day[1]+'·'+chart[other][1],computedCondition:condition,
  readerQuestion:'태어난 날과 '+label[other]+' 사이의 독립적인 결합 관계를 같은 가상 상황에서 어떻게 함께 살필 수 있는가? 기존 친밀감·표현·갈등 풀이와 다른 계산 질문만 다룬다.',
  transformationConfirmed:false,relationshipOutcomeObserved:false,
  guaranteedHarmony:false,chosenStrength:false});
}
const ANIMALS=Object.freeze(Object.fromEntries([...('子丑寅卯辰巳午未申酉戌亥')].map((b,i)=>[b,['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'][i]])));
function canonicalReader(packet,proof=candidate(packet)){
 const eq=require('node:util').isDeepStrictEqual,verified=candidate(packet);
 if(!verified||!eq(verified,proof))return null;
 if(packet.calculationInput){
  const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
  if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.natalBranchRelations,packet.facts.natalBranchRelations))return null;
 }
 const day=ANIMALS[verified.dayBranch],other=ANIMALS[verified.otherBranch];
 if(!day||!other||!label[verified.otherPosition])return null;
 const object=word=>(word.charCodeAt(word.length-1)-0xAC00)%28?'을':'를';
 const interpretation='태어난 날의 아래 글자는 '+day+object(day)+' 나타냅니다. '+label[verified.otherPosition]+
  '의 아래 글자는 '+other+object(other)+' 나타냅니다. 전통 관계표에서 두 글자는 서로 짝을 이룹니다. 이 두 위치에 연결된 다른 배치는 확인되지 않아 이 한 쌍만 따로 비교합니다.';
 const scene='가령 두 사람이 함께 사진을 모아 앨범을 만들기로 했다면, 사진을 고르는 사람과 순서를 정하는 사람이 어떤 사진을 넘기고 어떻게 배치할지 서로 정해야 한 작업으로 이어집니다. 함께하려는 뜻과 나누어 맡을 구체적인 일은 구별할 수 있습니다.';
 const limit='실제 상대와 얼마나 잘 맞는지 또는 결혼할지, 이 배치로 성질이 바뀌는지는 판단하지 않습니다.';
 return Object.freeze({label:'두 역할을 함께 이어 가는 조건',text:interpretation+' '+scene+' '+limit,interpretation,condition:verified.computedCondition,limit});
}
module.exports={candidate,canonicalReader,SOURCE};
