'use strict';
// Frozen report-only synthetic private late-body rehearsal. No generation, transport,
// provider, merchant, job/checkpoint read/write, or claim of production coverage expansion.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path');
const f=require('./qa-mbti-revised-ready-reader.json'),r=f.report,raw=JSON.stringify(r),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
A.equal(f.kind,'synthetic-keyless-private-mbti-late-reader-fixture-v1');
A.equal(f.sourceArtifactSha256,'248ebf7fe288cbc3ab605d8ab40e6ce7c7fad7746c4fcaed7aa80f48f34e8b42');
A.equal(f.originalFourCheckpointArtifactSha256,'85643e308b43a198df36fdac813583c10fb75fa5b5ac95b6f6a867cd9afafbfe');
A.equal(f.priorReportArtifactSha256,'5e795f3e3808e1b2857d0c3d80a3c30b77c7744b2e73aa7097a57577b881b29d');
A.equal(f.reportSha256,'72a00971401c482f60e56bde78f59b3934dc466c8fd88c88f7780048665ccf3a');A.equal(sha(raw),f.reportSha256);
A.deepEqual([f.providerGenerated,f.actualModelCalls,f.merchantCalls,f.saleApproved,f.officialCoverageExpansionApproved],[false,0,0,false,false]);
A.deepEqual(f.provenance,{restoredBodyCheckpoints:4,lateBodyMockCalls:1,synthesisMockCalls:1,actualChapterCount:7,actualTopicCount:13,orderedSourceRefs:23,evidenceEligibleTopicUpperBound:19,qaErrors:0,qaWarnings:0});
A.deepEqual(f.input,{calendar:'solar',birthDate:'2000-05-15',birthTime:'14:20',birthplace:'서울',birthCountry:'KR',unknownBirthTime:false,leapMonth:false,gender:'male',mbti:'ISFP',name:'',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.',readerReflection:{kind:'reader-reflection-v1',mbtiTraining:{commonTiming:'fixed',first:{procedure:'known',understanding:'own'},second:{procedure:'unclear',understanding:'help'}}}});
const F=require('./report-facts-node'),B=require('./report-fact-bindings'),L=require('./report-source-ledger'),packet=F.build(f.input,2027);
A.equal(packet.status,'ready');A(require('./report-calculation-integrity').verify(packet).pass);A.deepEqual(packet.chart,{year:'庚辰',month:'辛巳',day:'癸酉',hour:'己未'});A.deepEqual(r.meta.chart,packet.chart);
const expected={'saju_core.temperament':['natal.hour.stem','natal.hour.hidden.丁'],'saju_core.strength':['natal.month.stem','natal.month.hidden.丙'],'mbti_contradiction.agreement':['person.mbti','natal.month.stem'],'mbti_contradiction.difference':['natal.month.hidden.戊','natal.month.stem','person.mbti'],'mbti_contradiction.energy':['person.mbti'],'mbti_contradiction.planning':['person.mbti'],'money.earning':['natal.year.hidden.乙','natal.month.hidden.丙'],'money.spending':['natal.month.hidden.丙','natal.hour.hidden.丁'],'career.workstyle':['natal.year.stem','natal.year.hidden.乙','natal.month.hidden.庚'],'relationship.closeness':['natal.day.hidden.辛'],'relationship.coordination':['facts.natalBranchRelations'],'year_2027.change':['facts.annualTenGods'],'year_2027_money.change':['annual.stem','natal.month.hidden.丙']};
A.deepEqual(Object.fromEntries(r.sections.flatMap(s=>s.bodyTopics.map(t=>[s.id+'.'+t,L.usedPaths(s,t)]))),expected);A.equal(Object.values(expected).flat().length,23);
const rows=B.build(packet),source=ref=>rows.find(row=>row.id===ref);for(const id of ['natal.month.hidden.戊','natal.month.stem']){A.equal(source(id).interpretationScope,'traditional-symbol-only');A.equal(source(id).observedBehavior,false);}
A.equal(source('natal.month.hidden.戊').tenGod,'정관');A.equal(source('natal.month.hidden.戊').stem,'戊');A.equal(source('natal.month.stem').tenGod,'편인');A.equal(source('natal.month.stem').stem,'辛');A.equal(packet.person.mbti,'ISFP');
const s=r.sections.find(x=>x.id==='mbti_contradiction'),i=s.bodyTopics.indexOf('difference');A.equal(i,1);A.equal(s.bodyLabels[i],'정해진 기준과 스스로 이해할 내용');A.equal(s.body[i].split('\n\n').length,3);
const [traditional,reported,limit]=s.body[i].split('\n\n');
A(traditional.includes('전통 사주 풀이에서는')&&traditional.includes('두 가지 능력이나 실제 학습 효과를 뜻하지는 않습니다.'));
A(reported.includes('입력하신 ISFP의 P')&&reported.includes('모두 처음부터 일정을 정했다고 답하셨습니다.')&&reported.includes('첫 교육에서는 지켜야 할 절차를 알고 있었고 자료의 뜻은 직접 이해했다고 하셨습니다.')&&reported.includes('두 번째 교육에서는 절차 중 모르는 부분이 있었고 자료를 이해하려면 추가 설명이 필요했다고 답했습니다.'));
A.equal(limit,'일정 선택은 같았지만, 절차를 알고 있던 정도와 자료를 이해한 방식은 달랐습니다. 사주나 MBTI가 이 경험의 원인이었는지, 실제 학습 능력이 어떤지는 확인할 수 없습니다.');
A(s.evidence[i].includes('전통 계산과 본인 기억을 분리하며 성격, 능력, 실제 행동의 원인이나 결과를 확인하지 않습니다.'));
const previous=structuredClone({sections:r.sections,cover:r.cover,finalJudgment:r.finalJudgment}),old=previous.sections.find(x=>x.id==='mbti_contradiction');for(const k of ['bodyTopics','bodyLabels','body','evidence'])old[k].splice(i,1);
A.equal(f.priorSectionsCoverFinalSha256,'32c24ed7e4a312fa27c4430a41c7716eade6f6f671af03a7fb382227ae6cf495');A.equal(sha(JSON.stringify(previous)),f.priorSectionsCoverFinalSha256);
const c=r.meta.deliveryContract,v=c.valueDisclosure;A.equal(c.actualChapterCount,7);A.equal(c.actualTopicCount,13);A.equal(c.evidenceEligibleTopicUpperBound,19);A.equal(c.saleApproved,false);A.equal(v.independentPaidValueApproved,false);A.equal(v.frameworkComparisonTopicCount,2);A.deepEqual(v.frameworkComparisonTopicIds,['mbti_contradiction.agreement','mbti_contradiction.difference']);A.deepEqual(v.selfReportedOnlyTopicIds,['mbti_contradiction.energy','mbti_contradiction.planning']);A.equal(v.knownPublicSourceOverlapTopicCount,4);A.deepEqual(c.plannedIds,r.sections.map(x=>x.id));A.deepEqual(c.chapters.map(x=>x.deliveredTopicIds),r.sections.map(x=>x.bodyTopics));
// This fixture predates private same-run marked admission. Preserve its exact
// historical raw bytes; never mint a v2 receipt or reuse it in marked QA.
// Marked final quality evaluation must reject this historical replay. The
// separate unmarked packet below audits only existing natal/free-copy content;
// the historical reflection paragraph is checked explicitly above.
A(!Object.hasOwn(c,'reflectionAdmission'));A(!Object.hasOwn(r.meta.versions,'reflectionAdmission'));
const quality=require('./report-quality-node');
A.throws(()=>quality.validate(r,packet),/OFFLINE_REFLECTION_SCOPE/);
const {readerReflection:historicReflection,...historicUnmarkedInput}=f.input,unmarkedPacket=F.build(historicUnmarkedInput,2027);
A.deepEqual(historicReflection,packet.calculationInput.readerReflection);
const projected=structuredClone(packet);delete projected.calculationInput.readerReflection;delete projected.person.readerReflection;
A.deepEqual(unmarkedPacket,projected);A(require('./report-calculation-integrity').verify(unmarkedPacket).pass);
const q=quality.validate(r,unmarkedPacket);A(q.pass);A.deepEqual(q.errors,[]);A.deepEqual(q.warnings,[]);
// Counterfactual metadata records an independently completed strict decoder experiment,
// not a generated whole report. Recalculate both source charts and the precharge denial.
A.deepEqual(f.counterfactual,{kind:'strict-compiler-decoder-only-not-full-generated-report',sourceProofSha256:'0c35fd807d0bcbbde3cbc7457ae9a05391f0afe2e01e3ca1827b1320887bfdad',birthDate:'2000-06-15',genders:['male','female'],chart:{year:'庚辰',month:'壬午',day:'甲辰',hour:'辛未'},monthVisibleRole:'편인',monthHiddenRequiredRole:'정관',monthHiddenRequiredRolePresent:false,markedAndUnmarkedDifference:null,agreementAndPlanningUnchanged:true,fullPrechargeEligible:false,fullPrechargeReason:'hour-role-already-in-other-natal-pillar-unreviewed-positional-meaning'});
for(const gender of f.counterfactual.genders){const {readerReflection,...unmarked}=f.input,input={...unmarked,birthDate:f.counterfactual.birthDate,gender},p=F.build(input,2027),b=B.build(p);A.deepEqual(p.chart,f.counterfactual.chart);A.equal(b.find(x=>x.id==='natal.month.stem').tenGod,'편인');A(!b.some(x=>x.id.startsWith('natal.month.hidden.')&&x.tenGod==='정관'));const gate=require('./report-paid-core-precharge-value').inspect(input);A.equal(gate.eligible,false);A.equal(gate.reason,f.counterfactual.fullPrechargeReason);}
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8'),files=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(name=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(name));
const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>f.input},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx=vm.createContext({window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:fn=>fn()});
for(const file of files)vm.runInContext(read(file),ctx,{filename:file});
const g=win.REPORT_VALIDATOR.validate(r),rendered=win.REPORT_RENDERER.render(r,target),saved=win.REPORT_READER_EXPORT.build(r),live=target.innerHTML;
for(const gate of [g,rendered]){A(gate.pass&&gate.structuralPass);A.equal(gate.scopeVerification,'verified-delivery-contract');A.equal(gate.customerSaleApproved,false);}
const link=win.REPORT_BUYER_QUESTION_LINKS.locateDelivered(r);A.equal(link.related.chapterId,'money');A.equal(link.related.topicId,'spending');
for(const html of [live,saved]){A(html.includes(s.bodyLabels[i]));for(const text of [traditional,reported,limit])A(html.includes(text));A(html.includes('사주와 입력하신 MBTI를 비교한 항목 2개'));A(html.includes('별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.'));}
A.equal(JSON.stringify(r),raw);A.equal(sha(JSON.stringify(r)),f.reportSha256);
console.log(JSON.stringify({syntheticReportOnly:1,historicUnmarkedAudit:true,markedReplayRejected:true,authenticatedPaidReceipt:false,chapters:7,topics:13,refs:23,prior12Same:true,liveAndSaved:true,frameworkComparison:2,counterfactualRecalculated:2,qaErrors:0,qaWarnings:0,provider:0,merchant:0,officialCoverageExpansionApproved:false,saleApproved:false}));
