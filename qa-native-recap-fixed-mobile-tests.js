'use strict';
// Actual ordinary, keyless normal writer/decoder and real renderer/export.
// Dedicated mobile review for the four source-specific recaps/fixed rows.
// A fixture-only pass is not a Chromium pass and neither is a sale approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{spawnSync}=require('node:child_process');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_NATIVE_RECAP_FIXED_OFFLINE_REQUIRED');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),sources=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-readable-export.js','report-validator.js','report-renderer.js'].map(read);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let network=0;global.fetch=()=>{network++;throw Error('QA_NATIVE_RECAP_FIXED_NETWORK_DENIED');};
function stubs(win=window){win.addEventListener??=()=>{};win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};win.REPORT_SHARE={mount(){},mountFull(){}};}
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const known={
 entp:{chapters:7,topics:14,beforeUpper:19,fragments:['다음 작업에 들 교통비나 소모품 비용','실제로 완성된 결과가 배운 내용과 맞는지도','사용 후 누가 정리할지는 따로 이야기해 두세요.']},
 isfp:{chapters:6,topics:14,beforeUpper:17,fragments:['첫 거래에 필요한 자금과 재료비','새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터','반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.'],fixed:{
  'career.teamwork':['동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다.','미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.'],
  'relationship.closeness':['가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다.','하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.','반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.']}},
 work62:{chapters:7,topics:13,beforeUpper:19,fragments:['설명을 듣고 배우는 일과 낯선 내용을 스스로 이해하는 일을 구별합니다.','받은 설명과 실제 작업 기록을 대조해 더 익힐 업무 절차를 찾을 수 있습니다.','처음 보는 예제를 직접 연습하고, 이해한 내용이 맞는지 물어볼 기회가 있는지 알아보세요.','실제로 하는 일과 배우려는 기술, 배울 여건을 아직 모르므로']},
 stress86:{chapters:8,topics:13,beforeUpper:20,fragments:['처음부터 맡기로 한 일과 새로 들어온 부탁을 구별합니다.','잠시 휴식을 취할 경우 나중에 확인할 내용을 적어 두고 결론을 미룰 수 있습니다.','계속할 경우 지금 필요한 설명을 물어볼 수 있는지 확인해 보세요.','실제 스트레스의 원인과 건강 상태를 알지 못하므로','처음부터 맡기로 한 일과 새 부탁을 나누어 보면']}
};
const coreViews={
 "isfp": {
  "title": "함께 내기로 한 돈, 내가 쓸 수 있는 돈",
  "keyJudgment": "같이 내기로 한 돈이 있다면 내가 얼마를 부담할지가 중요합니다. 맡아서 관리하는 돈은 정해진 용도 안에서만 쓸 수 있습니다.",
  "bodyLabels": [
   "같이 부담하던 돈이 달라질 때",
   "맡아 관리하는 돈을 쓸 수 있는 범위"
  ],
  "body": [
   "수입은 그대로인데 생활비가 버거워질 때가 있습니다. 태어난 시간에 관한 사주 풀이에서는 공동으로 내는 돈 중 내 몫에 따라 매달 감당할 비용도 달라진다고 봅니다.\n\n예를 들어 가족과 반씩 부담하던 생활비를 어느 달부터 혼자 내게 되었다고 해 볼까요. 전체 생활비가 그대로여도 내 몫은 늘어납니다. 비용 자체가 늘어난 것과 내가 내기로 한 몫이 늘어난 것은 다른 문제라는 뜻입니다. 수입과 다른 지출이 그대로라면 내게 남는 돈은 줄어들겠지요.\n\n실제로 가족과 생활비를 나눠 내고 있다는 뜻은 아닙니다. 함께 내기로 한 돈이 있을 때 그중 내 몫이 매달 부담할 비용에 어떻게 연결되는지 설명하기 위한 예입니다.",
   "태어난 달에 관한 사주 풀이에서는 맡은 일에 따라 돈이나 물건을 어디까지 쓸 수 있는지도 달라진다고 봅니다.\n\n가령 여러 사람이 공동으로 물건을 사기로 하고 필요한 돈을 한 사람에게 맡겼다고 해 봅시다. 돈이 모여 있어도 그중 정해진 물건값은 다른 용도로 마음대로 사용할 수 없습니다. 필요한 돈이나 물건을 마련할 수 있더라도 맡기로 한 일의 범위 안에서만 쓸 수 있다는 뜻입니다.\n\n앞의 풀이는 함께 내는 비용에서 내 몫을, 여기서는 맡은 돈이나 물건을 어디까지 쓸 수 있는지를 설명합니다. 이 부분은 출생월의 기존 무료 풀이이며 실제로 다른 사람의 돈을 맡았거나 어떤 일을 하고 있다는 사실을 알아낸 것은 아닙니다."
  ]
 },
 "work62": {
  "title": "새 방법을 생각할 때 필요한 것",
  "keyJudgment": "방법을 바꾸자는 생각이 구체적이면 필요한 물건도 분명해집니다. 태어난 시간에 관한 사주에서는 이런 관계에 주목합니다.",
  "bodyLabels": [
   "아이디어를 구체화할 때",
   "출생월 풀이: 뜻밖의 요구와 내가 맡을 일"
  ],
  "body": [
   "새 방법을 떠올렸다고 필요한 재료가 저절로 마련되는 것은 아닙니다. 태어난 시간에 관한 사주에서는 다른 방법을 구상하는 일이 필요한 돈이나 물건을 마련하는 데 도움이 된다고 봅니다.\n\n예를 들어 빗물이 들어오는 창문에 덮개를 달기로 했다면, 어떤 모양으로 바꿀지 정하는 과정에서 필요한 재료의 종류와 크기도 구체적으로 정할 수 있습니다. 무엇을 구해야 할지 알면 준비할 물건을 찾아보기 쉬워집니다.\n\n이 풀이는 실제로 아이디어가 뛰어나다거나 필요한 물건을 구할 수 있다는 뜻이 아닙니다. 새 기술을 배우는 데 어떤 도움이 필요한지는 아래 일 풀이에서 별도로 살펴봅니다.",
   "태어난 달에 관한 사주에서는 갑작스러운 요구를 얼마나 맡아야 하는지에 따라 각자가 할 수 있는 일의 범위도 달라진다고 봅니다. 기존 무료 풀이에 해당하며 실제 요청이나 직장 생활을 확인한 내용은 아닙니다."
  ]
 },
 "stress86": {
  "title": "필요한 물건을 구할 수 있는 길",
  "keyJudgment": "당장 가진 물건이 없더라도 밖에서 필요한 것을 마련할 길이 있는지를 보는 풀이입니다.",
  "bodyLabels": [
   "가지고 있는 물건과 빌릴 수 있는 물건",
   "출생월 풀이: 맡은 역할과 함께 쓰는 물건"
  ],
  "body": [
   "태어난 시간에 관한 사주에서는 밖에서 필요한 물건을 마련하는 일이 뜻밖의 요구에 대응하는 데 도움이 된다고 풉니다. 주목하는 것은 이미 가지고 있는 것뿐 아니라 밖에서 구할 수 있는 것까지입니다.\n\n가령 짐을 옮기는 데 필요한 도구가 집에 없더라도 빌릴 곳이 있다면 가능한 운반 방법은 달라집니다. 반대로 빌릴 곳이 없다면 같은 방법을 그대로 쓸 수는 없습니다. 이미 가진 것과 밖에서 마련할 수 있는 것이 서로 다른 이유입니다.\n\n실제로 도구를 갖고 있거나 빌릴 수 있는지, 뜻밖의 부탁을 받았는지는 알 수 없습니다.",
   "태어난 달에 관한 사주에서는 어떤 역할을 맡았는지에 따라 함께 쓰는 물건이나 돈을 나눌 수 있는 범위도 달라진다고 봅니다. 맡은 역할이 있다고 모든 공동 자원을 자유롭게 쓸 수 있는 것은 아닙니다.\n\n태어난 해는 호랑이, 달은 원숭이로 표시됩니다. 전통 사주표에서 두 표시는 서로 마주 보는 조합이지만 실제 갈등이나 어느 한쪽이 더 강하다는 뜻은 아닙니다. 이 내용은 기존 무료 풀이의 복습입니다."
  ]
 }
};
// Exact additional subheading (never the generic chapter navigation title).
const reviewedSubtitles={
 entp:{career:'배운 방법과 완성한 결과',relationship:'함께 정한 약속과 서로 전할 말',year_2027:'2027년에 다시 나온 주제: 일의 마무리'},
 isfp:{career:'새 방법을 제안하기 전에'},
 work62:{career:'기존 방법을 바꿔 볼 때'},
 stress86:{career:'새 방법을 제안하기 전에',year_2027:'2027년에 다시 나온 주제: 뜻밖의 부탁'}
};
// These two reader-only career headings supersede the raw snapshot heading;
// raw source titles remain verified above and are not rewritten.
const currentCareerSubtitles={work62:'새 방법을 검토할 때',stress86:'기존 지침을 바꾸기 전에'};
function exactFixtures(name,report){
 const expected=known[name],contract=report.meta.deliveryContract,ids=report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));
 assert.equal(report.sections.length,expected.chapters);assert.equal(ids.length,expected.topics);
 assert.equal(contract.actualChapterCount,expected.chapters);assert.equal(contract.actualTopicCount,expected.topics);
 assert.equal(contract.evidenceEligibleTopicUpperBound,expected.beforeUpper-1);
 assert.deepEqual(contract.chapters.find(s=>s.id==='mbti_contradiction').allowedTopicIds,['agreement','information','judgment','energy','planning']);
 assert(!ids.includes('mbti_contradiction.difference'));assert.equal(contract.saleApproved,false);
 const rawFinal=report.finalJudgment,rawSummary=[rawFinal.headline,...rawFinal.body,...rawFinal.strengths,...rawFinal.watchouts,rawFinal.closingQuestion];
 for(const f of expected.fragments)assert(rawSummary.some(s=>s.includes(f)),name+' raw recap copy changed: '+f);
 // The source-owned money94 reader promise projection changes just one
 // displayed relationship example and watchout, never the raw snapshot.
 const oldWatchout='함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.';
 const revisedWatchout='책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.';
 const oldPromise='반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.';
 const revisedPromise='반환 약속 자체를 바꾸고 싶다면 다시 합의해야 합니다.';
 const promise=name==='isfp'?{oldWatchout,revisedWatchout,oldPromise,revisedPromise}:null;
 if(promise)assert.deepEqual(rawFinal.watchouts,[oldWatchout]);
 const final=promise?{...rawFinal,watchouts:[revisedWatchout]}:rawFinal;
 const summary=[final.headline,...final.body,...final.strengths,...final.watchouts,final.closingQuestion];
 const fixed=Object.entries(expected.fixed||{}).map(([key,fragments])=>{
  const [id,topic]=key.split('.'),sectionIndex=report.sections.findIndex(s=>s.id===id),sec=report.sections[sectionIndex],i=sec?.bodyTopics.indexOf(topic);
  assert(i>=0);const text=sec.body[i];for(const f of fragments)assert(text.includes(f),key+' fixed body changed');
  const displayFragments=promise&&key==='relationship.closeness'?fragments.map(f=>f===oldPromise?revisedPromise:f):fragments;
  return {key,id,i,sectionIndex,label:sec.bodyLabels[i],text,fragments:displayFragments};
 });
 const core=coreViews[name]||null;
 if(core){
  const raw=report.sections.find(s=>s.id==='saju_core');assert.deepEqual(raw.bodyTopics,['temperament','strength']);assert.notDeepEqual(raw.body,core.body);
 }
 const subtitles=reviewedSubtitles[name];
 for(const [id,title] of Object.entries(subtitles))assert.equal(report.sections.find(s=>s.id===id)?.title,title);
 const section=report.sections.find(s=>s.id==='mbti_contradiction'),moneyContext=require('./report-native-mbti-money-context-view').project(section,report);
 assert.equal(Boolean(moneyContext),['entp','isfp'].includes(name),name+' exact money context scope');
 if(moneyContext){assert.equal(moneyContext.title,'함께 쓰는 돈이라면 누구와 상의할까');assert.equal(moneyContext.projection.label,'내가 비교할 돈과 함께 쓰기로 한 돈');assert.equal(moneyContext.keyJudgment,'내 돈을 비교하는 기준과 함께 내기로 한 비용은 별개의 문제입니다.');}
 const workContext=require('./report-native-mbti-work-context-view').project(section,report),stressContext=require('./report-native-mbti-grouped-stress-view').project(section,report);
 assert.equal(Boolean(workContext),name==='work62');assert.equal(Boolean(stressContext),name==='stress86');
 const careerSubtitle=currentCareerSubtitles[name]||null;
 if(careerSubtitle)assert(subtitles.career);
 return {summary,final,fixed,core,subtitles,careerSubtitle,moneyContext,workContext,stressContext,promise};
}
function renderVM(report,expectation){
 const win={};stubs(win);const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const s of sources)vm.runInNewContext(s,ctx);
 const raw=JSON.stringify(report);freeze(report);
 const gate=win.REPORT_RENDERER.render(report,target),html=win.REPORT_READER_EXPORT.build(report);assert(gate.pass);assert.equal(gate.scopeVerification,'verified-delivery-contract');assert.equal(gate.customerSaleApproved,false);assert.equal(JSON.stringify(report),raw);
 const mbtiRaw=report.sections.find(s=>s.id==='mbti_contradiction').body[0];
 const repeat=win.REPORT_READER_EXPORT.mbtiFreeMonthRepeatProjection(report.sections.find(s=>s.id==='mbti_contradiction'),report,gate);
 function rawOnlyInFold(x){
  const original=/<details class="mbti-free-month-original"><summary>기존 비교 풀이 원문 보기<\/summary>[\s\S]*?<\/details>/g,folds=[...x.matchAll(original)];
  assert.equal(folds.length,repeat?1:0);
  if(repeat){const rawHtml=mbtiRaw.split('\n\n').map(esc).join('<br><br>');assert(folds[0][0].includes(rawHtml));assert(!x.replace(original,'').includes(rawHtml));}
  assert(!x.replace(original,'').includes(esc(mbtiRaw)));
 }
 const relationship=report.sections.find(s=>s.id==='relationship');
 const projected=win.REPORT_READER_EXPORT.relationshipPromiseProjection(relationship,report,gate);
 const summaryProjection=win.REPORT_READER_EXPORT.promiseSummaryProjection(report,gate);
 assert.equal(Boolean(projected),Boolean(expectation.promise));
 assert.equal(Boolean(summaryProjection),Boolean(expectation.promise));
 if(expectation.promise){assert(projected.text.includes(expectation.promise.revisedPromise));assert.equal(JSON.stringify(summaryProjection),JSON.stringify(expectation.final));}
 for(const x of [target.innerHTML,html]){
  for(const s of expectation.summary)assert(x.includes(esc(s)));
  if(expectation.promise){assert(!x.includes(esc(expectation.promise.oldWatchout)));assert(!x.includes(esc(expectation.promise.oldPromise)));}
  assert.equal(x.split("아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.").length-1,1);
  assert.equal([...x.matchAll(/class="conditional-recap-note"/g)].length,1);
  assert(x.includes('<strong>살려 볼 점</strong>')&&x.includes('<strong>주의할 점</strong>'));
  for(const f of expectation.fixed)for(const line of f.fragments)assert(x.includes(esc(line)));
  assert.equal([...x.matchAll(/class="report-chapter-subtitle report-reviewed-chapter-subtitle"/g)].length,Object.keys(expectation.subtitles).length-Number(!!expectation.careerSubtitle));
  for(const [id,title] of Object.entries(expectation.subtitles)){
   const old='<h3 class="report-chapter-subtitle report-reviewed-chapter-subtitle">'+esc(title)+'</h3>';
   if(id==='career'&&expectation.careerSubtitle){
    const current='<h3 class="report-chapter-subtitle">'+esc(expectation.careerSubtitle)+'</h3>';
    assert.equal(x.split(current).length-1,1);assert(!x.includes(old));
   }else assert(x.includes(old));
  }
  if(expectation.moneyContext){
   const c=expectation.moneyContext;
   assert(x.includes('<h3 class="report-chapter-subtitle">'+esc(c.title)+'</h3>'));assert(x.includes(esc(c.keyJudgment)));
   assert(x.includes(win.REPORT_READER_EXPORT.readerParagraphHtml(c.projection.text,c.projection.label,true)));
   rawOnlyInFold(x);
  }
  for(const c of [expectation.workContext,expectation.stressContext].filter(Boolean)){assert(x.includes(win.REPORT_READER_EXPORT.readerParagraphHtml(c.projection.text,c.projection.label,true)));rawOnlyInFold(x);}
  if(expectation.core){
   const c=expectation.core;
   assert(x.includes(esc(c.keyJudgment)));assert(x.includes('별도 유료 가치로 보지 않음'));
   for(const [i,text] of c.body.entries())assert(x.includes(win.REPORT_READER_EXPORT.readerParagraphHtml(text,c.bodyLabels[i],true)));
   assert(!x.includes(report.sections.find(s=>s.id==='saju_core').body[0]));
  }
  assert(x.includes('별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.'));assert(x.includes('풀이 범위와 겹치는 항목 자세히 보기'));
 }
 return {raw,html};
}
(async()=>{
 const fixtures=[];
 for(const name of Object.keys(known)){
  const run=name==='isfp'?await require('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await require('./qa-authored-'+(name==='entp'?'money94entp':name)+'-full-rehearsal').rehearse();
  assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls??run.network,0);assert.equal(run.merchantCalls??0,0);
  const report=run.result.report,expectation=exactFixtures(name,report);fixtures.push({name,report,expectation,...renderVM(report,expectation)});
 }
 assert.equal(network,0);
 if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({status:'fixture-only',reports:fixtures.length,newFixedBodies:2,newCoreViewRows:4,reviewedChapterSubtitles:5,sourceBoundCareerSubtitles:2,rawSubtitleAssertions:7,contextualMbtiBodies:2,actualProviderCalls:0,merchantCalls:0,browserVerified:false,saleApproved:false}));return;}
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});
 if(version.error||version.status!==0)throw Error('QA_NATIVE_RECAP_FIXED_BROWSER_UNAVAILABLE');
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');
 const checks=[];
 try{
  for(const width of [320,390])for(const f of fixtures){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
   let external=0,storage=0,pageErrors=0;
   try{
    await context.route('**/*',async r=>{external++;await r.abort();});await context.exposeBinding('__qaStorage',()=>storage++);
    const page=await context.newPage();page.on('pageerror',()=>pageErrors++);
    await page.goto('about:blank');await page.setContent('<!doctype html><html lang="ko"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body><main class="app"><section class="screen active"><div id="report"></div></section></main></body></html>');
    await page.evaluate(stubs,undefined);await page.evaluate(()=>{for(const name of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorage();throw Error('Storage forbidden')}})});
    for(const src of sources)await page.addScriptTag({content:src});
    const rendered=await page.evaluate(report=>{const before=JSON.stringify(report),gate=window.REPORT_RENDERER.render(report,document.querySelector('#report'));return {gate,immutable:before===JSON.stringify(report),html:window.REPORT_READER_EXPORT.build(report)};},f.report);
    assert(rendered.gate.pass&&rendered.immutable);assert.equal(rendered.gate.customerSaleApproved,false);assert.equal(rendered.html,f.html);
    await page.waitForFunction(count=>{const ss=[...document.querySelectorAll('.detail-section')];return ss.length===count&&ss.every(s=>s.classList.contains('ui-ready'));},f.report.sections.length);
    async function layout(loc,label,heading=false){
     await loc.scrollIntoViewIfNeeded();await loc.waitFor({state:'visible'});
     const m=await loc.evaluate(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {w:b.width,h:b.height,l:b.left,r:b.right,viewport:innerWidth,scroll:document.documentElement.scrollWidth,font:parseFloat(c.fontSize),line:parseFloat(c.lineHeight)};});
     assert(m.w>0&&m.h>0&&m.l>=-1&&m.r<=m.viewport+1&&m.scroll<=m.viewport+1,label+' overflow '+JSON.stringify(m));
     if(heading)assert(m.font>=(heading==='subtitle'?15:20)&&(Number.isFinite(m.line)?m.line/m.font>=1.15:m.h>=m.font),label+' heading readability '+JSON.stringify(m));
     else assert(m.font>=15&&m.line/m.font>=1.5,label+' readability '+JSON.stringify(m));return m;
    }
    for(const kind of ['live','offline']){
     if(kind==='offline')await page.setContent(f.html);
     const scope=page.locator('.report-scope-reader'),details=scope.locator('details'),scopeSummary=details.locator('summary'),scopeItems=details.locator('li'),d=f.report.meta.deliveryContract.valueDisclosure;
     assert.equal(await scope.count(),1);assert.deepEqual(await scope.locator(':scope > p').allTextContents(),['전체 '+d.topicCount+'개 중 무료 풀이와 일부 근거가 겹치는 항목은 '+d.knownPublicSourceOverlapTopicCount+'개입니다.','별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.']);
     for(const p of await scope.locator(':scope > p').all())await layout(p,f.name+' '+kind+' visible scope note');
     assert.equal(await scopeItems.first().isVisible(),false);await layout(scopeSummary,f.name+' '+kind+' scope summary','subtitle');
     assert((await scopeSummary.boundingBox()).height>=44);await scopeSummary.focus();await page.keyboard.press('Enter');assert(await scopeItems.first().isVisible());
     assert.equal(await scopeItems.count(),6);for(const li of await scopeItems.all())await layout(li,f.name+' '+kind+' scope detail');
     await scopeSummary.focus();await page.keyboard.press('Space');assert.equal(await scopeItems.first().isVisible(),false);
     await scopeSummary.tap();assert(await scopeItems.first().isVisible());await scopeSummary.tap();assert.equal(await scopeItems.first().isVisible(),false);
     if(kind==='offline'){await page.emulateMedia({media:'print'});assert(await scope.locator('.report-scope-print li').first().isVisible());assert.equal(await scope.locator('.report-scope-print li').count(),6);await page.emulateMedia({media:'screen'});}
     const section=page.locator(kind==='live'?'.final-card':'#final'),final=f.expectation.final;
     assert.equal(await section.count(),1);
     const heading=section.locator('h2');assert.equal(await heading.count(),1);assert.equal(await heading.textContent(),'총평');
     await layout(heading,f.name+' '+kind+' heading',true);
     const paragraphs=section.locator('p');
     const visibleTexts=await paragraphs.allTextContents();
     for(const text of [final.headline,...final.body,final.closingQuestion]){
      assert.equal(visibleTexts.filter(s=>s===text).length,1);
      const p=paragraphs.filter({hasText:text});assert.equal(await p.count(),1);assert.equal(await p.textContent(),text);await layout(p,f.name+' '+kind+' recap');
     }
     const labels=section.locator('p > strong');assert.deepEqual(await labels.allTextContents(),['살려 볼 점','주의할 점']);
     const note=section.locator('.conditional-recap-note');assert.equal(await note.count(),1);assert.equal(await note.textContent(),'실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.');await layout(note,f.name+' '+kind+' conditional recap disclosure');
     for(const strong of await labels.all())await layout(strong,f.name+' '+kind+' recap label');
     const lists=section.locator('ul');
     assert.equal(await lists.count(),2);assert.deepEqual(await lists.nth(0).locator('li').allTextContents(),final.strengths);assert.deepEqual(await lists.nth(1).locator('li').allTextContents(),final.watchouts);
     for(const li of await section.locator('li').all())await layout(li,f.name+' '+kind+' strength/caution');
     for(const [index,s] of f.report.sections.entries()){
      const chapter=page.locator(kind==='live'?'#detail-'+s.id:'#part-'+(index+1));
      const override=s.id==='career'&&f.expectation.careerSubtitle;
      const selector=override?'.report-chapter-subtitle:not(.report-reviewed-chapter-subtitle)':'.report-reviewed-chapter-subtitle';
      const subtitle=chapter.locator(selector);
      const expected=override||f.expectation.subtitles[s.id];
      assert.equal(await subtitle.count(),expected?1:0,f.name+' '+kind+' reviewed subtitle count');
      if(override)assert.equal(await chapter.locator('.report-reviewed-chapter-subtitle').count(),0);
      if(expected){
       const h2=chapter.locator(kind==='live'?'.detail-head h2':':scope > h2');
       const generic=s.id==='career'?'일':s.id==='relationship'?'관계':'2027년 풀이';
       assert.equal(await h2.textContent(),generic);
       if(kind==='live')await chapter.scrollIntoViewIfNeeded();
       assert.equal(await subtitle.textContent(),expected);
       await layout(subtitle,f.name+' '+kind+' reviewed subtitle','subtitle');
       await page.waitForFunction(({id,text,selector})=>{const e=document.querySelector(id+' '+selector);if(!e)return false;const b=e.getBoundingClientRect();return e.innerText===text&&b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0;},{id:kind==='live'?'#detail-'+s.id:'#part-'+(index+1),text:expected,selector});
      }
     }
     if(f.expectation.moneyContext){
      const c=f.expectation.moneyContext,idx=f.report.sections.findIndex(s=>s.id==='mbti_contradiction');
      const section=page.locator(kind==='live'?'#detail-mbti_contradiction':'#part-'+(idx+1)),heading=section.locator('.report-chapter-subtitle');
      assert.equal(await heading.count(),1);assert.equal(await heading.textContent(),c.title);
      if(kind==='live')await section.scrollIntoViewIfNeeded();
      await layout(heading,f.name+' '+kind+' money context subtitle','subtitle');
      const paragraph=page.locator(kind==='live'?'#topic-mbti_contradiction-0 p:has(> strong)':'#part-'+(idx+1)+'-topic-1 p:has(> strong)');
      assert.equal(await paragraph.locator('strong').textContent(),c.projection.label);
      assert.equal(await paragraph.textContent(),c.projection.label+c.projection.text.split('\n\n').join(''));
      await layout(paragraph,f.name+' '+kind+' money context agreement');
     }
     for(const c of [f.expectation.workContext,f.expectation.stressContext].filter(Boolean)){
      const idx=f.report.sections.findIndex(s=>s.id==='mbti_contradiction'),paragraph=page.locator(kind==='live'?'#topic-mbti_contradiction-0 p:has(> strong)':'#part-'+(idx+1)+'-topic-1 p:has(> strong)');
      assert.equal(await paragraph.locator('strong').textContent(),c.projection.label);assert.equal(await paragraph.textContent(),c.projection.label+c.projection.text.split('\n\n').join(''));await layout(paragraph,f.name+' '+kind+' reviewed contextual MBTI');
     }
     const sourceFold=page.locator('.mbti-free-month-original');
     if(await sourceFold.count()){
      assert.equal(await sourceFold.count(),1);const body=sourceFold.locator('div'),raw=f.report.sections.find(s=>s.id==='mbti_contradiction').body[0];
      assert.equal(await sourceFold.evaluate(e=>e.open),false);assert(!(await body.isVisible()));
      await sourceFold.locator('summary').tap();assert(await body.isVisible());assert((await body.textContent()).replace(/\s+/g,'').includes(raw.replace(/\s+/g,'')));
      await sourceFold.locator('summary').tap();assert(!(await body.isVisible()));
      await page.emulateMedia({media:'print'});assert(await body.isVisible());await page.emulateMedia({media:'screen'});
     }
     if(f.expectation.core){
      const c=f.expectation.core,core=page.locator(kind==='live'?'#detail-saju_core':'#part-1');
      assert.equal(await core.count(),1);
      assert((await core.textContent()).includes(c.keyJudgment));
      if(kind==='live'){
       const title=core.locator('.detail-head h3');assert.equal(await title.textContent(),c.title);
       await core.scrollIntoViewIfNeeded();
      }
      for(const [i,body] of c.body.entries()){
       const selector=kind==='live'?'#topic-saju_core-'+i:'#part-1-topic-'+(i+1),topic=page.locator(selector);
       if(kind==='live'&&i===1){
        const summary=topic.locator('summary');assert.equal(await topic.evaluate(e=>e.open),false);
        assert((await summary.textContent()).includes('별도 유료 가치로 보지 않음'));
        await summary.scrollIntoViewIfNeeded();await summary.click();assert.equal(await topic.evaluate(e=>e.open),true);
       }
       const p=topic.locator('p');assert.equal(await p.count(),1);
       assert.equal(await p.locator('strong').textContent(),c.bodyLabels[i]);
       assert.equal(await p.textContent(),c.bodyLabels[i]+body.split('\n\n').join(''));
       await layout(p,f.name+' '+kind+' source-owned core view');
       if(kind==='live'&&i===1){await topic.locator('summary').scrollIntoViewIfNeeded();await topic.locator('summary').click();assert.equal(await topic.evaluate(e=>e.open),false);}
      }
     }
     for(const row of f.expectation.fixed){
      const selector=kind==='live'?'#topic-'+row.id+'-'+row.i:'#part-'+(row.sectionIndex+1)+'-topic-'+(row.i+1);
      const detail=page.locator(selector),p=detail.locator('p');assert.equal(await p.count(),1);
      if(kind==='live')await detail.locator('xpath=ancestor::section[contains(@class,"detail-section")]').scrollIntoViewIfNeeded();
      for(const fragment of row.fragments)assert((await p.textContent()).includes(fragment));
      if(f.expectation.promise&&row.key==='relationship.closeness')assert(!(await p.textContent()).includes(f.expectation.promise.oldPromise));
      await layout(p,f.name+' '+kind+' '+row.key);
     }
     assert.equal(await page.locator(kind==='live'?'#topic-mbti_contradiction-5':'#part-2-topic-6').count(),0);
     checks.push({width,profile:f.name,kind});
    }
    assert.equal(external,0);assert.equal(storage,0);assert.equal(pageErrors,0);
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 console.log(JSON.stringify({status:'pass',browser:version.stdout.trim(),checks,actualProviderCalls:0,merchantCalls:0,saleApproved:false,browserVerified:true}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
