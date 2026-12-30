'use strict';
// Exact synthetic editorial review of two ACTUAL delivered mock artifacts.
// Classification is a manual fixture-specific finding backed by source IDs
// and prose, not an automated expert assessment of the traditional methods.
const assert=require('node:assert/strict');
const pressure=require('./qa-authored-pressure-full-rehearsal'),money=require('./qa-authored-money-full-rehearsal');
const facts=require('./report-facts-node'),coverage=require('./report-product-coverage'),sample=require('./report-reading-sample');
const {usedPaths}=require('./report-source-ledger');
function byTopic(result){
 return new Map(result.report.sections.flatMap(s=>s.bodyTopics.map((t,i)=>[s.id+'.'+t,{id:s.id+'.'+t,text:s.body[i],refs:usedPaths(s,t)}])));
}
async function audit(){
 const p=await pressure.rehearse(),m=await money.rehearse();
 assert.equal(p.result.status,'ready');assert.equal(m.result.status,'ready');
 const pr=byTopic(p.result),mr=byTopic(m.result);
 assert.equal(pr.size,11);assert.equal(mr.size,12);
 const deliveredTopicUnion=[...new Set([...pr.keys(),...mr.keys()])].sort();
 assert.equal(deliveredTopicUnion.length,13);
 assert.equal(p.actualModelCalls,0);assert.equal(m.actualModelCalls,0);
 const packet=facts.build(pressure.INPUT,2027);
 assert.notDeepEqual(packet.chart,facts.build(money.INPUT,2027).chart);
 const free=coverage.alreadyPublicDomainReadings(packet,{includeSourceRefs:true}),cards=sample.build(packet).cards;
 const preview=coverage.purchasePreview(coverage.calculate(pressure.INPUT));
 assert(!Object.hasOwn(preview,'readingSample')&&!Object.hasOwn(preview,'interpretivePreviews'));
 function overlap(id,base,prior,actual,refs){
  const row=pr.get(id);assert(row&&base);
  assert(refs.every(r=>row.refs.includes(r)));
  if(base.sourceRefs)assert.deepEqual(base.sourceRefs,refs);
  for(const x of prior)assert(base.text.includes(x),id+' prior '+x);
  if(id==='year_2027.change')require('./qa-native-domain-overlap-proof').assertDelivered(packet,id,row,actual,p.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027'))?.chapters);else for(const x of actual)assert(row.text.includes(x),id+' actual '+x);
  return {id,refs:row.refs,priorRefs:refs,classification:'prior-free-meaning-overlap',priorText:base.text,deliveredText:row.text};
 }
 const overlapping=[
  overlap('saju_core.strength',cards.find(c=>c.id==='birth-month'),['표현 방식과 정해진 규칙','몫을 나누는 문제'],['다른 방법을 제안','자원을 나누는'],['natal.month.stem','natal.month.hidden.己']),
  overlap('money.earning',free.find(c=>c.id==='money.earning'),['기존 절차를 바꿀 때','반복해서 들어갈 비용'],['개선이','비용 관리를'],['natal.year.stem','natal.month.hidden.癸']),
  overlap('career.workstyle',free.find(c=>c.id==='career.workstyle'),['기존 지침이나 조언','제안한 방법을 어떤 기준으로 검증'],['지침과 배움','변경 제안을 제약'],['natal.day.hidden.丁','natal.year.stem']),
  overlap('year_2027.change',cards.find(c=>c.id==='annual-2027'),['도움을 받아 익히는','입춘'],['도움과 가르침을 받아 배우는','입춘'],['facts.annualTenGods'])
 ];
 const mbti=['agreement','energy','planning'].map(t=>pr.get('mbti_contradiction.'+t));
 assert(mbti.every(x=>x.refs.includes('person.mbti')));
 const candidates=['saju_core.temperament','career.change','relationship.closeness','year_2027.impact'].map(id=>pr.get(id));
 assert.equal(new Set([...overlapping,...mbti,...candidates].map(r=>r.id)).size,11);
 assert.deepEqual(pr.get('saju_core.temperament').refs,['natal.hour.stem','natal.hour.hidden.乙']);
 assert.deepEqual(mr.get('saju_core.temperament').refs,['natal.hour.stem','natal.hour.hidden.己']);
 assert.match(pr.get('saju_core.temperament').text,/마감 일정을 조정할 때/);
 assert.match(pr.get('saju_core.temperament').text,/업무 요청을 거절할 때/);
 assert.match(mr.get('money.spending').text,/적금을 유지/);
 assert.match(mr.get('money.spending').text,/대출을 상환/);
 assert.deepEqual(pr.get('career.change').refs,['fortune.activeDecade','natal.day.hidden.丁']);
 assert(!mr.has('career.change'));
 assert.deepEqual(pr.get('relationship.closeness').refs,['natal.day.hidden.辛','natal.day.hidden.丁']);
 assert.deepEqual(mr.get('relationship.closeness').refs,['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁']);
 // Not new 2027 symbols: the exact annual day pair already existed at the
 // birth hour. The delivered annual body must distinguish this exact
 // repetition from the other natal pair observations.
 const day=packet.facts.targetYearBranchContext.annualContext.day;
 assert.equal(packet.chart.day[1],'戌');assert.equal(packet.chart.hour[1],'未');
 assert.equal(packet.targetYear.pillar[1],'未');
 assert(day.otherRelationsTouchingDay.some(r=>r.origin==='natal'&&r.branches==='戌未'&&r.positions.includes('hour')));
 assert.match(pr.get('year_2027.impact').text,/태어난 시간의 아래 글자도 양을 나타냅니다/);
 assert.match(pr.get('year_2027.impact').text,/같은 두 가지 분류가 이미 있어 2027년에 새로 생긴 관계 종류라고 보지 않습니다/);
 assert.doesNotMatch(mr.get('year_2027.impact').text,/새로 생긴 관계 종류/);
 return {kind:'two-exact-authored-offline-artifacts-editorial-review',
  pressure:{deliveredTopics:11,priorFreeMeaningOverlap:overlapping.length,selfReportedFramework:mbti.length,unapprovedApplicationCandidates:candidates.length,overlapping,mbti,candidates},
  money:{deliveredTopics:12,comparisonTopics:[mr.get('saju_core.temperament'),mr.get('money.spending'),mr.get('relationship.closeness')]},
  syntheticDeliveredTopicUnion:deliveredTopicUnion,
  pressureAnnualDayPairAlreadyNatal:true,pressureNormalPurchaseBlocked:true,priorDesignExposedByPurchasePreview:false,actualModelCalls:0,merchantCalls:0,editorialApproved:false,saleApproved:false};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(process.argv.includes('--summary')?{pressure:{deliveredTopics:x.pressure.deliveredTopics,priorFreeMeaningOverlap:x.pressure.priorFreeMeaningOverlap,selfReportedFramework:x.pressure.selfReportedFramework,unapprovedApplicationCandidates:x.pressure.unapprovedApplicationCandidates},money:{deliveredTopics:x.money.deliveredTopics},syntheticDeliveredTopicUnionCount:x.syntheticDeliveredTopicUnion.length,pressureAnnualDayPairAlreadyNatal:x.pressureAnnualDayPairAlreadyNatal,editorialApproved:false,saleApproved:false,actualModelCalls:0}:x,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={audit};
