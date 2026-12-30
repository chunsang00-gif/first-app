'use strict';
// Manual editorial judgments for this EXACT hand-authored offline rehearsal,
// not a general semantic classifier or proof of premium value.
const assert=require('node:assert/strict');
const {INPUT,rehearse}=require('./qa-authored-money-full-rehearsal');
const facts=require('./report-facts-node'),coverage=require('./report-product-coverage');
const sample=require('./report-reading-sample'),{usedPaths}=require('./report-source-ledger');
async function audit(){
 const p=facts.build(INPUT,2027),x=await rehearse(),r=x.result.report;
 assert.equal(x.result.status,'ready');assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 const domain=coverage.alreadyPublicDomainReadings(p,{includeSourceRefs:true}),cards=sample.build(p).cards;
 const cat=coverage.calculate(INPUT),pub=coverage.purchasePreview(cat);
 assert(!Object.hasOwn(pub,'readingSample')&&!Object.hasOwn(pub,'interpretivePreviews'));
 assert.deepEqual(cat.readingSample.cards,cards);
 const rows=r.sections.flatMap(s=>s.bodyTopics.map((t,i)=>({id:s.id+'.'+t,refs:usedPaths(s,t),text:s.body[i]})));
 const row=id=>{let x=rows.find(x=>x.id===id);assert(x,id);return x;};
 const same=(id,baseline,refs,prior,actual)=>{
  const got=row(id);assert.deepEqual(got.refs,refs);assert(baseline);
  if(baseline.sourceRefs)assert.deepEqual(baseline.sourceRefs,refs);
  for(const w of prior)assert(baseline.text.includes(w),id+' prior '+w);
  require('./qa-native-domain-overlap-proof').assertDelivered(p,id,got,actual,x.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027'))?.chapters);
  return {id,refs,baselineId:baseline.id,classification:'prior-free-meaning-overlap',priorText:baseline.text,deliveredText:got.text};
 };
 const overlapped=[
  same('saju_core.strength',cards.find(x=>x.id==='birth-month'),['natal.month.stem','natal.month.hidden.戊'],['각자 맡을 일의 범위','외부에서 필요한 자원을 확보'],['자기 몫을 직접 맡는','돈과 재료를 마련']),
  same('money.earning',domain.find(x=>x.id==='money.earning'),['natal.year.hidden.丁','natal.year.hidden.戊'],['기존 절차를 바꿀 때','외부에서 필요한 자원을 확보'],['기존 방식을 바꾸는','외부 자원을 확보','뒷받침']),
  same('career.workstyle',domain.find(x=>x.id==='career.workstyle'),['natal.hour.hidden.癸','natal.year.hidden.丁'],['기존 지침이나 조언','제안한 방법을 어떤 기준으로 검증'],['지침과 배움','변경 제안을 제약']),
  same('year_2027.change',cards.find(x=>x.id==='annual-2027'),['facts.annualTenGods'],['표현 방식과 정해진 규칙','입춘'],['기존 방식을 바꾸거나 개선','입춘'])
 ];
 assert.equal(p.facts.annualTenGods.stemTenGod,'상관');
 const self=['mbti_contradiction.agreement','mbti_contradiction.energy','mbti_contradiction.planning'].map(id=>{
  const a=row(id);assert(a.refs.includes('person.mbti'));return {...a,classification:'self-reported-framework-not-new-chart-calculation'};
 });
 const candidates=['saju_core.temperament','money.spending','career.teamwork','relationship.closeness','year_2027.impact'].map(id=>({...row(id),classification:'additional-application-candidate-not-approved'}));
 assert.equal(rows.length,12);
 assert.equal(new Set([...overlapped,...self,...candidates].map(x=>x.id)).size,rows.length);
 assert.equal(x.result.qa.releaseGate.deliveryScope.actualAlreadyFreeTopics,1);
 assert.equal(x.result.qa.releaseGate.deliveryScope.actualAdditionalDeliveredTopics,11);
 assert.equal(x.result.qa.releaseGate.deliveryScope.saleApproved,false);
 assert.match(row('year_2027.impact').text,/개, 2027년의 아래 글자는 양/);
 assert.match(row('career.teamwork').text,/동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다/);
 assert.match(row('career.teamwork').text,/결과를 확인할 책임을 바꾸는 합의는 별개/);
 assert.deepEqual(row('career.teamwork').refs,['natal.year.stem','natal.year.hidden.辛']);
 assert.deepEqual(row('relationship.closeness').refs,['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁']);
 assert.match(row('relationship.closeness').text,/서로 다시 이야기를 나눠야/);
 return {kind:'exact-synthetic-editorial-review-only',actualDeliveredTopics:12,priorFreeMeaningOverlap:overlapped.length,selfReportedFramework:self.length,unapprovedApplicationCandidates:candidates.length,overlapped,self,candidates,priorDesignTextExposedByPurchasePreview:false,editorialApproved:false,saleApproved:false,actualModelCalls:0,merchantCalls:0};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(process.argv.includes('--summary')?{actualDeliveredTopics:x.actualDeliveredTopics,priorFreeMeaningOverlap:x.priorFreeMeaningOverlap,selfReportedFramework:x.selfReportedFramework,unapprovedApplicationCandidates:x.unapprovedApplicationCandidates,editorialApproved:x.editorialApproved,saleApproved:x.saleApproved,actualModelCalls:x.actualModelCalls}:x,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={audit};
