'use strict';
// The overlap audits retain their existing free-text and ordered-ledger checks.
// For a newly eligible ordinary exact domain reader, compare the entire
// delivered paragraph against an independently rebuilt source proof instead
// of checking superseded preview phrases. Unsupported/legacy rows still
// require every historical lexical control.
const assert=require('node:assert/strict');
const G=require('./report-analysis-guidance'),W=require('./report-generation-request'),D=require('./report-native-domain-readers');
function assertDelivered(packet,id,row,legacyWords,annualBatch){
 const [chapter,topic]=id.split('.');
 if((chapter==='money'&&topic==='earning')||(chapter==='career'&&topic==='workstyle')){
  const ids=[chapter],p={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
  const compiled=W.compile(p),proof=D.build(packet,compiled.task.chapters[chapter].topics[topic],compiled.source,chapter);
  if(proof){
   assert.equal(proof.additionalPaidTopic,false);
   assert.equal(proof.independentPaidValueApproved,false);
   assert.deepEqual(row.refs,proof.sourceRefs,id+' native exact ordered refs');
   assert.equal(row.text,proof.text,id+' native exact source-owned prose');
   return;
  }
 }
 if(chapter==='year_2027'&&topic==='change'){
  // The ordinary annual authoring may qualify in a sole year_2027 or
  // exact combined year_2027/money request. Still use the actual generated
  // batch and canonical qualifier; never synthesize a different eligibility.
  assert(Array.isArray(annualBatch)&&annualBatch.includes(chapter),'actual annual batch missing');
  const ids=annualBatch,plan=G.preflight(packet),work=require('./report-paid-annual-reading').workComparisonInYear(plan);
  let p={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:plan},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],paidAnnualNatalRepeat:true,...(work?{annualWorkInYearRef:work}:{})};
  const reader=require('./report-native-annual-reader'),domain=require('./report-native-annual-domain-reader');
  // The actual combined ordinary server lane also requires an exact annual
  // money proof. Do not infer promotion from the general reader alone.
  if(ids.length===2&&ids[0]==='year_2027'&&ids[1]==='year_2027_money'&&domain.qualify(p))p={...p,paidNativeAnnualDomainReader:true};
  const eligible=(ids.length===1||p.paidNativeAnnualDomainReader===true)&&reader.qualify(p);
  const compiled=W.compile(p),proof=eligible?reader.build(packet,compiled.task.chapters[chapter].topics[topic],compiled.source):null;
  if(proof){
   assert.equal(proof.additionalPaidTopic,false);
   assert.equal(proof.noEventPrediction,true);
   assert.equal(proof.saleApproved,false);
   assert.deepEqual(row.refs,proof.sourceRefs,id+' native exact annual ordered refs');
   assert.equal(row.text,proof.text,id+' native exact annual prose');
   return;
  }
 }
 for(const word of legacyWords)assert(row.text.includes(word),id+' legacy delivered '+word);
}
// Actual normal annual-domain batch, not the synthetic multi-chapter
// proof lookup used by older authored tests. Preserve their old proof
// checks while expecting the independently re-derived current prose.
function annualDomainProof(packet,chapter,actualBatch){
 assert(Array.isArray(actualBatch)&&actualBatch.includes(chapter),'actual annual domain batch missing');
 const reader=require('./report-native-annual-domain-reader');
 const plan=G.preflight(packet),p={stage:'body',facts:packet,requestedSections:actualBatch,analysisGuidance:{...G.forRequest(actualBatch,packet.person.mbti),editorialBlueprint:Object.fromEntries(actualBatch.map(id=>[id,plan[id]]))},...(actualBatch.includes('year_2027')?{paidAnnualNatalRepeat:true}:{})};
 assert(reader.qualify(p),chapter+' expected normal native proof');
 const c=W.compile(p),proof=reader.build(packet,c.task.chapters[chapter].topics.change,c.source,chapter);
 assert.equal(proof.kind,'verified-native-annual-domain-reader-v1');
 return proof;
}
function expressionProof(packet,capturedTask){
 const reader=require('./report-native-relationship-expression'),ids=['relationship'];
 const p={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)}};
 assert(reader.qualify(p),'expected native expression in actual normal relationship singleton');
 const c=W.compile(p),proof=reader.build(packet,c.task.chapters.relationship.topics.expression,c.source);
 assert.equal(proof.kind,'verified-native-relationship-expression-reader-v1');
 assert.deepEqual(capturedTask.sourceOwnedNativeRelationshipExpressionReader,proof);
 assert.deepEqual(capturedTask.sourceOwnedExpressionReader,c.task.chapters.relationship.topics.expression.sourceOwnedExpressionReader);
 return proof;
}
// Old authored fixture titles are retained as independent legacy proof
// controls. For exact ordinary native workstyle anchor, only the full
// verified new title and judgment may replace that old canonical header.
function assertCareerHeader(packet,run,oldTitle,expectedRole){
 const ids=run.requests.find(q=>q.stage==='body'&&q.chapters.includes('career'))?.chapters;
 assert(Array.isArray(ids)&&ids.includes('career'));
 const plan=G.preflight(packet),req={stage:'body',facts:packet,requestedSections:ids,paidCompactDomainContext:true,
  analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,plan[id]]))}};
 if(require('./report-native-buyer-spending').qualify(req))req.paidNativeBuyerSpending=true;
 if(ids.includes('money')&&D.qualify(req,'money'))req.paidNativeEarningReader=true;
 const eligible=D.qualify(req,'career');assert.equal(eligible,expectedRole!==null,'exact native career header scope');
 const legacy=W.compile(req),old=require('./report-paid-career-decade-reading').canonicalCareerChapterHeader(packet,legacy.task.chapters.career);
 assert.equal(old.title,oldTitle,'historical header remains exact');
 const actual=run.result.report.sections.find(s=>s.id==='career');assert(actual);
 if(!eligible){assert.equal(actual.title,old.title);assert.equal(actual.keyJudgment,old.keyJudgment);return;}
 req.paidNativeWorkstyleReader=true;
 const c=W.compile(req),h=c.task.chapters.career.sourceOwnedNativeChapterHeader,helper=require('./report-native-career-header');
 const independent={
  '정인|식신':['배운 방법과 완성한 결과','설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.'],
  '정인|상관':['새 방법을 제안하기 전에','기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.'],
  '편인|식신':['낯선 방법을 익혀 결과로 확인하기','새 방법의 원리를 이해했다면 실제로 원하는 결과가 나왔는지도 살펴보세요.'],
  '편인|상관':['기존 방법을 바꿔 볼 때','새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.']
 };
 assert.deepEqual(h,helper.build(req,c.task.chapters.career,c.source));assert.equal(h.roleKey,expectedRole);
 assert.deepEqual(h.priorHeader,old);assert.equal(h.additionalPaidTopic,false);assert.equal(h.observedWorkOutcome,false);assert.equal(h.careerOutcomePredicted,false);
 assert.deepEqual([h.title,h.keyJudgment],independent[expectedRole]);
 assert.deepEqual([actual.title,actual.keyJudgment],independent[expectedRole]);
 helper.assertSection(req,c,run.result.report.sections);
 const cp=run.checkpoints.flatMap(x=>x.sections).find(s=>s.id==='career');
 assert(cp);assert.deepEqual([cp.title,cp.keyJudgment],independent[expectedRole]);
}
module.exports={assertDelivered,annualDomainProof,expressionProof,assertCareerHeader};
