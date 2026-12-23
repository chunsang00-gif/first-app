'use strict';
// Display-only structural disclosures. Flags deliberately overlap and are not
// approval of independent paid value; no raw references escape this module.
const KIND='report-value-disclosure-v1',DELIVERED_KIND='report-value-disclosure-v2';
const REPEAT_TARGETS=new Set(['year_2027_money.change','year_2027_career.change']);
const priorTopic=id=>!id.startsWith('year_2027.')&&!id.startsWith('year_2027_');
const FLAGS=['knownPublicSourceOverlap','selfReportedOnly','frameworkComparison','annualRoleAlreadyNatal','annualPairAlreadyNatal'];
const MBTI_SELF=new Set(['mbti_contradiction.information','mbti_contradiction.judgment','mbti_contradiction.energy','mbti_contradiction.planning']);
const MBTI_COMPARE=new Set(['mbti_contradiction.agreement','mbti_contradiction.difference']);
const ANNUAL_STEM=new Set(['year_2027.change','year_2027_money.change','year_2027_career.change']);
const DAY_REF='facts.targetYearBranchContext.annualContext.day';
const ANNUAL_DAY=new Set(['year_2027.impact','year_2027_relationship.change']);
const ALLOWED={
 knownPublicSourceOverlap:new Set(['saju_core.strength','money.earning','career.workstyle','year_2027.change']),
 selfReportedOnly:MBTI_SELF,frameworkComparison:MBTI_COMPARE,
 annualRoleAlreadyNatal:ANNUAL_STEM,annualPairAlreadyNatal:ANNUAL_DAY
};
const {usedPaths}=require('./report-source-ledger');
const validId=id=>typeof id==='string'&&Object.entries(require('./report-outline').topics).some(([chapter,topics])=>Object.keys(topics).some(topic=>chapter+'.'+topic===id));
function validate(value,{scope,topicIds}={}){
 const v2=value?.kind===DELIVERED_KIND&&scope==='delivered';
 if(!value||(!v2&&value.kind!==KIND)||value.scope!==scope||!['candidate','delivered'].includes(scope)||
  !Array.isArray(topicIds)||topicIds.some(id=>!validId(id))||new Set(topicIds).size!==topicIds.length||
  value.topicCount!==topicIds.length||value.independentPaidValueApproved!==false)return false;
 const keys=['kind','scope','topicCount','independentPaidValueApproved',...FLAGS.flatMap(f=>[f+'TopicIds',f+'TopicCount'])];
 if(v2){
  const ids=value.sameNatalPairAlreadyDeliveredTopicIds,map=value.sameNatalPairPriorTopics;
  keys.push('sameNatalPairAlreadyDeliveredTopicIds','sameNatalPairAlreadyDeliveredTopicCount','sameNatalPairPriorTopics');
  if(!Array.isArray(ids)||new Set(ids).size!==ids.length||value.sameNatalPairAlreadyDeliveredTopicCount!==ids.length||
     !map||typeof map!=='object'||Array.isArray(map)||Object.keys(map).length!==ids.length||
     !ids.every(id=>REPEAT_TARGETS.has(id)&&topicIds.includes(id)&&value.annualRoleAlreadyNatalTopicIds?.includes(id)&&Object.hasOwn(map,id)&&
      Array.isArray(map[id])&&map[id].length&&new Set(map[id]).size===map[id].length&&map[id].every(prior=>
       typeof prior==='string'&&priorTopic(prior)&&topicIds.includes(prior)&&topicIds.indexOf(prior)<topicIds.indexOf(id))))return false;
 }
 return Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k))&&FLAGS.every(f=>{
  const ids=value[f+'TopicIds'];return Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.length===value[f+'TopicCount']&&ids.every(id=>topicIds.includes(id)&&ALLOWED[f].has(id));
 });
}
function annualExact(packet){
 const bindings=require('./report-fact-bindings').build(packet),annual=bindings.find(x=>x.id==='annual.stem');
 const repeatedStem=Boolean(annual&&annual.stem===packet?.targetYear?.pillar?.[0]&&
  bindings.some(r=>r.id.startsWith('natal.')&&r.stem===annual.stem&&r.tenGod===annual.tenGod));
 const scope=packet?.facts?.targetYearBranchContext?.annualContext?.day;
 let repeatedPair=false;
 if(scope&&scope.dayBranch===packet?.chart?.day?.[1]&&scope.annualBranch===packet?.targetYear?.pillar?.[1]){
  const direct=require('./report-branch-relations').pairRelations(scope.dayBranch,scope.annualBranch);
  if(direct.length&&JSON.stringify(direct)===JSON.stringify(scope.directTypes)){
   repeatedPair=['year','month','hour'].some(position=>{
    if(packet.chart[position]?.[1]!==scope.annualBranch)return false;
    const rows=(scope.otherRelationsTouchingDay||[]).filter(r=>r.origin==='natal'&&r.positions?.length===2&&r.positions.includes('day')&&r.positions.includes(position)&&r.branches?.[r.positions.indexOf('day')]===scope.dayBranch&&r.branches?.[r.positions.indexOf(position)]===scope.annualBranch);
    return rows.length===direct.length&&direct.every(type=>rows.filter(r=>r.type===type).length===1);
   });
  }
 }
 return {repeatedStem,repeatedPair};
}
function classify({scope,packet,rows,readingSample,publicDomains}){
 const result={kind:KIND,scope,topicCount:rows.length,independentPaidValueApproved:false};
 for(const f of FLAGS)result[f+'TopicIds']=[];
 const add=(flag,id)=>result[flag+'TopicIds'].push(id);
 const cards=new Set((readingSample?.cards||[]).map(c=>c.id));
 const domainPairs=new Map((publicDomains||[]).filter(d=>['money.earning','career.workstyle'].includes(d.id)&&d.sourceRefs?.length===2&&d.sourceRefs.every(r=>/^natal\./.test(r))).map(d=>[d.id,d.sourceRefs]));
 const month=packet?.facts?.structuralEvidence?.monthCommand?.mainHiddenStem;
 const monthRef='natal.month.hidden.'+(typeof month==='string'?month:month?.stem);
 const annual=annualExact(packet);
 for(const {id,refs} of rows){
  const has=r=>refs.includes(r);
  const monthOverlap=id==='saju_core.strength'&&cards.has('birth-month')&&(scope==='candidate'||has('natal.month.stem')&&has(monthRef));
  const annualOverlap=id==='year_2027.change'&&cards.has('annual-2027')&&(has('facts.annualTenGods')||has('annual.stem'));
  const pair=domainPairs.get(id);
  if(monthOverlap||annualOverlap||pair&&(scope==='candidate'||pair.every(has)))add('knownPublicSourceOverlap',id);
  if(MBTI_SELF.has(id)&&refs.length===1&&has('person.mbti'))add('selfReportedOnly',id);
  if(MBTI_COMPARE.has(id)&&has('person.mbti')&&refs.some(r=>r.startsWith('natal.')))add('frameworkComparison',id);
  if(annual.repeatedStem&&ANNUAL_STEM.has(id)&&(id==='year_2027.change'?has('facts.annualTenGods')||has('annual.stem'):has('annual.stem')))add('annualRoleAlreadyNatal',id);
  if(annual.repeatedPair&&ANNUAL_DAY.has(id)&&has(DAY_REF))add('annualPairAlreadyNatal',id);
 }
 for(const f of FLAGS)result[f+'TopicCount']=result[f+'TopicIds'].length;
 return result;
}
function candidate({packet,blueprint,chapters,readingSample,publicDomains}){
 const ids=chapters.filter(ch=>ch.includedInPlan).map(ch=>ch.id);
 // Only compile the local calculated source plan. No generator calls.
 const gen=require('./report-generation-request');
 const payload=gen.compile({facts:packet,stage:'body',requestedSections:ids,analysisGuidance:{...require('./report-analysis-guidance').forRequest(ids,packet.person?.mbti),editorialBlueprint:blueprint},rules:{sectionGoals:require('./report-prompt').sectionGoals}});
 const rows=chapters.filter(c=>c.includedInPlan).flatMap(c=>c.eligibleTopics.map(t=>{
  const task=payload.task.chapters[c.id]?.topics[t.id];
  const id=c.id+'.'+t.id;
  let refs=task?[...gen.allowedRefs(payload,task,c.id,t.id)]:[];
  if(id==='year_2027_money.change'||id==='year_2027_career.change')
   refs=(task?.sourceOwnedAnnualReading?.sourceRefs||[]).filter(ref=>refs.includes(ref));
  if(id==='year_2027_relationship.change'&&!task?.sourceOwnedAnnualRelationship&&
    !task?.sourceOwnedAnnualDecadeComparison)
   refs=refs.filter(ref=>ref!==DAY_REF);
  return {id,refs};
 }));
 return classify({scope:'candidate',packet,rows,readingSample,publicDomains});
}
function delivered({packet,report,readingSample,publicDomains}){
 const rows=(report?.sections||[]).flatMap(s=>(s.bodyTopics||[]).map(topic=>({id:s.id+'.'+topic,refs:usedPaths(s,topic)})));
 const result=classify({scope:'delivered',packet,rows,readingSample,publicDomains});
 const sameNatalPairPriorTopics=require('./report-annual-pair-overlap').inspect({packet,report});
 const sameNatalPairAlreadyDeliveredTopicIds=Object.keys(sameNatalPairPriorTopics);
 return {...result,kind:DELIVERED_KIND,sameNatalPairAlreadyDeliveredTopicIds,
  sameNatalPairAlreadyDeliveredTopicCount:sameNatalPairAlreadyDeliveredTopicIds.length,sameNatalPairPriorTopics};
}
module.exports={candidate,delivered,validate};
