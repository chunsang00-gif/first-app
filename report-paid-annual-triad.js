'use strict';
// A complete three-branch table membership newly finished by the 2027
// annual pillar, not a judgment that 合化 occurs or an event prediction.
const relations=require('./report-branch-relations');
const REF='facts.targetYearBranchRelations';
const POS={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'};
function candidate(packet){
 const chart=packet?.chart,annual=packet?.targetYear;
 if(!chart?.day||!annual?.pillar||annual.year!==2027)return null;
 const ledger=packet?.facts?.targetYearBranchRelations;
 const natal=packet?.facts?.natalBranchRelations;
 if(!ledger||!natal||
   JSON.stringify(ledger)!==JSON.stringify(relations.annual(chart,annual.pillar))||
   JSON.stringify(natal)!==JSON.stringify(relations.natal(chart)))return null;
 const qualified=ledger.groups.filter(x=>x.newlyCompletedByAnnual===true&&
  x.alreadyCompleteInNatal===false&&x.positions.includes('annual')&&
  ['삼합','방합'].includes(x.type)&&
  x.evidenceType==='complete-group-membership'&&x.transformation==='not-assessed');
 if(qualified.length!==1)return null;
 const found=qualified[0],positions=found.positions.filter(x=>x!=='annual');
 if(positions.length!==2||new Set(positions).size!==2||positions.some(p=>!POS[p]))return null;
 // A second complete group using any of the same positions needs a
 // separate interpretation-priority review; do not choose a winner.
 if(ledger.groups.some(g=>g!==found&&g.positions.some(p=>found.positions.includes(p))))
  return null;
 const examples=positions.map(p=>POS[p]+' '+chart[p][1]).join('과 ');
 const computedCondition='2027년의 '+annual.pillar[1]+' 지지가 더해지면 '+examples+
  ' 지지와 함께 '+found.branches+'('+found.type+')의 세 글자가 처음으로 모입니다. '+
  '태어날 때의 원국만으로는 이 세 글자가 모두 갖춰지지 않았습니다. '+
  '이는 전통 관계표의 구성요소가 완성된다는 뜻이지 합화, 좋은 시기, '+
  '수입·직업·인간관계 사건이 실제로 일어난다는 판정은 아닙니다.';
 return Object.freeze({
  kind:'verified-annual-new-triad-membership-question-v1',
  chapter:'year_2027',topic:'new_triad',sourceRefs:Object.freeze([REF]),
  annualBranch:annual.pillar[1],groupType:found.type,
  groupBranches:found.branches,
  natalPositions:Object.freeze(positions),
  computedCondition,
  readerQuestion:'2027년 지지가 들어오기 전에는 두 출생 위치가 가진 글자로만 '+
   '설명할 수 있었지만, 새 지지까지 포함하면 완성되는 세 자리 관계를 '+
   '어떻게 구분하는가? 합화의 성립이나 미래 사건을 주장하지 않는다.',
  transformed:false,relativeStrengthDetermined:false,
  futureEventPredicted:false,expertApproved:false
 });
}
const ANIMALS=Object.freeze(Object.fromEntries([...('子丑寅卯辰巳午未申酉戌亥')].map((b,i)=>[b,['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'][i]])));
function canonicalReader(packet,proof=candidate(packet)){
 const actual=candidate(packet);
 if(!actual||!require('node:util').isDeepStrictEqual(actual,proof)||
    packet.targetYear?.pillar!=='丁未'||
    (packet.status==='ready'&&!require('./report-calculation-integrity').verify(packet).pass))return null;
 const animals=proof.natalPositions.map(position=>ANIMALS[packet.chart[position][1]]);
 if(animals.some(x=>!x)||!ANIMALS[proof.annualBranch])return null;
 const first=POS[proof.natalPositions[0]],second=POS[proof.natalPositions[1]],annual=ANIMALS[proof.annualBranch];
 const objectParticle=word=>(word.charCodeAt(word.length-1)-0xAC00)%28?'을':'를';
 const interpretation=first+'의 아래 글자는 '+animals[0]+', '+second+'의 아래 글자는 '+animals[1]+objectParticle(animals[1])+' 나타냅니다. '+
  '태어났을 때 두 글자는 있었지만 '+annual+' 글자는 없었습니다. 2027년의 아래 글자는 '+annual+'이므로, 출생 때 없던 세 글자 배치가 2027년을 더한 전통 관계표에서 확인됩니다.';
 const limit='이 표에서 세 글자가 모였다는 사실만으로 어느 기운이 더 강해지거나 실제 좋은 일이 일어난다고 판단하지 않습니다.';
 return Object.freeze({label:'출생 때 없던 세 자리 배치',interpretation,condition:proof.computedCondition,limit,text:interpretation+' '+limit});
}
module.exports={candidate,canonicalReader,REF};
