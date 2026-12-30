'use strict';
// Independent QA-only standalone file preview; no app/server/provider access.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {spawnSync}=require('node:child_process');
const htmlPath=path.join(__dirname,'qa-money-decision-context-v1-preview.html');
const html=fs.readFileSync(htmlPath,'utf8');
const source=fs.readFileSync(path.join(__dirname,'report-money-decision-context.js'),'utf8');
assert.ok(html.includes(source),'Exact calculator source missing from preview');
assert.match(html,/connect-src 'none'; form-action 'none'/);
assert.ok(!/<script[^>]+src=/i.test(html));
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))
 throw Error('QA_MONEY_BROWSER_OFFLINE_ENV_REQUIRED');
const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
const version=spawnSync(chrome,['--version'],{encoding:'utf8'});
if(version.error||version.status!==0)throw Error('QA_MONEY_BROWSER_UNAVAILABLE: '+(version.error?.message||version.stderr));
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
async function run(){
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 try{
  for(const width of [320,390]){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',offline:true,serviceWorkers:'block'});
   let httpRequests=0,storageAccesses=0,pageErrors=0;
   try{
    await context.route(/^https?:\/\//,async route=>{httpRequests++;await route.abort()});
    await context.exposeBinding('__qaStorageAccess',()=>{storageAccesses++});
    await context.addInitScript(()=>{
     for(const name of ['localStorage','sessionStorage','indexedDB']){
      Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorageAccess();throw Error('QA storage unavailable')}});
     }
    });
    const page=await context.newPage();
    page.on('pageerror',()=>pageErrors++);
    await page.goto(pathToFileURL(htmlPath).href);
    const $=id=>page.locator('#'+id),text=id=>$(id).textContent();
    const hidden=async()=>assert.equal(await $('result').isVisible(),false);
    const layout=async()=>{
     const sizing=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
     assert.equal(sizing.width,width);assert.ok(sizing.doc<=width+1&&sizing.body<=width+1,JSON.stringify(sizing));
     assert.equal(await page.locator('button').count(),4);
     for(const elem of await page.locator('input,button').all()){
      const box=await elem.boundingBox();assert.ok(box&&box.width>0&&box.height>0&&box.x>=-1&&box.x+box.width<=width+1);
     }
    };
    await hidden();await layout();
    await $('example-a').click();await $('result').waitFor();
    assert.equal(await text('saving-value'),'338,400원');assert.equal(await text('repay-value'),'550,000원');
    assert.match(await text('reserve'),/100,000원 부족/);await layout();
    await $('example-b').click();
    assert.equal(await text('repay-value'),'100,000원');assert.match(await text('summary'),/238,400원/);
    await $('savingAnnualBps').fill('4.321');await hidden();assert.equal(await $('savingAnnualBps').getAttribute('aria-invalid'),'true');assert.equal(await text('summary'),'');
    await $('example-a').click();await $('comparisonAmountWon').fill('15000001');await hidden();assert.equal(await text('repay-value'),'');
    await $('example-a').click();await $('termMonths').fill('');await hidden();assert.match(await text('status'),/입력하지 않은/);
    await $('example-a').click();await $('confirmed').uncheck();await hidden();
    await $('example-b').click();await page.locator('button[type=submit]').click();assert.equal(page.url(),pathToFileURL(htmlPath).href);
    await $('clear').click();await hidden();assert.equal(await $('debtAnnualBps').inputValue(),'');assert.equal(await $('confirmed').isChecked(),false);
    await layout();
    assert.equal(pageErrors,0);assert.equal(httpRequests,0);assert.equal(storageAccesses,0);
   }finally{await context.close()}
  }
 }finally{await browser.close()}
 console.log(JSON.stringify({status:'pass',widths:[320,390],providerCalls:0,httpRequests:0,storageAccesses:0,saleApproved:false}));
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
