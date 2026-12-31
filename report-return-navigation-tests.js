'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const files=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
function render(r){
 const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()};
 for(const file of files)vm.runInNewContext(read(file),ctx,{filename:file});
 const raw=JSON.stringify(r),gate=win.REPORT_RENDERER.render(r,target);A.equal(JSON.stringify(r),raw);
 return {gate,live:target.innerHTML,saved:gate.structuralPass?win.REPORT_READER_EXPORT.build(r):null,r};
}
const count=(s,part)=>s.split(part).length-1;
function check(f){
 const r=f.r;A(f.gate.pass);
 const n=r.sections.length,hasFinal=!!r.finalJudgment;
 for(const [html,id,live] of [[f.live,'report-reader-contents',true],[f.saved,'report-saved-contents',false]]){
  A.equal(count(html,'href="#'+id+'"'),n+(hasFinal?1:0),'reader has no reliable return from each delivered chapter/summary');
  A.equal(count(html,'id="'+id+'"'),1,'return destination must exist once');
  A(html.includes('id="'+id+'" tabindex="-1"'),'destination must accept fragment focus without extra tab stop');
  const nav=live?html.split('<nav class="report-contents"')[1]?.split('</nav>')[0]:html.split('<nav aria-label="실제 작성된 장 목록">')[1]?.split('</nav>')[0];
  A(nav);A.equal(count(nav,'<li>'),live?n:n+1,'return links are not numbered delivered chapters');
  A.equal(count(nav,'href="#'+id+'"'),0,'do not duplicate return links within contents');
  const wrapper=live?'<div class="report-return-nav" data-share-exclude>':'<div class="report-return-nav">';
  A.equal(count(html,wrapper),n+1);
  if(live)A.equal(count(html,'class="report-return-nav" data-share-exclude'),n+1,'return navigation must be excluded from share images');
  else A(html.includes('@media print{.report-return-nav{display:none!important}}'),'navigation is not printed prose');
  A(html.includes('총평'));A(html.includes(live?'href="#report-final-summary"':'href="#final"'));
 }
}
async function browser(fixtures){
 const chrome=process.env.CHROME_PATH||'/tmp/chromium';
 if(spawnSync(chrome,['--version']).status!==0)throw Error('BROWSER_UNAVAILABLE');
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');
 let views=0,returns=0;
 try{for(const width of [320,390])for(const f of fixtures){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});try{
 await ctx.route('**/*',r=>r.abort());const page=await ctx.newPage();
 for(const [kind,html] of [['live',f.live],['saved',f.saved]]){
 const live=kind==='live',id=live?'report-reader-contents':'report-saved-contents',last=f.r.sections.at(-1),target=live?'#detail-'+last.id:'#part-'+f.r.sections.length,final=live?'#report-final-summary':'#final';
 await page.setContent(live?'<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><main class="screen active report-ready" data-step="3">'+html+'</main>':html);
 const toc=page.locator('#'+id),nav=live?page.locator('.report-contents'):page.locator('nav[aria-label="실제 작성된 장 목록"]');
 const inspect=async(link)=>{A.equal(await link.count(),1);await link.scrollIntoViewIfNeeded();await link.waitFor({state:'visible'});const m=await link.evaluate(e=>{const b=e.getBoundingClientRect();return {l:b.left,r:b.right,h:b.height,w:b.width,s:e.scrollWidth,c:e.clientWidth,inner:innerWidth};});A(m.l>=-1&&m.r<=m.inner+1&&m.h>=44&&m.w>0&&m.s<=m.c+1,JSON.stringify(m));};
 for(const to of [target,final]){
 const jump=nav.locator('a[href="'+to+'"]');A.equal(await jump.count(),1);await jump.click();A.equal(await page.evaluate(()=>location.hash),to);
 await page.waitForFunction(sel=>{const e=document.querySelector(sel);if(!e)return false;const b=e.getBoundingClientRect();return b.top<innerHeight&&b.bottom>0},to);
 const back=page.locator(to+' + .report-return-nav a[href="#'+id+'"]');await inspect(back);
 if(to===final){await back.focus();await page.keyboard.press('Enter');}else await back.tap();
 A.equal(await page.evaluate(()=>location.hash),'#'+id);
 await page.waitForFunction(id=>{const e=document.getElementById(id);if(!e)return false;const b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight},id);
 A(await toc.isVisible());A(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));returns++;
 }
 if(!live){await page.emulateMedia({media:'print'});for(const link of await page.locator('.report-return-nav').all())A.equal(await link.isVisible(),false);A(await page.getByText('총평',{exact:true}).first().isVisible());await page.emulateMedia({media:'screen'});}
 views++;
 }
 }finally{await ctx.close();}
 }}finally{await browser.close();}
 console.log(JSON.stringify({browserVerified:true,widths:[320,390],views,returns,provider:0,merchant:0}));
}
(async()=>{
 const g=require('./qa-authored-generic-learning-full-rehearsal'),w=require('./qa-authored-work62-full-rehearsal'),m=require('./qa-authored-money90-full-rehearsal');
 const cases=[await g.rehearse('1964-09-15','02:20'),await g.rehearse('1976-02-15','14:20','reverse-generic'),await w.rehearse(),await m.rehearse()];const fixtures=[];
 for(const x of cases){A.equal(x.actualProviderCalls??x.actualModelCalls,0);A.equal(x.merchantCalls??0,0);const f=render(x.result.report);check(f);fixtures.push(f);}
 let archive=0,negative=0;
 for(const r of [...require('./qa-career-decade-legacy-old9.json'),require('./qa-reverse-work62-legacy-1800.json')]){check(render(r));archive++;}
 for(const change of [r=>delete r.finalJudgment,r=>r.meta.deliveryContract.actualTopicCount++,r=>r.sections[0].body=[]]){const r=structuredClone(fixtures[0].r);change(r);const f=render(r);A(!f.gate.pass);A(!f.live.includes('report-return-nav'));negative++;}
 console.log(JSON.stringify({actual:fixtures.length,archive,negative,rawImmutable:true,provider:0,merchant:0,browserVerified:false}));
 if(process.argv.includes('--browser'))await browser(fixtures);
})().catch(e=>{console.error(e.stack);process.exitCode=1});
