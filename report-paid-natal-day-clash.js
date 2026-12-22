'use strict';
// Independent natal day-branch relation. A computed pair never proves a
// quarrel, breakup, personality or any real past/future relationship.
const relations=require('./report-branch-relations');
const POS=Object.freeze({year:'태어난 해',month:'태어난 달',hour:'태어난 시간'});
function matching(chart,clashes){
 if(!chart?.day||!chart?.month||!Array.isArray(clashes))return [];
 const expected=relations.natal(chart).pairs.filter(x=>x.type==='충'&&x.positions.includes('day'));
 const verified=expected.filter(pair=>clashes.some(row=>row.type==='충'&&
  row.branches===pair.branches&&Array.isArray(row.positions)&&
  JSON.stringify(row.positions)===JSON.stringify(pair.positions)));
 const dayRows=clashes.filter(row=>Array.isArray(row?.positions)&&
  row.positions.includes('day'));
 // No partial day evidence, or extra fabricated pairs, may enable a
 // premium reading. A natal clash on other positions is allowed.
 return verified.length===expected.length&&dayRows.length===expected.length?
  verified:[];
}
function build({chapterId,topicId,topic,source,chart}={}){
 const ref='facts.natalClashes';
 if(chapterId!=='relationship'||topicId!=='conflict'||
    topic?.mode!=='use-primary'||!topic.citableFacts?.some(x=>x.id===ref))
  return null;
 const clashes=source?.[ref],actual=matching(chart,clashes);
 if(!actual.length)return null;
 const daySource=clashes.filter(x=>Array.isArray(x?.positions)&&x.positions.includes('day'));
 if(daySource.length!==actual.length||daySource.some(x=>
   !actual.some(y=>y.branches===x.branches&&
    JSON.stringify(y.positions)===JSON.stringify(x.positions))))return null;
 const direct=actual.map(row=>{
  const other=row.positions.find(x=>x!=='day');
  return Object.freeze({between:row.positions,branches:row.branches,
   natalDayBranch:chart.day[1],otherPosition:other,
   otherBranch:chart[other][1],otherReaderPosition:POS[other]});
 });
 if(direct.some(x=>!x.otherReaderPosition))return null;
 return Object.freeze({
  kind:'paid-natal-day-branch-clash-reader-v1',
  chapter:chapterId,topic:topicId,sourceRef:ref,
  directPairs:Object.freeze(direct),
  priorityAssessed:false,actualConflictObserved:false,
  actualRelationshipOutcomePredicted:false,
  independentQuestion:'출생일을 나타내는 자리와 '+direct.map(x=>
   x.otherReaderPosition).join('·')+
   ' 자리 사이에 충이라는 전통 관계표의 마주 보는 배치가 계산되었다. '+
   '이는 실제로 누구와 다투었거나 다투게 된다는 뜻이 아니다. '+
   '서로 다른 요구를 동시에 받는 가상의 관계 상황에서 각각의 조건을 구별하는 질문으로만 설명한다. '+
   '출생일의 숨은 글자로 이미 설명한 친밀감이나 표현 방식의 결과를 재사용하지 않는다. '+
   '여러 관계가 겹치면 어느 쪽이 강하거나 먼저 일어나는지 확정하지 않는다.'
 });
}
const ANIMALS=Object.freeze(Object.fromEntries([...('子丑寅卯辰巳午未申酉戌亥')].map((b,i)=>[b,['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'][i]])));
const REF='facts.natalClashes',eq=require('node:util').isDeepStrictEqual;
function canonicalReader(packet,proof){
 if(!packet?.chart||!Array.isArray(packet.facts?.natalClashes))return null;
 if(packet.calculationInput){
  const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
  if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.natalClashes,packet.facts.natalClashes)||
     !eq(actual.facts.natalBranchRelations,packet.facts.natalBranchRelations))return null;
 }
 const verified=build({chapterId:'relationship',topicId:'conflict',
  topic:{mode:'use-primary',citableFacts:[{id:REF}]},source:{[REF]:packet.facts.natalClashes},chart:packet.chart});
 if(!verified||!eq(verified,proof))return null;
 const objectParticle=word=>(word.charCodeAt(word.length-1)-0xAC00)%28?'을':'를';
 const day=ANIMALS[proof.directPairs[0].natalDayBranch];
 const other=proof.directPairs.map(p=>({position:p.otherReaderPosition,animal:ANIMALS[p.otherBranch]}));
 if(!day||other.some(r=>!r.animal))return null;
 const count=['','한','두','세'][other.length];
 if(!count)return null;
 const interpretation='태어난 날의 아래 글자는 '+day+objectParticle(day)+' 나타냅니다. '+other.map(r=>r.position+
  '의 아래 글자는 '+r.animal+objectParticle(r.animal)+' 나타냅니다.').join(' ')+
  ' 전통 관계표에서는 태어난 날과 '+other.map(r=>r.position).join('·')+' 사이에 각각 마주 보는 배치가 확인됩니다. 전체 '+count+' 쌍입니다.';
 const scene='가령 두 사람이 함께 쓰는 물건을 한 사람은 그대로 보관하고 싶고, 다른 사람은 처분하고 싶다면 두 요구를 같은 물건에 동시에 그대로 적용할 수 없습니다. 어떤 요청을 먼저 처리할지 정하려면 실제 두 사람의 권한과 뜻을 따로 알아야 합니다.';
 const limit='다른 배치와 비교해 어느 쪽이 더 강한지는 정하지 않았습니다. 실제 다툼이나 관계의 끝을 예측하는 것도 아닙니다.';
 const condition='출생일 '+proof.directPairs[0].natalDayBranch+'와 출생 당시 '+proof.directPairs.map(p=>p.otherReaderPosition+' '+p.otherBranch).join(' / ')+
  ' 사이의 직접 충 '+count+' 쌍만 비교합니다. 실제 인간관계의 강약이나 사건은 판단하지 않습니다.';
 return Object.freeze({label:other.length===1?'태어난 날과 '+other[0].position.replace('태어난 ','')+'의 마주 보는 배치':'태어난 날과 '+count+' 자리의 마주 보는 배치',
  text:interpretation+' '+scene+' '+limit,interpretation,condition,limit});
}
function canonicalHeader(topics){
 if((!topics?.conflict?.sourceOwnedNatalDayClash&&!topics?.coordination?.sourceOwnedDayHarmony&&!topics?.expression?.sourceOwnedExpressionReader)||topics?.closeness?.sourceOwnedClosenessTriad)return null;
 return {title:'가까운 관계에서 살펴볼 조건',keyJudgment:'출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.'};
}
module.exports={build,matching,canonicalReader,canonicalHeader,REF};
