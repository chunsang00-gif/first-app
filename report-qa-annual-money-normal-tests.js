'use strict';
// Fully local synthetic ordinary-pipeline rehearsal. No archived body fed
// into fresh generation, no new provider call, no merchant, no disk outputs.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const H=require('./report-server-contract'),P=require('./qa-annual-money-action-local'),author=require('./qa-annual-money-normal-author'),fixture=require('./qa-annual-money-normal-fixture.json');
const {first,baselineReport:base}=fixture,ctx={kind:'annual-money-shared-counterpart-v1',counterpart:'same-counterpart-self-reported',commitments:'two-distinct-requests-self-reported',overlap:'not-checked'};
const hash=x=>crypto.createHash('sha256').update(x).digest('hex'),L=require('./report-source-ledger'),Facts=require('./report-facts-node'),D=require('./report-delivery-scope');
async function run(){
 A.equal(process.env.NODE_ENV,'test');A(fixture.synthetic&&fixture.noProvider);let calls=0,checkpoints=[],external=0;global.fetch=async()=>{external++;throw Error('NO_NETWORK')};
 const result=await H.generateAnnualMoneyOfflineQA(author.i,ctx,(c,s,row)=>{
  calls++;const raw=author.response(c,s);if(row)raw.chapters.year_2027_money.paragraphs.action={label:row.label,text:row.text,basis:{refs:row.sourceRefs.slice(),interpretation:row.interpretation,condition:row.condition,limit:row.limit}};return raw;
 },b=>checkpoints.push(structuredClone(b)));
 const full={result,calls,checkpoints,developmentOnly:true,authenticatedPaidReceipt:false,saleApproved:false},r=result.report;
 A.equal(hash(JSON.stringify(full,null,2)),fixture.fullArtifactSha256);A.equal(result.status,'ready');A.equal(calls,6);A.equal(checkpoints.length,5);A.deepEqual(result.qa.errors,[]);A.deepEqual(result.qa.warnings,[]);A.equal(r.meta.deliveryContract.actualTopicCount,15);
 A.deepEqual(r.sections.slice(0,-1),base.sections.slice(0,-1));for(const key of ['body','bodyTopics','bodyLabels','evidence'])A.deepEqual(r.sections.at(-1)[key].slice(0,1),base.sections.at(-1)[key]);A.deepEqual(r.cover,base.cover);A.deepEqual(r.finalJudgment,base.finalJudgment);A.deepEqual(checkpoints.flatMap(b=>b.sections),r.sections);
 const packet=Facts.build(author.i,2027),originalScope=D.inspect({report:base,packet,coverage:fixture.baselineCoverage});A.equal(originalScope.status,'verified-structural-counts');A.equal(originalScope.actualDeliveredTopics,14);A.deepEqual(D.clientContract({report:base,packet,coverage:fixture.baselineCoverage,qa:fixture.baselineQa}),base.meta.deliveryContract);
 A.deepEqual(require('./report-quality-node').verifyEvidenceAgainstFacts(r,packet).errors,[]);A.deepEqual(L.usedPaths(r.sections.at(-1),'action'),['annual.stem','natal.month.stem','fortune.activeDecade']);A(!base.sections.some(s=>s.bodyTopics.some(t=>L.usedPaths(s,t).includes('fortune.activeDecade'))));
 const task=require('./report-analysis-guidance').preflight(packet).year_2027_money.topicTasks.action;A.equal(task.mode,'state-limits');A.equal(task.evidencePresent,false);A.deepEqual(task.allowedSourceRefs,[]);
 const token=Symbol('independent-regression'),q=first.q;
 let s=P.beginRun({...author.i,name:'foreign-name'},ctx,token);A.throws(()=>P.registerRun(s,token,q),/QA_MONEY_REGISTER_FOREIGN/);A.throws(()=>P.decodeRun(s,token,q,first.raw),/QA_MONEY_RUN_PRIVATE_PROMPT/);A.throws(()=>P.acceptRun(s,token,checkpoints[0]),/QA_MONEY_RUN_PENDING_DECODE/);A.throws(()=>P.registerRun(s,undefined,q),/QA_MONEY_RUN_TOKEN/);P.closeRun(s);
 s=P.beginRun(author.i,ctx,token);A.throws(()=>P.registerRun(s,Symbol(),q),/QA_MONEY_RUN_TOKEN/);A.throws(()=>P.registerRun(s,token,q),/QA_MONEY_ENGINE_AUTHORIZED_PROMPT_REQUIRED/);
 const forged=structuredClone(q);forged.analysisGuidance.editorialBlueprint.saju_core.question='별도 질문으로 바꾼 검증용 문자열';A.throws(()=>P.authorizeRunPrompt(s,token,forged),/QA_MONEY_CANONICAL_BLUEPRINT/);A.throws(()=>P.registerRun(s,token,forged),/QA_MONEY_CANONICAL_BLUEPRINT/);
 P.authorizeRunPrompt(s,token,q);A.throws(()=>P.registerRun(s,token,structuredClone(q)),/QA_MONEY_ENGINE_AUTHORIZED_PROMPT_REQUIRED/);P.registerRun(s,token,q);A.throws(()=>P.decodeRun(s,token,structuredClone(q),first.raw),/QA_MONEY_RUN_PRIVATE_PROMPT/);const d=P.decodeRun(s,token,q,first.raw);A.throws(()=>P.decodeRun(s,token,q,first.raw),/QA_MONEY_RUN_PRIVATE_PROMPT/);P.acceptRun(s,token,{ids:q.requestedSections,sections:d.sections,completedSections:d.sections.length});P.closeRun(s);
 const w={};vm.runInNewContext(fs.readFileSync('report-validator.js','utf8'),{window:w});A(w.REPORT_VALIDATOR.validate(base).pass);A(!w.REPORT_VALIDATOR.validate(r).pass);for(const v of [x=>{x.meta.versions.deliveryContract='verified-adaptive-delivery-v1';x.meta.deliveryContract.kind='verified-adaptive-delivery-v1'},x=>{delete x.meta.versions.deliveryContract;delete x.meta.deliveryContract}]){const x=structuredClone(r);v(x);A(!w.REPORT_VALIDATOR.validate(x).pass);}
 // Existing malformed ordinary reports should fail validation, not throw.
 for(const malformed of [x=>x.sections[0]=null,x=>x.sections.at(-1).bodyTopics={},x=>x.sections.at(-1).bodyTopics='change,action']){const x=structuredClone(base);malformed(x);A.equal(w.REPORT_VALIDATOR.validate(x).pass,false);}
 A.equal(external,0);console.log(JSON.stringify({status:result.status,freshMockCalls:calls,checkpoints:checkpoints.length,chapters:r.sections.length,topics:15,prior14Exact:true,ordinaryScopeExact:true,guards:11,clientDeny:3,malformedOrdinary:3,external,provider:0,merchant:0,saleApproved:false}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
