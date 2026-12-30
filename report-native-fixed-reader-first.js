'use strict';
// Ordinary local adaptation ONLY, after the original strict decoder and
// batch factual/reader gates. The existing QA preview helpers are unchanged;
// no additional paid topic, new source, or historical report rewrite.
const eq=require('node:util').isDeepStrictEqual;
const teamwork=require('./report-career-teamwork-reader-v2'),closeness=require('./report-relationship-closeness-reader-v2');
const TEAM='verified-career-teamwork-reader-v2',TRIAD='verified-relationship-closeness-reader-v2';
function buildTeamwork(packet,task,source){
 // The ordinary adapter can only replace the exact historical handover row;
 // do not broaden to the other three valid *preview-only* role families.
 const old=teamwork.build(packet,task,source);
 if(!old||!task?.sourceOwnedTeamworkHandover)return null;
 const roles=task.sourceOwnedInterpretiveThesis?.sourceRoles?.map(r=>r.tenGod);
 if(old.kind!==TEAM||old.legacyHandoverRetained!==true||
    !eq(roles,['비견','정관'])||task.sourceOwnedInterpretiveThesis.sourceElementRelation?.elementalDirection!=='day-controls'||
    !eq(old.sourceRefs,task.sourceOwnedTeamworkHandover.sourceRefs)||
    old.additionalPaidTopic!==false||old.independentPaidValueApproved!==false||
    old.observedWorkOutcome!==false||old.saleApproved!==false)
  throw Error('NATIVE_FIXED_TEAMWORK_READER_FIRST_DRIFT');
 const groups=old.text.split('\n\n');
 if(groups.length!==3||groups[1]!==old.condition||groups[2]!==old.limit)
  throw Error('NATIVE_FIXED_TEAMWORK_ORIGINAL_TEXT_DRIFT');
 groups[0]='동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.';
 groups[2]='가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다.';
 return Object.freeze({...old,text:groups.join('\n\n')});
}
function buildCloseness(packet,task,source){
 const old=closeness.build(packet,task,source);
 const triad=task?.sourceOwnedClosenessTriad;
 if(!old||!triad)return null;
 if(old.kind!==TRIAD||old.legacyTriadRetained!==true||
    !eq(old.sourceRefs,triad.sourceRefs)||!eq(triad.categories,['편재','정관','상관'])||
    !eq(triad.directions.map(d=>d.elementalDirection),['resource','resource','control-on-day'])||
    !eq(old.condition,triad.condition)||old.additionalPaidTopic!==false||
    old.independentPaidValueApproved!==false||old.personalOutcomeObserved!==false||old.saleApproved!==false)
  throw Error('NATIVE_FIXED_CLOSENESS_READER_FIRST_DRIFT');
 const groups=old.text.split('\n\n');
 if(groups.length!==3||groups[0]!==old.interpretation||groups[2]!==old.limit)
  throw Error('NATIVE_FIXED_CLOSENESS_ORIGINAL_TEXT_DRIFT');
 groups[0]='가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다. 전통 사주에서는 새 방법을 제안하는 일이 필요한 물건을 마련하는 데 도움이 되고, 물건을 마련하는 일이 정한 약속을 지키는 데 도움이 되는 관계로 풉니다. 하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.';
 groups[2]='책을 빌리는 이야기는 가정한 사례입니다. 상대가 실제로 동의할지, 감정이나 관계가 어떻게 달라질지, 세 관계 중 어느 쪽의 영향이 더 큰지는 알 수 없습니다.';
 return Object.freeze({...old,text:groups.join('\n\n')});
}
module.exports={buildTeamwork,buildCloseness};
