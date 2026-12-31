'use strict';
// Versioned dev-only normal-generator method. No archived report/test-file
// dependence, no paid adapter, no caller options or serialized proof.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),
 C=require('./report-reader-reflection-context'),M=require('./report-mbti-late-offline-planner'),S=require('./report-mbti-reflection-source');
const map=new WeakMap(),states=new WeakMap(),receipts=new WeakMap();
const FLAG='paidNativeMbtiReflectionOffline',KEY='sourceOwnedNativeMbtiReflectionOffline';
function offline(){
 A.equal(process.env.NODE_ENV,'test');A(!Object.keys(process.env).some(k=>/^(?:RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL|PREMIUM|PAID)(?:_|$)/.test(k)),'REFLECTION_OFFLINE_ENV_REQUIRED');
}
function begin(input,token){
 A.equal(typeof token,'symbol','REFLECTION_PRIVATE_RUN_TOKEN');
 offline();const ctx=C.fromInput(input);A(ctx?.mbtiTraining,'REFLECTION_MARKER_REQUIRED');
 const marked=F.build(input,2027),plan=M.plan(marked);A.equal(plan.mode,'marked-mbti-last-draft');
 const state=Object.freeze({marked:structuredClone(marked),plan:structuredClone(plan)});
 states.set(state,{token,batches:[],pending:null,prompt:null,closed:false});return state;
}
function privateState(x){offline();const v=states.get(x);A(v&&!v.closed,'REFLECTION_RUN_STATE_INVALID');return v;}
function register(prompt,state,original){
 const v=privateState(state);A.equal(prompt[FLAG],true);A(!map.has(prompt));A(eq(prompt.facts,state.marked));
 const ownership=M.acceptedBeforeMbti(state.marked,state.plan,v.batches);
 const W=require('./report-generation-request'),c=W.compile(original),header=require('./report-native-mbti-header').effective(original,c.task.chapters.mbti_contradiction,c.source);A(header);
 map.set(prompt,{state,ownership,header:structuredClone(header),facts:structuredClone(prompt.facts)});return prompt;
}
function build(prompt){
 if(!prompt)return null;
 const alternate=require('./qa-mbti-late-added-local').buildMarked(prompt);if(alternate)return alternate;
 if(!(FLAG in prompt)){
  if([prompt,prompt?.facts,prompt?.facts?.calculationInput,prompt?.facts?.person].some(o=>o!=null&&'readerReflection'in Object(o)))throw Error('OFFLINE_REFLECTION_SCOPE');
  return null;
 }
 if(!Object.hasOwn(prompt,FLAG)||prompt[FLAG]!==true||prompt.stage!=='body'||!eq(prompt.requestedSections,['mbti_contradiction'])||prompt.paidNativeMbtiDifferenceOmission||!map.has(prompt))throw Error('OFFLINE_REFLECTION_SCOPE');
 const v=map.get(prompt),privateRun=privateState(v.state);
 if(!eq(v.facts,prompt.facts)||!eq(M.acceptedBeforeMbti(v.state.marked,v.state.plan,privateRun.batches),v.ownership))throw Error('OFFLINE_REFLECTION_CHANGED');
 const source=S.evidence(prompt.facts);if(!source)throw Error('OFFLINE_REFLECTION_SOURCE');
 return {kind:'offline-native-mbti-reflection-v1',sourceVersion:source.version,sourceRefs:source.sourceRefs.slice(),row:S.row(source),header:v.header,
  additionalPaidTopic:false,saleApproved:false,normalRouteProven:false};
}
function registerMockPrompt(state,token,prompt){
 const v=privateState(state);A(token===v.token&&!v.prompt&&!v.pending,'REFLECTION_PRIVATE_PROMPT_TOKEN');
 const late=prompt.stage==='body'&&eq(prompt.requestedSections,['mbti_contradiction']);
 A(eq(prompt.facts,late?state.marked:state.plan.g1Packet),'REFLECTION_FOREIGN_PACKET');
 if(late)A(map.get(prompt)?.state===state,'REFLECTION_LATE_PROMPT_OWNER');
 if(prompt.stage==='body')A(eq(prompt.requestedSections,state.plan.groups[v.batches.length]),'REFLECTION_REGISTER_BODY_ORDER');
 else A(prompt.stage==='synthesis'&&v.batches.length===state.plan.groups.length,'REFLECTION_REGISTER_SYNTHESIS');
 v.prompt={object:prompt,snapshot:structuredClone(prompt)};
}
function decodeNormalMock(state,token,prompt,raw){
 const v=privateState(state);
 A(token===v.token&&v.prompt?.object===prompt&&eq(v.prompt.snapshot,prompt),'REFLECTION_PRIVATE_REGISTERED_PROMPT_REQUIRED');
 v.prompt=null;
 if(prompt.stage==='body'){
  A(!v.pending&&eq(prompt.requestedSections,state.plan.groups[v.batches.length]),'REFLECTION_PENDING_BODY_ORDER');
  const decoded=require('./report-response-decoder').decode(raw,prompt);
  A(Array.isArray(decoded.sections)&&eq(decoded.sections.map(x=>x.id),prompt.requestedSections),'REFLECTION_DECODE_SCOPE');
  v.pending=structuredClone(decoded.sections);return decoded;
 }
 A.equal(prompt.stage,'synthesis');A(!v.pending&&v.batches.length===state.plan.groups.length,'REFLECTION_SYNTHESIS_BEFORE_COMPLETE');
 return require('./report-response-decoder').decode(raw,prompt);
}
function accept(state,batch){
 const v=privateState(state),i=v.batches.length,ids=state.plan.groups[i],count=v.batches.reduce((n,b)=>n+b.ids.length,0);
 A(eq(batch.ids,ids)&&eq(batch.sections?.map(s=>s.id),ids)&&batch.completedSections===count+ids.length,'ACCEPTED_BODY_ORDER');
 A(v.pending&&eq(v.pending,batch.sections),'ACCEPTED_BODY_NOT_SAME_RUN_DECODE');
 const plan=i===state.plan.groups.length-1?M.admittedBlueprint(state.marked,state.plan):state.plan.blueprint;
 A(require('./report-batch-evidence-gate').check(batch.sections,plan).pass,'ACCEPTED_BODY_SCOPE');
 A.equal(require('./report-quality-node').verifyEvidenceAgainstFacts({sections:batch.sections},state.marked).errors.length,0,'ACCEPTED_BODY_FACTS');
 if(i===state.plan.groups.length-1)A(M.acceptedBeforeMbti(state.marked,state.plan,v.batches).sourcePairUnclaimed);
 v.batches.push(structuredClone(batch));v.pending=null;
}
function permitCoverage(state,coverage,report,packet){
 const v=privateState(state);A.equal(v.batches.length,state.plan.groups.length);
 A(eq(M.canonical(state.plan,v.batches),report.sections));A(eq(packet,state.plan.g1Packet));
 A(eq(coverage.plannedIds,state.plan.coverage.plannedIds)&&coverage.nativeMbtiDifferenceOmission===true,'DELIVERY_PLAN_DRIFT');
 A(M.acceptedBeforeMbti(state.marked,state.plan,v.batches.slice(0,-1)).sourcePairUnclaimed);
 const sec=report.sections.find(s=>s.id==='mbti_contradiction'),i=sec.bodyTopics.indexOf('difference'),row=S.row(S.evidence(state.marked));
 A(i>=0&&sec.body[i]===row.text&&sec.bodyLabels[i]===row.label&&sec.evidence[i]===expectedEvidence(row),'DELIVERED_REFLECTION_DRIFT');
 receipts.set(coverage,{state,reportDigest:M.H(report.sections),packetDigest:M.H(packet),coverageDigest:M.H(coverage),blueprint:M.admittedBlueprint(state.marked,state.plan)});
}
function coverageProof(coverage,packet,report){
 const x=receipts.get(coverage);if(!x)return null;privateState(x.state);
 A.equal(M.H(report.sections),x.reportDigest);A.equal(M.H(packet),x.packetDigest);A.equal(M.H(coverage),x.coverageDigest);return structuredClone(x.blueprint);
}
function admissionReceipt(coverage,packet,report){
 const x=receipts.get(coverage);if(!x)return null;
 coverageProof(coverage,packet,report);
 const st=privateState(x.state),proof=S.evidence(x.state.marked);
 const shared=require('./report-mbti-reflection-receipt-proof'),groups=st.batches.slice(0,-1).map(b=>b.ids.slice()),context=structuredClone(proof.context);
 const binding=shared.binding(report,groups,context);
 return {kind:shared.KIND,sourceVersion:proof.version,topicId:'mbti_contradiction.difference',sourceRefs:proof.sourceRefs.slice(),
  ...binding,priorBatchChapterIds:groups,context,additionalStructuralTopicCount:1,
  observedBehaviorVerified:false,independentPaidValueApproved:false,saleApproved:false,authenticatedPaidReceipt:false};
}
function expectedEvidence(row){
 return 'difference: natal.month.hidden.戊 (월지 戊 정관); natal.month.stem (월간 辛 편인); person.mbti / 해석: '+row.basis.interpretation+' / 조건: '+row.basis.condition+' / 한계: '+row.basis.limit;
}
function exactNewRow(prompt,sections){
 if(require('./qa-mbti-late-added-local').exactNewRow(prompt,sections))return;
 const proof=build(prompt),s=sections.find(x=>x.id==='mbti_contradiction'),i=s?.bodyTopics.indexOf('difference')??-1;
 A(i>=0);A.equal(s.body[i],proof.row.text);A.equal(s.bodyLabels[i],proof.row.label);A.deepEqual(require('./report-source-ledger').usedPaths(s,'difference'),proof.sourceRefs);
 A.equal(s.evidence[i],expectedEvidence(proof.row),'OFFLINE_REFLECTION_FULL_EVIDENCE_DRIFT');A.equal(s.title,proof.header.title);A.equal(s.keyJudgment,proof.header.keyJudgment);
}
function close(state){const x=states.get(state);if(x){x.closed=true;states.delete(state);}}
module.exports={FLAG,KEY,begin,register,build,registerMockPrompt,decodeNormalMock,accept,permitCoverage,coverageProof,admissionReceipt,exactNewRow,close};
