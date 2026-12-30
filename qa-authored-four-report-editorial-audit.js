'use strict';
// Exact four offline authored artifacts: count delivered topics only,
// preserve actual source overlap and do not infer editorial approval.
const assert=require('node:assert/strict');
const three=require('./qa-authored-three-report-editorial-audit');
const fourth=require('./qa-authored-money90-full-rehearsal');
const facts=require('./report-facts-node'),coverage=require('./report-product-coverage'),sample=require('./report-reading-sample'),{usedPaths}=require('./report-source-ledger');
async function audit(){
 const prior=await three.audit(),run=await fourth.rehearse(),result=run.result;
 assert.equal(result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 const delivered=new Map(result.report.sections.flatMap(s=>s.bodyTopics.map((t,i)=>[s.id+'.'+t,{id:s.id+'.'+t,text:s.body[i],refs:usedPaths(s,t)}])));
 assert.equal(delivered.size,13);assert.equal(result.report.sections.length,8);
 const packet=facts.build(fourth.INPUT,2027),cards=sample.build(packet).cards,free=coverage.alreadyPublicDomainReadings(packet,{includeSourceRefs:true});
 function overlap(id,old,before,after,refs){
  const row=delivered.get(id);assert(row&&old);
  assert(refs.every(ref=>row.refs.includes(ref)));
  if(old.sourceRefs)assert.deepEqual(old.sourceRefs,refs);
  for(const word of before)assert(old.text.includes(word));
  require('./qa-native-domain-overlap-proof').assertDelivered(packet,id,row,after,run.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027'))?.chapters);
  return {id,refs:row.refs,priorRefs:refs,classification:'prior-free-meaning-overlap',priorText:old.text,deliveredText:row.text};
 }
 const overlaps=[
  overlap('saju_core.strength',cards.find(c=>c.id==='birth-month'),['요구와 압박에 대응','표현 방식과 정해진 규칙'],['갑작스러운 요구에 대응','다른 방법을 제안'],['natal.month.stem','natal.month.hidden.癸']),
  overlap('money.earning',free.find(c=>c.id==='money.earning'),['기존 절차를 바꿀 때','반복해서 들어갈 비용'],['기존 방법과 다른 방법','반복하는 비용'],['natal.month.hidden.癸','natal.hour.hidden.乙']),
  overlap('career.workstyle',free.find(c=>c.id==='career.workstyle'),['기존 지침이나 조언','제안한 방법을 어떤 기준으로 검증'],['설명을 듣고 배우며','기존 방법을 바꿔 제안'],['natal.year.stem','natal.month.hidden.癸']),
  overlap('year_2027.change',cards.find(c=>c.id==='annual-2027'),['정해진 역할과 규칙','입춘'],['정해진 역할과 규칙','입춘'],['facts.annualTenGods'])
 ];
 const framework=['agreement','energy','planning'].map(t=>delivered.get('mbti_contradiction.'+t));assert(framework.every(x=>x.refs.includes('person.mbti')));
 const candidates=['saju_core.temperament','money.spending','relationship.closeness','relationship.conflict','year_2027_career.change','year_2027_relationship.change'].map(id=>delivered.get(id));
 assert.equal(new Set([...overlaps,...framework,...candidates].map(x=>x.id)).size,13);
 const conflict=delivered.get('relationship.conflict'),core=delivered.get('saju_core.strength'),annual=delivered.get('year_2027_relationship.change');
 assert.deepEqual(conflict.refs,['facts.natalClashes']);assert.match(conflict.text,/태어난 날의 아래 글자는 말을.*태어난 달의 아래 글자는 쥐를/);
 assert.match(conflict.text,/그대로 보관하고 싶고.*처분하고 싶다면/);
 assert.doesNotMatch(core.text,/태어난 달과 날의 아랫글자는 서로 맞서는 관계/);
 assert(!core.refs.includes('facts.natalBranchRelations'));
 const ctx=packet.facts.targetYearBranchContext.annualContext.day;
 assert(ctx.otherRelationsTouchingDay.some(r=>r.origin==='natal'&&r.type==='육합'&&r.branches==='午未'&&r.positions.includes('hour')));
 assert.match(annual.text,/서로 짝을 이룹니다/);assert.match(annual.text,/태어난 시간의 아래 글자에도 양이 있습니다/);assert.match(annual.text,/오전에만.*저녁에만/);
 assert.deepEqual(delivered.get('year_2027_career.change').refs,['annual.stem','natal.year.hidden.丙']);
 assert.deepEqual(delivered.get('money.spending').refs,['natal.hour.hidden.乙']);
 assert.match(delivered.get('money.spending').text,/적금을 유지/);assert.match(delivered.get('money.spending').text,/대출을 상환/);
 const union=[...new Set([...prior.syntheticDeliveredTopicUnion,...delivered.keys()])].sort();
 const newlyDelivered=union.filter(id=>!prior.syntheticDeliveredTopicUnion.includes(id));
 assert.deepEqual(newlyDelivered,['relationship.conflict','year_2027_career.change','year_2027_relationship.change']);
 assert.equal(union.length,18);
 return {kind:'four-exact-authored-offline-artifacts-editorial-review',priorReports:{money94:12,pressure82:11,money64:12},money90:{deliveredTopics:13,priorFreeMeaningOverlap:overlaps.length,selfReportedFramework:framework.length,unapprovedApplicationCandidates:candidates.length,overlaps,framework,candidates},newlyDelivered,syntheticDeliveredTopicUnion:union,
  natalDayPairRecappedByCore:false,annualRelationshipPairAlreadyNatal:true,annualRepeatExplicitlyDistinguished:true,actualWarnings:result.qa.warnings,actualModelCalls:0,merchantCalls:0,editorialApproved:false,saleApproved:false};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(process.argv.includes('--summary')?{priorReports:x.priorReports,money90:{deliveredTopics:x.money90.deliveredTopics,priorFreeMeaningOverlap:x.money90.priorFreeMeaningOverlap,selfReportedFramework:x.money90.selfReportedFramework,unapprovedApplicationCandidates:x.money90.unapprovedApplicationCandidates},newlyDelivered:x.newlyDelivered,unionCount:x.syntheticDeliveredTopicUnion.length,natalDayPairRecappedByCore:x.natalDayPairRecappedByCore,annualRelationshipPairAlreadyNatal:x.annualRelationshipPairAlreadyNatal,actualWarnings:x.actualWarnings,editorialApproved:false,saleApproved:false,actualModelCalls:0}:x,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={audit};
