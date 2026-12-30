'use strict';
// Actual keyless developer preview, independent mobile layout verification.
// No provider, production, merchant or external request allowed.
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_V6_BUYER_PRESSURE_OFFLINE_ENV_REQUIRED');
process.env.NODE_ENV='test';process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
const storage=fs.mkdtempSync(path.join(os.tmpdir(),'v6-pressure-mobile-'));
process.env.REPORT_STORAGE_DIR=storage;
const {QUESTION}=require('./report-paid-pressure-choice-conditions');
const facts=require('./report-facts-node'),preview=require('./report-v6-editorial-preview');
const {handler}=require('./server');
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'ISFP',readerDecision:QUESTION};
const packet=facts.build(input,2027);assert.equal(packet.status,'ready');
// Test-only draft independently built for this specific question/profile. Never count as paid manuscript.
const authors=[{chapter:'money',topic:'earning',taskBinding:'b69f610d00bd078d8384268ad86cff2705418fb7dda20dcd5b0868491612b46b',authored:{
 title:'제안한 방법과 일에 드는 비용',
 paragraphs:['일하는 방법에 관한 의견을 내는 일과 그 일에 필요한 돈을 관리하는 일은 다릅니다. 전통 사주에서는 방법에 관한 의견이 돈을 관리하는 일의 밑바탕이 되는 관계로 읽습니다.'],
 question:'새로운 방법을 제안할 때 필요한 비용도 따져 보셨나요?',readerLimit:'실제 수입이나 업무 성과를 확인한 것은 아닙니다.'
}}];
const legacy={analysisInput:input,authors};
const base={committedWorkRemainingMinutes:240,requestedWorkMinutes:180,availableBeforeOriginalDeadlineMinutes:300,additionalAvailableIfRevisedMinutes:180,revisedDeadlineApproval:'confirmed',requestResponsibility:'unknown',refusalAgreement:'unknown',handover:'unknown'};
const fixtures=[
 {label:'A',context:base},
 {label:'B',context:{...base,additionalAvailableIfRevisedMinutes:60,revisedDeadlineApproval:'declined',requestResponsibility:'outside',refusalAgreement:'confirmed',handover:'confirmed'}},
 {label:'C',context:{...base,requestedWorkMinutes:null,additionalAvailableIfRevisedMinutes:null,revisedDeadlineApproval:'unknown',requestResponsibility:'unknown',refusalAgreement:'unknown',handover:'unknown'}}
];
let externalCalls=0,serverRequests=0;
const originalFetch=global.fetch;
global.fetch=async()=>{externalCalls++;throw Error('No external calls permitted');};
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
function verify(r,legacyResponse,context){
 assert.equal(r.status,200);assert.equal(r.headers['cache-control'],'no-store');
 const b=r.body;assert.equal(b.status,'editorial-preview');assert.equal(b.saleApproved,false);assert.equal(b.verifiedDelivery,false);assert.equal(b.completedNormalReport,false);assert.equal(b.additionalPaidTopicCount,0);
 assert.deepEqual(b.counts,legacyResponse.counts);assert.equal(b.counts.catalogChapters,12);assert.equal(b.counts.catalogTopics,35);assert.equal(b.counts.authoredChapters,1);assert.equal(b.counts.authoredTopics,1);
 assert.equal(b.html,preview.render(packet,authors,context));
 assert.match(b.html,/Content-Security-Policy/);
 assert.doesNotMatch(b.html,/<script\b|<iframe\b|\bonerror\s*=|\bonload\s*=/i);
 assert.doesNotMatch(b.html,/committedWorkRemainingMinutes|additionalAvailableIfRevisedMinutes|revisedDeadlineApproval|not-required-confirmed|\bunknown\b/);
 assert.match(b.html,/<section id="buyer-pressure-comparison"/);
 return b;
}
function assertComparisonText(text,label){
 assert.match(text,/직접 입력/);assert.match(text,/사주와 별개/);
 assert.match(text,/마감 일정 조정/);assert.match(text,/업무 요청 거절/);
 assert.match(text,/240분|4시간/);assert.match(text,/300분|5시간/);
 assert.match(text,/새 요청을 더는 맡지 않게 된다는 가정/);
 if(label==='A'){assert.match(text,/420분|7시간/);assert.match(text,/480분|8시간/);assert.match(text,/60분|1시간/);assert.match(text,/남습니다/);assert.match(text,/승인을 받았다고/);}
 if(label==='B'){assert.match(text,/420분|7시간/);assert.match(text,/360분|6시간/);assert.match(text,/60분|1시간/);assert.match(text,/부족/);assert.match(text,/승인을 받지 못했다/);}
 if(label==='C'){assert.match(text,/모르|미확인|확인|입력/);assert.doesNotMatch(text,/420분|7시간|480분|8시간/);assert.match(text,/얼마나 남거나 부족한지 알 수 없습니다/);}
}
async function run(){
 try{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  origin='http://127.0.0.1:'+server.address().port;
  const before=fs.readdirSync(storage,{recursive:true}).sort();
  const old=await request(legacy);assert.equal(old.status,200);assert(!old.body.html.includes('buyer-pressure-comparison'));assert.equal(old.body.html,preview.render(packet,authors));
  const results=[];
  for(const f of fixtures){f.actual=verify(await request({...legacy,buyerContext:f.context}),old.body,f.context);const comparison=f.actual.html.match(/<section id="buyer-pressure-comparison">([\s\S]*?)<\/section>/);assert(comparison);assertComparisonText(comparison[1].replace(/<[^>]+>/g," "),f.label);results.push({label:f.label,chapters:f.actual.counts.authoredChapters,topics:f.actual.counts.authoredTopics});}
  assert.equal(new Set(fixtures.map(f=>f.actual.html)).size,3);
  const injection=await request({...legacy,buyerContext:{...base,handover:'<img src="https://invalid.example/x" onerror="window.__qaPwned=1">'}});
  assert.equal(injection.status,422);assert.doesNotMatch(JSON.stringify(injection.body),/invalid\.example/);
  assert.equal(externalCalls,0);assert.equal(serverRequests,5);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),before);
  if(process.argv.includes('--fixture-only')){
   console.log(JSON.stringify({status:'fixture-only',httpVerified:true,browserVerified:false,cases:results,invalidContext:'rejected',providerCalls:0,storageChanged:false}));
   return;
  }
  const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
  const version=spawnSync(chrome,['--version'],{encoding:'utf8'});
  if(version.error||version.status!==0)throw Error('QA_V6_BUYER_PRESSURE_BROWSER_UNAVAILABLE');
  const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  const measures=[];
  try{
   for(const width of [320,390])for(const f of fixtures){
    const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
    let blockedRequests=0,storageAccesses=0,pageErrors=0,dialogs=0;
    try{
     await context.route('**/*',async r=>{blockedRequests++;await r.abort();});
     await context.exposeBinding('__qaStorageAccess',()=>{storageAccesses++;});
     await context.addInitScript(()=>{for(const name of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorageAccess();throw Error('QA storage forbidden');}});});
     const res=await context.request.post(origin+endpoint,{data:{...legacy,buyerContext:f.context},maxRedirects:0});
     const actual=verify({status:res.status(),headers:res.headers(),body:await res.json()},old.body,f.context);
     const page=await context.newPage();page.on('pageerror',()=>pageErrors++);page.on('dialog',async d=>{dialogs++;await d.dismiss();});
     await page.goto('about:blank');await page.setContent(actual.html,{waitUntil:'load'});
     const comparison=page.locator('main > section#buyer-pressure-comparison');
     const readerSections=page.locator('main > section[id^="reader-"]'),catalogue=page.locator('main > details#catalog-status');
     assert.equal(await comparison.count(),1);assert(await comparison.isVisible());
     assert.equal(await readerSections.count(),1);assert.equal(await readerSections.locator('article.draft').count(),1);
     assert.equal(await comparison.locator('.draft, #catalog-status, [id^="reader-"]').count(),0);
     assert.equal(await readerSections.locator('#buyer-pressure-comparison').count(),0);
     assert.equal(await catalogue.locator('#buyer-pressure-comparison').count(),0);
     assert.match(await page.locator('.coverage').innerText(),/1장 · 1항목/);
     const visible=await comparison.innerText();assertComparisonText(visible,f.label);
     assert.equal(await page.locator('nav a[href^="#reader-"]').count(),1);assert.equal(await catalogue.evaluate(e=>e.open),false);
     assert.equal(await catalogue.locator('section article').count(),35);
     const metrics=await comparison.locator('p').evaluateAll(ps=>ps.map(p=>{const s=getComputedStyle(p),r=p.getBoundingClientRect();return {font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),space:parseFloat(s.marginBottom),width:r.width,lines:Math.round(r.height/parseFloat(s.lineHeight))};}));
     assert(metrics.length>0);
     for(const m of metrics){assert(m.font>=16&&m.line>=m.font*1.5&&m.space>=8,JSON.stringify(m));assert(m.width>0&&m.width<=width-16&&m.lines>0&&m.lines<=18,JSON.stringify(m));}
     const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,bodyScroll:document.body.scrollWidth}));
     assert(layout.width===width&&layout.scroll<=width+1&&layout.bodyScroll<=width+1,JSON.stringify(layout));
     await comparison.locator('h2').scrollIntoViewIfNeeded();assert(await comparison.locator('h2').isVisible());
     const hs=await comparison.locator('h2').boundingBox();assert(hs&&hs.y>=-1&&hs.y<844);
     const summary=catalogue.locator('summary');const box=await summary.boundingBox();assert(box&&box.height>=44);await summary.tap();assert.equal(await catalogue.evaluate(e=>e.open),true);await summary.tap();assert.equal(await catalogue.evaluate(e=>e.open),false);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
     assert.equal(blockedRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);assert.equal(dialogs,0);
     measures.push({label:f.label,width,chapters:1,topics:1,maxParagraphLines:Math.max(...metrics.map(m=>m.lines))});
    }finally{await context.close();}
   }
  }finally{await browser.close();}
  assert.equal(externalCalls,0);assert.equal(serverRequests,11);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),before);
  console.log(JSON.stringify({status:'pass',httpVerified:true,browserVerified:true,measures,providerCalls:0,externalRequests:0,storageAccesses:0,pageErrors:0,storageChanged:false}));
 }finally{server.close();global.fetch=originalFetch;fs.rmSync(storage,{recursive:true,force:true});}
}
run().catch(e=>{console.error(e.stack||e.message);process.exitCode=1;});
