'use strict';
// Real Chromium visual/interaction check. No provider, merchant or external network.
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const http=require('node:http');
const {once}=require('node:events');
let stage='startup';
const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
const executable=spawnSync(chrome,['--version'],{encoding:'utf8'});
if(executable.error||executable.status!==0)console.error('UI_MOBILE_FAILURE_STAGE=startup');
if(executable.error||executable.status!==0)throw Error('UI_MOBILE_CHROMIUM_UNAVAILABLE: '+(executable.error?.message||executable.stderr));
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
// Reject any production configuration before importing the actual server.
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))
 throw Error('UI_MOBILE_OFFLINE_ENV_REQUIRED');
const {handler}=require('./server');
const {classify,disabledCheckout}=require('./qa-ui-mobile-route-policy');
async function probe(){
 const server=http.createServer((req,res)=>{
  const origin='http://127.0.0.1:'+server.address().port;
  const decision=classify(origin,req.method,origin+req.url);
  // Only the read-only config GET may reach the actual keyless server.
  if(decision==='disabled-checkout'&&req.url==='/api/checkout/config')return handler(req,res);
  if(decision==='asset'||decision==='preview')return handler(req,res);
  res.writeHead(403);res.end();
 }).listen(0,'127.0.0.1');
 try{
  await once(server,'listening');
  const addr='http://127.0.0.1:'+server.address().port;
  stage='browser-launch';
  const browser=await chromium.launch({executablePath:chrome,headless:true,
   args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  try{
   for(const width of [320,390]){
    const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR'});
    try{
     let prohibited=0,pageErrors=0,dialogs=0,configReads=0;
     await context.route('**/*',route=>{
      const r=route.request(),decision=classify(addr,r.method(),r.url());
      if(decision==='disabled-checkout')configReads++;
      if(decision==='asset'||decision==='preview'||decision==='disabled-checkout')return route.continue();
      // External assets are not loaded. Any attempted API must fail the test.
      if(decision==='blocked')prohibited++;
      return route.abort();
     });
     const page=await context.newPage();
     page.on('pageerror',()=>pageErrors++);
     page.on('dialog',d=>{dialogs++;return d.dismiss();});
     const layout=async label=>{
      const dims=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);
      assert(dims[1]<=dims[0]+2,label+': horizontal overflow '+dims);
     };
     const open=async()=>{
      stage='navigation';
      await page.goto(addr,{waitUntil:'domcontentloaded'});
      stage='birth-input';
      await page.locator('#birthYear').selectOption('2026');
      await page.locator('#birthMonth').selectOption('2');
      await page.locator('#birthDay').selectOption('4');
      await page.locator('#city').fill('천안');
      await page.locator('#birthCountry').selectOption('KR');
      await page.locator('#name').fill('모바일 점검');
     };
     await open();
     stage='birth-input';
     await layout(width+' input');
     stage='required-country';
     await page.locator('#birthCountry').selectOption('');
     await page.locator('#time').fill('04:30');
     await page.locator('#next').click();
     await page.locator('#birthCountry[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/출생 국가를 선택/);
     await layout(width+' missing country');
     await open();
     stage='unsupported-country';
     await page.locator('#birthCountry').selectOption('OTHER');
     await page.locator('#time').fill('04:30');
     await page.locator('#next').click();
     await page.locator('#birthCountry[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/아직 검증되지/);
     await layout(width+' unsupported country');
     await open();
     stage='minute-boundary';
     await page.locator('#time').fill('05:02');
     await page.locator('#next').click();
     await page.locator('#time[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/절기 경계/);
     await layout(width+' numerical-boundary error');
     await open();
     stage='unknown-boundary';
     await page.locator('#unknownTime').check();
     await page.locator('#next').click();
     await page.locator('#unknownTime[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/출생 시간에 따라/);
     await open();
     stage='confirmation';
     await page.locator('#time').fill('04:30');
     await page.locator('#next').click();
     await page.locator('.screen.active[data-step="2"]').waitFor();
     await layout(width+' confirmation');
     const configDone=page.waitForResponse(r=>r.url()===addr+'/api/checkout/config'&&r.request().method()==='GET');
     await page.locator('#next').click();
     stage='coverage';
     await page.locator('.screen.active[data-step="3"]').waitFor();
     await page.locator('#reportBody .report-coverage').waitFor();
     assert.match(await page.locator('#reportTitle').innerText(),/모바일 점검/);
     await layout(width+' result');
     const configResponse=await configDone;
     assert.equal(configResponse.status(),200);
     assert.deepEqual(await configResponse.json(),disabledCheckout());
     stage='final-check';
     assert.equal(await page.locator('#reportCheckoutSection').count(),0);
     assert.match(await page.locator('#coverageSalesNotice').innerText(),/결제나 유료 AI 생성 요청은 진행하지 않습니다/);
     const counts={prohibited,pageErrors,dialogs,configReads};
     console.log('UI_MOBILE_FINAL_COUNTS='+JSON.stringify(counts));
     assert.deepEqual(counts,{prohibited:0,pageErrors:0,dialogs:0,configReads:1});
     console.log('PASS local app input, Korean boundary errors, confirmation and free result at viewport '+width);
    }finally{await context.close();}
   }
  }finally{await browser.close();}
 }finally{server.close();}
}
probe().catch(err=>{console.error('UI_MOBILE_FAILURE_STAGE='+stage);console.error(err);process.exitCode=1;});
