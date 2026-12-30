'use strict';
// Real free HTTP plus actual input/confirmation/result UI, keyless localhost.
// No paid provider, merchant, real payment or persistent data.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),{spawnSync}=require('node:child_process');
const state=require('./free-calculation-state'),planApi=require('./report-annual-personal-plan');
assert.equal(process.env.NODE_ENV,'test');
assert(!Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)));
const source=require('./server'),html=fs.readFileSync('index.html','utf8');
const plan={project:'photo-album',targetDate:'2027-09-15',oneTimeCostWon:100000,monthlyCostWon:20000,months:4,budgetCapWon:200000};
const input={calendar:'solar',birthDate:'1994-10-15',birthTime:'02:20',unknownBirthTime:false,leapMonth:false,birthplace:'서울',birthCountry:'KR',gender:'male',mbti:'ISFP',name:'모바일 점검'};
for(const id of state.PLAN_IDS){
 assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,new RegExp('for="'+id+'"'));
}
assert(html.includes('무료 미리보기')&&html.includes('이 입력으로 유료 보고서를 구매하거나 만들 수 없습니다.'));
const allowedApi=new Set(['/api/calculate','/api/report-coverage']);
let forbidden=0;
const server=http.createServer((req,res)=>{
 if(req.url.startsWith('/api/')&&!allowedApi.has(req.url)){forbidden++;res.writeHead(403);res.end();return;}
 return source.handler(req,res);
});
const nativeFetch=global.fetch;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const addr='http://127.0.0.1:'+server.address().port;
 try{
  async function post(url,data){const res=await nativeFetch(addr+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});return {code:res.status,value:await res.json()};}
  const old=await post('/api/calculate',input),withPlan=await post('/api/calculate',{...input,annualPersonalPlan:plan});
  assert.equal(old.code,200);assert.equal(withPlan.code,200);
  assert.deepEqual(withPlan.value.chart,old.value.chart);assert.deepEqual(withPlan.value.facts,old.value.facts);
  assert.deepEqual(withPlan.value.calculationInput.annualPersonalPlan,plan);
  assert(state.matchesReady(withPlan.value,{...input,annualPersonalPlan:plan}));
  assert(!state.matchesReady(old.value,{...input,annualPersonalPlan:plan}));
  assert(!state.matchesReady(withPlan.value,input));
  assert.equal((await post('/api/calculate',{...input,annualPersonalPlan:{project:plan.project}})).code,422);
  const coverage=await post('/api/report-coverage',{...input,annualPersonalPlan:plan});assert.equal(coverage.code,200);
  const oldCoverage=await post('/api/report-coverage',input);assert.equal(oldCoverage.code,200);
  assert.equal(coverage.value.productProposal.topicCandidateUpperBound,oldCoverage.value.productProposal.topicCandidateUpperBound);
  assert.equal(coverage.value.productProposal.paymentEnabled,false);
  assert.equal(forbidden,0);
  if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({status:'fixture-only',actualHttp:5,noSale:true,providerCalls:0,browserVerified:false}));return;}
  const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});
  if(version.error||version.status!==0)throw Error('QA_ANNUAL_PLAN_BROWSER_UNAVAILABLE');
  const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  try{for(const width of [320,390]){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
   let denied=0,calcPosts=[],coveragePosts=[],hold=null,release=null,dialogs=0,pageErrors=0;
   try{
    await context.route('**/*',async route=>{
     const request=route.request(),url=new URL(request.url());
     if(url.origin!==addr){denied++;return route.abort();}
     if(url.pathname.startsWith('/api/')){
      if(request.method()!=='POST'||!allowedApi.has(url.pathname)){denied++;return route.abort();}
      const data=request.postDataJSON();
      if(url.pathname==='/api/calculate'){calcPosts.push(data);if(hold){const p=hold;hold=null;await p;}}
      else coveragePosts.push(data);
     }
     return route.continue();
    });
    const page=await context.newPage();page.on('dialog',d=>{dialogs++;return d.dismiss()});page.on('pageerror',()=>pageErrors++);
    const $=id=>page.locator('#'+id),active=i=>page.locator('.screen.active[data-step="'+i+'"]');
    await page.goto(addr,{waitUntil:'domcontentloaded'});
    await $('birthYear').selectOption('1994');await $('birthMonth').selectOption('10');await $('birthDay').selectOption('15');
    await $('time').fill('02:20');await $('city').fill('서울');await $('birthCountry').selectOption('KR');await $('name').fill('모바일 점검');await $('mbti').selectOption('ISFP');
    await page.locator('#annualPersonalPlanOption summary').click();
    for(const id of state.PLAN_IDS)assert.equal(await $(id).inputValue(),'');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await $('annualPlan-project').selectOption(plan.project);
    await $('next').click();assert(await active(1).isVisible());assert.match(await $('inputError').innerText(),/여섯 가지/);assert.equal(calcPosts.length,0);
    for(const [key,value] of Object.entries(plan))if(key!=='project')await $('annualPlan-'+key).fill(String(value));
    // An in-flight calculation must be stale even after edit-then-revert,
    // not merely a key mismatch at response time.
    hold=new Promise(r=>{release=r});await $('next').click();
    await page.waitForFunction(()=>document.querySelector('#next').disabled===true);
    await $('annualPlan-budgetCapWon').fill('200001');await $('annualPlan-budgetCapWon').fill('200000');
    release();await page.waitForFunction(()=>document.querySelector('#next').disabled===false);
    assert(await active(1).isVisible());assert.equal(calcPosts.length,1);assert.equal(dialogs,1);
    await $('next').click();await active(2).waitFor();assert.equal(calcPosts.length,2);
    assert.deepEqual(calcPosts[1].annualPersonalPlan,plan);
    assert.match(await $('summary').innerText(),/사진 앨범 만들기/);
    await $('prev').click();await active(1).waitFor();await $('next').click();await active(2).waitFor();
    assert.equal(calcPosts.length,2,'unchanged verified free receipt reused');
    await $('prev').click();await $('annualPlan-budgetCapWon').fill('170000');await $('next').click();await active(2).waitFor();
    assert.equal(calcPosts.length,3,'changed plan requires free revalidation');assert.equal(calcPosts[2].annualPersonalPlan.budgetCapWon,170000);
    await $('next').click();await active(3).waitFor();await $('annualPersonalPlanPreview').waitFor();
    const preview=await $('annualPersonalPlanPreview').innerText();
    for(const line of ['사진 앨범 만들기','2027-09-15','180,000원','170,000원','10,000원','유료 풀이 항목 수에 포함하지 않습니다','유료 보고서를 만들 수 없습니다'])assert(preview.includes(line),line);
    assert.equal(await $('reportCheckoutSection').count(),0);assert.equal(coveragePosts.length,1);assert.equal(coveragePosts[0].annualPersonalPlan.budgetCapWon,170000);
    assert.equal(calcPosts.length,3);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.equal(pageErrors,0);assert.equal(denied,0);assert.equal(forbidden,0);
    console.log(JSON.stringify({width,calcPosts:calcPosts.length,coveragePosts:coveragePosts.length,denied,dialogs,noSale:true}));
   }finally{if(release)release();await context.close();}
  }}finally{await browser.close();}
 }finally{await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
