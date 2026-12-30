'use strict';
// Offline visual/layout QA for the actual generated V5 editorial reader.
// Synthetic fixtures only, not a delivered paid report.
const assert=require('node:assert/strict');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))
 throw Error('QA_V5_READER_OFFLINE_ENV_REQUIRED');
const facts=require('./report-facts-node'), v4=require('./report-v4-integrated-judgment'), annual=require('./report-v4-annual-action'), v5=require('./report-v5-reader-edition');
const fixture=birthTime=>{
 const packet=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti:'ISFP'},2027);
 const context={binding:v4.binding(packet),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed'};
 const annualContext={binding:annual.binding(packet),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'unknown'};
 const draft=v5.compose(packet,context,annualContext),html=v5.render(packet,context,annualContext);
 assert(draft&&html,'actual V5 fixture unavailable');
 assert.equal(draft.saleApproved,false);assert.equal(draft.verifiedDelivery,false);
 assert.equal(draft.additionalPaidTopicCount,0);
 assert.match(html,/default-src 'none'/);
 assert.doesNotMatch(html,/<script|natal\.|reader_context\.|fortune\.activeDecade/i);
 return {draft,html,birthTime};
};
const fixtures=['08:20','18:20'].map(fixture);
if(process.argv.includes('--fixture-only')){
 console.log(JSON.stringify({status:'fixture-only',fixtures:fixtures.map(x=>({time:x.birthTime,chapters:x.draft.actualChapters,topics:x.draft.actualTopics})),browserVerified:false}));
 process.exit(0);
}
const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
const version=spawnSync(chrome,['--version'],{encoding:'utf8'});
if(version.error||version.status!==0)throw Error('QA_V5_READER_BROWSER_UNAVAILABLE');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
async function run(){
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 const measures=[];
 try{
  for(const width of [320,390])for(const {draft,html,birthTime} of fixtures){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',offline:true,serviceWorkers:'block'});
   let requests=0,storageAccesses=0,pageErrors=0;
   try{
    await context.route(/^https?:\/\//,async route=>{requests++;await route.abort()});
    await context.exposeBinding('__qaStorageAccess',()=>{storageAccesses++});
    await context.addInitScript(()=>{
     for(const name of ['localStorage','sessionStorage','indexedDB']){
      Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorageAccess();throw Error('QA storage forbidden')}})
     }
    });
    const page=await context.newPage();page.on('pageerror',()=>pageErrors++);
    await page.goto('about:blank');
    await page.setContent(html,{waitUntil:'load'});
    const links=page.locator('nav[aria-label] a[href^="#chapter-"]');
    assert.equal(await links.count(),draft.chapters.length);
    const sections=page.locator('main > section[id^="chapter-"]');
    assert.equal(await sections.count(),draft.chapters.length);
    assert.ok(await sections.locator('details').count()>0,'no expandable source notes');
    const backlog=page.locator('main > section:not([id]) details').filter({hasText:'전체 목표 12장 35항목'});
    assert.equal(await backlog.count(),1);
    assert.equal(await backlog.evaluate(el=>el.open),false,'35-item backlog must be collapsed initially');
    const measure=await page.evaluate(()=>{
     const bounds=s=>{let r=document.querySelector(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,width:r.width}};
     return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,bodyScroll:document.body.scrollWidth,header:bounds('header'),lead:bounds('header .lead'),firstLink:bounds('nav a'),height:innerHeight};
    });
    assert.equal(measure.viewport,width);
    assert.ok(measure.scroll<=width+1&&measure.bodyScroll<=width+1,JSON.stringify(measure));
    assert.ok(measure.lead.top>=0&&measure.lead.bottom<=measure.height,'personal summary below first viewport');
    assert.ok(measure.firstLink.top>=0&&measure.firstLink.bottom<=measure.height,'written-chapter navigation below fold');
    const bodyMetrics=await page.locator('section[id^="chapter-"] article p').evaluateAll(ps=>ps.map(p=>{
     const s=getComputedStyle(p),r=p.getBoundingClientRect();return {font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),space:parseFloat(s.marginBottom),width:r.width,lines:Math.round(r.height/parseFloat(s.lineHeight))};
    }));
    assert(bodyMetrics.length>0);
    for(const b of bodyMetrics){
     assert.ok(b.font>=16&&b.line>=b.font*1.5&&b.space>=8,JSON.stringify(b));
     assert.ok(b.width>0&&b.width<=width-16,'paragraph edge/measure invalid');
     assert.ok(b.lines<=18,'unbroken mobile paragraph exceeds 18 lines: '+JSON.stringify(b));
    }
    const headings=await page.locator('section[id^="chapter-"] h2').evaluateAll(xs=>xs.map(x=>({font:parseFloat(getComputedStyle(x).fontSize),height:x.getBoundingClientRect().height})));
    assert(headings.every(x=>x.font>=20&&x.height>=20),'chapter headings too small');
    for(const link of await links.all()){
     const box=await link.boundingBox();assert.ok(box&&box.height>=24&&box.width>=24,'chapter link hit area < 24px');
     const href=await link.getAttribute('href');assert(href);
     const dest=page.locator(href);assert.equal(await dest.count(),1,'missing or duplicate destination '+href);
     await link.click();await page.waitForFunction(h=>location.hash===h,href);
     const r=await dest.boundingBox();assert.ok(r&&r.y>=-1&&r.y<844,'jump did not reveal target');
     const detail=dest.locator('details').first();
     if(await detail.count()){
      assert.equal(await detail.evaluate(el=>el.open),false);
      const summary=detail.locator('summary');const hit=await summary.boundingBox();
      assert(hit&&hit.height>=24,'source summary hit area < 24px');
      await summary.click();assert.equal(await detail.evaluate(el=>el.open),true);
      await summary.click();assert.equal(await detail.evaluate(el=>el.open),false);
     }
    }
    await backlog.locator('summary').click();assert.equal(await backlog.evaluate(el=>el.open),true);
    assert.equal(await backlog.locator('ol > li').count(),12);
    assert.equal(await backlog.locator('ol > li > ul > li').count(),35);
    await backlog.locator('summary').click();assert.equal(await backlog.evaluate(el=>el.open),false);
    const expandedWidth=await page.evaluate(()=>document.documentElement.scrollWidth);assert(expandedWidth<=width+1);
    if(process.env.QA_V5_SCREENSHOT_DIR){
     await page.evaluate(()=>window.scrollTo(0,0));
     await page.screenshot({path:path.join(process.env.QA_V5_SCREENSHOT_DIR,'v5-'+birthTime.replace(':','')+'-'+width+'.png'),fullPage:false});
    }
    assert.equal(requests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);
    measures.push({width,birthTime,chapters:draft.chapters.length,topics:draft.actualTopics,summaryBottom:Math.round(measure.lead.bottom),navFirstBottom:Math.round(measure.firstLink.bottom),maxParagraphLines:Math.max(...bodyMetrics.map(x=>x.lines))});
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 console.log(JSON.stringify({status:'pass',measures,browserVerified:true,providerCalls:0,httpRequests:0,storageAccesses:0,saleApproved:false}));
}
run().catch(e=>{console.error(e.stack||e.message);process.exitCode=1});
