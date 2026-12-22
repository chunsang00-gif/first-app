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
const {handler}=require('./server');
const preview=new Set(['/api/calculate','/api/report-coverage']);
async function probe(){
 const server=http.createServer((req,res)=>{
  if(req.method==='GET'&&!req.url.startsWith('/api/')||
     req.method==='POST'&&preview.has(req.url))return handler(req,res);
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
     const prohibited=[],pageErrors=[],dialogs=[];
     await context.route('**/*',route=>{
      const r=route.request(),u=new URL(r.url());
      if(u.origin===addr&&(r.method()==='GET'&&!u.pathname.startsWith('/api/')||
        r.method()==='POST'&&preview.has(u.pathname)))return route.continue();
      // External assets are not loaded. Any attempted API must fail the test.
      if(r.method()!=='GET'||u.pathname.startsWith('/api/'))prohibited.push(u.pathname);
      return route.abort();
     });
     const page=await context.newPage();
     page.on('pageerror',e=>pageErrors.push(String(e)));
     page.on('dialog',d=>{dialogs.push(d.message());return d.dismiss();});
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
      await page.locator('#city').fill('서울');
      await page.locator('#name').fill('모바일 점검');
     };
     await open();
     stage='birth-input';
     await layout(width+' input');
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
     await page.locator('#next').click();
     stage='coverage';
     await page.locator('.screen.active[data-step="3"]').waitFor();
     await page.locator('#reportBody .report-coverage').waitFor();
     assert.match(await page.locator('#reportTitle').innerText(),/모바일 점검/);
     await layout(width+' result');
     stage='final-check';
     assert.deepEqual({prohibited,pageErrors,dialogs},{prohibited:[],pageErrors:[],dialogs:[]});
     console.log('PASS local app input, Korean boundary errors, confirmation and free result at viewport '+width);
    }finally{await context.close();}
   }
  }finally{await browser.close();}
 }finally{server.close();}
}
probe().catch(err=>{console.error('UI_MOBILE_FAILURE_STAGE='+stage);console.error(err);process.exitCode=1;});
