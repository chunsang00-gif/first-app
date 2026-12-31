'use strict';
// Cached, actual normal mocked reports (not actual provider output). Run only
// on isolated loopback; no provider/merchant/payment or live owner token.
const A=require('node:assert/strict'),http=require('node:http'),{once}=require('node:events');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_MONEY_APP_BROWSER_OFFLINE_ENV_REQUIRED');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {handler}=require('./server'),{classify}=require('./qa-ui-mobile-route-policy');
const reports=require('./qa-native-hour-resource-reader-actual-fixtures.json').reports;
const unrelated=require('./qa-unlinked-buyer-question-money90.json');
const vals={comparisonAmountWon:'10000000',accessibleCashWon:'16000000',minimumReserveWon:'6000000',termMonths:'12',debtBalanceWon:'15000000',debtAnnualBps:'6.5',savingAnnualBps:'4',savingTaxBps:'15.4',earlyRepayFeeWon:'100000'};
(async()=>{
 let blockedServer=0;
 const server=http.createServer((req,res)=>{
  const origin='http://127.0.0.1:'+server.address().port;
  if(['asset','preview','disabled-checkout'].includes(classify(origin,req.method,origin+req.url)))return handler(req,res);
  blockedServer++;res.writeHead(403);res.end();
 }).listen(0,'127.0.0.1');
 try{
  await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  try{
   for(const width of [320,390]){
    const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
    let blocked=0,errors=0,measuring=false,storage=0,requests=[];
    try{
     await ctx.route('**/*',route=>{
      const req=route.request(),kind=classify(origin,req.method(),req.url());
      if(measuring)requests.push(req.method()+' '+req.url());
      if(kind==='blocked'){blocked++;return route.abort()}
      if(kind==='external-asset')return route.abort();
      return route.continue();
     });
     await ctx.exposeBinding('__moneyStorage',()=>{if(measuring)storage++});
     await ctx.addInitScript(report=>{
      sessionStorage.setItem('reportCompleted',JSON.stringify({status:'ready',report,deliveryContractRequired:true}));
      for(const key of ['sessionStorage','localStorage','indexedDB']){
       let owner=window,d;while(owner&&!(d=Object.getOwnPropertyDescriptor(owner,key)))owner=Object.getPrototypeOf(owner);
       if(!d?.get)throw Error('storage instrumentation unavailable');
       Object.defineProperty(window,key,{configurable:true,get(){window.__moneyStorage();return d.get.call(window)}});
      }
     },reports[width===320?0:1]);
     const page=await ctx.newPage();page.on('pageerror',()=>errors++);
     const $=id=>page.locator('#'+id),dialog=$('moneyDecisionDialog'),entry=$('openReportMoneyDecision');
     await page.goto(origin,{waitUntil:'networkidle'});
     await $('reportBody').locator('.approved-cover').waitFor();
     A.equal(await entry.count(),1,'verified Q1 report must show local utility');
     await entry.scrollIntoViewIfNeeded();
     await page.waitForTimeout(250);
     const before=await page.evaluate(report=>{
      window.__beforeNode=document.getElementById('reportBody');
      const copy=window.__beforeNode.cloneNode(true);copy.querySelectorAll('.result-nav button').forEach(b=>b.classList.remove('on'));
      return {html:copy.innerHTML,raw:sessionStorage.getItem('reportCompleted'),saved:window.REPORT_READER_EXPORT.build(report),href:location.href};
     },reports[width===320?0:1]);
     const open=async()=>{await entry.click();await dialog.waitFor();A.equal(await $('moneyDecisionComponent').count(),1);A.equal(await dialog.locator('#moneyDecisionComponent').count(),1);A.equal(await $('reportBody').locator('#moneyDecisionComponent').count(),0)};
     const empty=async()=>{A.equal(await $('moneyDecisionMethod').inputValue(),'');A.equal(await $('moneyDecisionConfirm').isChecked(),false);for(const key of Object.keys(vals))A.equal(await $('money-'+key).inputValue(),'');A.equal(await $('moneyDecisionResult').textContent(),'')};
     const fill=async()=>{await $('moneyDecisionMethod').selectOption('fixed-simple');for(const [k,v] of Object.entries(vals))await $('money-'+k).fill(v);await $('moneyDecisionConfirm').check()};
     measuring=true;
     await open();await empty();
     await $('moneyDecisionMethod').selectOption('unsupported');A.equal(await $('moneyDecisionFields').isVisible(),false);A.match(await $('moneyDecisionStatus').textContent(),/실제 세후 이자/);
     await $('moneyDecisionMethod').selectOption('unknown');A.equal(await $('moneyDecisionFields').isVisible(),false);
     await fill();await $('moneyDecisionCalculate').click();A.match(await $('moneyDecisionResult').innerText(),/211,600원/);
     await $('money-debtAnnualBps').fill('2');await $('moneyDecisionCalculate').click();A.match(await $('moneyDecisionResult').innerText(),/238,400원/);
     const dimensions=await dialog.boundingBox();A(dimensions&&dimensions.x>=0&&dimensions.x+dimensions.width<=width+1);
     await page.emulateMedia({media:'print'});A.equal(await dialog.isVisible(),false);await page.emulateMedia({media:'screen'});
     A.equal(await dialog.isVisible(),true);
     await $('moneyDecisionClose').click();await dialog.waitFor({state:'hidden'});await empty();
     await open();await fill();await $('moneyDecisionCalculate').click();await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});await empty();
     await open();await fill();await $('moneyDecisionMethod').selectOption('unsupported');for(const key of Object.keys(vals))A.equal(await $('money-'+key).inputValue(),'');A.equal(await $('moneyDecisionResult').textContent(),'');
     await $('moneyDecisionClose').click();await dialog.waitFor({state:'hidden'});
     await page.waitForTimeout(100);measuring=false;
     A.equal(storage,0);A.deepEqual(requests,[]);
     const after=await page.evaluate(report=>{
      const body=document.getElementById('reportBody'),copy=body.cloneNode(true);copy.querySelectorAll('.result-nav button').forEach(b=>b.classList.remove('on'));
      return {sameNode:body===window.__beforeNode,html:copy.innerHTML,raw:sessionStorage.getItem('reportCompleted'),saved:window.REPORT_READER_EXPORT.build(report),href:location.href};
     },reports[width===320?0:1]);
     A.equal(after.sameNode,true);delete after.sameNode;A.deepEqual(after,before);
     // Re-open exact cached report without regenerating, clearing all calculator values.
     await open();await fill();await $('moneyDecisionCalculate').click();
     await page.reload({waitUntil:'networkidle'});await entry.waitFor();A.equal(await dialog.isVisible(),false);await open();await empty();
     // A copied same-ID DOM marker has no live registration. Even a
     // stale original closure is rejected after replacement.
     await page.evaluate(()=>{
      const old=document.getElementById('openReportMoneyDecision'),copy=old.cloneNode(true);
      old.replaceWith(copy);copy.click();old.click();
      window.REPORT_MONEY_DECISION_UI.mountReport(copy,null);copy.click();
     });
     await dialog.waitFor({state:'hidden'});await empty();
     await page.evaluate(r=>window.REPORT_RENDERER.render(r,document.getElementById('reportBody')),reports[width===320?0:1]);
     await open();await empty();
     // Replacing the rendered report while calculator is open invalidates marker.
     await fill();await page.evaluate(r=>window.REPORT_RENDERER.render(r,document.getElementById('reportBody')),unrelated);
     await dialog.waitFor({state:'hidden'});await empty();A.equal(await entry.count(),0);
     A.equal(blocked,0);A.equal(errors,0);
    }finally{await ctx.close()}
   }
  }finally{await browser.close()}
 }finally{await new Promise(r=>server.close(r))}
 A.equal(blockedServer,0);
 console.log('PASS actual cached normal Q1 report local utility at 320/390, unchanged report DOM/cache/export/URL, A/B unsupported/reset/reload/other report, zero tool requests/storage/provider/merchant');
})().catch(e=>{console.error(e.message);process.exitCode=1});
