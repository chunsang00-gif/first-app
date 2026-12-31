'use strict';
const A=require('node:assert/strict'),H=require('./qa-1983-mbti-annual-composite'),S=require('./report-server-contract'),M=require('./qa-mbti-late-added-local'),C=require('./qa-annual-opposite-career-local'),auth=require('./qa-annual-opposite-career-normal-author'),F=require('./report-facts-node'),L=require('./report-source-ledger'),crypto=require('crypto'),vm=require('vm'),fs=require('fs'),D=require('./report-delivery-scope');
const ctx={kind:'anchor1983-mbti-annual-development-v1',annual:auth.CONTEXT,mbti:{kind:M.KIND,commonTask:'same-task',commonTiming:'same-time-allowance',first:{addedRequirement:'clear',understanding:'own'},second:{addedRequirement:'unclear',understanding:'own'}}};
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),packet=F.build(auth.INPUT,2027);
const window={};vm.runInNewContext(fs.readFileSync('./report-validator.js','utf8'),{window});const V=window.REPORT_VALIDATOR;
const oldFixture=JSON.parse(require('zlib').gunzipSync(fs.readFileSync('qa-annual-opposite-career-normal-fixture.json.gz')));
(async()=>{let external=0;global.fetch=async()=>{external++;throw Error('NETWORK_FORBIDDEN')};
let oldCalls=0,oldCp=[];const previous=await S.generateAnnualOppositeCareerOfflineQA(auth.INPUT,auth.CONTEXT,(c,s)=>{oldCalls++;return auth.response(c,s)},b=>oldCp.push(structuredClone(b)));
A.equal(hash(previous),oldFixture.actualArtifactSha256);A.equal(hash(previous.report),oldFixture.actualReportSha256);A.equal(hash(oldCp),oldFixture.acceptedArtifactSha256);A.equal(oldCalls,7);
await require('./qa-mbti-late-added-local-tests')(previous.report);
async function run(c){let accepted=[],calls=0;const out=await S.generateAnchor1983MbtiAnnualOfflineQA(auth.INPUT,c,(wire,schema)=>{calls++;return auth.response(wire,schema)},b=>accepted.push(structuredClone(b)));
 A.equal(out.status,'ready');A.deepEqual(out.qa.errors,[]);A.deepEqual(out.qa.warnings,[]);A.equal(calls,7);A.equal(out.mockCalls,7);A.equal(out.localDecoderOperations,2);A.equal(accepted.length,7);
 A.equal(out.report.sections.length,9);A.equal(out.report.meta.deliveryContract.actualTopicCount,16);A.equal(out.report.meta.deliveryContract.kind,H.KIND);A.equal(out.report.meta.deliveryContract.developmentOnly,true);
 A.equal(out.report.meta.deliveryContract.authenticatedPaidReceipt,false);A.equal(out.report.meta.deliveryContract.independentPaidValueApproved,false);A.equal(out.report.meta.deliveryContract.saleApproved,false);A.equal(out.provider,0);A.equal(out.merchant,0);
 A(H.verifyFinal(packet,out.report.sections,c));A.deepEqual(H.strip(out.report.sections),previous.report.sections);A.deepEqual(out.report.cover,previous.report.cover);A.deepEqual(out.report.finalJudgment,previous.report.finalJudgment);
 A.equal(out.report.meta.readerDecision,previous.report.meta.readerDecision);const m=out.report.sections.find(s=>s.id===M.ID),k=m.bodyTopics.indexOf('difference');A.deepEqual(L.usedPaths(m,'difference'),M.REFS);A.equal(m.body[k],M.textRow(packet,c.mbti).text);
 A(out.qa.semanticReview.findings.some(x=>x.code==='shared-annual-label-review'));A.equal(V.validate(out.report).pass,false);return {out,accepted};}
const first=await run(ctx);A.equal(hash(first.out),'50c164041ed5cddc1cf63036fa4727d6ad312b79de2a51b96e2243d68cd70ac4');A.equal(hash(first.out.report),'e142229d5027eedec1ff51a0fe9562680da0d711a9ba926b54126c6c9c804fb6');A.equal(hash(first.accepted),'e479be7fb934b4dcfb3eaf7538c4a1c42a43e43cd6d43c905e53f428b2a249f8');
const other=structuredClone(ctx);other.mbti.first={addedRequirement:'unknown',understanding:'help'};other.mbti.second={addedRequirement:'clear',understanding:'unknown'};const second=await run(other);A.notDeepEqual(first.out.report.sections.find(x=>x.id===M.ID),second.out.report.sections.find(x=>x.id===M.ID));
const baseline=require('./qa-annual-relation-normal-fixture.json').baselineReport;A.equal(V.validate(baseline).pass,true);
// Isolate the new marker guard, rather than rely on the already-denied annual
// opposite chapter or intentionally malformed contract count.
const forged=structuredClone(baseline),i0=forged.sections.findIndex(s=>s.id===M.ID),r0=forged.meta.deliveryContract,oldScope=r0.chapters.find(s=>s.id===M.ID),newScope=first.out.report.meta.deliveryContract.chapters.find(s=>s.id===M.ID);
forged.sections[i0]=structuredClone(first.out.report.sections.find(s=>s.id===M.ID));r0.evidenceEligibleTopicUpperBound+=newScope.allowedTopicIds.length-oldScope.allowedTopicIds.length;r0.actualTopicCount+=newScope.deliveredTopicIds.length-oldScope.deliveredTopicIds.length;Object.assign(oldScope,structuredClone(newScope));delete r0.valueDisclosure;
const denied=V.validate(forged);A.equal(denied.pass,false);A(denied.errors.includes('offline anchor MBTI not supported by ordinary verified delivery'));A(!denied.errors.some(x=>x.includes('offline annual opposite')));
const malformed=structuredClone(forged);malformed.sections[i0].body={some:0};A.doesNotThrow(()=>V.validate(malformed));A.equal(V.validate(malformed).pass,false);

let client=0;
for(const edit of [x=>{},x=>{const z=x.sections.find(s=>s.id===M.ID),i=z.bodyTopics.indexOf('difference');z.evidence[i]='difference: person.mbti / 해석: 가짜';},x=>{const z=x.sections.find(s=>s.id===M.ID),i=z.bodyTopics.indexOf('difference');z.body[i]='새로운 본문입니다.';},x=>{x.sections=x.sections.filter(s=>s.id!==C.CH);},x=>{delete x.meta.deliveryContract;delete x.meta.versions.deliveryContract;}]){
 const x=structuredClone(first.out.report),r=x.meta.deliveryContract;x.meta.versions.deliveryContract=r.kind='verified-adaptive-delivery-v1';for(const k of ['developmentOnly','authenticatedPaidReceipt','independentPaidValueApproved'])delete r[k];edit(x);A.equal(V.validate(x).pass,false);client++;
}
for(const mutate of [c=>{},c=>delete c.nativeMbtiDifferenceOmission]){const c=structuredClone(first.out.coverage);mutate(c);A.notEqual(D.inspect({report:first.out.report,packet,coverage:c}).status,'verified-structural-counts');}
let n=0;
const token=Symbol('private'),state=H.beginRun(auth.INPUT,ctx,token),q={stage:'body',facts:packet,requestedSections:[M.ID],analysisGuidance:{editorialBlueprint:{[M.ID]:state.plan[M.ID]}},paidNativeMbtiDimensions:true,paidNativeMbtiDifferenceOmission:true,paidNativeMbtiComparisonReader:true};
for(const fn of [()=>H.markRun(state,token,q),()=>H.markRun(state,Symbol(),q),()=>H.registerRun(state,token,q),()=>M.installCompositeMarker({...q,[M.FLAG]:true},{}),()=>C.installCompositeMarker({...q,[C.FLAG]:true},{}),()=>H.permitRun(state,token,first.out.coverage,packet,first.out.report,state.plan)]){A.throws(fn);n++}
H.closeRun(state);A.throws(()=>H.markRun(state,token,q));n++;
let calls=0;for(const marker of [M.FLAG,H.FLAG])for(const flag of [true,false]){await A.rejects(()=>S.generate({...auth.INPUT,[marker]:flag},async()=>{calls++}),/REFLECTION_MARKER_NOT_GENERATION_OPTION/);await A.rejects(()=>S.generate(auth.INPUT,async()=>{calls++},undefined,undefined,[],{[marker]:flag}),/REFLECTION_MARKER_NOT_GENERATION_OPTION/);await A.rejects(()=>require('./server').callOpenAI({[marker]:flag}),/READER_REFLECTION_PREVIEW_ONLY/);}
A.equal(calls,0);A.equal(external,0);console.log(JSON.stringify({actualFresh:2,baselineExact:true,old15Exact:true,qaErrors:0,qaWarnings:0,semanticFindingRetained:true,chapters:9,topics:16,authorCallsEach:7,localStrictEach:2,acceptedEach:7,clientDeny:client+4,ordinaryClientPass:true,coverageCopyDeny:2,privateNeg:n,publicNeg:12,external,provider:0,merchant:0,sale:false,actualHash:hash(first.out),receiptHash:hash(first.out.report.meta.deliveryContract),cpHash:hash(first.accepted),unknownContextHash:hash(second.out)}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
