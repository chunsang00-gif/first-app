'use strict';
// Report-only synthetic fixture from a keyless ordinary synthesis-only resume.
// No generator, provider, merchant, storage, checkpoint write, or external I/O.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path');
const f=require('./qa-female1965-ready-reader.json'),r=f.report,raw=JSON.stringify(r),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
A.equal(f.kind,'synthetic-keyless-synthesis-resumed-reader-fixture-v1');A.equal(f.sourceArtifactSha256,'9f93632a8bc8e5fbb3dac6a831e7da94b23f2a0068937aa9d67e7e3cef923a6e');
A.equal(f.providerGenerated,false);A.equal(f.actualModelCalls,0);A.equal(f.merchantCalls,0);A.equal(f.saleApproved,false);
A.equal(f.reportSha256,'bdab60f4ae9d450eee465a6a6fc801d36299733346591ed1a08d1699cd8f1657');A.equal(sha(raw),f.reportSha256);
A.deepEqual(f.provenance,{restoredBodyCheckpoints:6,synthesisMockCalls:1,actualChapterCount:7,actualTopicCount:11,orderedSourceRefs:20,evidenceEligibleTopicUpperBound:19,qaErrors:0,qaWarnings:['abstract wording review: 판단 기준']});
const expectedInput={birthDate:'1965-05-17',birthTime:'02:20',calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'female',mbti:'ISFP',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'};A.deepEqual(f.input,expectedInput);
const packet=require('./report-facts-node').build(f.input,2027);A.equal(packet.status,'ready');A(require('./report-calculation-integrity').verify(packet).pass);
A.deepEqual(packet.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'});A.deepEqual(r.meta.chart,packet.chart);A.equal(r.meta.readerDecision,expectedInput.readerDecision);A.equal(r.meta.mbti,'ISFP');A.equal(r.meta.characterGender,'female');
A.equal(packet.targetYear.pillar,'丁未');A.equal(packet.facts.annualTenGods.stemTenGod,'편관');
A.equal(packet.fortune.activeDecade.pillar,'丁亥');A.equal(packet.fortune.activeDecade.startLocal,'2022-02-17 02:20:00');A.equal(packet.fortune.activeDecade.endLocalExclusive,'2032-02-17 02:20:00');A.equal(packet.fortune.activeDecadeStatus,'full-season-contained');
const expected={
 'saju_core.temperament':['natal.hour.stem','natal.hour.hidden.癸'],'saju_core.strength':['natal.month.stem','natal.month.hidden.丙'],
 'mbti_contradiction.agreement':['person.mbti','natal.month.stem'],'mbti_contradiction.energy':['person.mbti'],'mbti_contradiction.planning':['person.mbti'],
 'money.earning':['natal.hour.hidden.癸','natal.year.stem'],'career.workstyle':['natal.year.hidden.戊','natal.hour.hidden.癸'],
 'career.growth':['natal.year.hidden.戊','natal.day.hidden.己'],'relationship.closeness':['natal.day.hidden.乙','natal.day.hidden.丁'],
 'year_2027.change':['facts.annualTenGods','natal.day.hidden.丁'],'year_2027_career.change':['annual.stem','natal.year.hidden.丙']
};
const ledger=require('./report-source-ledger'),actual={};for(const s of r.sections)for(const t of s.bodyTopics)actual[s.id+'.'+t]=ledger.usedPaths(s,t);A.deepEqual(actual,expected);A.equal(Object.values(actual).flat().length,20);
const canonical=require('./report-fact-bindings').build(packet);for(const ref of Object.values(expected).flat()){if(ref==='person.mbti')A.equal(packet.person.mbti,'ISFP');else if(ref==='facts.annualTenGods')A.equal(packet.facts.annualTenGods.stemTenGod,'편관');else A(canonical.some(row=>row.id===ref),'missing calculated source '+ref);}
const g=r.sections.find(s=>s.id==='career'),growth=g.bodyTopics.indexOf('growth');A.equal(growth,1);A(g.evidence[growth].startsWith('growth: natal.year.hidden.戊 (연지 戊 정인); natal.day.hidden.己 (일지 己 편인) / 해석: '));
A.equal(r.finalJudgment.closingQuestion,'실제로 맡고 있는 업무와 배우려는 기술, 지도받을 여건과 필요한 시간을 알아야 두 선택을 비교할 수 있습니다.');A(!/[?？]\s*$/.test(r.finalJudgment.closingQuestion));
const q=require('./report-quality-node').validate(r,packet);A(q.pass);A.deepEqual(q.errors,[]);A.deepEqual(q.warnings,f.provenance.qaWarnings);
const contract=r.meta.deliveryContract;A.equal(contract.saleApproved,false);A.equal(contract.valueDisclosure.independentPaidValueApproved,false);A.equal(contract.actualChapterCount,7);A.equal(contract.actualTopicCount,11);A.equal(contract.evidenceEligibleTopicUpperBound,19);A.deepEqual(contract.plannedIds,r.sections.map(s=>s.id));A.deepEqual(contract.chapters.map(s=>s.deliveredTopicIds),r.sections.map(s=>s.bodyTopics));A.equal(contract.valueDisclosure.knownPublicSourceOverlapTopicCount,4);
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8'),win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>f.input},REPORT_SHARE:{mount(){},mountFull(){}}};
const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
const ctx=vm.createContext({window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:fn=>fn()});
for(const name of Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(name=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(name)))vm.runInContext(read(name),ctx,{filename:name});
const gate=win.REPORT_RENDERER.render(r,target),saved=win.REPORT_READER_EXPORT.build(r),live=target.innerHTML;
A(gate.pass&&gate.structuralPass);A.equal(gate.scopeVerification,'verified-delivery-contract');A.equal(gate.customerSaleApproved,false);
const linked=win.REPORT_BUYER_QUESTION_LINKS.locateDelivered(r);A.equal(linked.coreAnswer,null);A.equal(linked.decisionChapterId,null);A.equal(linked.related.chapterId,'career');A.equal(linked.related.topicId,'growth');A.equal(linked.related.chapterIndex,3);A.equal(linked.related.topicIndex,1);
A.equal((live.match(/data-report-id="[^"]+"/g)||[]).length,7);A.equal((saved.match(/<article id="part-/g)||[]).length,7);A.equal((live.match(/id="topic-/g)||[]).length,11);A.equal((saved.match(/id="part-\d+-topic-/g)||[]).length,11);
A(live.includes('href="#topic-career-1"')&&live.includes('id="topic-career-1"'));A(saved.includes('href="#part-4-topic-2"')&&saved.includes('id="part-4-topic-2"'));
A(live.includes(r.finalJudgment.closingQuestion));A(saved.includes(r.finalJudgment.closingQuestion));A(live.includes('판단 기준'));A(saved.includes('판단 기준'));
A.equal(JSON.stringify(r),raw);A.equal(sha(JSON.stringify(r)),f.reportSha256);
console.log(JSON.stringify({actual:1,chapters:7,topics:11,refs:20,eligible:19,qaErrors:0,retainedWarnings:1,linkedCareerGrowth:true,liveAndSaved:true,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));
