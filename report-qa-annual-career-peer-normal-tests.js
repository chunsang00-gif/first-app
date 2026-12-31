'use strict';
// Fresh synthetic keyless ordinary generator + private career-only action.
// The compressed ordinary artifact is comparison/direct helper fixture only,
// never input to this fresh generation. No archived body or external API.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib'),crypto=require('node:crypto'),H=require('./qa-annual-career-peer-action-local'),S=require('./report-server-contract'),author=require('./qa-annual-career-peer-normal-author'),W=require('./report-generation-request'),T=require('./report-wire'),schema=require('./report-schema.json'),L=require('./report-source-ledger'),F=require('./report-facts-node'),D=require('./report-delivery-scope');
const fixture=JSON.parse(z.gunzipSync(fs.readFileSync('qa-annual-career-peer-normal-fixture.json.gz'))),input=author.INPUT,context={kind:H.KIND,interpretation:'not-checked'},hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function response(compiled,schema){const q={stage:compiled.stage,requestedSections:Object.keys(compiled.task.chapters||{})};return author.response({q,compiled,schema});}
function authorFor(q){const compiled=W.compile(q),s=W.schema(q,T.schemaFor(q,schema));return author.response({q,compiled,schema:s});}
async function run(){
 A.equal(process.env.NODE_ENV,'test');A.equal(fixture.kind,'synthetic-career-peer-ordinary-baseline-test-only');let callbacks=0,accepted=[],external=0;global.fetch=async()=>{external++;throw Error('NO_NETWORK')};
 const x=await S.generateAnnualCareerPeerOfflineQA(input,context,(c,s)=>{callbacks++;return response(c,s)},b=>accepted.push(structuredClone(b)));
 A.equal(hash(JSON.stringify(x)),fixture.fullArtifactSha256);A.equal(hash(JSON.stringify(accepted)),fixture.acceptedArtifactSha256);
 // Expected corrected whole artifact hash was independently calculated
 // from the original frozen actual object by changing only dev metadata.
 const receipt=x.report.meta.deliveryContract;
 A.equal(receipt.kind,fixture.expectedExplicitDevKind);A.equal(x.report.meta.versions.deliveryContract,receipt.kind);A.equal(receipt.developmentOnly,true);A.equal(receipt.authenticatedPaidReceipt,false);A.equal(receipt.independentPaidValueApproved,false);
 const former=structuredClone(x);former.report.meta.deliveryContract.kind='verified-adaptive-delivery-v1';former.report.meta.versions.deliveryContract='verified-adaptive-delivery-v1';
 for(const k of ['developmentOnly','authenticatedPaidReceipt','independentPaidValueApproved'])delete former.report.meta.deliveryContract[k];
 A.equal(hash(JSON.stringify(former)),fixture.formerFullArtifactSha256,'ONLY_DEV_METADATA_CHANGED');
 const r=x.report,base=fixture.baselineReport;
 A.equal(x.status,'ready');A.equal(callbacks,7);A.equal(accepted.length,6);A.equal(r.sections.length,7);A.equal(r.sections.reduce((n,s)=>n+s.bodyTopics.length,0),16);
 A.deepEqual(x.qa.errors,[]);A.deepEqual(x.qa.warnings,[]);A.equal(r.meta.deliveryContract.actualTopicCount,16);A(x.developmentOnly&&!x.authenticatedPaidReceipt&&!x.saleApproved&&!x.independentPaidValueApproved);A.equal(x.provider,0);A.equal(x.merchant,0);
 const a=r.sections.at(-1),b=base.sections.at(-1);A.deepEqual(r.sections.slice(0,-1),base.sections.slice(0,-1));for(const k of ['body','bodyLabels','evidence'])A.equal(a[k][0],b[k][0]);A.deepEqual(a.bodyTopics,['change','action']);A.deepEqual(L.usedPaths(a,'action'),H.REFS);A.deepEqual(r.finalJudgment,base.finalJudgment);A.deepEqual(r.cover,base.cover);A.deepEqual(accepted.flatMap(x=>x.sections),r.sections);
 const p=F.build(input,2027),pre=require('./report-paid-core-precharge-value').inspect(input);A(pre.eligible);A.deepEqual(p.chart,r.meta.chart);const originalScope=D.inspect({report:base,packet:p,coverage:fixture.baselineCoverage});A.equal(originalScope.status,'verified-structural-counts');A.equal(originalScope.actualDeliveredTopics,15);A.deepEqual(D.clientContract({report:base,packet:p,coverage:fixture.baselineCoverage,qa:fixture.baselineQa}),base.meta.deliveryContract);A.deepEqual(require('./report-quality-node').verifyEvidenceAgainstFacts(r,p).errors,[]);
 const ordinaryTask=require('./report-analysis-guidance').preflight(p).year_2027_career.topicTasks.action;A.equal(ordinaryTask.mode,'state-limits');A.equal(ordinaryTask.evidencePresent,false);A.deepEqual(ordinaryTask.allowedSourceRefs,[]);
 // Test-only direct helper using retained ordinary prompts for specific
 // private/strict decoder and deterministic native adapter transitions.
 const token=Symbol('independent'),first=fixture.guardPrompts[0];
 let state=H.beginRun({...input,name:'foreign'},context,token);
 A.throws(()=>H.authorizeRunPrompt(state,token,first),/REGISTER_FOREIGN/);A.throws(()=>H.decodeRun(state,token,first,{}),/RUN_PRIVATE_PROMPT/);A.throws(()=>H.acceptRun(state,token,accepted[0]),/RUN_PENDING_DECODE/);H.closeRun(state);
 state=H.beginRun(input,context,token);A.throws(()=>H.registerRun(state,Symbol(),first),/RUN_TOKEN/);A.throws(()=>H.registerRun(state,token,first),/ENGINE_AUTHORIZED_PROMPT_REQUIRED/);
 const forged=structuredClone(first);forged.analysisGuidance.editorialBlueprint.saju_core.question='변조';A.throws(()=>H.authorizeRunPrompt(state,token,forged),/CANONICAL_BLUEPRINT/);
 for(let n=1;n<=4;n++){
  const q=fixture.guardPrompts[n-1],raw=authorFor(q);
  H.authorizeRunPrompt(state,token,q);A.throws(()=>H.registerRun(state,token,structuredClone(q)),/ENGINE_AUTHORIZED_PROMPT_REQUIRED/);H.registerRun(state,token,q);
  A.throws(()=>H.decodeRun(state,token,structuredClone(q),raw),/RUN_PRIVATE_PROMPT/);
  const decoded=H.decodeRun(state,token,q,raw);A.throws(()=>H.decodeRun(state,token,q,raw),/RUN_PRIVATE_PROMPT/);
  const actual=accepted[n-1];
  if(n===4){
   A.notDeepEqual(actual.sections,decoded.sections);
   A.throws(()=>H.acceptRun(state,token,{...actual,sections:decoded.sections}),/RUN_CANONICAL_ADAPTER_TRANSITION/);
   const altered=structuredClone(actual);altered.sections[0].body[0]+=' 변조';A.throws(()=>H.acceptRun(state,token,altered),/RUN_CANONICAL_ADAPTER_TRANSITION/);
   const expected=structuredClone(decoded.sections),roles=new Map(require('./report-fact-bindings').build(state.packet).map(x=>[x.id,x.tenGod]));
   A.deepEqual(require('./report-paid-concrete-readings').edit(expected[0],roles,null),['closeness']);A.deepEqual(expected,actual.sections);
  }else A.deepEqual(decoded.sections,actual.sections);
  H.acceptRun(state,token,actual);
 }
 H.closeRun(state);
 let rawNeg=0;for(const mutate of [v=>v.chapters.year_2027_career.paragraphs.action=null,v=>v.chapters.year_2027_career.paragraphs.action.basis.refs.reverse(),v=>v.chapters.year_2027_career.paragraphs.action.text+=' 실제 성공을 보장합니다.']){let n=0,b=0;await A.rejects(()=>S.generateAnnualCareerPeerOfflineQA(input,context,(c,s,row)=>{n++;const v=response(c,s);if(row)mutate(v);return v},()=>b++),/QA_CAREER_PEER_LOCAL_RESPONSE_DRIFT/);A.equal(n,6);A.equal(b,5);rawNeg++;}
 let zero=0;for(const [i,ctx] of [[{...input,birthTime:'04:20'},context],[input,{...context,interpretation:'unreviewed'}],[input,{...context,extra:true}]])await A.rejects(()=>S.generateAnnualCareerPeerOfflineQA(i,ctx,()=>zero++));A.equal(zero,0);
 // Public generator/real provider adapters must reject explicit career marker
 // before any billable path; no credential used, network disabled above.
 await A.rejects(()=>S.generate({...input,[H.FLAG]:true},()=>{zero++;throw Error('unexpected public callback')}),/QA_CAREER_PEER_LOCAL_NOT_GENERATION_OPTION/);
 const server=require('./server');A.equal(typeof server.callOpenAI,'function');await A.rejects(()=>server.callOpenAI({[H.FLAG]:true}),/QA_CAREER_PEER_LOCAL_NEVER_BILLABLE/);const internal=fs.readFileSync('server.js','utf8').split('async function callModel(')[1];A(internal&&internal.slice(0,1700).includes('QA_CAREER_PEER_LOCAL_NEVER_BILLABLE'));A.equal(zero,0);
 const win={};vm.runInNewContext(fs.readFileSync('report-validator.js','utf8'),{window:win});const V=win.REPORT_VALIDATOR;A(V.validate(base).pass);A(!V.validate(r).pass);const noContract=structuredClone(r);delete noContract.meta.deliveryContract;delete noContract.meta.versions.deliveryContract;A(!V.validate(noContract).pass);
 const ordinaryAllowed=structuredClone(base);ordinaryAllowed.meta.deliveryContract.chapters.at(-1).allowedTopicIds.push('action');ordinaryAllowed.meta.deliveryContract.evidenceEligibleTopicUpperBound++;A(!V.validate(ordinaryAllowed).pass);
 for(const source of [base,r])for(const malformed of [v=>{v.sections[0]=null},v=>{v.sections.at(-1).bodyTopics={action:true}},v=>{v.sections.at(-1).bodyTopics=null}]){const v=structuredClone(source);malformed(v);A.doesNotThrow(()=>V.validate(v));A.equal(V.validate(v).pass,false);}
 A.equal(external,0);console.log(JSON.stringify({status:x.status,chapters:7,topics:16,actualCallbacks:callbacks,acceptedBodies:accepted.length,prior15Exact:true,ordinaryScopeExact:true,privatePromptControls:18,rawVsAdaptedDistinct:true,forgedAdapterOutputRejected:true,canonicalTransitionAccepted:true,rawNeg,zeroCallbacks:3,publicMarkerDeny:2,internalCallModelGuardSource:true,clientDeny:3,malformedOrdinaryAndDev:6,external:0,provider:0,merchant:0,saleApproved:false,explicitDevKind:fixture.expectedExplicitDevKind,onlyDevMetadataChanged:true,formerArtifactSha256:fixture.formerFullArtifactSha256,artifactSha256:fixture.fullArtifactSha256,acceptedArtifactSha256:fixture.acceptedArtifactSha256}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
