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
module.exports={assertDelivered,annualDomainProof,expressionProof};
