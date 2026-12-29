'use strict';
// Offline QA record-integrity gate only. It verifies record completeness and
// exact content binding, NOT reviewer identity or truth of their assessment.
// No production import, payment/authorization, merchant or provider traffic.
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const prose=require('./qa-writer-v2-authored-prose');
const CRITERIA=Object.freeze({
 chapter:Object.freeze(['unsupportedFacts','sourceFaithful','naturalLanguage','consistentWithTopics','noRepeatedFiller']),
 temperament:Object.freeze(['unsupportedFacts','sourceFaithful','naturalLanguage','sourceContrast','distinctValueBeyondFree','noRepeatedFiller']),
 strength:Object.freeze(['unsupportedFacts','sourceFaithful','naturalLanguage','sourceContrast','freeRecapNotPaid','noRepeatedFiller'])
});
const SCOPES=Object.keys(CRITERIA);
function shape(value,keys){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.getPrototypeOf(value)===Object.prototype&&
  Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k));
}
function clearEnvironment(){
 assert.equal(process.env.NODE_ENV,'test','QA_TEST_ENV_REQUIRED');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL','RENDER'])
  assert(!Object.hasOwn(process.env,key),'QA_CLEAN_ENV_REQUIRED');
}
function digest(value){
 // Strict serialized data binding. Even changes in whitespace or ordering
 // invalidate a previous review. No normalization of the manuscript.
 return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
}
function actor(value,role){
 return shape(value,['id','role'])&&value.role===role&&
  typeof value.id==='string'&&/^[a-z0-9][a-z0-9_-]{2,63}$/.test(value.id);
}
function outcome(status,errors,fields={}){
 return {status,errors,providerCalls:0,merchantCalls:0,
  editorialApproved:false,independentValueApproved:false,saleApproved:false,
  productionAuthorized:false,authenticatedReviewerIdentity:false,...fields};
}
async function prepare(fixture,candidate,author){
 clearEnvironment();
 try{candidate=structuredClone(candidate);author=structuredClone(author)}
 catch{return outcome('rejected',['malformed-input'])}
 const errors=[];
 if(!actor(author,'author'))errors.push('invalid-author-record');
 if(!shape(candidate,['kind','binding','chapter']))errors.push('invalid-candidate-record');
 if(errors.length)return outcome('rejected',errors);
 let result;
 try{result=await prose.screen(fixture,candidate)}
 catch{return outcome('rejected',['source-reconstruction-failed'])}
 if(result.status!=='screened-for-human-review')return outcome('rejected',['candidate-screen-rejected',...result.errors]);
 const sourceDigest=digest(candidate.binding);
 const candidateDigest=digest({version:'qa-editorial-review-v2',author,candidate});
 const scopes=Object.fromEntries(SCOPES.map(scope=>{
  const section=scope==='chapter'?candidate.chapter:candidate.chapter.paragraphs[scope];
  const source=scope==='chapter'?candidate.binding:candidate.binding.topics[scope];
  return [scope,{reviewDigest:digest({version:'qa-editorial-topic-v2',candidateDigest,sourceDigest,scope,section,source}),
   criteria:[...CRITERIA[scope]]}];
 }));
 return outcome('awaiting-review-records',[],{candidateDigest,sourceDigest,scopes});
}
async function decide(fixture,candidate,author,reviewRecords){
 clearEnvironment();
 // Copy before awaiting source rebuild so concurrent mutations cannot make
 // checked source, text, author and reviewer records refer to different data.
 try{candidate=structuredClone(candidate);author=structuredClone(author);reviewRecords=structuredClone(reviewRecords)}
 catch{return outcome('rejected',['malformed-review-input'])}
 const packet=await prepare(fixture,candidate,author);
 if(packet.status!=='awaiting-review-records')return packet;
 if(!Array.isArray(reviewRecords)||reviewRecords.length!==SCOPES.length)
  return outcome('rejected',['review-count-mismatch']);
 const errors=[],seen=new Set();
 for(const entry of reviewRecords){
  if(!shape(entry,['scope','candidateDigest','sourceDigest','reviewDigest','reviewer','criteria'])||
     typeof entry.scope!=='string'||!Object.hasOwn(packet.scopes,entry.scope)){
    errors.push('malformed-review-record');continue;
  }
  const scope=entry.scope,expected=packet.scopes[scope];
  if(seen.has(scope))errors.push(scope+':duplicate-review');seen.add(scope);
  if(entry.candidateDigest!==packet.candidateDigest||entry.sourceDigest!==packet.sourceDigest||
     entry.reviewDigest!==expected.reviewDigest)errors.push(scope+':digest-mismatch');
  if(!actor(entry.reviewer,'independent-reviewer')||entry.reviewer.id===author.id)
   errors.push(scope+':reviewer-not-separate');
  if(!shape(entry.criteria,expected.criteria)){errors.push(scope+':criterion-set-mismatch');continue}
  for(const name of expected.criteria){
   const judgment=entry.criteria[name];
   if(!shape(judgment,['verdict','reason'])||judgment.verdict!=='pass'||
      typeof judgment.reason!=='string'||!judgment.reason.trim()||judgment.reason.length>2000)
    errors.push(scope+':'+name+':not-passed');
  }
 }
 if(seen.size!==SCOPES.length)errors.push('review-scopes-incomplete');
 return outcome(errors.length?'rejected':'review-records-complete-qa-only',errors,
  {candidateDigest:packet.candidateDigest,sourceDigest:packet.sourceDigest,
   recordedScopeCount:seen.size});
}
module.exports={prepare,decide};
