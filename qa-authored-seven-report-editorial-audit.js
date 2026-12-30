'use strict';
// Actual whole offline mock comparison, not provider/editorial approval.
const assert=require('node:assert/strict'),six=require('./qa-authored-six-report-editorial-audit'),seven=require('./qa-authored-work62-full-rehearsal'),facts=require('./report-facts-node'),coverage=require('./report-product-coverage'),sample=require('./report-reading-sample'),{usedPaths}=require('./report-source-ledger');
async function audit(){
 const prior=await six.audit(),run=await seven.rehearse(),result=run.result;
 assert.equal(result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 const rows=new Map(result.report.sections.flatMap(s=>s.bodyTopics.map((t,i)=>[s.id+'.'+t,{id:s.id+'.'+t,text:s.body[i],refs:usedPaths(s,t)}])));
 assert.equal(rows.size,13);assert.equal(result.report.sections.length,7);
 const p=facts.build(seven.INPUT,2027),cards=sample.build(p).cards,free=coverage.alreadyPublicDomainReadings(p,{includeSourceRefs:true});
 const overlaps=[
 ['saju_core.strength',cards.find(x=>x.id==='birth-month'),['요구와 압박에 대응','동료'],['갑작스러운 요구','자기 몫'],['natal.month.stem','natal.month.hidden.戊']],
 ['money.earning',free.find(x=>x.id==='money.earning'),['기존 절차를 바꿀','외부에서 필요한 자원'],['기존 방법을 바꾸어','외부에서 필요한 자원'],['natal.hour.hidden.辛','natal.year.stem']],
 ['career.workstyle',free.find(x=>x.id==='career.workstyle'),['낯선 방법의 원리','제안한 방법'],['낯선 자료를 자기 방식으로 이해','기존 방법을 바꾸어'],['natal.year.hidden.丙','natal.hour.hidden.辛']],
 ['year_2027.change',cards.find(x=>x.id==='annual-2027'),['배우거나 도움을 받아','입춘'],['도움을 받아 필요한 내용을 배우','입춘'],['facts.annualTenGods']]
 ].map(([id,old,before,after,refs])=>{const row=rows.get(id);assert(old&&row&&refs.every(r=>row.refs.includes(r)));if(old.sourceRefs)assert.deepEqual(old.sourceRefs,refs);for(const q of before)assert(old.text.includes(q));require('./qa-native-domain-overlap-proof').assertDelivered(p,id,row,after,run.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027'))?.chapters);return {id,refs:row.refs,priorRefs:refs,classification:'prior-free-meaning-overlap',priorText:old.text,deliveredText:row.text};});
 const mbti=['agreement','energy','planning'].map(t=>rows.get('mbti_contradiction.'+t));assert(mbti.every(x=>x.refs.includes('person.mbti')));
 const candidates=['saju_core.temperament','money.spending','money.risk','career.growth','relationship.closeness','year_2027_career.change'].map(id=>rows.get(id));assert.equal(new Set([...overlaps,...mbti,...candidates].map(x=>x.id)).size,13);
 const locks=run.requests.find(x=>x.chapters.includes('money'));
 assert.equal(rows.get('money.risk').text,locks.riskLock.text);assert.deepEqual(rows.get('money.risk').refs,locks.riskLock.sourceRefs);
 assert.equal(rows.get('career.growth').text,locks.growthLock.text);assert.deepEqual(rows.get('career.growth').refs,locks.growthLock.sourceRefs);
 assert(!rows.get('saju_core.strength').refs.includes('facts.natalBranchRelations'));assert(!rows.get('saju_core.strength').text.includes('맞서는 관계'));
 assert(rows.get('money.spending').refs.includes('natal.month.hidden.癸'));assert(rows.get('career.workstyle').refs.includes('natal.year.hidden.丙'));assert(rows.get('year_2027_career.change').refs.includes('natal.year.hidden.丙'));
 assert.equal(p.facts.annualTenGods.stemTenGod,'정인');assert(p.facts.tenGods.hour.hiddenStems.some(r=>r.stem==='丁'&&r.tenGod==='정인'));
 assert(!free.some(r=>locks.riskLock.sourceRefs.every(ref=>r.sourceRefs.includes(ref))||locks.growthLock.sourceRefs.every(ref=>r.sourceRefs.includes(ref))));
 const union=[...new Set([...prior.syntheticDeliveredTopicUnion,...rows.keys()])].sort(),newlyDelivered=union.filter(id=>!prior.syntheticDeliveredTopicUnion.includes(id));assert.deepEqual(newlyDelivered,['career.growth','money.risk']);assert.equal(union.length,24);
 return {kind:'seven-actual-offline-artifacts-editorial-review',priorCounts:[12,11,12,13,12,13],work62:{deliveredTopics:13,priorFreeMeaningOverlap:overlaps.length,selfReportedFramework:mbti.length,unapprovedApplicationCandidates:candidates.length,overlaps,mbti,candidates},newlyDelivered,syntheticDeliveredTopicUnion:union,riskSharesHiddenWealthWithSpending:true,growthSharesYearRoleWithFreeAndAnnual:true,annualGrowthRoleAlreadyNatal:true,actualWarnings:result.qa.warnings,actualModelCalls:0,merchantCalls:0,editorialApproved:false,saleApproved:false};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(process.argv.includes('--summary')?{priorCounts:x.priorCounts,work62:{deliveredTopics:x.work62.deliveredTopics,priorFreeMeaningOverlap:x.work62.priorFreeMeaningOverlap,selfReportedFramework:x.work62.selfReportedFramework,unapprovedApplicationCandidates:x.work62.unapprovedApplicationCandidates},newlyDelivered:x.newlyDelivered,unionCount:x.syntheticDeliveredTopicUnion.length,riskSharesHiddenWealthWithSpending:x.riskSharesHiddenWealthWithSpending,growthSharesYearRoleWithFreeAndAnnual:x.growthSharesYearRoleWithFreeAndAnnual,annualGrowthRoleAlreadyNatal:x.annualGrowthRoleAlreadyNatal,actualWarnings:x.actualWarnings,editorialApproved:x.editorialApproved,saleApproved:x.saleApproved,actualModelCalls:x.actualModelCalls}:x,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={audit};
