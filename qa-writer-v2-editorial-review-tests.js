'use strict';
// All review records below are synthetic test inputs, never actual editorial approval.
const assert=require('node:assert/strict');
const gate=require('./qa-writer-v2-editorial-review');
const {candidate}=require('./qa-writer-v2-authored-prose-tests');
const author={id:'qa-author',role:'author'};
const reviewer={id:'qa-editor',role:'independent-reviewer'};
function reviewsFor(packet){
 return Object.entries(packet.scopes).map(([scope,entry])=>({
  scope,candidateDigest:packet.candidateDigest,sourceDigest:packet.sourceDigest,
  reviewDigest:entry.reviewDigest,reviewer:{...reviewer},
  criteria:Object.fromEntries(entry.criteria.map(name=>[name,{verdict:'pass',reason:'Synthetic affirmative test record only'}]))
 }));
}
async function run(){
 assert.equal(process.env.NODE_ENV,'test');
 const native=global.fetch;global.fetch=()=>{throw Error('QA_NETWORK_FORBIDDEN')};
 try{
  const original=await candidate('money94');
  const packet=await gate.prepare('money94',original,author);
  assert.equal(packet.status,'awaiting-review-records');
  assert.deepEqual(Object.keys(packet.scopes),['chapter','temperament','strength']);
  assert(packet.scopes.temperament.criteria.includes('distinctValueBeyondFree'));
  assert(packet.scopes.strength.criteria.includes('freeRecapNotPaid'));
  assert(!packet.scopes.strength.criteria.includes('distinctValueBeyondFree'));
  const records=reviewsFor(packet);
  const before=JSON.stringify([original,author,records]);
  const pass=await gate.decide('money94',original,author,records);
  assert.equal(pass.status,'review-records-complete-qa-only');
  for(const k of ['editorialApproved','independentValueApproved','saleApproved','productionAuthorized'])assert.equal(pass[k],false);
  assert.equal(pass.authenticatedReviewerIdentity,false);
  assert.equal(pass.providerCalls,0);
  assert.equal(JSON.stringify([original,author,records]),before);
  const cases=[
   ['missing review',c=>{c.records.pop()}],
   ['extra duplicate',c=>{c.records.push(structuredClone(c.records[1]))}],
   ['extra contradictory',c=>{const r=structuredClone(c.records[1]);r.criteria.sourceFaithful.verdict='fail';c.records.push(r)}],
   ['unknown scope',c=>{c.records[2].scope='extra'}],
   ['wrong candidate digest',c=>{c.records[0].candidateDigest='0'.repeat(64)}],
   ['wrong source digest',c=>{c.records[0].sourceDigest='a'.repeat(64)}],
   ['wrong scope digest',c=>{c.records[1].reviewDigest=c.records[2].reviewDigest}],
   ['author reviews own',c=>{c.records[0].reviewer.id=c.author.id}],
   ['wrong reviewer role',c=>{c.records[1].reviewer.role='author'}],
   ['reviewer alias uppercase',c=>{c.records[1].reviewer.id='QA-AUTHOR'}],
   ['reviewer alias whitespace',c=>{c.records[1].reviewer.id=' qa-author '}],
   ['author changed',c=>{c.author.id='other-author'}],
   ['failed criterion',c=>{c.records[1].criteria.sourceFaithful.verdict='fail'}],
   ['deferred criterion',c=>{c.records[1].criteria.unsupportedFacts.verdict='hold'}],
   ['missing criterion',c=>{delete c.records[1].criteria.naturalLanguage}],
   ['reason missing',c=>{delete c.records[1].criteria.sourceFaithful.reason}],
   ['extra conflicting criterion',c=>{c.records[1].criteria.sourceFaithful2={verdict:'fail',reason:'contradiction'}}],
   ['paid free recap',c=>{c.records[2].criteria.distinctValueBeyondFree={verdict:'pass',reason:'incorrect scope'}}],
   ['changed title',c=>{c.original.chapter.title+=' 살펴보기'}],
   ['changed prose',c=>{c.original.chapter.paragraphs.temperament.text+=' 가정의 범위입니다.'}],
   ['changed condition',c=>{c.original.chapter.paragraphs.temperament.condition='변경된 조건'}],
   ['changed source',c=>{c.original.binding.sourceFingerprint='f'.repeat(64)}],
   ['extra review property',c=>{c.records[0].approved=true}],
   ['extra candidate property',c=>{c.original.approved=true}],
   ['missing author',c=>{c.author=null}],
  ];
  for(const [name,mutate] of cases){
   const test=structuredClone({original,author,records});mutate(test);
   const r=await gate.decide('money94',test.original,test.author,test.records);
   assert.equal(r.status,'rejected',name);
   assert(r.errors.length,name);
   assert.equal(r.saleApproved,false,name);assert.equal(r.productionAuthorized,false,name);
  }
  assert.equal((await gate.decide('money00',await candidate('money00'),author,records)).status,'rejected');
  assert.equal((await gate.decide('money94',original,author,null)).status,'rejected');
  // The project lead relayed the independent editor-agent's actual HOLD
  // findings for these exact three drafts. This is a transcription into the
  // gate, NOT authenticated review or a blind human assessment. Other
  // criteria have no affirmative verdict, so keep them explicitly on HOLD.
  const editorFindings={
   money94:{chapterDigest:'a34f283f85529889f86deb6222865fc5e7de3e829fd21ca91d8abbff90cf95ad',candidateDigest:'646928d06d03a7d357a7d69cc766ba5b5daad6dde08290e3fd925bb402b149ca',sourceDigest:'02b7a3bc44a147c663d72e831f1b59b19e3c9d69a30168abd4c9e2c3436e75fc',reason:'일회성 수리비와 월별 부담의 연결 조건이 빠졌고 일반 조언 대조를 넘지 못함.'},
   money00:{chapterDigest:'c5347f508376760a40eb34c3c4988bc0c84d319ce8b3ecaaf9cae79218ba56e4',candidateDigest:'90c09fc764785699297a865e167e773c9d18a1babf331f6d9bf8e74d635a913d',sourceDigest:'2a0c2656fe3aa337b6fb6d29a1d416f2d88e27858c337edc45117871dcb85185',reason:'번역투와 자원에서 책임으로 이어지는 순환 설명이 남고 일반 조언 대조를 넘지 못함.'},
   money64:{chapterDigest:'d0b3688fb3f038bbbe5d52c2671d3849035ef5c9330ad23d1d443a316a87a8a0',candidateDigest:'aed231e887730a60aa5e5158b6ee5791bec3604c68e3097fda742b70b40e56bc',sourceDigest:'3c418dea385b6ea19faaf4a7614f403c3350eda4e5503fc34d5695ef0a898604',reason:'실질적 차이가 분명하지 않고 일반 조언 대조를 넘지 못함.'}
  };
  const recordedHolds=[];
  for(const [fixture,finding] of Object.entries(editorFindings)){
   const {reason}=finding;
   const exact=await candidate(fixture);
   const chapterDigest=require('node:crypto').createHash('sha256').update(JSON.stringify(exact.chapter)).digest('hex');
   assert.equal(chapterDigest,finding.chapterDigest,'Actual editor-reviewed chapter bytes must match');
   const bound=await gate.prepare(fixture,exact,author);
   assert.equal(bound.status,'awaiting-review-records');
   assert.equal(bound.candidateDigest,finding.candidateDigest,'Old editor HOLD must not bind to changed text');
   assert.equal(bound.sourceDigest,finding.sourceDigest,'Old editor HOLD must not bind to changed source');
   const records=Object.entries(bound.scopes).map(([scope,entry])=>({
    scope,candidateDigest:bound.candidateDigest,sourceDigest:bound.sourceDigest,reviewDigest:entry.reviewDigest,
    reviewer:{id:'independent-editor-agent',role:'independent-reviewer'},
    criteria:Object.fromEntries(entry.criteria.map(name=>[name,{
     verdict:name==='distinctValueBeyondFree'?'fail':'hold',
     reason:name==='distinctValueBeyondFree'?reason:'별도 합격 판정이 없어 보류'
    }]))
   }));
   const result=await gate.decide(fixture,exact,author,records);
   assert.equal(result.status,'rejected');
   assert(result.errors.includes('temperament:distinctValueBeyondFree:not-passed'));
   recordedHolds.push({fixture,chapterDigest,candidateDigest:bound.candidateDigest,sourceDigest:bound.sourceDigest,
    failedCriterion:'temperament:distinctValueBeyondFree',reason,status:result.status});
  }
  console.log(JSON.stringify({status:'QA_ONLY_REVIEW_RECORD_GATE_PASS',simulatedComplete:1,rejected:cases.length+2,
   relayedIndependentEditorHolds:recordedHolds,providerCalls:0,saleApproved:false,reviewerAuthentication:false}));
 }finally{global.fetch=native}
}
run().catch(e=>{console.error(e);process.exitCode=1});
