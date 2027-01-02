'use strict';
const A=require('assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{spawn}=require('node:child_process');
const fixture=require(require('node:path').join(process.env.NORMAL_RUNTIME,'..','contract-actual-v9.json')).input;
(async()=>{const server=spawn(process.execPath,[require('node:path').join(__dirname,'server.js')],{cwd:process.cwd(),env:{PATH:process.env.PATH,HOME:'/tmp',NODE_ENV:'test',NORMAL_RUNTIME:process.env.NORMAL_RUNTIME},stdio:['ignore','pipe','pipe']});let browser;try{
 const info=await new Promise((resolve,reject)=>{server.stdout.once('data',d=>resolve(JSON.parse(d.toString())));server.stderr.on('data',d=>process.stderr.write(d));server.on('exit',()=>reject(Error('server exited')))});
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await browser.newContext({viewport:{width:320,height:844},locale:'ko-KR',isMobile:true,hasTouch:true,serviceWorkers:'block'});let ext=0,errors=0;await ctx.route('**/*',r=>r.request().url().startsWith(info.origin)?r.continue():(ext++,r.abort()));const p=await ctx.newPage();p.on('pageerror',e=>{errors++;console.error(e.message)});
 await p.goto(info.origin+info.review);
 for(const [k,v] of Object.entries(fixture)){if(k==='unknownBirthTime')continue;const loc=p.locator('#'+k);if(await loc.evaluate(e=>e.tagName)==='SELECT')await loc.selectOption(String(v));else await loc.fill(String(v))}
 await p.locator('#known').selectOption('known');
 const hold=async(name)=>{let got,release;const arrived=new Promise(r=>got=r),wait=new Promise(r=>release=r);const pattern='**/normal-full35/'+name;await p.route(pattern,async r=>{const response=await r.fetch();got(await response.json());await wait;await r.fulfill({response})});return{arrived,release,pattern}};
 // An actual delayed old intake response cannot expose stale context after birth change.
 const delayed=await hold('intake');await p.locator('#intakeBtn').tap();const real=await delayed.arrived;A(real.intakeId);await p.locator('#birthplace').fill('부산');A(await p.locator('#contextPanel').isHidden());const response=p.waitForResponse(r=>r.url().endsWith('/intake'));delayed.release();await response;await p.waitForFunction(()=>!document.getElementById('intakeBtn').disabled);A(await p.locator('#contextPanel').isHidden());A(await p.locator('#resultPanel').isHidden());A(await p.locator('#genBtn').isDisabled());await p.unroute(delayed.pattern);
 // Re-intake valid fixture; delayed actual blank review cannot reveal stale results
 // after the current answer scope changes before the response returns.
 await p.locator('#birthplace').fill(fixture.birthplace);await p.locator('#intakeBtn').tap();await p.waitForFunction(()=>!document.getElementById('contextPanel').hidden);
 const delayedReview=await hold('review');await p.locator('#reviewBtn').tap();const oldResult=await delayedReview.arrived;A.equal(oldResult.code,'MISSING_OR_UNSUPPORTED_35');await p.locator('#integratedMoney-scope').selectOption('decline');A(await p.locator('#resultPanel').isHidden());const reviewed=p.waitForResponse(r=>r.url().endsWith('/review'));delayedReview.release();await reviewed;await p.waitForFunction(()=>!document.getElementById('reviewBtn').disabled);A(await p.locator('#resultPanel').isHidden());A(await p.locator('#genBtn').isDisabled());A(await p.locator('#draftPanel').isHidden());A.equal(ext,0);A.equal(errors,0);
 console.log(JSON.stringify({status:'PASS',actualDelayedIntake:true,actualDelayedReview:true,oldUIResponseDiscarded:true,externalRequests:ext,pageErrors:errors}));
 }finally{if(browser)await browser.close();server.kill()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
