'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(OPENAI_|TOSS_|REPORT_MODEL|RENDER)/.test(k)))throw Error('OFFLINE_ONLY');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),files=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
const selectors=['.report-scope-details > summary','details.chart-explanation > summary','details.free-month-recap > summary'];
function fixture(r){
 const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()};
 for(const file of files)vm.runInNewContext(read(file),ctx,{filename:file});
 const snap=JSON.stringify(r),gate=win.REPORT_RENDERER.render(r,target),saved=win.REPORT_READER_EXPORT.build(r);A(gate.pass&&!gate.customerSaleApproved);A.equal(JSON.stringify(r),snap);
 A(target.innerHTML.includes('<details class="report-scope-details">'));A(target.innerHTML.includes('<details class="chart-explanation">'));A(target.innerHTML.includes('<details class="copy-block free-month-recap"'));
 A(saved.includes('기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음'));
 return {r,live:target.innerHTML,saved};
}
(async()=>{
 const deferred=require('./qa-authored-money68-deferred-rehearsal'),newest=await deferred.rehearse(require('./qa-authored-money68-deferred-manuscript.json'));
 const contrast=await require('./qa-authored-generic-learning-full-rehearsal').rehearse('1976-02-15','14:20');
 const rows=[newest,contrast].map(x=>{A.equal(x.actualModelCalls??x.actualProviderCalls,0);A.equal(x.merchantCalls??0,0);return fixture(x.result.report)});
 A.equal(rows[0].r.meta.deliveryContract.actualChapterCount,7);A.equal(rows[0].r.meta.deliveryContract.actualTopicCount,11);
 if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({actual:2,browserVerified:false,provider:0,merchant:0}));return;}
 const chrome=process.env.CHROME_PATH||'/tmp/chromium';if(spawnSync(chrome,['--version']).status!==0)throw Error('BROWSER_UNAVAILABLE');
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');let checked=0,toggles=0;const measures=[];
 try{for(const width of [320,390])for(const f of rows){const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});try{
 await ctx.route('**/*',r=>r.abort());const page=await ctx.newPage();
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><main class="screen active report-ready" data-step="3">'+f.live+'</main>');
 for(const selector of selectors){
  const summary=page.locator(selector);A.equal(await summary.count(),1);
  const section=summary.locator('xpath=ancestor::section[contains(@class,"detail-section") or contains(@class,"approved-cover")]');A.equal(await section.count(),1);await section.scrollIntoViewIfNeeded();await summary.scrollIntoViewIfNeeded();
  const m=await summary.evaluate(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return {width:b.width,height:b.height,l:b.left,r:b.right,inner:innerWidth,font:parseFloat(s.fontSize),min:s.minHeight}});
  measures.push({profile:f.r.meta.deliveryContract.actualTopicCount,width,selector,...m});A(m.height>=44&&m.width>=44&&m.font>=14&&m.l>=-1&&m.r<=m.inner+1,JSON.stringify(measures));checked++;
  const details=summary.locator('..');A.equal(await details.evaluate(e=>e.open),false);await summary.tap();A.equal(await details.evaluate(e=>e.open),true);await summary.tap();A.equal(await details.evaluate(e=>e.open),false);toggles+=2;
  await summary.focus();await page.keyboard.press('Enter');A.equal(await details.evaluate(e=>e.open),true);await page.keyboard.press('Space');A.equal(await details.evaluate(e=>e.open),false);toggles+=2;
  const focus=await summary.evaluate(e=>{const s=getComputedStyle(e);return {width:parseFloat(s.outlineWidth),style:s.outlineStyle,focus:e.matches(':focus-visible')}});
  A(focus.focus&&focus.width>=2&&focus.style!=='none',JSON.stringify({selector,focus}));
 }
 A(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }finally{await ctx.close();}}}finally{await browser.close();}
 console.log(JSON.stringify({actual:2,widths:[320,390],checked,toggles,measures,browserVerified:true,provider:0,merchant:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
