'use strict';
// New independent source-authored normal transport rehearsal, distinct
// ordinary source family; no new marker/defer, no provider/charge, no sale.
// Frozen DEV editorial manuscript and prior exact normal mock receipt.
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm'),os=require('node:os'),{spawnSync}=require('node:child_process');
const {INPUT,rehearse}=require('./qa-authored-money95-full-rehearsal'),F=require('./report-facts-node'),W=require('./report-generation-request'),L=require('./report-source-ledger');
const author=require('./qa-authored-money95-manuscript.json');
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const EXPECT={
  "author": "afc41b9c964acd7d65eb5cddd90746d3d053cfabe8765f7ca0ca093000f8a9c6",
  "report": "6e643b5db5ad25410d2c1d91f8a16a2286c142d922d0e126cb41866c0b85bd9e",
  "checkpoints": "ca1b56f1a057df3d61d9bcf450e632325f662ede371f7270f31422f90b4f6449",
  "qa": "1508ef836a47aff2b7728d0b3197874c60c2a1d400a48921e76bc28c88eab82b",
  "requests": "1f02818b96659e217a387e43a32a8474693ade393c28cc9954f1cbd6327c8596"
};
const receipt=[
  [
    "df836ed789199c0f330f2dd9ac6f444cfc53076d9b7cb5386f50a1a9e97d85be",
    "ae6d751233195746260526e896401bf718a1a8dce060d945279523afcee460a0",
    "2545fbd9e2a2e465aa0b3e2135c969d56d2bb060f8b90d7f0a4cc41283d01af5"
  ],
  [
    "564aafddf941761290a469af4786bb72bb080c212082dbfdce8de7c4c5480fad",
    "b7d8c9e6063fb27be4f3ea472965347a4b52548e0ff37967543c194eb43f241d",
    "5e25d523210994fa96e531b6a7f2ecfdf7e7e907362dabbeeb66467dacedf0f2"
  ],
  [
    "4a035f65cde9d0c1fcf1293dd366ab310a299e173a239e799847eee38e281487",
    "5c3acf1245fee5b083a24dc51674373f45dcc601b0b7a74112bacc4068a0c729",
    "3a44499c18881a308f8f7efadd04f7badbb32cff9be5895b5b6f02a145a96973"
  ],
  [
    "8c1e57079a442eeb64ed1d2b3e7a9e4b5aa6eda54d7e361d79e798935ad2d30a",
    "dffcbfcc0b98b99e4eff00885988ef5b56691fc1ea6f3c55f056efa54ad9de87",
    "c529354b165811c436d4b105faf8d54e2d8cc77951975daeb6a1bfa8fafb8ed9"
  ],
  [
    "78401dd46ffcceb89ce8df8e149e56c8f57cba225db73999ef6c1312c4d5d07e",
    "6d421cc8e6469b589cc453d2e1cad24494379bfe141f4e776ec5372afd90aec8",
    "b9678aa1e8c5bb697298efece4c03741b9e3ef36414c5adacbef594c69b050df"
  ],
  [
    "b9e7a161b7a4eed55e86d035432ac2e0097a1c87e2c5f6625ea805025a84082d",
    "00839051c210d87cf906192b983e188fc7e22e6b7d56356d089f9c5e1dd99cae",
    "67edcc78a0ed0521d80d8bc68e38f49a2baefcf13379f35112a1b108e5a76f89"
  ],
  [
    "56b09d7671ab52e4df3e018afd80e005d0719773fe59e22bd60d2ed0447f2571",
    "b54db004e32ebb72623877e483c4710c1f13fa1d73032d8b43e02b1a9caa3fc2",
    "1e4a8f9e99a90524bb4438818bd586f4e5b6e9aa90e1cea5c28531d01ddf798f"
  ]
];
const rows=[
  [
    "saju_core",
    "temperament",
    [
      "natal.hour.stem",
      "natal.hour.hidden.癸"
    ]
  ],
  [
    "saju_core",
    "strength",
    [
      "natal.month.stem",
      "natal.month.hidden.甲"
    ]
  ],
  [
    "mbti_contradiction",
    "agreement",
    [
      "person.mbti",
      "natal.month.stem"
    ]
  ],
  [
    "mbti_contradiction",
    "energy",
    [
      "person.mbti"
    ]
  ],
  [
    "mbti_contradiction",
    "planning",
    [
      "person.mbti"
    ]
  ],
  [
    "money",
    "earning",
    [
      "natal.hour.hidden.辛",
      "natal.year.hidden.壬"
    ]
  ],
  [
    "money",
    "spending",
    [
      "natal.year.hidden.壬",
      "natal.hour.hidden.癸"
    ]
  ],
  [
    "career",
    "workstyle",
    [
      "natal.month.hidden.丙",
      "natal.hour.hidden.辛"
    ]
  ],
  [
    "career",
    "change",
    [
      "fortune.activeDecade",
      "natal.year.hidden.甲"
    ]
  ],
  [
    "relationship",
    "closeness",
    [
      "natal.day.hidden.乙"
    ]
  ],
  [
    "year_2027",
    "change",
    [
      "facts.annualTenGods"
    ]
  ],
  [
    "year_2027",
    "new_triad",
    [
      "facts.targetYearBranchRelations"
    ]
  ],
  [
    "year_2027",
    "root_contrast",
    [
      "facts.rootConditions"
    ]
  ],
  [
    "year_2027_career",
    "change",
    [
      "annual.stem",
      "natal.month.hidden.丙"
    ]
  ]
];
// Import-only and guarded invocation must not touch inherited real service
// storage. Use explicitly synthetic temp targets and a fresh child process,
// never the parent's service directory or environment values.
function assertIsolatedImport(){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'money95-isolation-'));
 try{
  const base={PATH:process.env.PATH,HOME:tmp,NODE_ENV:'test'};
  const imports=path.join(tmp,'import-target-not-created');
  const guarded=path.join(tmp,'guard-target-not-created');
  const script=mode=>`const A=require('node:assert/strict'),fs=require('node:fs');let network=0;global.fetch=()=>{network++;throw Error('unexpected network')};const u=require('./qa-authored-money95-full-rehearsal');A(!require.cache[require.resolve('./server')]);if(process.env.REPORT_STORAGE_DIR)A(!fs.existsSync(process.env.REPORT_STORAGE_DIR));(async()=>{${mode==='guard'?"await A.rejects(u.rehearse(require('./qa-authored-money95-manuscript.json')),/OFFLINE_MONEY95_REHEARSAL_ENV_REQUIRED/);":""}A(!require.cache[require.resolve('./server')]);if(process.env.REPORT_STORAGE_DIR)A(!fs.existsSync(process.env.REPORT_STORAGE_DIR));A.equal(network,0)})().catch(e=>{console.error(e.message);process.exitCode=1});`;
  const run=(mode,extra)=>{
   const child=spawnSync(process.execPath,['-e',script(mode)],{cwd:__dirname,env:{...base,...extra},encoding:'utf8',timeout:15000});
   A.equal(child.status,0,'isolated child must refuse service configuration without importing server');
  };
  run('import',{REPORT_STORAGE_DIR:imports,PREMIUM_SALES_APPROVED:'true',TOSS_SECRET_KEY:'synthetic-not-a-real-key'});
  run('guard',{REPORT_STORAGE_DIR:guarded,PREMIUM_SALES_APPROVED:'true',TOSS_SECRET_KEY:'synthetic-not-a-real-key'});
  for(const key of ['REPORT_STORAGE_DIR','PREMIUM_SALES_APPROVED','TOSS_SECRET_KEY','REPORT_QA_ADMIN_TOKEN','RENDER','OPENAI_API_KEY','REPORT_MODEL','PAID_CORE_DEPTH_V2','V6_EDITORIAL_PREVIEW_ENABLED']){
   run('guard',{[key]:key==='REPORT_STORAGE_DIR'?guarded:'synthetic-only'});
  }
  A(!fs.existsSync(imports));A(!fs.existsSync(guarded));
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
async function main(){
 A.equal(process.env.NODE_ENV,'test');assertIsolatedImport();
 const authorFile=path.join(__dirname,'qa-authored-money95-manuscript.json');
 A.equal(crypto.createHash('sha256').update(fs.readFileSync(authorFile)).digest('hex'),EXPECT.author);
 A.deepEqual(author.input,INPUT);A.equal(author.independentEditorialReviewed,true);
 const oldFetch=global.fetch,x=await rehearse(author);A.equal(global.fetch,oldFetch);
 A.equal(Object.hasOwn(process.env,'OPENAI_API_KEY'),false);A.equal(Object.hasOwn(process.env,'REPORT_MODEL'),false);
 const r=x.result,report=r.report;
 A.equal(r.status,'ready');A.equal(r.qa.pass,true);A.deepEqual(r.qa.errors,[]);A.deepEqual(r.qa.warnings,[]);
 A.equal(x.calls,7);A.equal(x.checkpoints.length,6);A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);A.equal(x.providerGenerated,false);A.equal(x.saleApproved,false);
 A.equal(r.qa.releaseGate.releaseVerdict,'not-approved');A.equal(r.qa.releaseGate.humanReviewRequired,true);
 const count=report.meta.deliveryContract;A.equal(count.actualChapterCount,7);A.equal(count.actualTopicCount,14);A.equal(count.saleApproved,false);
 A.equal(r.qa.releaseGate.deliveryScope.actualAlreadyFreeTopics,1);A.equal(r.qa.releaseGate.deliveryScope.actualAdditionalDeliveredTopics,13);
 A.equal(r.qa.releaseGate.sourceCoverage.withCitations,14);
 A.equal(sha(report),EXPECT.report);A.equal(sha(x.checkpoints),EXPECT.checkpoints);A.equal(sha(r.qa),EXPECT.qa);A.equal(sha(x.requests),EXPECT.requests);
 A.deepEqual(x.requests.map(z=>[sha(z.raw),sha(z.wire),sha(z.schema)]),receipt);
 A.deepEqual(x.requests.map(z=>z.prompt.requestedSections),[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027'],['year_2027_career'],[]]);
 A.deepEqual(x.requests.map(z=>JSON.stringify(z.wire).includes(INPUT.readerDecision)),[false,false,true,false,false,false,true]);
 A(!JSON.stringify(x.requests[0].wire).includes('적금을 유지할지'));A(!JSON.stringify(x.requests[0].wire).includes('대출을 상환할지'));
 const packet=F.build(INPUT,2027);A.deepEqual(report.meta.chart,packet.chart);
 A.deepEqual(packet.chart,{year:'乙亥',month:'戊寅',day:'己卯',hour:'乙丑'});
 const c=W.compile(x.requests[0].prompt),month=c.task.chapters.saju_core.topics.strength;
 A.equal(month.sourceOwnedCoreReaderValue.scope,'already-public-month-recap-only-v1');
 A(!month.sourceOwnedDeferredMonthReader);A(!month.sourceOwnedDayClashDeferral);A(!month.sourceOwnedSameMonthFreeRecapReader);
 A(!Object.hasOwn(x.requests[0].prompt,'paidNativeSameMonthFreeRecap'));
 const core=report.sections.find(s=>s.id==='saju_core'),hour=c.task.chapters.saju_core.topics.temperament.sourceOwnedHourPairMeaning;
 A.deepEqual(hour.sourceRefs,['natal.hour.stem','natal.hour.hidden.癸']);A.equal(hour.hourVisibleRole,'편관');A.equal(hour.hourHiddenRole,'편재');A.equal(hour.elementDirection,'resource');
 // The model mock's authored scene is not the delivered hour text: the
 // ordinary local composer preserves only the exact canonical source pair.
 A(x.requests[0].raw.chapters.saju_core.paragraphs.temperament.text.includes('비 가림막'));
 A(!core.body[0].includes('비 가림막'));A(core.body[0].includes('쓸 돈이나 물품을 마련할 길이 있는지가 책임을 감당하는 조건'));
 A.deepEqual(report.sections.flatMap(s=>s.bodyTopics.map(t=>[s.id,t,L.usedPaths(s,t)])),rows);
 A.equal(rows.reduce((n,v)=>n+v[2].length,0),22);
 A.deepEqual(x.checkpoints.map(z=>z.completedSections),[1,2,4,5,6,7]);
 A.deepEqual(x.checkpoints.flatMap(z=>z.sections),report.sections);
 const money=report.sections.find(s=>s.id==='money'),spending=money.body[money.bodyTopics.indexOf('spending')];
 A(spending.includes('적금을 유지'));A(spending.includes('대출을 상환'));
 A(report.finalJudgment.body.join(' ').includes('적금을 유지한다면'));A(report.finalJudgment.body.join(' ').includes('대출을 상환한다면'));
 A.deepEqual(r.qa.buyerChoiceFinalReview.blockingCodes,[]);A.equal(r.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 // Three additional actual source-owned topics with different questions,
 // none grants independent paid value or an outcome prediction.
 const career=report.sections.find(s=>s.id==='career'),annual=report.sections.find(s=>s.id==='year_2027');
 const d=W.compile(x.requests[2].prompt).task.chapters.career.topics.change.sourceOwnedDecadeCareer;
 A.deepEqual(d.sourceRefs,['fortune.activeDecade','natal.year.hidden.甲']);A.equal(d.decadeStartLocal,'2019-04-06 02:20:00');A.equal(d.decadeEndLocalExclusive,'2029-04-06 02:20:00');
 const dr=require('./report-paid-career-decade-reading').canonicalCareerReader(d);A(dr);A.equal(career.body[career.bodyTopics.indexOf('change')],dr.text);A.equal(career.bodyLabels[career.bodyTopics.indexOf('change')],dr.label);
 const aw=W.compile(x.requests[4].prompt).task.chapters.year_2027.topics;
 const tr=aw.new_triad.sourceOwnedAnnualTriad,rc=aw.root_contrast.sourceOwnedAnnualRootContrast;
 A.equal(tr.groupBranches,'亥卯未');A.deepEqual(tr.natalPositions,['year','day']);A.equal(tr.futureEventPredicted,false);
 A.equal(rc.collidedRootId,'natal.hour.hidden.己');A.equal(rc.alternativeRootId,'natal.month.hidden.戊');A.equal(rc.rootErased,false);A.equal(rc.realLifeEventPredicted,false);
 for(const [topic,module] of [['new_triad','./report-paid-annual-triad'],['root_contrast','./report-paid-annual-root-contrast']]){
  const fn=require(module),proof=fn.candidate(packet),fixed=fn.canonicalReader(packet,proof);A(proof&&fixed);const i=annual.bodyTopics.indexOf(topic);
  A.equal(annual.body[i],fixed.text);A.equal(annual.bodyLabels[i],fixed.label);A.deepEqual(L.usedPaths(annual,topic),proof.sourceRefs);
 }
 A.deepEqual(r.qa.releaseGate.deliveryScope.valueDisclosure.annualRoleAlreadyNatalTopicIds,[]);
 A.equal(r.qa.releaseGate.deliveryScope.valueDisclosure.independentPaidValueApproved,false);
 const before=sha(report),beforeRequests=sha(x.requests),beforeCheckpoints=sha(x.checkpoints);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:report.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const f of ['report-validator.js','report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-renderer.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
 const gate=window.REPORT_RENDERER.render(report,target),html=window.REPORT_READER_EXPORT.build(report);
 A(gate.pass);for(const out of [html,target.innerHTML])A(out.includes('7개 장 · 세부 풀이 14개'));
 A.equal(gate.scopeVerification,'verified-delivery-contract');A.equal(gate.customerSaleApproved,false);
 for(const out of [html,target.innerHTML]){
  A(out.includes('별도 유료 가치로 보지 않음'));
  A(out.includes(INPUT.readerDecision));
 }
 A.equal(sha(report),before);A.equal(sha(x.requests),beforeRequests);A.equal(sha(x.checkpoints),beforeCheckpoints);
 console.log('PASS new ordinary money95 synthetic mock: 7 chapters/14 topics, 7 mock calls/6 exact checkpoints/22 ordered refs, exact per-wire raw receipt, import/storage env negative 11; actual provider 0, sale HOLD');
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
