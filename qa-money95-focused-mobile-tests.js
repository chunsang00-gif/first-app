'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(OPENAI_|TOSS_|REPORT_MODEL|RENDER)/.test(k)))throw Error('OFFLINE_ONLY');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const fixture=require('./qa-native-hour-resource-reader-actual-fixtures.json'),r=fixture.reports[0],input=require('./qa-authored-money95-full-rehearsal').INPUT,snap=JSON.stringify(r),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
A.equal(fixture.providerGenerated,false);A.equal(fixture.saleApproved,false);A.equal(sha(snap),'6e643b5db5ad25410d2c1d91f8a16a2286c142d922d0e126cb41866c0b85bd9e');
const w={addEventListener(){},LIVE_REPORT_UI:{input:()=>input},REPORT_SHARE:{mount(){},mountFull(){}}};
const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
const ctx={window:w,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()};
const files=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$|character-assets\.js$)/.test(f));
for(const f of files)vm.runInNewContext(read(f),ctx,{filename:f});
A(w.CHARACTER_ASSETS);
const gate=w.REPORT_RENDERER.render(r,target),saved=w.REPORT_READER_EXPORT.build(r);
A(gate.pass&&!gate.customerSaleApproved);A.equal(gate.scopeVerification,'verified-delivery-contract');A.equal(JSON.stringify(r),snap);
const localized='2019년 4월 6일 오전 2시 20분부터 2029년 4월 6일 오전 2시 20분 직전까지';
const coreExample='예를 들어 야외 행사에 비를 막을 천막을 준비해 달라는 부탁을 갑자기 받았다고 해 보세요.';
const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');
(async()=>{
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const measures=[];let returns=0,requests=0,pageErrors=0;
 try{for(const width of [320,390]){
  const bc=await browser.newContext({viewport:{width,height:844},locale:'ko-KR',isMobile:true,hasTouch:true,serviceWorkers:'block'});
  try{await bc.route('**/*',async route=>{requests++;await route.abort()});const page=await bc.newPage();page.on('pageerror',()=>pageErrors++);
   for(const live of [true,false]){
    await page.setContent(live?'<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><main class="screen active report-ready" data-step="3">'+target.innerHTML+'</main>':saved);
    const sections=page.locator(live?'.detail-section[data-report-id]':'article[id^="part-"]');
    A.equal(await sections.count(),7);
    const topics=page.locator(live?'[id^="topic-"]':'.topic[id^="part-"]');
    A.equal(await topics.count(),14);
    const careerDate=page.getByText(localized,{exact:false});A.equal(await careerDate.count(),1);A(await careerDate.isVisible());
    A.equal(await page.getByText('2019-04-06 02:20부터 2029-04-06 02:20 직전까지',{exact:false}).count(),0);
    if(coreExample){const e=page.getByText(coreExample,{exact:false});A.equal(await e.count(),1);A(await e.isVisible());}
    const annual=page.locator(live?'#topic-year_2027-0':'#part-6-topic-1'),annualCareer=page.locator(live?'#topic-year_2027_career-0':'#part-7-topic-1');
    A.match(await annual.innerText(),/처음 접하는 자료의 뜻을 스스로 이해하는 일/);A.doesNotMatch(await annual.innerText(),/읽어 오던 안내문과 내용이 다른 새 공지/);A.match(await annualCareer.innerText(),/새로운 프로그램을 배운다고/);
    const summary=page.locator('.report-q1-summary-allocation'),oldFinal=summary.locator('details.report-source-fold');
    A.equal(await summary.count(),1);A.match(await summary.locator('h3').innerText(),/적금과 대출/);A.match(await summary.locator(':scope > p').first().innerText(),/어느 쪽이 유리한지는 아직 알 수 없습니다/);
    A.equal(await summary.locator('a[href^="#"]').count(),4);A.equal(await oldFinal.getAttribute('open'),null);
    await oldFinal.locator('summary').tap();A.match(await oldFinal.innerText(),/돈에 관한 두 선택의 판단 조건/);A.match(await oldFinal.innerText(),/실제 금리와 납입·상환 일정/);await oldFinal.locator('summary').tap();
    const nav=page.locator(live?'.report-contents':'nav[aria-label="실제 작성된 장 목록"]'),last=live?'#detail-year_2027_career':'#part-7',toc=live?'report-reader-contents':'report-saved-contents';
    for(const to of [last,live?'#report-final-summary':'#final']){
     const jump=nav.locator('a[href="'+to+'"]');A.equal(await jump.count(),1);await jump.tap();A.equal(await page.evaluate(()=>location.hash),to);
     const back=page.locator(to+' + .report-return-nav a[href="#'+toc+'"]');A.equal(await back.count(),1);await back.tap();A.equal(await page.evaluate(()=>location.hash),'#'+toc);returns++;
    }
    const m=await careerDate.evaluate(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return {font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),width:b.width,left:b.left,right:b.right,inner:innerWidth,scroll:document.documentElement.scrollWidth}});
    A(m.font>=14&&m.width>200&&m.left>=-1&&m.right<=m.inner+1&&m.scroll<=m.inner+1,JSON.stringify(m));measures.push({width,mode:live?'live':'saved',...m});
    if(!live){await page.emulateMedia({media:'print'});A(await careerDate.isVisible());A(await oldFinal.locator('.report-source-original').isVisible());for(const e of await page.locator('.report-return-nav').all())A.equal(await e.isVisible(),false);await page.emulateMedia({media:'screen'});}
   }
  }finally{await bc.close();}
 }}finally{await browser.close();}
 A.equal(requests,0);A.equal(pageErrors,0);console.log(JSON.stringify({actual:1,chapters:7,topics:14,views:4,returns,localized,coreExampleVerified:!!coreExample,rawImmutable:true,measures,requests,pageErrors,provider:0,merchant:0,sourceSHA:sha(read('report-readable-export.js'))}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
