'use strict';
// Third exact authored report adds a real calculated annual group and
// two-root contrast. This is an editorial feasibility audit of offline
// artifacts, not provider generated text or verified customer value.
const assert=require('node:assert/strict');
const two=require('./qa-authored-two-report-editorial-audit');
const third=require('./qa-authored-money64-full-rehearsal');
const facts=require('./report-facts-node'),coverage=require('./report-product-coverage'),sample=require('./report-reading-sample'),{usedPaths}=require('./report-source-ledger');
async function audit(){
 const baseline=await two.audit(),run=await third.rehearse(),result=run.result;
 assert.equal(result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 assert.deepEqual(result.report.finalJudgment,run.authoredSummary);
 const delivered=new Map(result.report.sections.flatMap(s=>s.bodyTopics.map((t,i)=>[s.id+'.'+t,{id:s.id+'.'+t,text:s.body[i],refs:usedPaths(s,t)}])));
 assert.equal(delivered.size,12);
 const packet=facts.build(third.INPUT,2027),cards=sample.build(packet).cards,free=coverage.alreadyPublicDomainReadings(packet,{includeSourceRefs:true});
 function overlap(id,prior,before,after,refs){
  const row=delivered.get(id);assert(row&&prior);
  assert.deepEqual(row.refs,refs);
  if(prior.sourceRefs)assert.deepEqual(prior.sourceRefs,refs);
  for(const word of before)assert(prior.text.includes(word));
  require('./qa-native-domain-overlap-proof').assertDelivered(packet,id,row,after,run.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027'))?.chapters);
  return {id,refs,classification:'prior-free-meaning-overlap',priorText:prior.text,deliveredText:row.text};
 }
 const overlapping=[
  overlap('saju_core.strength',cards.find(c=>c.id==='birth-month'),['결과로 만드는 문제','요구와 압박에 대응'],['결과물을 만들어','갑작스러운 요구에 대응'],['natal.month.stem','natal.month.hidden.己']),
  overlap('money.earning',free.find(c=>c.id==='money.earning'),['전달할 결과물','외부에서 필요한 자원'],['만들어 낼 결과물','외부에서 필요한 재료'],['natal.year.hidden.乙','natal.hour.hidden.丁']),
  overlap('career.workstyle',free.find(c=>c.id==='career.workstyle'),['낯선 방법의 원리','완성된 결과물'],['낯선 자료를 자기 방식으로 이해','결과물을 완성'],['natal.month.hidden.辛','natal.year.hidden.乙']),
  overlap('year_2027.change',cards.find(c=>c.id==='annual-2027'),['바깥에서 기회와 자원','입춘'],['외부 자원을 확보','입춘'],['facts.annualTenGods'])
 ];
 const framework=['agreement','energy','planning'].map(t=>delivered.get('mbti_contradiction.'+t));
 assert(framework.every(x=>x.refs.includes('person.mbti')));
 const candidates=['saju_core.temperament','money.spending','relationship.closeness','year_2027.new_triad','year_2027.root_contrast'].map(id=>delivered.get(id));
 assert.equal(new Set([...overlapping,...framework,...candidates].map(x=>x.id)).size,12);
 for(const [key,module] of [['new_triad','./report-paid-annual-triad'],['root_contrast','./report-paid-annual-root-contrast']]){
  const m=require(module),proof=m.candidate(packet),row=delivered.get('year_2027.'+key);
  assert.deepEqual(row.refs,proof.sourceRefs);assert.equal(row.text,m.canonicalReader(packet,proof).text);
 }
 assert.deepEqual(delivered.get('saju_core.temperament').refs,['natal.hour.stem','natal.hour.hidden.丁']);
 assert.match(delivered.get('money.spending').text,/적금을 유지/);assert.match(delivered.get('money.spending').text,/대출을 상환/);
 assert.match(delivered.get('year_2027.new_triad').text,/돼지.*토끼를.*양 글자는 없었습니다/);
 assert.match(delivered.get('year_2027.root_contrast').text,/달의 소 글자는.*마주 보는 배치지만.*날의 돼지 글자와는 그런 배치가 아닙니다/);
 const union=[...new Set([...baseline.syntheticDeliveredTopicUnion,...delivered.keys()])].sort();
 assert.equal(union.length,15);
 assert.deepEqual(union.filter(x=>!baseline.syntheticDeliveredTopicUnion.includes(x)),['year_2027.new_triad','year_2027.root_contrast']);
 return {kind:'three-exact-authored-offline-artifacts-editorial-review',priorReports:{money94:12,pressure82:11},money64:{deliveredTopics:12,priorFreeMeaningOverlap:overlapping.length,selfReportedFramework:framework.length,unapprovedApplicationCandidates:candidates.length,overlapping,framework,candidates},syntheticDeliveredTopicUnion:union,actualModelCalls:0,merchantCalls:0,editorialApproved:false,saleApproved:false};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(process.argv.includes('--summary')?{priorReports:x.priorReports,money64:{deliveredTopics:x.money64.deliveredTopics,priorFreeMeaningOverlap:x.money64.priorFreeMeaningOverlap,selfReportedFramework:x.money64.selfReportedFramework,unapprovedApplicationCandidates:x.money64.unapprovedApplicationCandidates},unionCount:x.syntheticDeliveredTopicUnion.length,editorialApproved:false,saleApproved:false,actualModelCalls:0}:x,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={audit};
