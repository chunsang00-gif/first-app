'use strict';
// New independent source-authored normal transport rehearsal, existing
// day-clash deferral only. No new marker, no actual provider/charge, no sale.
// Frozen DEV editorial manuscript and prior exact normal mock receipt.
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm'),os=require('node:os'),{spawnSync}=require('node:child_process');
const {INPUT,rehearse}=require('./qa-authored-money68-deferred-rehearsal'),F=require('./report-facts-node'),W=require('./report-generation-request'),L=require('./report-source-ledger');
const author=require('./qa-authored-money68-deferred-manuscript.json');
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const EXPECT={
 author:'d59b2206e97a23b7d57fa06b3838f98a2e8977d8bb8173f5e9ef082a1773f44b',
 report:'3acf70062eeac237bb6a15e3ad663fbf2d2ab8286d32dfc943cfcd2a91144f76',
 checkpoints:'a7edbe4d356268ef46c48005ca88579014005e8f122f9b40e66921e28446ff51',
 qa:'93ca64918d26be24056d0b670320da65b0e1b01e25b0e614772a6304fb53249a',
 requests:'25fc6c9a4e1c890c9991b2658094e804ed686c321a4357641b50f43b9b1dc8a4'
};
const receipt=[
 ['642e6155ebde8db729c14c0239e6434fd7cbd27196afcbb9553fe82227f2fdde','82b2eb2fea458f110e674566d77d538e5455a9c54ba149743e9290f6e99a532d','668bb99a93186fb84139a9266eb9aa8d2c901efc166fd0304d80aebf612b89d9'],
 ['ebc168764a04eec3a4ddd90c2385bed0821f852d2b59cb45e378bfa755e3e16d','86c1d9c6b8c9cb15b79608197fa3f861019d486dea4402bdb66249184b09613d','0928628964f4dee3fd39da6fce9556c7a792f025843f4108a044f20c0fa65ada'],
 ['298b5994fe12316d47528d854be47a42c632e4bd5ec380ef7ac87c09f2b1a1e4','dc8362afef75bb3d8a0b7a934022cb9e560bbb52d87dca53278ac8188ddeb0ba','fb04affd13a43d8e6dfc03501b3ce14c6b0da8fcd6b7a9555196973822161402'],
 ['5bb29038852fc97162f8a485e2f7e06819dfc74035567157da813f53c967d6a0','4eddbc7928149b6693587e472e3b739f4f579da660d4164600797f3d21c73db9','8de23dd1afafb0fc15bf6f597d7594fbfffe1e35cedf886e895b77d69b4c5b52'],
 ['1319bc06366b53e33b3bdf4fe3cf76b356f7afcb751e493bd8b887a38908861b','89b917530c8d47b84fbc5cce661385e1f3e67994c5bd21998e4d5fcfbb558869','518ae583d8ae468883b8d589dacc7539fb29751160f70b27e1bf3dc3c4ed3723'],
 ['484ec5f67be6f0d79804952e9ce4fce363036e8196cc14c43c6e4e58dab8f9e1','00a70369120a996ab4aa17cc169101fd291c30f9ca04674be3915fe6006ad0ca','5040724c21df9eda85733c2a1344ca5e3e2890419ed57c39d7cec574db6344b4'],
 ['a7b740b29e0143487f77b07fd36d3c716e0958bbc4cce5898b8c1e8ec58cebf0','43d612e18bed934361acecef588c62a3387e01b097f3a5d381268cc35d8b2ba0','d94e9552642cd9d87d7a1c5890e666dd7902b64236c24e8ee1c1ab1dcccec1b7']
];
const rows=[
 ['saju_core','temperament',['natal.hour.stem','natal.hour.hidden.癸']],
 ['saju_core','strength',['natal.month.stem','natal.month.hidden.辛']],
 ['mbti_contradiction','agreement',['person.mbti','natal.month.stem']],
 ['mbti_contradiction','energy',['person.mbti']],
 ['mbti_contradiction','planning',['person.mbti']],
 ['money','earning',['natal.year.hidden.庚','natal.year.hidden.壬']],
 ['money','spending',['natal.hour.hidden.癸','natal.year.hidden.壬']],
 ['career','workstyle',['natal.day.hidden.丁','natal.year.hidden.庚']],
 ['relationship','closeness',['natal.day.hidden.辛','natal.day.hidden.丁']],
 ['year_2027','change',['facts.annualTenGods']],
 ['year_2027_career','change',['annual.stem','natal.hour.stem']]
];
// Import-only and guarded invocation must not touch inherited real service
// storage. Use explicitly synthetic temp targets and a fresh child process,
// never the parent's service directory or environment values.
function assertIsolatedImport(){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'money68-isolation-'));
 try{
  const base={PATH:process.env.PATH,HOME:tmp,NODE_ENV:'test'};
  const imports=path.join(tmp,'import-target-not-created');
  const guarded=path.join(tmp,'guard-target-not-created');
  const script=mode=>`const A=require('node:assert/strict'),fs=require('node:fs');let network=0;global.fetch=()=>{network++;throw Error('unexpected network')};const u=require('./qa-authored-money68-deferred-rehearsal');A(!require.cache[require.resolve('./server')]);if(process.env.REPORT_STORAGE_DIR)A(!fs.existsSync(process.env.REPORT_STORAGE_DIR));(async()=>{${mode==='guard'?"await A.rejects(u.rehearse(require('./qa-authored-money68-deferred-manuscript.json')),/OFFLINE_DEFERRED_REHEARSAL_ENV_REQUIRED/);":""}A(!require.cache[require.resolve('./server')]);if(process.env.REPORT_STORAGE_DIR)A(!fs.existsSync(process.env.REPORT_STORAGE_DIR));A.equal(network,0)})().catch(e=>{console.error(e.message);process.exitCode=1});`;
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
 const authorFile=path.join(__dirname,'qa-authored-money68-deferred-manuscript.json');
 A.equal(crypto.createHash('sha256').update(fs.readFileSync(authorFile)).digest('hex'),EXPECT.author);
 A.deepEqual(author.input,INPUT);A.equal(author.independentEditorialReviewed,true);
 const oldFetch=global.fetch,x=await rehearse(author);A.equal(global.fetch,oldFetch);
 A.equal(Object.hasOwn(process.env,'OPENAI_API_KEY'),false);A.equal(Object.hasOwn(process.env,'REPORT_MODEL'),false);
 const r=x.result,report=r.report;
 A.equal(r.status,'ready');A.equal(r.qa.pass,true);A.deepEqual(r.qa.errors,[]);A.deepEqual(r.qa.warnings,[]);
 A.equal(x.calls,7);A.equal(x.checkpoints.length,6);A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);A.equal(x.providerGenerated,false);A.equal(x.saleApproved,false);
 A.equal(r.qa.releaseGate.releaseVerdict,'not-approved');A.equal(r.qa.releaseGate.humanReviewRequired,true);
 const count=report.meta.deliveryContract;A.equal(count.actualChapterCount,7);A.equal(count.actualTopicCount,11);A.equal(count.saleApproved,false);
 A.equal(r.qa.releaseGate.deliveryScope.actualAlreadyFreeTopics,1);A.equal(r.qa.releaseGate.deliveryScope.actualAdditionalDeliveredTopics,10);
 A.equal(r.qa.releaseGate.sourceCoverage.withCitations,11);
 A.equal(sha(report),EXPECT.report);A.equal(sha(x.checkpoints),EXPECT.checkpoints);A.equal(sha(r.qa),EXPECT.qa);A.equal(sha(x.requests),EXPECT.requests);
 A.deepEqual(x.requests.map(z=>[sha(z.raw),sha(z.wire),sha(z.schema)]),receipt);
 A.deepEqual(x.requests.map(z=>z.prompt.requestedSections),[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027'],['year_2027_career'],[]]);
 A.deepEqual(x.requests.map(z=>JSON.stringify(z.wire).includes(INPUT.readerDecision)),[false,false,true,false,false,false,true]);
 A(!JSON.stringify(x.requests[0].wire).includes('적금을 유지할지'));A(!JSON.stringify(x.requests[0].wire).includes('대출을 상환할지'));
 const packet=F.build(INPUT,2027);A.deepEqual(report.meta.chart,packet.chart);
 A.deepEqual(packet.chart,{year:'戊申',month:'辛酉',day:'戊戌',hour:'丙辰'});
 const c=W.compile(x.requests[0].prompt),defer=c.task.chapters.saju_core.topics.strength;
 A(defer.sourceOwnedDeferredMonthReader);A(defer.sourceOwnedDayClashDeferral);A(!defer.sourceOwnedSameMonthFreeRecapReader);
 A(!Object.hasOwn(x.requests[0].prompt,'paidNativeSameMonthFreeRecap'));
 const core=report.sections.find(s=>s.id==='saju_core');
 A.equal(core.body[core.bodyTopics.indexOf('strength')],defer.sourceOwnedDeferredMonthReader.text);
 A.deepEqual(L.usedPaths(core,'strength'),defer.sourceOwnedDeferredMonthReader.basis.refs);
 A.deepEqual(report.sections.flatMap(s=>s.bodyTopics.map(t=>[s.id,t,L.usedPaths(s,t)])),rows);
 A.equal(rows.reduce((n,v)=>n+v[2].length,0),19);
 A.deepEqual(x.checkpoints.map(z=>z.completedSections),[1,2,4,5,6,7]);
 A.deepEqual(x.checkpoints.flatMap(z=>z.sections),report.sections);
 const money=report.sections.find(s=>s.id==='money'),spending=money.body[money.bodyTopics.indexOf('spending')];
 A(spending.includes('적금을 유지'));A(spending.includes('대출을 상환'));
 A(report.finalJudgment.body.join(' ').includes('적금을 계속 납입할 경우'));A(report.finalJudgment.body.join(' ').includes('대출을 먼저 상환할 경우'));
 A.deepEqual(r.qa.buyerChoiceFinalReview.blockingCodes,[]);A.equal(r.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 A(!report.sections.find(s=>s.id==='career').bodyTopics.includes('change'),'same annual/decade pair optional repetition intentionally omitted');
 const before=sha(report),beforeRequests=sha(x.requests),beforeCheckpoints=sha(x.checkpoints);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:report.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const f of ['report-validator.js','report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-renderer.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
 const gate=window.REPORT_RENDERER.render(report,target),html=window.REPORT_READER_EXPORT.build(report);
 A(gate.pass);for(const out of [html,target.innerHTML])A(out.includes('7개 장 · 세부 풀이 11개'));
 A.equal(sha(report),before);A.equal(sha(x.requests),beforeRequests);A.equal(sha(x.checkpoints),beforeCheckpoints);
 console.log('PASS existing-defer same-class ordinary synthetic mock: 7 chapters/11 topics, 7 mock calls/6 exact checkpoints/19 ordered refs, exact per-wire raw receipt, import/storage env negative 11; actual provider 0, sale HOLD');
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
