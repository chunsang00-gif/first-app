'use strict';
// Fresh offline normal mock author only. Retained ordinary fixture is used
// after generation for exact regression comparison / direct helper guards;
// never supplied to the actual generator. No paid/provider/merchant path.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),H=require('./report-server-contract'),P=require('./qa-annual-relation-action-local'),author=require('./qa-annual-relation-normal-author'),fixture=require('./qa-annual-relation-normal-fixture.json'),L=require('./report-source-ledger'),Facts=require('./report-facts-node'),D=require('./report-delivery-scope');
const ctx={kind:'annual-relation-shared-record-v1',sameRecord:'same-record-confirmed',internalPurpose:'separate-voluntary-internal-record-purpose-reported',publicSummaryPurpose:'separate-voluntary-public-summary-purpose-reported',safety:'confirmed',willingness:'confirmed',compatibility:'not-checked'};
const moneyCtx={kind:'annual-money-shared-counterpart-v1',counterpart:'same-counterpart-self-reported',commitments:'two-distinct-requests-self-reported',overlap:'not-checked'};
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
async function run(){
 A.equal(process.env.NODE_ENV,'test');A(fixture.synthetic&&fixture.noProvider);
 let calls=0,checkpoints=[],external=0;global.fetch=async()=>{external++;throw Error('NO_NETWORK')};
 const result=await H.generateAnnualRelationshipOfflineQA(author.i,ctx,(c,s,row)=>{
  calls++;const raw=author.response(c,s);if(row)raw.chapters.year_2027_relationship.paragraphs.action={label:row.label,text:row.text,basis:{refs:row.sourceRefs.slice(),interpretation:row.interpretation,condition:row.condition,limit:row.limit}};return raw;
 },b=>checkpoints.push(structuredClone(b)));
 const full={result,calls,checkpoints,developmentOnly:true,authenticatedPaidReceipt:false,saleApproved:false},r=result.report,base=fixture.baselineReport;
 A.equal(hash(JSON.stringify(full,null,2)),fixture.fullArtifactSha256);A.equal(result.status,'ready');A.equal(calls,7);A.equal(checkpoints.length,6);A.deepEqual(result.qa.errors,[]);A.deepEqual(result.qa.warnings,[]);A.equal(r.sections.length,8);A.equal(r.meta.deliveryContract.actualTopicCount,15);A.equal(r.meta.deliveryContract.kind,'offline-annual-relationship-conditions-structural-v1');A.equal(r.meta.deliveryContract.saleApproved,false);
 A.deepEqual(r.sections.slice(0,-1),base.sections.slice(0,-1));for(const key of ['body','bodyTopics','bodyLabels','evidence'])A.deepEqual(r.sections.at(-1)[key].slice(0,1),base.sections.at(-1)[key]);A.deepEqual(r.cover,base.cover);A.deepEqual(r.finalJudgment,base.finalJudgment);A.deepEqual(checkpoints.flatMap(b=>b.sections),r.sections);
 const packet=Facts.build(author.i,2027),originalScope=D.inspect({report:base,packet,coverage:fixture.baselineCoverage});A.equal(originalScope.status,'verified-structural-counts');A.equal(originalScope.actualDeliveredTopics,14);A.deepEqual(D.clientContract({report:base,packet,coverage:fixture.baselineCoverage,qa:fixture.baselineQa}),base.meta.deliveryContract);A.deepEqual(require('./report-quality-node').verifyEvidenceAgainstFacts(r,packet).errors,[]);
 A.deepEqual(L.usedPaths(r.sections.at(-1),'action'),['facts.targetYearBranchContext.annualContext.day','fortune.activeDecade']);const source=P.proof(packet);A.deepEqual(source.newAtom,['annual.未','period.子','해']);A.equal(source.additionalSourceRefCount,0);
 const task=require('./report-analysis-guidance').preflight(packet).year_2027_relationship.topicTasks.action;A.equal(task.mode,'state-limits');A.equal(task.evidencePresent,false);A.deepEqual(task.allowedSourceRefs,[]);
 const first=fixture.first,token=Symbol('independent-regression'),q=first.q;
 let s=P.beginRun({...author.i,name:'foreign-name'},ctx,token);A.throws(()=>P.registerRun(s,token,q),/QA_RELATION_REGISTER_FOREIGN/);A.throws(()=>P.decodeRun(s,token,q,first.raw),/QA_RELATION_RUN_PRIVATE_PROMPT/);A.throws(()=>P.acceptRun(s,token,checkpoints[0]),/QA_RELATION_RUN_PENDING_DECODE/);A.throws(()=>P.registerRun(s,undefined,q),/QA_RELATION_RUN_TOKEN/);P.closeRun(s);
 s=P.beginRun(author.i,ctx,token);A.throws(()=>P.registerRun(s,Symbol(),q),/QA_RELATION_RUN_TOKEN/);A.throws(()=>P.registerRun(s,token,q),/QA_RELATION_ENGINE_AUTHORIZED_PROMPT_REQUIRED/);
 const forged=structuredClone(q);forged.analysisGuidance.editorialBlueprint.saju_core.question='별도 질문으로 바꾼 검증용 문자열';A.throws(()=>P.authorizeRunPrompt(s,token,forged),/QA_RELATION_CANONICAL_BLUEPRINT/);A.throws(()=>P.registerRun(s,token,forged),/QA_RELATION_CANONICAL_BLUEPRINT/);
 P.authorizeRunPrompt(s,token,q);A.throws(()=>P.registerRun(s,token,structuredClone(q)),/QA_RELATION_ENGINE_AUTHORIZED_PROMPT_REQUIRED/);P.registerRun(s,token,q);A.throws(()=>P.decodeRun(s,token,structuredClone(q),first.raw),/QA_RELATION_RUN_PRIVATE_PROMPT/);const d=P.decodeRun(s,token,q,first.raw);A.throws(()=>P.decodeRun(s,token,q,first.raw),/QA_RELATION_RUN_PRIVATE_PROMPT/);P.acceptRun(s,token,{ids:q.requestedSections,sections:d.sections,completedSections:d.sections.length});P.closeRun(s);
 const w={};vm.runInNewContext(fs.readFileSync('report-validator.js','utf8'),{window:w});A(w.REPORT_VALIDATOR.validate(base).pass);A(!w.REPORT_VALIDATOR.validate(r).pass);for(const v of [x=>{x.meta.versions.deliveryContract='verified-adaptive-delivery-v1';x.meta.deliveryContract.kind='verified-adaptive-delivery-v1'},x=>{delete x.meta.versions.deliveryContract;delete x.meta.deliveryContract}]){const x=structuredClone(r);v(x);A(!w.REPORT_VALIDATOR.validate(x).pass);}
 // Ordinary malformed controls must still fail validation, not throw.
 for(const source of [base,r])for(const malformed of [x=>x.sections[0]=null,x=>x.sections.at(-1).bodyTopics={},x=>x.sections.at(-1).bodyTopics='change,action']){const x=structuredClone(source);malformed(x);A.doesNotThrow(()=>w.REPORT_VALIDATOR.validate(x));A.equal(w.REPORT_VALIDATOR.validate(x).pass,false);}
 // Shared helper permit canonical expectation tests; retained synthetic
 // q/raw only used here, never given to fresh normal generator above.
 const g=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync('qa-annual-shared-permit-fixture.json.gz')));A.equal(g.kind,'synthetic-direct-helper-regression-only');
 let permitChecks=0;
 for(const spec of [{key:'relation',H:P,input:author.i,ctx,ch:'year_2027_relationship'},{key:'money',H:require('./qa-annual-money-action-local'),input:require('./qa-annual-money-normal-author').i,ctx:moneyCtx,ch:'year_2027_money'}]){
  const {H,input,ctx,ch}=spec,guard=g[spec.key],t=Symbol(),state=H.beginRun(input,ctx,t);let count=0,blueprint=structuredClone(state.plan),sections=[];
  for(const rec of guard.requests){let q=structuredClone(rec.q),raw=structuredClone(rec.raw);if(q.requestedSections.includes(ch)){q=H.markRun(state,t,q);blueprint[ch]=H.planRun(state,q);const row=H.row(q);raw.chapters[ch].paragraphs.action={label:row.label,text:row.text,basis:{refs:row.sourceRefs.slice(),interpretation:row.interpretation,condition:row.condition,limit:row.limit}};}
   H.authorizeRunPrompt(state,t,q);H.registerRun(state,t,q);let decoded=H.decodeRun(state,t,q,raw);count+=decoded.sections.length;H.acceptRun(state,t,{ids:q.requestedSections,sections:decoded.sections,completedSections:count});sections.push(...decoded.sections);}
  const cov=structuredClone(guard.coverage),report={sections};const bad=structuredClone(blueprint);bad.saju_core.question='검증용 별도 질문';
  A.throws(()=>H.permitRun(state,t,cov,state.packet,report,bad),/DELIVERY_CANONICAL_PLAN_DRIFT/);A.equal(H.coverageProof(cov,state.packet,report),null);permitChecks++;
  const badCov=structuredClone(cov);badCov.issues.push('검증용 오류');A.throws(()=>H.permitRun(state,t,badCov,state.packet,report,blueprint),/DELIVERY_CANONICAL_PLAN_DRIFT/);A.equal(H.coverageProof(badCov,state.packet,report),null);permitChecks++;
  H.permitRun(state,t,cov,state.packet,report,blueprint);A.deepEqual(H.coverageProof(cov,state.packet,report),blueprint);permitChecks++;
  H.closeRun(state);A.throws(()=>H.coverageProof(cov,state.packet,report),/RUN_CLOSED/);permitChecks++;
 }
 A.equal(external,0);
 console.log(JSON.stringify({status:result.status,freshMockCalls:calls,checkpoints:checkpoints.length,chapters:r.sections.length,topics:15,prior14Exact:true,ordinaryScopeExact:true,guards:11,clientDeny:3,malformedOrdinaryAndDev:6,sharedPermitChecks:permitChecks,external,provider:0,merchant:0,saleApproved:false,artifactSha256:fixture.fullArtifactSha256}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
