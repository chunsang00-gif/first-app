'use strict';
// Actual locally authored, normal-route fifth report compared with the
// previous four artifacts. Structural delivery is not editorial approval.
const assert=require('node:assert/strict');
const four=require('./qa-authored-four-report-editorial-audit'),fifth=require('./qa-authored-money00-full-rehearsal');
const facts=require('./report-facts-node'),coverage=require('./report-product-coverage'),sample=require('./report-reading-sample'),{usedPaths}=require('./report-source-ledger');
async function audit(){
 const prior=await four.audit(),run=await fifth.rehearse(),result=run.result;
 assert.equal(result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 const delivered=new Map(result.report.sections.flatMap(s=>s.bodyTopics.map((t,i)=>[s.id+'.'+t,{id:s.id+'.'+t,text:s.body[i],refs:usedPaths(s,t)}])));
 assert.equal(delivered.size,12);assert.equal(result.report.sections.length,7);
 const packet=facts.build(fifth.INPUT,2027),cards=sample.build(packet).cards,free=coverage.alreadyPublicDomainReadings(packet,{includeSourceRefs:true});
 function overlap(id,old,before,after,refs){
  const row=delivered.get(id);assert(row&&old);assert(refs.every(ref=>row.refs.includes(ref)));
  if(old.sourceRefs)assert.deepEqual(old.sourceRefs,refs);
  for(const word of before)assert(old.text.includes(word));
  require('./qa-native-domain-overlap-proof').assertDelivered(packet,id,row,after,run.requests.find(q=>q.stage==='body'&&q.chapters.includes('year_2027'))?.chapters);
  return {id,refs:row.refs,priorRefs:refs,classification:'prior-free-meaning-overlap',priorText:old.text,deliveredText:row.text};
 }
 const overlaps=[
  overlap('saju_core.strength',cards.find(c=>c.id==='birth-month'),['새로운 방식을 스스로 이해','자원을 꾸준히 돌보고 관리'],['낯선 자료를 자기 방식으로 이해','반복되는 비용'],['natal.month.stem','natal.month.hidden.丙']),
  overlap('money.earning',free.find(c=>c.id==='money.earning'),['완성해서 전달할 결과물','반복해서 들어갈 비용'],['결과물을 만들어 표현','반복해서 드는 비용'],['natal.year.hidden.乙','natal.month.hidden.丙']),
  overlap('career.workstyle',free.find(c=>c.id==='career.workstyle'),['기존 지침이나 조언','완성된 결과물'],['도움과 설명을 받아 배우는','결과물을 완성'],['natal.year.stem','natal.year.hidden.乙']),
  overlap('year_2027.change',cards.find(c=>c.id==='annual-2027'),['바깥에서 기회와 자원','입춘'],['외부 자원을 확보','입춘'],['facts.annualTenGods'])
 ];
 const mbti=['agreement','energy','planning'].map(t=>delivered.get('mbti_contradiction.'+t));assert(mbti.every(r=>r.refs.includes('person.mbti')));
 const candidates=['saju_core.temperament','money.spending','relationship.closeness','relationship.coordination','year_2027_money.change'].map(id=>delivered.get(id));
 assert.equal(new Set([...overlaps,...mbti,...candidates].map(r=>r.id)).size,12);
 const h=require('./report-paid-natal-day-harmony'),proof=h.candidate(packet),row=delivered.get('relationship.coordination');
 const priorHarmony=h.canonicalReader(packet,proof),native=fifth.singletonProof(run).rows.coordination;
 assert.deepEqual(row.refs,proof.sourceRefs);assert.deepEqual(native.sourceRefs,proof.sourceRefs);assert.equal(row.text,native.text);
 assert.match(priorHarmony.text,/닭을 나타냅니다.*용을 나타냅니다/);assert.notEqual(row.text,priorHarmony.text);
 for(const k of ['interpretation','condition','limit'])assert.equal(native[k],priorHarmony[k]);
 assert(row.text.includes('짝 관계')&&row.text.includes('사진'));
 assert.deepEqual(delivered.get('year_2027_money.change').refs,['annual.stem','natal.month.hidden.丙']);
 assert.equal(packet.facts.annualTenGods.stemTenGod,'편재');assert(packet.facts.tenGods.hour.hiddenStems.some(r=>r.stem==='丁'&&r.tenGod==='편재'));
 const union=[...new Set([...prior.syntheticDeliveredTopicUnion,...delivered.keys()])].sort(),newlyDelivered=union.filter(id=>!prior.syntheticDeliveredTopicUnion.includes(id));
 assert.deepEqual(newlyDelivered,['relationship.coordination','year_2027_money.change']);assert.equal(union.length,20);
 return {kind:'five-exact-authored-offline-artifacts-editorial-review',priorCounts:[12,11,12,13],money00:{deliveredTopics:12,priorFreeMeaningOverlap:overlaps.length,selfReportedFramework:mbti.length,unapprovedApplicationCandidates:candidates.length,overlaps,mbti,candidates},newlyDelivered,syntheticDeliveredTopicUnion:union,annualMoneyRoleAlreadyNatal:true,actualWarnings:result.qa.warnings,actualModelCalls:0,merchantCalls:0,editorialApproved:false,saleApproved:false};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(process.argv.includes('--summary')?{priorCounts:x.priorCounts,money00:{deliveredTopics:x.money00.deliveredTopics,priorFreeMeaningOverlap:x.money00.priorFreeMeaningOverlap,selfReportedFramework:x.money00.selfReportedFramework,unapprovedApplicationCandidates:x.money00.unapprovedApplicationCandidates},newlyDelivered:x.newlyDelivered,unionCount:x.syntheticDeliveredTopicUnion.length,annualMoneyRoleAlreadyNatal:x.annualMoneyRoleAlreadyNatal,actualWarnings:x.actualWarnings,editorialApproved:false,saleApproved:false,actualModelCalls:0}:x,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={audit};
