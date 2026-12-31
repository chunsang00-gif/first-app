'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),{spawnSync}=require('child_process'),{createRequire}=require('module');
const base=__dirname,req=createRequire(base+'/package.json'),V=require('./report-native-answered-work-core-view'),files=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const source=files.map(n=>fs.readFileSync(path.join(fs.existsSync(path.join(__dirname,n))?__dirname:base,n),'utf8')),read=n=>fs.readFileSync(path.join(base,n),'utf8');
function stubs(win=window){win.addEventListener??=()=>{};win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};win.REPORT_SHARE={mount(){},mountFull(){}};}
function fixture(r,name){
 const win={};stubs(win);const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const s of source)vm.runInNewContext(s,ctx);
 const raw=JSON.stringify(r),gate=win.REPORT_RENDERER.render(r,target),html=win.REPORT_READER_EXPORT.build(r),v=V.project(r),locate=win.REPORT_BUYER_QUESTION_LINKS.locateDelivered(r);assert(gate.pass&&!gate.customerSaleApproved);assert.equal(raw,JSON.stringify(r));
 if(v){assert.deepEqual(JSON.parse(JSON.stringify(locate.related)),v.answer);for(const x of [html,target.innerHTML]){assert(x.includes(v.question));assert(x.includes('고민에 대한 자세한 풀이'));assert(x.includes('별도 유료 가치로 보지 않음'));assert(!x.includes('이 보고서에서는 두 선택을 직접 비교하는 풀이가 제공되지 않았습니다.'));}}
 else if(name==='work62'){assert.equal(locate.related.topicId,'growth');}
 else assert(!html.includes('고민에 대한 자세한 풀이'));
 const temporal=require('./report-native-career-decade-view').project(r.sections.find(s=>s.id==='career'),r),annual=r.sections.map(s=>require('./report-native-annual-continuation-view').project(s,r)).filter(Boolean);if(v){assert(temporal);assert.equal(annual.length,name==='after'?1:0);assert(html.includes('실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.'));}return {report:r,html,v,name,locate,temporal,annual};
}
(async()=>{
 const fixtures=[];for(const reverse of [false,true]){const x=await req('./qa-authored-career-decade-full-rehearsal').rehearse(reverse);assert.equal(x.actualProviderCalls,0);fixtures.push(fixture(x.result.report,reverse?'reverse-after':'after'));}
 for(const [i,x] of req('./qa-career-decade-legacy-old9.json').entries())fixtures.push(fixture(x,i?'reverse-before':'before'));
 const work=await req('./qa-authored-work62-full-rehearsal').rehearse();assert.equal(work.actualModelCalls,0);fixtures.push(fixture(work.result.report,'work62'));
 if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({fixtureOnly:true,current:2,archive:2,genuineGrowth:1,browserVerified:false,provider:0,merchant:0}));return;}
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});if(version.status!==0)throw Error('BROWSER_UNAVAILABLE');
 const {chromium}=req(process.env.PLAYWRIGHT_MODULE||'playwright-core'),browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(x=>x[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');let count=0;
 try{for(const width of [320,390])for(const f of fixtures){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
  try{await ctx.route('**/*',r=>r.abort());const page=await ctx.newPage();await page.goto('about:blank');await page.setContent('<!doctype html><html lang="ko"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body><main class="app"><section class="screen active"><div id="report"></div></section></main></body></html>');await page.evaluate(stubs);for(const s of source)await page.addScriptTag({content:s});
   const out=await page.evaluate(r=>{const raw=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,document.querySelector('#report'));return {gate,html:window.REPORT_READER_EXPORT.build(r),immutable:raw===JSON.stringify(r)};},f.report);assert(out.gate.pass&&out.immutable);assert.equal(out.html,f.html);
   for(const kind of ['live','offline']){
    if(kind==='offline')await page.setContent(f.html);
    const inspect=async loc=>{await loc.scrollIntoViewIfNeeded();await loc.waitFor({state:'visible'});const m=await loc.evaluate(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return {l:b.left,r:b.right,h:b.height,w:b.width,viewport:innerWidth,font:parseFloat(s.fontSize),scroll:e.scrollWidth,client:e.clientWidth};});assert(m.l>=-1&&m.r<=m.viewport+1&&m.w>0&&m.h>0&&m.font>=12&&m.scroll<=m.client+1,JSON.stringify(m));};
    const card=page.locator(kind==='live'?'.reader-decision-note':'.reader-question');
    if(f.v){
     assert.equal(await card.count(),1);assert.equal(await card.locator('p').textContent(),f.v.question);await inspect(card.locator('p'));
     const href=kind==='live'?'#topic-career-'+f.v.answer.topicIndex:'#part-'+(f.v.answer.chapterIndex+1)+'-topic-'+(f.v.answer.topicIndex+1);
     const link=page.locator('a[href="'+href+'"]').filter({hasText:'고민에 대한 자세한 풀이'});assert.equal(await link.count(),1);await inspect(link);assert.equal(await page.locator(href).count(),1);await link.click();assert.equal(await page.evaluate(()=>location.hash),href);
     const tid=kind==='live'?'#topic-career-'+f.temporal.index:'#part-4-topic-'+(f.temporal.index+1),temporal=page.locator(tid+' p');assert((await temporal.textContent()).includes(f.temporal.text.replaceAll('\n\n','')));await inspect(temporal);
     const note=page.locator('.conditional-recap-note');assert.equal(await note.count(),1);await inspect(note);
     for(const row of f.annual){
      const annual=page.locator('.report-annual-continuation'),details=annual.locator('details.report-source-fold'),link=annual.locator('a');assert.equal(await annual.count(),1);assert.equal(await details.getAttribute('open'),null);
      assert.equal(await link.getAttribute('href'),kind==='live'?'#topic-'+row.priorChapterId+'-'+row.priorTopicIndex:'#part-'+(row.priorSectionIndex+1)+'-topic-'+(row.priorTopicIndex+1));await inspect(link);
      const summary=details.locator('summary');await summary.focus();await page.keyboard.press('Enter');assert(await details.evaluate(e=>e.open));await inspect(details.locator('.report-source-evidence'));assert.equal(await details.locator('.report-source-evidence').textContent(),row.readerEvidence);
      await summary.focus();await page.keyboard.press('Space');assert.equal(await details.evaluate(e=>e.open),false);
      await page.emulateMedia({media:'print'});assert.equal(await details.evaluate(e=>getComputedStyle(e,'::details-content').contentVisibility),'visible');await page.emulateMedia({media:'screen'});
     }
     const core=page.locator(kind==='live'?'#detail-saju_core':'#part-1');assert((await core.textContent()).includes(f.v.core.title));
     const free=core.locator('.free-month-recap');assert.equal(await free.count(),1);
     if(kind==='live'){assert.equal(await free.evaluate(e=>e.open),false);const summary=free.locator('summary');assert((await summary.textContent()).includes('별도 유료 가치로 보지 않음'));await summary.focus();await page.keyboard.press('Enter');assert(await free.evaluate(e=>e.open));await inspect(free.locator('p'));await summary.focus();await page.keyboard.press('Space');assert.equal(await free.evaluate(e=>e.open),false);}
     else {await page.emulateMedia({media:'print'});assert(await card.isVisible());assert(await free.isVisible());await page.emulateMedia({media:'screen'});}
    }else if(f.name==='work62'){
     const href=kind==='live'?'#topic-career-'+f.locate.related.topicIndex:'#part-'+(f.locate.related.chapterIndex+1)+'-topic-'+(f.locate.related.topicIndex+1);
     assert.equal(await page.locator(href).count(),1);const link=page.locator('a[href="'+href+'"]').filter({hasText:'고민에 대한 자세한 풀이'});assert.equal(await link.count(),1);await inspect(link);await link.click();assert.equal(await page.evaluate(()=>location.hash),href);
    }
    if(!f.v&&f.name!=='work62')assert.equal(await page.getByText('고민에 대한 자세한 풀이',{exact:true}).count(),0);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));count++;
   }
  }finally{await ctx.close();}
 }}finally{await browser.close();}
 console.log(JSON.stringify({browserVerified:true,widths:[320,390],screenRenderings:count,current:2,archive:2,genuineGrowth:1,provider:0,merchant:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
