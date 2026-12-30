'use strict';
// Annual integrated typed writer: actual loopback development preview route -> response HTML -> browser.
// No credentials, production route, paid API or external URL are allowed.
const assert=require('node:assert/strict'),http=require('node:http');
const {spawnSync}=require('node:child_process');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_V6_EDITORIAL_PREVIEW_OFFLINE_ENV_REQUIRED');
process.env.NODE_ENV='test';
process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
const facts=require('./report-facts-node'),domain=require('./report-v6-domain-writer-task'),drafts=require('./report-v6-domain-writer-drafts-revised.json');
const preview=require('./report-v6-editorial-preview');
const {handler}=require('./server');
const endpoint='/api/internal/v6-editorial-preview';
// Fixtures are independent authored drafts with archived typed task bindings.
// Do not recompute those bindings or reuse a different profile's prose.
const typed=require('./report-v6-typed-multichapter-drafts-revised.json');
const annual=require('./report-v6-annual-integrated-drafts-revised.json');
const novel=require('./report-v6-editorial-out-of-profile-drafts-revised.json');
function fixture(entry){
 const input=entry.input;
 const packet=facts.build(input,2027),tasks=domain.build(packet);
 assert.equal(packet.status,'ready');assert(tasks);
 const old=novel.profiles.find(p=>p.input.birthDate===input.birthDate&&p.input.birthTime===input.birthTime);
 const key=input.birthDate+' '+input.birthTime;
 let previous=[];
 if(old){
  assert.deepEqual(input,old.input);
  previous=old.authors;
 }else{
  const archivedBindings={
   '1982-01-15 14:20':{'money.earning':'dca012d78e01f74d8c5a52e33e10b0b9d56def9f9f7e1bfa479f17de639e8668'},
   '1994-10-15 02:20':{'money.earning':'1afcaad5be658392e3f5ac3df9e174c492f27f6b7d3398100c663b79f81325dd','money.spending':'95217f3f5953cdbf541b1fc5e21d90a293225187a0cc46ae3a9a1d6258abe6c8'}
  }[key];
  assert(archivedBindings);
  previous=Object.entries(archivedBindings).map(([id,taskBinding])=>{
   const [chapter,topic]=id.split('.');
   const task=tasks.tasks.find(t=>t.chapter===chapter&&t.topic===topic);
   assert.equal(task?.taskBinding,taskBinding,'prior pair binding changed');
   return {chapter,topic,taskBinding,authored:drafts[key][id]};
  });
 }
 const authors=[...previous,...entry.authors];
 const ids=authors.map(a=>a.chapter+'.'+a.topic);
 assert.equal(new Set(ids).size,ids.length,'duplicate manuscript topic');
 assert(new Set(authors.map(a=>a.chapter)).size>=2,'expected actual multiple authored chapters');
 const body={analysisInput:input,authors};
 const model=preview.compose(packet,authors),html=preview.render(packet,authors);assert(model&&html);
 assert.equal(model.counts.authoredTopics,authors.length);assert.equal(model.counts.authoredChapters,new Set(authors.map(a=>a.chapter)).size);
 assert.equal(model.counts.catalogChapters,12);assert.equal(model.counts.catalogTopics,35);assert.equal(model.counts.notAuthoredTopics,35-authors.length);
 assert.equal(model.counts.completedNormalTopics,0);assert.equal(model.counts.approvedTopics,0);
 return {body,packet,model,html};
}
const fixtures=annual.profiles.map(entry=>{
 const prior=typed.profiles.find(p=>p.input.birthDate===entry.input.birthDate&&p.input.birthTime===entry.input.birthTime);
 if(prior)assert.deepEqual(prior.input,entry.input);
 assert.equal(entry.authors.length,1);
 assert.equal(entry.authors[0].chapter,'year_2027');assert.equal(entry.authors[0].topic,'change');
 return fixture({...entry,authors:[...(prior?.authors||[]),...entry.authors]});
});
assert.deepEqual(fixtures.map(f=>[f.model.counts.authoredChapters,f.model.counts.authoredTopics]),[[3,4],[2,3]]);
assert(fixtures.length>=2);
assert.equal(new Set(fixtures.map(f=>f.body.analysisInput.birthDate)).size,fixtures.length);
assert.equal(new Set(fixtures.map(f=>f.html)).size,fixtures.length);
let externalCalls=0,serverRequests=0;
const previousFetch=global.fetch;
global.fetch=async()=>{externalCalls++;throw Error('Offline preview must never call fetch');};
const server=http.createServer((req,res)=>{
 serverRequests++;
 if(req.method!=='POST'||req.url!==endpoint){res.writeHead(400);res.end();return;}
 handler(req,res);
});
let origin;
function request(data){
 return new Promise((resolve,reject)=>{
  const raw=JSON.stringify(data);
  const r=http.request(origin+endpoint,{method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw)}},res=>{
   let s='';res.setEncoding('utf8');res.on('data',c=>s+=c);res.on('end',()=>{let body;try{body=JSON.parse(s)}catch{}resolve({status:res.statusCode,headers:res.headers,body});});
  });r.on('error',reject);r.end(raw);
 });
}
function inspect(f,response){
 assert.equal(response.status,200);
 assert.equal(response.headers['cache-control'],'no-store');
 const body=response.body;assert.equal(body.status,'editorial-preview');assert.equal(body.html,f.html);
 assert.doesNotMatch(body.html,/<script\b|<iframe\b|\bonerror\s*=|\bonload\s*=/i);
 assert.match(body.html,/12장 · 35항목/);
 assert.match(body.html,/Content-Security-Policy/);
 assert.deepEqual(body.counts,f.model.counts);
 assert.equal(body.saleApproved,false);assert.equal(body.verifiedDelivery,false);assert.equal(body.completedNormalReport,false);assert.equal(body.additionalPaidTopicCount,0);
 for(const t of f.body.authors)assert(body.html.includes(t.authored.title),t.chapter+'.'+t.topic);
 for(const k of ['saleApproved','verifiedDelivery','independentPaidValueApproved'])if(k in body)assert.equal(body[k],false,k);
 return body;
}
async function xss(){
 const body=structuredClone(fixtures[0].body);
 const payload='<img src="https://invalid.example/x" onerror="window.__qaPwned=1"><script>window.__qaPwned=1</script>';
 body.authors[0].authored.paragraphs[0]=payload;
 const r=await request(body);
 if(r.status>=400&&r.status<500)return {status:'rejected',http:r.status};
 assert.equal(r.status,200);assert.match(r.body.html,/&lt;img/);assert.match(r.body.html,/&lt;script/);
 assert.doesNotMatch(r.body.html,/<img\s+src="https:\/\/invalid\.example|<script\b/i);
 return {status:'escaped',http:200,html:r.body.html};
}
async function run(){
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 origin='http://127.0.0.1:'+server.address().port;
 try{
  const results=[];
  for(const f of fixtures){const b=inspect(f,await request(f.body));results.push({birthDate:f.body.analysisInput.birthDate,authored:f.body.authors.length,chapters:f.model.counts.authoredChapters,topics:f.model.counts.authoredTopics});}
  const xssResult=await xss();
  assert.equal(externalCalls,0);assert.equal(serverRequests,fixtures.length+1);
  if(process.argv.includes('--fixture-only')){
   console.log(JSON.stringify({status:'fixture-only',httpVerified:true,fixtures:results,xss:xssResult.status,browserVerified:false,providerCalls:0}));
   return;
  }
  const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
  const version=spawnSync(chrome,['--version'],{encoding:'utf8'});
  if(version.error||version.status!==0)throw Error('QA_V6_EDITORIAL_PREVIEW_BROWSER_UNAVAILABLE');
  const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  const measures=[];
  try{
   for(const width of [320,390])for(const f of fixtures){
    const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
    let blockedRequests=0,storageAccesses=0,pageErrors=0,dialogs=0;
    try{
     await context.route('**/*',async r=>{blockedRequests++;await r.abort();});
     await context.exposeBinding('__qaStorageAccess',()=>{storageAccesses++});
     await context.addInitScript(()=>{for(const name of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorageAccess();throw Error('QA storage forbidden')}});});
     const res=await context.request.post(origin+endpoint,{data:f.body,maxRedirects:0});
     const actual=inspect(f,{status:res.status(),headers:res.headers(),body:await res.json()});
     const page=await context.newPage();
     page.on('pageerror',()=>pageErrors++);page.on('dialog',async d=>{dialogs++;await d.dismiss();});
     await page.goto('about:blank');await page.setContent(actual.html,{waitUntil:'load'});
     const links=page.locator('nav a[href^="#"]'),sections=page.locator('main > section[id]'),articles=sections.locator('article');
     assert.equal(await links.count(),f.model.counts.authoredChapters);
     assert.equal(await sections.count(),f.model.counts.authoredChapters);
     assert.equal(await articles.count(),f.model.counts.authoredTopics);
     for(const article of await articles.all())assert.equal(await article.isVisible(),true);
     // The manuscript is present in the document, not just in transport metadata.
     for(const a of f.body.authors){
      const article=articles.filter({has:page.getByRole('heading',{name:a.authored.title,exact:true})});
      assert.equal(await article.count(),1,'authored heading absent: '+a.chapter+'.'+a.topic);
      const visible=await article.innerText();
      for(const paragraph of a.authored.paragraphs)assert(visible.includes(paragraph));
      assert(visible.includes(a.authored.question));
      assert(visible.includes(a.authored.readerLimit));
     }
     const backlog=page.locator('main > details#catalog-status');
     assert.equal(await backlog.count(),1);
     assert.equal(await backlog.evaluate(el=>el.open),false,'catalogue not collapsed');
     assert.equal(await sections.locator('details').count(),f.model.counts.authoredTopics);
     assert.equal(await sections.locator('details[open]').count(),0,'source notes not folded');
     assert.match(await page.locator('.coverage').innerText(),new RegExp(f.model.counts.authoredChapters+'장 · '+f.model.counts.authoredTopics+'항목'));
     assert.equal(await backlog.locator('.draft').count(),0,'catalog duplicate authored sections');
     const layout=await page.evaluate(()=>{
      const bounds=el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,width:r.width}};
      return {width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth,bodyScroll:document.body.scrollWidth,header:bounds(document.querySelector('header')),firstLink:bounds(document.querySelector('nav a'))};
     });
     assert.equal(layout.width,width);assert(layout.scroll<=width+1&&layout.bodyScroll<=width+1,JSON.stringify(layout));
     assert(layout.header.top>=0&&layout.header.bottom<=layout.height,'header below first viewport');
     assert(layout.firstLink.top>=0&&layout.firstLink.bottom<=layout.height,'written navigation below fold');
     const metrics=await articles.locator('p:not(.state):not(details p)').evaluateAll(ps=>ps.map(p=>{const s=getComputedStyle(p),r=p.getBoundingClientRect();return {font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),space:parseFloat(s.marginBottom),width:r.width,lines:Math.round(r.height/parseFloat(s.lineHeight))};}));
     assert(metrics.length>0);for(const m of metrics){assert(m.font>=16&&m.line>=m.font*1.5&&m.space>=8,JSON.stringify(m));assert(m.width>0&&m.width<=width-16&&m.lines<=18,JSON.stringify(m));}
     for(const link of await links.all()){
      const box=await link.boundingBox();assert(box&&box.height>=44&&box.width>=44,'nav hit area');
      const href=await link.getAttribute('href');assert(href?.startsWith('#'));
      const dest=page.locator(href);assert.equal(await dest.count(),1);
      const chapter=href.slice('#reader-'.length);
      assert.equal(await dest.locator('article').count(),f.body.authors.filter(a=>a.chapter===chapter).length);
      for(const a of f.body.authors.filter(a=>a.chapter===chapter))assert.equal(await dest.getByRole('heading',{name:a.authored.title,exact:true}).count(),1);
      await link.tap();await page.waitForFunction(h=>location.hash===h,href);
      const r=await dest.boundingBox();assert(r&&r.y>=-1&&r.y<844,'navigation target not visible');
      for(const detail of await dest.locator('details').all()){
       const summary=detail.locator('summary');assert.equal(await detail.evaluate(el=>el.open),false);
       const box=await summary.boundingBox();assert(box&&box.height>=44,'source note hit area');
       await summary.tap();assert.equal(await detail.evaluate(el=>el.open),true);
       await summary.tap();assert.equal(await detail.evaluate(el=>el.open),false);
      }
     }
     const summary=backlog.locator('summary');const catalogBox=await summary.boundingBox();assert(catalogBox&&catalogBox.height>=44,'catalogue tap area');await summary.tap();assert.equal(await backlog.evaluate(el=>el.open),true);
     assert.equal(await backlog.locator('section').count(),12);
     assert.equal(await backlog.locator('section article').count(),35);
     await summary.tap();assert.equal(await backlog.evaluate(el=>el.open),false);
     await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
     assert(await page.evaluate(()=>scrollY>0&&Math.abs(innerHeight+scrollY-document.documentElement.scrollHeight)<=2));
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     if(xssResult.html){
      await page.setContent(xssResult.html,{waitUntil:'load'});assert.equal(await page.locator('script,iframe,img[src*="invalid.example"]').count(),0);
      assert.equal(await page.evaluate(()=>window.__qaPwned),undefined);
     }
     assert.equal(blockedRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);assert.equal(dialogs,0);
     measures.push({width,birthDate:f.body.analysisInput.birthDate,chapters:f.model.counts.authoredChapters,topics:f.model.counts.authoredTopics,maxParagraphLines:Math.max(...metrics.map(m=>m.lines)),navFirstBottom:Math.round(layout.firstLink.bottom)});
    }finally{await context.close();}
   }
  }finally{await browser.close();}
  assert.equal(externalCalls,0);assert.equal(serverRequests,3*fixtures.length+1);
  console.log(JSON.stringify({status:'pass',httpVerified:true,browserVerified:true,xss:xssResult.status,measures,providerCalls:0,externalRequests:0,storageAccesses:0,pageErrors:0}));
 }finally{server.close();global.fetch=previousFetch;}
}
run().catch(e=>{console.error(e.stack||e.message);process.exitCode=1;});
