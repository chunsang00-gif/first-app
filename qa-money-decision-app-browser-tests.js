'use strict';
// Actual normal app in a fresh keyless local Chromium context, not the
// standalone preview. No checkout, provider, merchant or external network.
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const http=require('node:http');
const {once}=require('node:events');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))
 throw Error('QA_MONEY_APP_BROWSER_OFFLINE_ENV_REQUIRED');
const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
const version=spawnSync(chrome,['--version'],{encoding:'utf8'});
if(version.error||version.status!==0)throw Error('QA_MONEY_APP_BROWSER_UNAVAILABLE');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {handler}=require('./server');
const {classify,disabledCheckout}=require('./qa-ui-mobile-route-policy');
const sample={comparisonAmountWon:'10000000',accessibleCashWon:'16000000',minimumReserveWon:'6000000',termMonths:'12',debtBalanceWon:'15000000',debtAnnualBps:'6.5',savingAnnualBps:'4',savingTaxBps:'15.4',earlyRepayFeeWon:'100000'};
async function run(){
 let rejectedServer=0;
 const server=http.createServer((req,res)=>{
  const origin='http://127.0.0.1:'+server.address().port;
  const decision=classify(origin,req.method,origin+req.url);
  if(['asset','preview','disabled-checkout'].includes(decision))return handler(req,res);
  rejectedServer++;res.writeHead(403);res.end();
 }).listen(0,'127.0.0.1');
 try{
  await once(server,'listening');
  const addr='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  try{
   for(const width of [320,390]){
    async function scenario(exercise){
     const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
     const api=[],requests=[];
     let prohibited=0,pageErrors=0,dialogs=0,storageAccesses=0,measure=false;
     try{
      await context.route('**/*',route=>{
       const req=route.request(),decision=classify(addr,req.method(),req.url());
       if(measure)requests.push(req.method()+' '+req.url());
       if(decision==='blocked'){prohibited++;return route.abort();}
       if(decision==='external-asset')return route.abort();
       if(decision==='preview'||decision==='disabled-checkout')api.push({method:req.method(),path:new URL(req.url()).pathname,body:req.method()==='POST'?req.postDataJSON():null});
       return route.continue();
      });
      await context.exposeBinding('__qaMoneyStorageAccess',()=>{if(measure)storageAccesses++;});
      await context.addInitScript(()=>{
       for(const key of ['localStorage','sessionStorage','indexedDB']){
        let owner=window,d;
        while(owner&&!(d=Object.getOwnPropertyDescriptor(owner,key)))owner=Object.getPrototypeOf(owner);
        if(!d?.get||(owner===window&&!d.configurable))throw Error('Storage instrumentation unavailable: '+key);
        Object.defineProperty(window,key,{configurable:true,enumerable:d.enumerable,get(){window.__qaMoneyStorageAccess();return d.get.call(window);}});
       }
      });
      const page=await context.newPage();
      const configResults=[];
      page.on('response',response=>{if(response.url()===addr+'/api/checkout/config')configResults.push(response.json());});
      page.on('pageerror',()=>pageErrors++);
      page.on('dialog',d=>{dialogs++;return d.dismiss();});
      const $=id=>page.locator('#'+id),field=key=>$('money-'+key);
      const panel=$('moneyDecisionPanel'),result=$('moneyDecisionResult'),toggle=$('moneyDecisionToggle');
      const layout=async()=>{
       const dims=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);
       assert.ok(dims[1]<=dims[0]+2,'horizontal overflow '+dims);
       if(await panel.isVisible()){
        for(const elem of await panel.locator('input,button').all()){
         if(!await elem.isVisible())continue;
         const box=await elem.boundingBox();assert.ok(box&&box.width>0&&box.height>0&&box.x>=-1&&box.x+box.width<=width+1,'money field overflow');
        }
       }
      };
      const open=async()=>{await toggle.click();await panel.waitFor();assert.equal(await toggle.getAttribute('aria-expanded'),'true')};
      const empty=async()=>{
       for(const key of Object.keys(sample))assert.equal(await field(key).inputValue(),'','stale value: '+key);
       assert.equal(await $('moneyDecisionConfirm').isChecked(),false);assert.equal(await $('moneyDecisionMethod').inputValue(),'');
       assert.ok(!(await result.textContent()).includes('338,400원'));
      };
      const fill=async(overrides={})=>{
       if(await $('moneyDecisionMethod').inputValue()!=='fixed-simple')await $('moneyDecisionMethod').selectOption('fixed-simple');
       for(const [key,value] of Object.entries({...sample,...overrides}))await field(key).fill(value);
       await $('moneyDecisionConfirm').check();
      };
      const calculate=async()=>{await $('moneyDecisionCalculate').click();};
      const profile=async()=>{
       await $('birthYear').selectOption('2026');await $('birthMonth').selectOption('2');await $('birthDay').selectOption('4');
       await $('city').fill('천안');await $('birthCountry').selectOption('KR');await $('time').fill('04:30');
       await $('name').fill('모바일 점검');
      };
      await page.goto(addr,{waitUntil:'networkidle'});
      await profile();
      assert.equal(await panel.isVisible(),false);
      assert.equal(await toggle.getAttribute('aria-expanded'),'false');
      const inputGuide=page.locator('[data-character-guide="input"]');
      assert.ok(await inputGuide.locator('img').count()>0,'existing input guide missing');
      const guideContents=await inputGuide.innerHTML();
      await $('readerDecision').fill('현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.');
      await $('workSkillWorkbook').waitFor({state:'visible'});
      await $('wb-weeklyStudyHours').fill('8');await $('wb-targetWeeks').fill('8');
      const workbookBefore=await $('workSkillWorkbookResult').innerText();
      assert.ok(workbookBefore.trim().length>0);
      await page.waitForLoadState('networkidle');
      if(exercise){
       measure=true;
       await open();await empty();await layout();
       for(const elem of await panel.locator('input').all())assert.equal(await elem.getAttribute('name'),null);
       await fill();await calculate();
       let rendered=await result.innerText();
       assert.match(rendered,/338,400원/);assert.match(rendered,/550,000원/);assert.match(rendered,/211,600원/);assert.match(rendered,/100,000원 부족/);
       await layout();
       await field('debtAnnualBps').fill('2');await calculate();
       rendered=await result.innerText();
       assert.match(rendered,/238,400원/);assert.match(rendered,/100,000원/);assert.doesNotMatch(rendered,/550,000원/);
       await field('savingAnnualBps').fill('4.321');
       assert.doesNotMatch(await result.textContent(),/238,400원/,'stale result shown before recalculation');
       await calculate();
       assert.doesNotMatch(await result.textContent(),/338,400원|238,400원/);
       await fill({comparisonAmountWon:'15000001'});await calculate();
       assert.doesNotMatch(await result.textContent(),/338,400원|238,400원/);
       await fill();await calculate();await $('moneyDecisionClear').click();await empty();
       await fill();await calculate();await toggle.click();await panel.waitFor({state:'hidden'});
       await open();await empty();
       await fill();await calculate();
       // Profile edit invalidates all tool values; the workbook independently
       // belongs to the same decision, so no financial values can contaminate it.
       await $('name').fill('모바일 점검 새 입력');
       if(!await panel.isVisible())await open();
       await empty();
       await $('name').fill('모바일 점검');
       if(!await panel.isVisible())await open();
       await fill();await calculate();
       await page.waitForLoadState('networkidle');measure=false;
       assert.equal(storageAccesses,0,'calculator read/wrote browser storage');
       assert.deepEqual(requests,[],'calculator issued browser requests');
       assert.equal(await inputGuide.innerHTML(),guideContents);
       assert.equal(await $('workSkillWorkbookResult').innerText(),workbookBefore);
      }
      // Both scenarios submit identical real profile fields. Money values in
      // exercise remain present up to this boundary, so raw API equality is
      // stronger than a test that clears them before entering normal app flow.
      const calc=page.waitForResponse(r=>r.url()===addr+'/api/calculate'&&r.request().method()==='POST');
      await $('next').click();await page.locator('.screen.active[data-step="2"]').waitFor();
      assert.equal((await calc).status(),200);
      await $('prev').click();await page.locator('.screen.active[data-step="1"]').waitFor();
      assert.equal(await panel.isVisible(),false);
      if(exercise){await open();await empty();await toggle.click();}
      await $('next').click();await page.locator('.screen.active[data-step="2"]').waitFor();
      const coverage=page.waitForResponse(r=>r.url()===addr+'/api/report-coverage'&&r.request().method()==='POST');
      await $('next').click();await page.locator('.screen.active[data-step="3"]').waitFor();
      const coverageResponse=await coverage;
      assert.equal(coverageResponse.status(),200);
      const coverageData=await coverageResponse.json();
      assert.equal(coverageData.status,'ready');
      assert.equal(coverageData.firstChapterFeasibility.customerSaleApproved,false);
      assert.equal(coverageData.purchaseEnabled,false);
      assert.equal(coverageData.modelCalls,0);
      await page.locator('#reportBody .report-coverage').waitFor();
      await page.waitForLoadState('networkidle');
      assert.equal(await $('reportCheckoutSection').count(),0);
      await $('coverageBackToInput').click();await page.locator('.screen.active[data-step="1"]').waitFor();
      assert.equal(await panel.isVisible(),false);
      if(exercise){
       await open();await empty();await layout();await fill();await calculate();
       await page.reload({waitUntil:'networkidle'});assert.equal(await panel.isVisible(),false);
       await open();await empty();
      }
      assert.equal(prohibited,0);assert.equal(pageErrors,0);assert.equal(dialogs,0);
      assert.equal(api.filter(x=>x.path==='/api/calculate').length,1);
      assert.equal(api.filter(x=>x.path==='/api/report-coverage').length,1);
      for(const config of await Promise.all(configResults))assert.deepEqual(config,disabledCheckout());
      return api;
     }finally{await context.close();}
    }
    const baseline=await scenario(false),withMoney=await scenario(true);
    assert.deepEqual(withMoney,baseline,'money inputs changed normal API payloads or call count');
   }
  }finally{await browser.close();}
 }finally{await new Promise(resolve=>server.close(resolve));}
 assert.equal(rejectedServer,0);
 console.log(JSON.stringify({status:'pass',widths:[320,390],providerCalls:0,merchantCalls:0,toolRequests:0,toolStorageAccesses:0,normalApiPayloadsIdentical:true,saleApproved:false}));
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
