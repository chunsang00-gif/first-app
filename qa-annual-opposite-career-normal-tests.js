'use strict';
const A=require('node:assert/strict'),H=require('./qa-annual-opposite-career-local'),author=require('./qa-annual-opposite-career-normal-author'),F=require('./report-facts-node'),S=require('./report-server-contract'),L=require('./report-source-ledger'),crypto=require('crypto'),vm=require('vm'),fs=require('fs');
const fixture=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(require('node:path').join(__dirname,'qa-annual-opposite-career-normal-fixture.json.gz')))),baseline={report:require('./qa-annual-relation-normal-fixture.json').baselineReport};
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const window={};vm.runInNewContext(fs.readFileSync('./report-validator.js','utf8'),{window});const V=window.REPORT_VALIDATOR;
let external=0;global.fetch=async()=>{external++;throw Error('network forbidden')};
(async()=>{let calls=0,accepted=[];const out=await S.generateAnnualOppositeCareerOfflineQA(author.INPUT,author.CONTEXT,(c,s)=>{calls++;A(!c.task.chapters?.[H.CH]);return author.response(c,s)},b=>accepted.push(b));
 A.equal(fixture.kind,'synthetic-opposite-career-comparison-test-only');A.equal(hash(out),fixture.actualArtifactSha256);A.equal(hash(out.report),fixture.actualReportSha256);A.equal(hash(accepted),fixture.acceptedArtifactSha256);A.equal(hash(baseline.report),fixture.baselineRawReportSha256);A.equal(calls,7);A.equal(out.localDecoderOperations,1);A.equal(accepted.length,7);
 A.equal(out.status,'ready');A.equal(out.mockCalls,7);A.equal(out.provider,0);A.equal(out.merchant,0);A.equal(out.developmentOnly,true);A.equal(out.authenticatedPaidReceipt,false);A.equal(out.independentPaidValueApproved,false);A.equal(out.saleApproved,false);A.equal(out.report.sections.length,9);A.equal(out.report.meta.deliveryContract.actualTopicCount,15);A.equal(baseline.report.meta.deliveryContract.actualTopicCount,14);A.equal(baseline.report.sections.length,8);A.deepEqual(out.qa.errors,[]);A.deepEqual(out.qa.warnings,[]);
 A.deepEqual(out.report.sections.filter(s=>s.id!==H.CH),baseline.report.sections);A.deepEqual(out.report.cover,baseline.report.cover);A.deepEqual(out.report.finalJudgment,baseline.report.finalJudgment);A.equal(out.report.meta.deliveryContract.kind,'offline-annual-opposite-career-structural-v1');A.equal(out.report.meta.deliveryContract.developmentOnly,true);A.equal(out.report.meta.deliveryContract.authenticatedPaidReceipt,false);A.equal(out.report.meta.deliveryContract.independentPaidValueApproved,false);A.equal(out.report.meta.versions.deliveryContract,out.report.meta.deliveryContract.kind);
 const sec=out.report.sections.find(s=>s.id===H.CH);A.deepEqual(sec.bodyTopics,['change']);A.deepEqual(L.usedPaths(sec,'change'),H.REFS);
 const relabel=x=>{x.meta.versions.deliveryContract=x.meta.deliveryContract.kind='verified-adaptive-delivery-v1';for(const k of ['developmentOnly','authenticatedPaidReceipt','independentPaidValueApproved'])delete x.meta.deliveryContract[k];return x;};
 const rr=structuredClone(out.report);A.equal(V.validate(rr).pass,false);
 for(const m of [x=>{},x=>{x.sections.find(s=>s.id===H.CH).evidence[0]=x.sections.find(s=>s.id===H.CH).evidence[0].replace('; natal.month.stem (월간 庚 편인)','')},x=>{x.sections.find(s=>s.id===H.CH).evidence=[]},x=>{x.sections.find(s=>s.id===H.CH).body=['일반 풀이입니다.']},x=>{delete x.meta.readerDecision;const z=x.sections.find(s=>s.id===H.CH);z.evidence[0]=z.evidence[0].replace('annual.stem (2027년 천간 丁 정재); natal.month.stem (월간 庚 편인)','natal.month.stem (월간 庚 편인); annual.stem (2027년 천간 丁 정재)')}]){
  const x=relabel(structuredClone(out.report));m(x);A.equal(V.validate(x).pass,false);
 }
 // The old ordinary report remains accepted; a copied extended plan has no private delivery permit.
 A.equal(V.validate(baseline.report).pass,true);
 const packet=F.build(author.INPUT,2027),delivery=require('./report-delivery-scope');
 A.notEqual(delivery.inspect({report:out.report,packet,coverage:structuredClone(out.coverage)}).status,'verified-structural-counts');
 const tok=Symbol('test'),run=H.beginRun(author.INPUT,author.CONTEXT,tok),
 q={stage:'body',facts:packet,requestedSections:[H.CH],analysisGuidance:{editorialBlueprint:{[H.CH]:run.plan[H.CH]}}};
 A.throws(()=>H.markRun(run,tok,q));A.throws(()=>H.registerRun(run,tok,q));A.throws(()=>H.markRun(run,Symbol('other'),q));A.throws(()=>H.rawLocal({...q,[H.FLAG]:true}));H.closeRun(run);A.throws(()=>H.markRun(run,tok,q));
 A.equal(external,0);
 // Local negative tests run AFTER normal generation, using separate retained comparator only.
 await localChecks();
 A.equal(external,0);console.log(JSON.stringify({status:out.status,actualChapters:out.report.sections.length,actualTopics:out.report.sections.reduce((n,s)=>n+s.bodyTopics.length,0),genuineAuthorCallbacks:calls,localDecoderOperations:out.localDecoderOperations,acceptedBodyCheckpoints:accepted.length,prior14Exact:true,coverFinalExact:true,clientDeny:6,ordinaryClientPass:true,copiedPermitDeny:1,privateGuards:5,localComparatorControls:true,external,provider:0,merchant:0,sale:false,actualHash:hash(out),acceptedHash:hash(accepted)}));
})().catch(e=>{console.error(e);process.exitCode=1});

async function localChecks(){const eq=require('node:util').isDeepStrictEqual,G=require('./report-analysis-guidance'),W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),R={input:fixture.localComparisonInput,report:fixture.localComparisonDevReport},p=F.build(R.input,2027),c={kind:H.KIND,access:'unknown'};A.equal(hash(R.report),fixture.localComparisonDevReportSha256);
const rows=['continued','limited','unknown'].map(access=>H.experiment(p,R.report,{kind:H.KIND,access}));
for(const x of rows){A.deepEqual(x.preflight,[]);A.deepEqual(x.decoded.sections[0].bodyTopics,['change']);A.deepEqual(L.usedPaths(x.decoded.sections[0],'change'),H.REFS);A.equal(x.schema.properties.chapters.properties[H.CH].properties.paragraphs.properties.action.type,'null');A.equal(x.sameRunOwnershipClaimed,false);A.equal(x.saleApproved,false);}
A.equal(new Set(rows.map(x=>x.row.text)).size,3);A.equal(new Set(rows.map(x=>JSON.stringify(x.row.proof))).size,1);A.equal(new Set(rows.map(x=>x.row.text.split('\n\n')[0])).size,1);
const negative=[
 x=>x.chapters[H.CH].paragraphs.change=null,
 x=>x.chapters[H.CH].paragraphs.action=x.chapters[H.CH].paragraphs.change,
 x=>x.chapters[H.CH].paragraphs.change.basis.refs.reverse(),
 x=>x.chapters[H.CH].paragraphs.change.basis.refs.push('fortune.activeDecade'),
 x=>x.chapters[H.CH].paragraphs.change.basis.refs[1]='natal.year.stem',
 x=>x.chapters[H.CH].paragraphs.change.basis.interpretation='결과가 좋습니다.',
 x=>x.chapters[H.CH].paragraphs.change.basis.condition='확인하지 않았습니다.',
 x=>x.chapters[H.CH].paragraphs.change.basis.limit='선택하세요.',
 x=>x.chapters[H.CH].paragraphs.change.text+=' 반드시 성공합니다.',
 x=>x.chapters[H.CH].paragraphs.change.label='일의 성과',
 x=>x.chapters[H.CH].title='승진할 때',
 x=>x.chapters[H.CH].keyJudgment='결과가 좋습니다.'
];for(const m of negative)A.throws(()=>H.experiment(p,R.report,c,m));
for(const c1 of [null,{kind:H.KIND,access:'yes'},{...c,price:1},{kind:H.KIND,get access(){throw Error('getter invoked')}}])A.equal(H.makeRow(p,c1),null);
const bad=structuredClone(R.report);bad.sections.pop();A.throws(()=>H.experiment(p,bad,c));
for(const mut of [x=>x.fortune.activeDecade.endLocalExclusive='2027-06-01 00:00:00',x=>x.facts.annualTenGods.stemTenGod='편관',x=>x.chart.month='辛申',x=>x.calculationInput.birthDate='1983-08-23']){const q=structuredClone(p);mut(q);A.equal(H.proof(q),null);}
const ordinary={stage:'body',facts:p,requestedSections:[H.CH],analysisGuidance:{...G.forRequest([H.CH],p.person.mbti),editorialBlueprint:{[H.CH]:G.preflight(p)[H.CH]}}};A.equal(H.row(ordinary),null);A.equal(ordinary.analysisGuidance.editorialBlueprint[H.CH].hasGroundedTopic,false);A.equal(ordinary.analysisGuidance.editorialBlueprint[H.CH].topicTasks.change.mode,'state-limits');
for(const flag of [false,true]){const f={...ordinary,[H.FLAG]:flag};A.throws(()=>W.compile(f),/QA_OPPOSITE_MARKER/);A.throws(()=>T.schemaFor(f,require('./report-schema.json')),/QA_OPPOSITE_MARKER/);A.throws(()=>D.decode(rows[0].raw,f),/QA_OPPOSITE_MARKER/);}
const forced=structuredClone(ordinary);forced.analysisGuidance.editorialBlueprint[H.CH].topicTasks.change.mode='use-primary';forced.analysisGuidance.editorialBlueprint[H.CH].topicTasks.change.allowedSourceRefs=H.REFS.slice();A.throws(()=>W.compile(forced),/PAID_ANNUAL_CAREER_SOURCE_DRIFT/);
let calls=0;const fn=async()=>{calls++;throw Error('unexpected model')};for(const flag of [false,true]){await A.rejects(()=>require('./report-server-contract').generate({...R.input,[H.FLAG]:flag},fn),/QA_OPPOSITE_LOCAL_NOT_GENERATION_OPTION/);await A.rejects(()=>require('./report-server-contract').generate(R.input,fn,undefined,undefined,[],{[H.FLAG]:flag}),/QA_OPPOSITE_LOCAL_NOT_GENERATION_OPTION/);await A.rejects(()=>require('./server').callOpenAI({[H.FLAG]:flag}),/QA_OPPOSITE_LOCAL_NEVER_BILLABLE/);}A.equal(calls,0);console.log(JSON.stringify({localTypedStates:3,strictRawNegative:negative.length,contextNegative:4,profileNegative:4,archiveNegative:1,markerNegative:6,unmarkedForceNegative:1,publicNegative:6,ordinaryOmitted:true,provider:0,sale:false}));
}
