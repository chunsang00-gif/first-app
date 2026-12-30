'use strict';
// The overlap audits retain their existing free-text and ordered-ledger checks.
// For a newly eligible ordinary exact domain reader, compare the entire
// delivered paragraph against an independently rebuilt source proof instead
// of checking superseded preview phrases. Unsupported/legacy rows still
// require every historical lexical control.
const assert=require('node:assert/strict');
const G=require('./report-analysis-guidance'),W=require('./report-generation-request'),D=require('./report-native-domain-readers');
function assertDelivered(packet,id,row,legacyWords){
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
 for(const word of legacyWords)assert(row.text.includes(word),id+' legacy delivered '+word);
}
module.exports={assertDelivered};
