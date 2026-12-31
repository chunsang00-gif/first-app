'use strict';
// Actual normal app on loopback only. Preview opt-in never reaches checkout,
// provider, merchant or browser storage. No real account or secret is used.
const A=require('node:assert/strict'),http=require('node:http'),{once}=require('node:events'),{spawnSync}=require('node:child_process');
A.equal(process.env.NODE_ENV,'test');
A(!Object.keys(process.env).some(k=>/^(?:OPENAI|REPORT|TOSS|PREMIUM|RENDER|READER_REFLECTION_PREVIEW_UI_ENABLED)(?:_|$)/.test(k)));
const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
const version=spawnSync(chrome,['--version'],{encoding:'utf8'});if(version.status!==0)throw Error('QA_REFLECTION_BROWSER_UNAVAILABLE');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),{handler}=require('./server');
const configPath='/api/internal/reader-reflection-preview-config';
const Q='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.';
async function run(){
 let serverDenied=0,externalServer=0;const originalFetch=global.fetch;
 global.fetch=async(...args)=>{const u=new URL(args[0]);if(u.hostname!=='127.0.0.1'){externalServer++;throw Error('QA_OUTBOUND_BLOCKED');}return originalFetch(...args);};
 const server=http.createServer((req,res)=>{
  if(req.method==='GET'&&(!req.url.startsWith('/api/')||[configPath,'/api/checkout/config'].includes(req.url)))return handler(req,res);
  if(req.method==='POST'&&['/api/calculate','/api/report-coverage'].includes(req.url))return handler(req,res);
  serverDenied++;res.writeHead(403);res.end();
 }).listen(0,'127.0.0.1');
 await once(server,'listening');const addr='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 async function scenario(width,exercise,gate){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'}),api=[];
  let prohibited=0,pageErrors=0,dialogs=0,storageAccesses=0,measure=false;
  try{
   await context.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin!==addr){return route.abort();}
    if(u.pathname.startsWith('/api/')){
     if(req.method()==='GET'&&[configPath,'/api/checkout/config'].includes(u.pathname)){api.push({path:u.pathname,method:'GET'});return route.continue();}
     if(req.method()==='POST'&&['/api/calculate','/api/report-coverage'].includes(u.pathname)){api.push({path:u.pathname,method:'POST',raw:req.postData(),body:req.postDataJSON()});return route.continue();}
     prohibited++;return route.abort();
    }
    if(req.method()!=='GET'){prohibited++;return route.abort();}return route.continue();
   });
   await context.exposeBinding('__qaReflectionStorage',()=>{if(measure)storageAccesses++;});
   await context.addInitScript(()=>{for(const key of ['localStorage','sessionStorage','indexedDB']){
    let owner=window,d;while(owner&&!(d=Object.getOwnPropertyDescriptor(owner,key)))owner=Object.getPrototypeOf(owner);if(!d?.get||(owner===window&&!d.configurable))throw Error('storage instrumentation unavailable '+key);Object.defineProperty(window,key,{configurable:true,enumerable:d.enumerable,get(){window.__qaReflectionStorage();return d.get.call(window);}});
   }});
   const page=await context.newPage();page.on('pageerror',()=>pageErrors++);page.on('dialog',d=>{dialogs++;return d.dismiss();});
   const $=id=>page.locator('#'+id),panel=$('readerReflectionPreview');
   await page.goto(addr+(exercise||gate==='disabled'?'/?readerReflectionPreview=1':''),{waitUntil:'domcontentloaded'});
   if(gate==='disabled'){A.equal(await panel.isVisible(),false);A.equal(api.filter(x=>x.path===configPath).length,1);return {gateDenied:true};}
   if(exercise)await panel.waitFor({state:'visible'});else A.equal(await panel.isVisible(),false);
   await $('birthYear').selectOption('1965');await $('birthMonth').selectOption('5');await $('birthDay').selectOption('17');
   await $('birthCountry').selectOption('KR');await $('city').fill('서울');await $('time').fill('02:20');await $('name').fill('비공개이름');
   await $('mbti').selectOption('ISFP');await $('readerDecision').fill(Q);
   if(exercise){
    measure=true;
    const open=async()=>{if(!await panel.evaluate(x=>x.open))await panel.locator('summary').click();A(await $('rrPreview').isVisible());};
    const empty=async()=>{for(const id of ['rrMbtiOpt','rrDecisionOpt','rrAnnualOpt','rrConsent','rrCriterion'])A.equal(await $(id).isChecked(),false);for(const id of ['rrTiming','rrFirstProcedure','rrTotal','rrGuidance','rrObservation','rrObserved'])A.equal(await $(id).inputValue(),'');A.equal(await $('rrStatus').textContent(),'');};
    await open();await empty();for(const e of await panel.locator('input,select').all())A.equal(await e.getAttribute('name'),null);
    const posts=()=>api.filter(x=>x.method==='POST').length;
    await $('rrPreview').click();A.match(await $('rrStatus').textContent(),/동의/);A.equal(posts(),0);
    await $('rrMbtiOpt').check();await $('rrConsent').check();await $('rrPreview').click();A.match(await $('rrStatus').textContent(),/모든 답변/);A.equal(posts(),0);
    for(const [id,v] of Object.entries({rrTiming:'fixed',rrFirstProcedure:'known',rrFirstUnderstanding:'own',rrSecondProcedure:'unclear',rrSecondUnderstanding:'help'}))await $(id).selectOption(v);
    await $('rrDecisionOpt').check();await $('rrChosen').selectOption('learn-skill');await $('rrTotal').fill('5');await $('rrThreshold').fill('6');await $('rrCriterion').check();await $('rrObservation').selectOption('known');await $('rrObserved').fill('2');await $('rrConsent').check();await $('rrPreview').click();A.match(await $('rrStatus').textContent(),/모든 답변/);A.equal(posts(),0);
    await $('rrThreshold').fill('3');await $('rrAnnualOpt').check();await $('rrGuidance').selectOption('unknown');await $('rrConsent').check();
    const layout=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);A(layout[1]<=layout[0]+2,'horizontal overflow');
    for(const el of await panel.locator('input,select,button').all()){if(!await el.isVisible())continue;const box=await el.boundingBox();A(box&&box.width>0&&box.x>=-1&&box.x+box.width<=width+1,'field overflow');}
    await $('rrPreview').click();await page.waitForFunction(()=>document.querySelector('#rrStatus').textContent.includes('직접 선택한 답변을 확인'));
    A.equal(posts(),2);
    const marked=api.filter(x=>x.method==='POST');A.deepEqual(marked.map(x=>x.path),['/api/calculate','/api/report-coverage']);A.equal(marked[0].raw,marked[1].raw);
    const x=marked[0].body;A.deepEqual(x.readerReflection,{kind:'reader-reflection-v1',mbtiTraining:{commonTiming:'fixed',first:{procedure:'known',understanding:'own'},second:{procedure:'unclear',understanding:'help'}},decisionFollowthrough:{chosen:'learn-skill',metric:'reviewable-practice-items',total:5,threshold:3,observed:2,criterionSetBeforeObservation:true},annualGoal:{kind:'annual-career-instruction-clarification-v1',goal:'work-instruction-clarification',guidanceStatus:'unknown'}});
    A.equal(x.name,'');A.equal(x.birthplace,'대한민국');A(!marked[0].raw.includes('비공개이름'));A(!Object.hasOwn(x,'decisionContext'));
    await $('rrMbtiOpt').uncheck();A.equal(await $('rrTiming').inputValue(),'');A.equal(await $('rrConsent').isChecked(),false);
    await panel.locator('summary').click();await open();await empty();
    await $('rrAnnualOpt').check();await $('rrGuidance').selectOption('confirmed');await $('rrConsent').check();await $('rrReset').click();await empty();
    await $('rrAnnualOpt').check();await $('rrGuidance').selectOption('confirmed');await $('rrConsent').check();await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await open();await empty();
    await $('rrAnnualOpt').check();await $('rrGuidance').selectOption('confirmed');await $('rrConsent').check();
    await $('name').fill('다른이름');await $('name').fill('비공개이름');await open();await empty();
    // Populate unsent answers, then use ordinary wizard rather than preview.
    await $('rrAnnualOpt').check();await $('rrGuidance').selectOption('confirmed');await $('rrConsent').check();
    await page.waitForLoadState('networkidle');measure=false;A.equal(storageAccesses,0);
   }
   const cal=page.waitForResponse(r=>r.url()===addr+'/api/calculate'&&r.request().method()==='POST');
   await $('next').click();await page.locator('.screen.active[data-step="2"]').waitFor();A.equal((await cal).status(),200);
   const cov=page.waitForResponse(r=>r.url()===addr+'/api/report-coverage'&&r.request().method()==='POST');
   await $('next').click();await page.locator('.screen.active[data-step="3"]').waitFor();A.equal((await cov).status(),200);
   await page.locator('#reportBody .report-coverage').waitFor();await page.waitForLoadState('networkidle');
   const ordinary=api.filter(x=>x.method==='POST'&&!x.body.readerReflection);A.equal(ordinary.length,2);A(!ordinary.some(x=>x.raw.includes('rrAnnual')));
   A.equal(await $('reportCheckoutSection').count(),0);
   if(exercise){await $('coverageBackToInput').click();await page.locator('.screen.active[data-step="1"]').waitFor();A.equal(await panel.evaluate(x=>x.open),false);}
   A.equal(prohibited,0);A.equal(pageErrors,0);A.equal(dialogs,0);
   return {ordinary:ordinary.map(x=>x.raw),marked:api.filter(x=>x.body?.readerReflection).length};
  }finally{await context.close();}
 }
 try{
  delete process.env.READER_REFLECTION_PREVIEW_UI_ENABLED;A((await scenario(320,false,'disabled')).gateDenied);
  process.env.READER_REFLECTION_PREVIEW_UI_ENABLED='1';
  for(const headers of [{forwarded:'for=127.0.0.1'},{origin:addr},{'sec-fetch-site':'cross-site'}])A.equal((await originalFetch(addr+configPath,{headers})).status,404);
  process.env.RENDER='true';A.equal((await originalFetch(addr+configPath)).status,404);delete process.env.RENDER;
  for(const width of [320,390]){const plain=await scenario(width,false,'enabled'),preview=await scenario(width,true,'enabled');A.deepEqual(plain.ordinary,preview.ordinary);A.equal(plain.marked,0);A.equal(preview.marked,2);console.log('PASS exact actual '+width+'px: gated opt-in marker only via explicit preview, invalid0, ordinary payloads exact, no storage/provider/checkout');}
  A.equal(serverDenied,0);A.equal(externalServer,0);
 }finally{delete process.env.READER_REFLECTION_PREVIEW_UI_ENABLED;delete process.env.RENDER;await browser.close();await new Promise(resolve=>server.close(resolve));global.fetch=originalFetch;}
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
