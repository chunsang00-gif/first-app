'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path'),{spawnSync}=require('child_process');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(OPENAI_|TOSS_|REPORT_MODEL|RENDER)/.test(k)))throw Error('OFFLINE_ONLY');
const sourceFiles=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),sources=sourceFiles.map(read);
const a=require('./report-native-annual-continuation-view'),b=require('./report-native-money-question-flow-view'),c=require('./report-native-balanced-recap-view');
function stubs(win=window){win.addEventListener??=()=>{};win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};win.REPORT_SHARE={mount(){},mountFull(){}};}
function fixture(report){
 const win={};stubs(win);const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const s of sources)vm.runInNewContext(s,ctx);
 const raw=JSON.stringify(report),gate=win.REPORT_RENDERER.render(report,target),html=win.REPORT_READER_EXPORT.build(report);assert(gate.pass&&!gate.customerSaleApproved);assert.equal(raw,JSON.stringify(report));
 const annual=report.sections.map(s=>a.project(s,report)).filter(Boolean),money=b.project(report),balanced=c.project(report);assert(balanced);
 for(const out of [target.innerHTML,html]){assert.equal(out.split('<details class="report-source-fold">').length-1,annual.length+(money?1:0)+1);assert(!out.includes('class="report-source-print"'));}
 return {report,html,annual,money,balanced,raw};
}
(async()=>{
 const fixtures=[];
 for(const n of ['entp','isfp','work62','stress86']){
  const r=n==='isfp'?await require('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await require('./qa-authored-'+(n==='entp'?'money94entp':n)+'-full-rehearsal').rehearse();assert.equal(r.result.status,'ready');assert.equal(r.actualModelCalls??r.network,0);assert.equal(r.merchantCalls??0,0);
  const f=fixture(r.result.report);assert.equal(f.annual.length,n==='isfp'?0:1);assert.equal(Boolean(f.money),n==='entp'||n==='isfp');fixtures.push({name:n,...f});
 }
 if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({fixtureOnly:true,actual:4,annual:3,money:2,balanced:4,browserVerified:false,provider:0,merchant:0,saleApproved:false}));return;}
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});if(version.status!==0)throw Error('BROWSER_UNAVAILABLE');
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(x=>x[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');
 let count=0;
 try{for(const width of [320,390])for(const f of fixtures){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});try{
   await ctx.route('**/*',r=>r.abort());const page=await ctx.newPage();await page.goto('about:blank');await page.setContent('<!doctype html><html lang="ko"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body><main class="app"><section class="screen active"><div id="report"></div></section></main></body></html>');await page.evaluate(stubs);for(const content of sources)await page.addScriptTag({content});const out=await page.evaluate(r=>{const before=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,document.querySelector('#report'));return {gate,html:window.REPORT_READER_EXPORT.build(r),immutable:before===JSON.stringify(r)}},f.report);assert(out.gate.pass&&out.immutable);assert.equal(out.html,f.html);
   for(const kind of ['live','offline']){
    if(kind==='offline')await page.setContent(f.html);
    const details=page.locator('details.report-source-fold'),links=page.locator('.report-flow-link a');const owner=f.balanced,ownerLink=page.locator('.report-balanced-recap .report-flow-link a'),ownerDetails=page.locator('.report-balanced-recap details');
    assert.equal(await ownerLink.count(),1);assert.equal(await ownerLink.textContent(),owner.linkText);
    assert.equal(await ownerLink.getAttribute('href'),kind==='offline'?'#part-'+(owner.chapterIndex+1)+'-topic-'+(owner.topicIndex+1):'#topic-'+owner.chapterId+'-'+owner.topicIndex);
    assert.equal(await ownerDetails.getAttribute('open'),null);
    assert.deepEqual(await ownerDetails.locator('ul').nth(0).locator('li').allTextContents(),owner.originalStrengths);
    assert.deepEqual(await ownerDetails.locator('ul').nth(1).locator('li').allTextContents(),owner.originalWatchouts);
assert.equal(await details.count(),f.annual.length+(f.money?1:0)+1);assert.equal(await links.count(),await details.count());
    const inspect=async(loc,min=15)=>{await loc.scrollIntoViewIfNeeded();const m=await loc.evaluate(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return {left:b.left,right:b.right,height:b.height,width:b.width,font:parseFloat(s.fontSize),inner:innerWidth,scroll:e.scrollWidth,client:e.clientWidth};});assert(m.left>=-1&&m.right<=m.inner+1&&m.height>0&&m.width>0&&m.font>=min&&m.scroll<=m.client+1,JSON.stringify(m));return m;};
    for(const link of await links.all()){assert((await inspect(link)).height>=44);const h=await link.getAttribute('href');assert(h.startsWith('#'));const target=page.locator(h);assert.equal(await target.count(),1);await link.click();assert.equal(await page.evaluate(()=>location.hash),h);}
    for(const d of await details.all()){
     assert.equal(await d.evaluate(e=>e.open),false);const summary=d.locator('summary'),original=d.locator('.report-source-original');
     assert((await inspect(summary)).height>=44);await summary.focus();await page.keyboard.press('Enter');assert(await d.evaluate(e=>e.open));await inspect(original.locator('p').first());await summary.focus();await page.keyboard.press('Space');assert.equal(await d.evaluate(e=>e.open),false);await summary.tap();assert(await d.evaluate(e=>e.open));await summary.tap();assert.equal(await d.evaluate(e=>e.open),false);
    }
    // One copy of original DOM; print expands native details content through
    // the modern Chromium details-content pseudo-element without script.
    await page.emulateMedia({media:'print'});
    for(const d of await details.all()){
     const p=d.locator('.report-source-original > p').first(),m=await d.evaluate(e=>({open:e.open,cv:getComputedStyle(e,'::details-content').contentVisibility,rect:e.querySelector('.report-source-original').getBoundingClientRect().height}));assert.equal(m.open,false);assert.equal(m.cv,'visible');assert(m.rect>0);assert((await p.innerText()).trim().length>0);
    }
    await page.emulateMedia({media:'screen'});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));count++;
   }
  }finally{await ctx.close();}
 }}finally{await browser.close();}
 console.log(JSON.stringify({actual:4,screenRenderings:count,widths:[320,390],keyboard:true,touch:true,print:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
