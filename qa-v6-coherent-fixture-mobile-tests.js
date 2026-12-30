'use strict';
// Actual local-only HTTP long-form synthetic editorial preview. No provider,
// production, checkout, storage, or external browser requests permitted.
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_V6_COHERENT_FIXTURE_OFFLINE_ENV_REQUIRED');
process.env.NODE_ENV='test';process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
const storage=fs.mkdtempSync(path.join(os.tmpdir(),'v6-coherent-mobile-'));
process.env.REPORT_STORAGE_DIR=storage;
const originalFetch=global.fetch;
let externalCalls=0,serverRequests=0;
global.fetch=async()=>{externalCalls++;throw Error('No external calls permitted');};
const {handler}=require('./server');
const analysisInput={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const fixture={analysisInput,reviewedFixture:'v6-1996-7x16-synthetic'};
const endpoint='/api/internal/v6-editorial-preview';
const server=http.createServer((req,res)=>{serverRequests++;if(req.method!=='POST'||req.url!==endpoint){res.writeHead(400);return res.end();}return handler(req,res);});
let origin;
function request(body){
 const raw=JSON.stringify(body);
 return new Promise((resolve,reject)=>{
  const req=http.request(origin+endpoint,{method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw)}},r=>{
   let data='';r.setEncoding('utf8');r.on('data',b=>data+=b);r.on('end',()=>{let body;try{body=JSON.parse(data)}catch{}resolve({status:r.statusCode,headers:r.headers,body});});
  });req.on('error',reject);req.end(raw);
 });
}
function verifyHTML(html){
 assert.equal(typeof html,'string');
 assert.match(html,/Content-Security-Policy/);
 assert.match(html,/default-src 'none'/);
 assert.doesNotMatch(html,/<script\b|<iframe\b|\bonerror\s*=|\bonload\s*=|natal\.|reader_context\.|fortune\.activeDecade/i);
 assert.match(html,/가상 사례\s*[·ㆍ]\s*실험용 원고/);
 const notice=html.match(/<aside id="synthetic-fixture-notice">([\s\S]*?)<\/aside>/);
 assert(notice,'synthetic warning missing');
 assert.match(notice[1],/실제 고객의 답변이나 경험이 아니며/);
 assert.match(notice[1],/미래 사건을 확정하는 내용이 아닙니다/);
 assert.match(notice[1],/완성된 유료 보고서도 아닙니다/);
 assert(html.indexOf(notice[0])<html.indexOf('<header>'),'synthetic warning must precede the personal report');
 assert.match(html,/7장 16개 검토 항목/);
 assert.match(html,/전체 목표 12장 35항목/);
 assert.match(html,/19개 미작성 항목/);
 assert.match(html,/판매 승인 전|출시 승인 전/);
 assert.equal((html.match(/<section id="reader-\d+"/g)||[]).length,7);
 assert.equal((html.match(/<article>/g)||[]).length,16);
 assert.equal((html.match(/<small>검토<\/small>/g)||[]).length,16);
 // Chapter-level status badges use '미작성' as well; count topic-level
 // badges from the nested backlog via the browser.
 return html;
}
function verify(r){
 assert.equal(r.status,200);assert.equal(r.headers['cache-control'],'no-store');
 const b=r.body;assert.equal(b.status,'editorial-preview');assert.equal(b.saleApproved,false);assert.equal(b.verifiedDelivery,false);assert.equal(b.completedNormalReport,false);assert.equal(b.additionalPaidTopicCount,0);
 assert.deepEqual([b.counts.catalogChapters,b.counts.catalogTopics,b.counts.authoredChapters,b.counts.authoredTopics,b.counts.pendingTopics,b.counts.notAuthoredTopics,b.counts.approvedTopics,b.counts.completedNormalTopics],[12,35,7,16,16,19,0,0]);
 verifyHTML(b.html);
 return b;
}
async function run(){
 try{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  origin='http://127.0.0.1:'+server.address().port;
  const before=fs.readdirSync(storage,{recursive:true}).sort();
  const actual=verify(await request(fixture));
  for(const body of [
   {...fixture,analysisInput:{...analysisInput,birthTime:'18:20'}},
   {...fixture,analysisInput:{...analysisInput,mbti:'ISTJ'}},
   {...fixture,reviewedFixture:'another'},
   {...fixture,authors:[]}
  ]){const rejected=await request(body);assert([400,422].includes(rejected.status),'wrong fixture accepted');assert(!rejected.body?.html,'wrong fixture returned report');}
  assert.equal(externalCalls,0);assert.equal(serverRequests,5);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),before);
  if(process.argv.includes('--fixture-only')){
   console.log(JSON.stringify({status:'fixture-only',httpVerified:true,browserVerified:false,chapters:7,topics:16,omitted:19,wrongFixture:'rejected',providerCalls:0,storageChanged:false}));
   return;
  }
  const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
  const version=spawnSync(chrome,['--version'],{encoding:'utf8'});
  if(version.error||version.status!==0)throw Error('QA_V6_COHERENT_FIXTURE_BROWSER_UNAVAILABLE');
  const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  const measures=[];
  try{
   for(const width of [320,390]){
    const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
    let blockedRequests=0,storageAccesses=0,pageErrors=0,dialogs=0;
    try{
     await context.route('**/*',async r=>{blockedRequests++;await r.abort();});
     await context.exposeBinding('__qaStorageAccess',()=>{storageAccesses++;});
     await context.addInitScript(()=>{for(const name of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorageAccess();throw Error('QA storage forbidden');}});});
     const res=await context.request.post(origin+endpoint,{data:fixture,maxRedirects:0});
     const b=verify({status:res.status(),headers:res.headers(),body:await res.json()});
     assert.deepEqual(b,actual,'displayed fixture changed between requests');
     const page=await context.newPage();page.on('pageerror',()=>pageErrors++);page.on('dialog',async d=>{dialogs++;await d.dismiss();});
     await page.goto('about:blank');await page.setContent(b.html,{waitUntil:'load'});
     const notice=page.locator('#synthetic-fixture-notice');
     const sections=page.locator('main > section[id^="reader-"]');
     const links=page.locator('nav[aria-label] a[href^="#reader-"]');
     assert.equal(await notice.count(),1);assert(await notice.isVisible());
     assert.match(await notice.innerText(),/가상 사례\s*[·ㆍ]\s*실험용 원고/);
     const nb=await notice.boundingBox();assert(nb&&nb.y>=0&&nb.y+nb.height<=844,'synthetic notice not fully visible before scrolling');
     assert.equal(await sections.count(),7);assert.equal(await sections.locator('article').count(),16);assert.equal(await links.count(),7);
     for(const section of await sections.all()){assert(await section.isVisible());for(const article of await section.locator('article').all())assert(await article.isVisible());}
     assert.equal(await sections.locator('details').count(),7);assert.equal(await sections.locator('details[open]').count(),0);
     const backlog=page.locator('main > section:not([id]) details').filter({hasText:'전체 목표 12장 35항목'});
     assert.equal(await backlog.count(),1);assert.equal(await backlog.evaluate(el=>el.open),false);
     const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,bodyScroll:document.body.scrollWidth}));
     assert(layout.width===width&&layout.scroll<=width+1&&layout.bodyScroll<=width+1,JSON.stringify(layout));
     const metrics=await sections.locator('article p').evaluateAll(ps=>ps.map(p=>{const s=getComputedStyle(p),r=p.getBoundingClientRect();return {font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),space:parseFloat(s.marginBottom),width:r.width,lines:Math.round(r.height/parseFloat(s.lineHeight))};}));
     assert(metrics.length>0);
     for(const m of metrics){assert(m.font>=16&&m.line>=m.font*1.5&&m.space>=8,JSON.stringify(m));assert(m.width>0&&m.width<=width-16&&m.lines>0&&m.lines<=18,JSON.stringify(m));}
     const prevHeading=await sections.locator('h2').evaluateAll(xs=>xs.map(x=>parseFloat(getComputedStyle(x).fontSize)));assert(prevHeading.every(x=>x>=20));
     for(const link of await links.all()){
      const box=await link.boundingBox();assert(box&&box.height>=24&&box.width>=24);
      const href=await link.getAttribute('href');const dest=page.locator(href);assert.equal(await dest.count(),1);
      await link.tap();await page.waitForFunction(h=>location.hash===h,href);
      const target=await dest.boundingBox();assert(target&&target.y>=-1&&target.y<844);
      const detail=dest.locator('details');const summary=detail.locator('summary');const hit=await summary.boundingBox();assert(hit&&hit.height>=24);
      await summary.tap();assert.equal(await detail.evaluate(e=>e.open),true);await summary.tap();assert.equal(await detail.evaluate(e=>e.open),false);
     }
     await backlog.locator('summary').tap();assert.equal(await backlog.evaluate(e=>e.open),true);
     assert.equal(await backlog.locator('ol > li').count(),12);
     const topics=backlog.locator('ol > li > ul > li');assert.equal(await topics.count(),35);
     assert.equal(await topics.locator('small').filter({hasText:/^미작성$/}).count(),19);
     assert.equal(await topics.locator('small').filter({hasText:/^검토$/}).count(),16);
     await backlog.locator('summary').tap();assert.equal(await backlog.evaluate(e=>e.open),false);
     await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
     assert(await page.evaluate(()=>scrollY>0&&Math.abs(innerHeight+scrollY-document.documentElement.scrollHeight)<=2));
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     assert.equal(blockedRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);assert.equal(dialogs,0);
     measures.push({width,chapters:7,topics:16,omitted:19,maxParagraphLines:Math.max(...metrics.map(m=>m.lines)),noticeBottom:Math.round(nb.y+nb.height)});
    }finally{await context.close();}
   }
  }finally{await browser.close();}
  assert.equal(externalCalls,0);assert.equal(serverRequests,7);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),before);
  console.log(JSON.stringify({status:'pass',httpVerified:true,browserVerified:true,measures,providerCalls:0,externalRequests:0,storageAccesses:0,pageErrors:0,storageChanged:false}));
 }finally{server.close();global.fetch=originalFetch;fs.rmSync(storage,{recursive:true,force:true});}
}
run().catch(e=>{console.error(e.stack||e.message);process.exitCode=1;});
