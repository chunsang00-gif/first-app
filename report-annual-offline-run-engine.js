'use strict';
// Shared exact annual offline engine, extracted from independently reviewed
// annual-money provenance gate. No external model, checkpoint archive, or
// caller-supplied decoded object. Each action module owns separate maps.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance');
function createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,CH,REFS,lastGroup,contextRow,prepare,authorizeMark,registerMarker,getMarker,errorPrefix,assertOwnership,approvedTransition}){
 const E=x=>errorPrefix+x;
// Same private registration/strict decode/accept design as reviewed MBTI v2.
// No externally passed prior bodies or decoding results are accepted.
function deepFreeze(v){if(v&&typeof v==='object'){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v)}return v}
function beginRun(input,ctx,token){A(process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),E('RUN_OFFLINE_ONLY'));A(typeof token==='symbol');let packet=F.build(input,2027),r=contextRow(packet,ctx);A(r,E('RUN_SOURCE'));let plan=require('./report-native-mbti-difference-omission').ordinaryPlan(packet,G.preflight(packet)),P=require('./report-paid-batch-plan'),coverage=require('./report-chapter-selection').select(P.chapterGroups,plan,{mode:'adaptive-v1',readerQuestion:packet.person.readerDecision,mbti:packet.person.mbti}),groups=P.plan(coverage.groups,packet.person.readerDecision);A(eq(groups.at(-1),lastGroup));
let state=deepFreeze(structuredClone({packet,groups,plan,coverage,context:ctx}));runStates.set(state,{token,open:true,batches:[],pending:null,prompt:null,authorized:null});return state;}
function privateState(s){let v=runStates.get(s);A(v?.open,E('RUN_CLOSED'));return v}
function stateOf(s,token){let v=privateState(s);A(typeof token==='symbol'&&token===v.token,E('RUN_TOKEN'));return v}
function ownership(s,v){A(v.batches.length===s.groups.length-1,E('RUN_PRIOR'));let used=v.batches.flatMap(b=>b.sections.flatMap(sec=>sec.bodyTopics.map(t=>({id:sec.id+'.'+t,refs:require('./report-source-ledger').usedPaths(sec,t)}))));A(!used.some(x=>x.refs.includes('fortune.activeDecade')),E('RUN_SHARED_SOURCE_ALREADY_OWNED'));if(assertOwnership)assertOwnership(s,used);return hash(v.batches);}
function markRun(s,token,q){let v=stateOf(s,token);A(eq(q.facts,s.packet)&&eq(q.requestedSections,s.groups.at(-1))&&q.stage==='body'&&authorizeMark(q)&&!v.pending&&!v.prompt);let owned=ownership(s,v),p={...q,[FLAG]:true};registerMarker(p,{owner:s,owned,ctx:s.context,row:contextRow(s.packet,s.context),hash:hash(p)});return p;}
function canonicalPrompt(s,q){A(eq(q.facts,s.packet),E('REGISTER_FOREIGN'));
 const expected=q.stage==='body'?Object.fromEntries(q.requestedSections.map(id=>[id,s.plan[id]])):undefined;
 if(q.stage==='body')A(eq(q.analysisGuidance?.editorialBlueprint,expected),E('CANONICAL_BLUEPRINT'));
 else A(q.stage==='synthesis'&&!q.analysisGuidance?.editorialBlueprint,E('CANONICAL_SYNTHESIS'));
}
function authorizeRunPrompt(s,token,q){let v=stateOf(s,token);A(!v.authorized&&!v.prompt&&!v.pending,E('RUN_AUTH_ORDER'));canonicalPrompt(s,q);v.authorized={object:q,snapshot:structuredClone(q)};}
function registerRun(s,token,q){let v=stateOf(s,token);canonicalPrompt(s,q);A(v.authorized?.object===q&&eq(v.authorized.snapshot,q),E('ENGINE_AUTHORIZED_PROMPT_REQUIRED'));v.authorized=null;A(!v.pending&&!v.prompt&&eq(q.facts,s.packet),E('REGISTER_FOREIGN'));if(q.stage==='body'){A(eq(q.requestedSections,s.groups[v.batches.length]));if(v.batches.length===s.groups.length-1)A(getMarker(q)?.owner===s&&getMarker(q).owned===ownership(s,v),E('REGISTER_MARKED'));}else A(q.stage==='synthesis'&&v.batches.length===s.groups.length);v.prompt={object:q,snapshot:structuredClone(q)};}
function decodeRun(s,token,q,raw){let v=stateOf(s,token);A(v.prompt?.object===q&&eq(v.prompt.snapshot,q),E('RUN_PRIVATE_PROMPT'));v.prompt=null;let x=require('./report-response-decoder').decode(raw,q);if(q.stage==='body'){A(!v.pending&&eq(x.sections.map(s=>s.id),q.requestedSections));v.pending=structuredClone(x.sections);if(approvedTransition)v.pendingTransition={prompt:structuredClone(q),expected:approvedTransition(s.packet,structuredClone(q),structuredClone(v.pending))};}return x;}
function admittedBlueprint(s){const plan=structuredClone(s.plan),old=plan[CH].topicTasks.action,r=contextRow(s.packet,s.context);A(old.mode==='state-limits'&&old.allowedSourceRefs.length===0&&r?.sourceRefs&&eq(r.sourceRefs,REFS),E('RUN_ACTION_PLAN'));plan[CH]={...plan[CH],topicTasks:{...plan[CH].topicTasks,action:{...old,mode:'use-primary',evidencePresent:true,allowedSourceRefs:REFS.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:r.limit,annualDomainLimit:r.limit}},activeTopicKeys:[...plan[CH].activeTopicKeys,'action']};return plan;}
function acceptRun(s,token,b){let v=stateOf(s,token);A(v.pending&&eq(b.ids,s.groups[v.batches.length]),E('RUN_PENDING_DECODE'));
 if(approvedTransition){const t=v.pendingTransition;A(t&&eq(t.expected,approvedTransition(s.packet,structuredClone(t.prompt),structuredClone(v.pending)))&&eq(b.sections,t.expected),E('RUN_CANONICAL_ADAPTER_TRANSITION'));}else A(eq(b.sections,v.pending),E('RUN_PENDING_DECODE'));A(b.completedSections===v.batches.reduce((n,x)=>n+x.ids.length,0)+b.ids.length,E('RUN_BODY_COUNT')); const plan=v.batches.length===s.groups.length-1?admittedBlueprint(s):s.plan;
 A(require('./report-batch-evidence-gate').check(b.sections,plan).pass,E('RUN_BATCH_EVIDENCE'));A.equal(require('./report-quality-node').verifyEvidenceAgainstFacts({sections:b.sections},s.packet).errors.length,0,E('RUN_FACTS'));v.batches.push(structuredClone(b));v.pending=null;v.pendingTransition=null;}
function planRun(s,p){return prepare(p).analysisGuidance.editorialBlueprint[CH]}
function permitRun(s,token,coverage,packet,report,blueprint){let v=stateOf(s,token);const expectedCoverage={...s.coverage,...(s.coverage.plannedIds.includes('mbti_contradiction')?{nativeMbtiDifferenceOmission:true}:{})},expectedBlueprint=admittedBlueprint(s);A(eq(coverage,expectedCoverage)&&eq(blueprint,expectedBlueprint),E('DELIVERY_CANONICAL_PLAN_DRIFT'));A(eq(packet,s.packet)&&v.batches.length===s.groups.length&&eq(report.sections,v.batches.flatMap(b=>b.sections)));let row=contextRow(packet,s.context),sec=report.sections.find(x=>x.id===CH),i=sec.bodyTopics.indexOf('action');A(i>=0&&sec.body[i]===row.text&&sec.bodyLabels[i]===row.label&&eq(require('./report-source-ledger').usedPaths(sec,'action'),REFS));coverageRecords.set(coverage,{owner:s,report:hash(report.sections),coverage:hash(coverage),packet:hash(packet),blueprint:structuredClone(blueprint)});}
function coverageProof(c,p,r){let v=coverageRecords.get(c);if(!v)return null;privateState(v.owner);A(v.report===hash(r.sections)&&v.packet===hash(p)&&v.coverage===hash(c));return structuredClone(v.blueprint);}
function closeRun(s){let v=runStates.get(s);if(v)v.open=false;}

 return {beginRun,markRun,authorizeRunPrompt,registerRun,decodeRun,acceptRun,permitRun,coverageProof,closeRun,planRun};
}
module.exports={createAnnualOfflineRunEngine};
