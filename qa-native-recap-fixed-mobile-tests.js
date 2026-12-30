'use strict';
// Actual ordinary, keyless normal writer/decoder and real renderer/export.
// Dedicated mobile review for the four source-specific recaps/fixed rows.
// A fixture-only pass is not a Chromium pass and neither is a sale approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{spawnSync}=require('node:child_process');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_NATIVE_RECAP_FIXED_OFFLINE_REQUIRED');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),sources=['report-paid-reader-question-domain.js','report-readable-export.js','report-validator.js','report-renderer.js'].map(read);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let network=0;global.fetch=()=>{network++;throw Error('QA_NATIVE_RECAP_FIXED_NETWORK_DENIED');};
function stubs(win=window){win.addEventListener??=()=>{};win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};win.REPORT_SHARE={mount(){},mountFull(){}};}
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const known={
 entp:{chapters:7,topics:14,beforeUpper:19,fragments:['다음 작업에 계속 들어갈 교통비나 소모품 비용','실제로 완성된 결과가 배운 내용과 맞는지도','사용 후 누가 정리할지는 따로 이야기해 두세요.']},
 isfp:{chapters:6,topics:14,beforeUpper:17,fragments:['처음 일을 준비할 비용','새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터','반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.'],fixed:{
  'career.teamwork':['동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다.','미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.'],
  'relationship.closeness':['가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다.','하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.','반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.']}},
 work62:{chapters:7,topics:13,beforeUpper:19,fragments:['받은 설명과 실제 작업 기록을 함께 보세요.','시범을 따라 하는 것만으로 끝내지 마세요.','지금 일을 하면서 새 기술을 배우는 방법도 있습니다.','시범을 따라 할 수 있다고 처음 접하는 예제까지 이해했다고 볼 수는 없습니다.']},
 stress86:{chapters:8,topics:13,beforeUpper:20,fragments:['부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요.','잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요.','계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요.','실제 건강 상태나 스트레스 원인을 알 수 없으므로','처음부터 맡기로 한 일과 새 부탁을 나누어 보면']}
};
function exactFixtures(name,report){
 const expected=known[name],contract=report.meta.deliveryContract,ids=report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));
 assert.equal(report.sections.length,expected.chapters);assert.equal(ids.length,expected.topics);
 assert.equal(contract.actualChapterCount,expected.chapters);assert.equal(contract.actualTopicCount,expected.topics);
 assert.equal(contract.evidenceEligibleTopicUpperBound,expected.beforeUpper-1);
 assert.deepEqual(contract.chapters.find(s=>s.id==='mbti_contradiction').allowedTopicIds,['agreement','information','judgment','energy','planning']);
 assert(!ids.includes('mbti_contradiction.difference'));assert.equal(contract.saleApproved,false);
 const final=report.finalJudgment,summary=[final.headline,...final.body,...final.strengths,...final.watchouts,final.closingQuestion];
 for(const f of expected.fragments)assert(summary.some(s=>s.includes(f)),name+' recap copy changed: '+f);
 const fixed=Object.entries(expected.fixed||{}).map(([key,fragments])=>{
  const [id,topic]=key.split('.'),sectionIndex=report.sections.findIndex(s=>s.id===id),sec=report.sections[sectionIndex],i=sec?.bodyTopics.indexOf(topic);
  assert(i>=0);const text=sec.body[i];for(const f of fragments)assert(text.includes(f),key+' fixed body changed');
  return {key,id,i,sectionIndex,label:sec.bodyLabels[i],text,fragments};
 });
 return {summary,final,fixed};
}
function renderVM(report,expectation){
 const win={};stubs(win);const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const s of sources)vm.runInNewContext(s,ctx);
 const raw=JSON.stringify(report);freeze(report);
 const gate=win.REPORT_RENDERER.render(report,target),html=win.REPORT_READER_EXPORT.build(report);assert(gate.pass);assert.equal(gate.scopeVerification,'verified-delivery-contract');assert.equal(gate.customerSaleApproved,false);assert.equal(JSON.stringify(report),raw);
 for(const x of [target.innerHTML,html]){
  for(const s of expectation.summary)assert(x.includes(esc(s)));
  for(const f of expectation.fixed)for(const line of f.fragments)assert(x.includes(esc(line)));
  assert(x.includes('무료 풀이에 없는 새로운 유료 해석이 그만큼 있다는 뜻은 아닙니다.'));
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
 if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({status:'fixture-only',reports:fixtures.length,newFixedBodies:2,actualProviderCalls:0,merchantCalls:0,browserVerified:false,saleApproved:false}));return;}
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
     if(heading)assert(m.font>=20&&(Number.isFinite(m.line)?m.line/m.font>=1.15:m.h>=m.font),label+' heading readability '+JSON.stringify(m));
     else assert(m.font>=15&&m.line/m.font>=1.5,label+' readability '+JSON.stringify(m));return m;
    }
    for(const kind of ['live','offline']){
     if(kind==='offline')await page.setContent(f.html);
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
     const labels=section.locator('p > strong');assert.deepEqual(await labels.allTextContents(),['강점','주의점']);
     for(const strong of await labels.all())await layout(strong,f.name+' '+kind+' recap label');
     const lists=section.locator('ul');
     assert.equal(await lists.count(),2);assert.deepEqual(await lists.nth(0).locator('li').allTextContents(),final.strengths);assert.deepEqual(await lists.nth(1).locator('li').allTextContents(),final.watchouts);
     for(const li of await section.locator('li').all())await layout(li,f.name+' '+kind+' strength/caution');
     for(const row of f.expectation.fixed){
      const selector=kind==='live'?'#topic-'+row.id+'-'+row.i:'#part-'+(row.sectionIndex+1)+'-topic-'+(row.i+1);
      const detail=page.locator(selector),p=detail.locator('p');assert.equal(await p.count(),1);
      if(kind==='live')await detail.locator('xpath=ancestor::section[contains(@class,"detail-section")]').scrollIntoViewIfNeeded();
      for(const fragment of row.fragments)assert((await p.textContent()).includes(fragment));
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
