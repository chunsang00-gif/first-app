'use strict';
// Comparison uses actual whole local mocks, never invented topic counts.
const assert=require('node:assert/strict'),five=require('./qa-authored-five-report-editorial-audit'),six=require('./qa-authored-stress86-full-rehearsal'),facts=require('./report-facts-node'),coverage=require('./report-product-coverage'),sample=require('./report-reading-sample'),{usedPaths}=require('./report-source-ledger');
async function audit(){
 const prior=await five.audit(),run=await six.rehearse(),result=run.result;
 assert.equal(result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 const rows=new Map(result.report.sections.flatMap(s=>s.bodyTopics.map((t,i)=>[s.id+'.'+t,{id:s.id+'.'+t,text:s.body[i],refs:usedPaths(s,t)}])));
 assert.equal(rows.size,13);assert.equal(result.report.sections.length,8);
 const p=facts.build(six.INPUT,2027),cards=sample.build(p).cards,free=coverage.alreadyPublicDomainReadings(p,{includeSourceRefs:true});
 const overlaps=[
 ['saju_core.strength',cards.find(x=>x.id==='birth-month'),['정해진 역할과 규칙','몫을 나누는'],['정해진 역할과 규칙','공동 자원을 배분'],['natal.month.stem','natal.month.hidden.庚']],
 ['money.earning',free.find(x=>x.id==='money.earning'),['기존 절차를 바꿀','반복해서 들어갈 비용'],['기존 방법을 바꾸어','반복되는 비용'],['natal.month.hidden.壬','natal.year.hidden.甲']],
 ['career.workstyle',free.find(x=>x.id==='career.workstyle'),['기존 지침이나 조언','제안한 방법'],['도움과 설명을 받아','기존 방법을 바꾸어'],['natal.year.hidden.戊','natal.month.hidden.壬']],
 ['year_2027.change',cards.find(x=>x.id==='annual-2027'),['요구와 압박에 대응','입춘'],['요구에 대응','입춘'],['facts.annualTenGods']]
 ].map(([id,old,before,after,refs])=>{const row=rows.get(id);assert(old&&row&&refs.every(r=>row.refs.includes(r)));if(old.sourceRefs)assert.deepEqual(old.sourceRefs,refs);for(const q of before)assert(old.text.includes(q));require('./qa-native-domain-overlap-proof').assertDelivered(p,id,row,after,run.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027'))?.chapters);return {id,refs:row.refs,priorRefs:refs,classification:'prior-free-meaning-overlap',priorText:old.text,deliveredText:row.text};});
 const mbti=['agreement','energy','planning'].map(t=>rows.get('mbti_contradiction.'+t));assert(mbti.every(x=>x.refs.includes('person.mbti')));
 const candidates=['saju_core.temperament','money.spending','relationship.closeness','stress.trigger','stress.response','year_2027_career.change'].map(id=>rows.get(id));assert.equal(new Set([...overlaps,...mbti,...candidates].map(x=>x.id)).size,13);
 const locks=run.requests.find(x=>x.chapters.includes('stress')).stressLocks;for(const t of ['trigger','response']){assert.equal(rows.get('stress.'+t).text,locks[t].text);assert.deepEqual(rows.get('stress.'+t).refs,locks[t].sourceRefs);}
 assert(!rows.has('career.growth')&&!rows.has('career.teamwork'));
 const plan=require('./report-analysis-guidance').preflight(p);assert(locks.response.sourceRefs.every(r=>plan.career.topicTasks.growth.allowedSourceRefs.includes(r)));
 assert(rows.get('saju_core.temperament').refs.includes('natal.hour.hidden.丁'));assert(rows.get('year_2027_career.change').refs.includes('natal.year.stem'));
 assert.equal(p.facts.annualTenGods.stemTenGod,'편관');assert(p.facts.tenGods.hour.hiddenStems.some(x=>x.stem==='丁'&&x.tenGod==='편관'));
 assert.deepEqual(require('./report-paid-core-choice-application').alternatives(six.INPUT.readerDecision),{first:['휴식'],second:['계속']});
 assert.deepEqual(run.requests[0].chapters,['saju_core']);assert.equal(run.requests[0].buyerQuestionInWire,false);
 assert.deepEqual(run.requests[1].chapters,['mbti_contradiction','stress']);assert.deepEqual(run.requests[1].buyerQuestionChapters,['stress']);
 assert(!/휴식|계속할지|스트레스/.test(rows.get('saju_core.temperament').text));
 const union=[...new Set([...prior.syntheticDeliveredTopicUnion,...rows.keys()])].sort(),newlyDelivered=union.filter(x=>!prior.syntheticDeliveredTopicUnion.includes(x));assert.deepEqual(newlyDelivered,['stress.response','stress.trigger']);assert.equal(union.length,22);
 return {kind:'six-actual-offline-artifacts-editorial-review',priorCounts:[12,11,12,13,12],stress86:{deliveredTopics:13,priorFreeMeaningOverlap:overlaps.length,selfReportedFramework:mbti.length,unapprovedApplicationCandidates:candidates.length,overlaps,mbti,candidates},newlyDelivered,syntheticDeliveredTopicUnion:union,stressRoleOverlapWithCoreAndAnnual:true,careerGrowthOmitted:true,firstBuyerQuestionParsedAsSingle:false,firstBuyerQuestionOmitted:true,stressBuyerQuestionOnlyInStressChapter:true,actualWarnings:result.qa.warnings,actualModelCalls:0,merchantCalls:0,editorialApproved:false,saleApproved:false};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(process.argv.includes('--summary')?{priorCounts:x.priorCounts,stress86:{deliveredTopics:x.stress86.deliveredTopics,priorFreeMeaningOverlap:x.stress86.priorFreeMeaningOverlap,selfReportedFramework:x.stress86.selfReportedFramework,unapprovedApplicationCandidates:x.stress86.unapprovedApplicationCandidates},newlyDelivered:x.newlyDelivered,unionCount:x.syntheticDeliveredTopicUnion.length,stressRoleOverlapWithCoreAndAnnual:x.stressRoleOverlapWithCoreAndAnnual,careerGrowthOmitted:x.careerGrowthOmitted,firstBuyerQuestionParsedAsSingle:x.firstBuyerQuestionParsedAsSingle,firstBuyerQuestionOmitted:x.firstBuyerQuestionOmitted,stressBuyerQuestionOnlyInStressChapter:x.stressBuyerQuestionOnlyInStressChapter,actualWarnings:x.actualWarnings,editorialApproved:x.editorialApproved,saleApproved:x.saleApproved,actualModelCalls:x.actualModelCalls}:x,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={audit};
