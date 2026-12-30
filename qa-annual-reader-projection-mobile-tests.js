'use strict';
// Actual normal decoder output -> normal browser renderer and buyer-readable export.
// Synthetic report shell, mock validator solely to exercise presentation, no payment or provider.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_ANNUAL_PROJECTION_OFFLINE_REQUIRED');
let providerCalls=0;global.fetch=async()=>{providerCalls++;throw Error('No external fetch');};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const source=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'].map(read);
const fixture=require('./report-annual-reader-projection-fixture').build();
function shell(f){
 return {meta:{...f.report.meta,name:'가상 검수 독자',mbti:f.input.mbti||'모름'},sections:structuredClone(f.report.sections),cover:{headline:'2027년 풀이 화면 검수',description:'실제 정상 해독 문단의 표시 검수',keywords:[],highlights:[]},finalJudgment:{headline:'검수용 종합',body:['검수용 가상 화면입니다.']}};
}
function stubs(win=window){
 win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};
 win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};
 // Actual annual chapter decoded by normal wire; not full validated report.
 win.REPORT_VALIDATOR={validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract'})};
 win.REPORT_SHARE={mount(){},mountFull(){}};
}
function vmOutput(report,enabled=true){
 const win={addEventListener(){}};stubs(win);
 const sandbox={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:fn=>fn()};
 for(const js of source)vm.runInNewContext(enabled?js:js.replace("function annualDayReaderProjection(section,report){","function annualDayReaderProjection(section,report){return null;"),sandbox);
 const exp=win.REPORT_READER_EXPORT,projection=exp.annualDayReaderProjection(report.sections[0],report);
 if(!enabled)exp.annualDayReaderProjection=()=>null;
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 assert.equal(win.REPORT_RENDERER.render(report,target).pass,true);
 return {projection,renderer:target.innerHTML,offline:exp.build(report)};
}
const fixtures=fixture.map(f=>{
 const report=shell(f),raw=JSON.stringify(report),actual=vmOutput(report),baseline=vmOutput(report,false);
 const section=report.sections[0],i=section.bodyTopics.indexOf('impact'),n=section.body.length;
 assert.equal(JSON.stringify(report),raw,'raw report must not mutate');
 if(i<0){
  assert.equal(actual.projection,null);assert.equal(actual.renderer,baseline.renderer);assert.equal(actual.offline,baseline.offline);
 }else{
  assert(actual.projection&&actual.projection.index===i,f.id+' requires exact projection');
  assert.notEqual(actual.projection.text,section.body[i]);
  assert(actual.renderer.includes(actual.projection.label)&&actual.offline.includes(actual.projection.label));
  assert(!actual.renderer.includes(section.body[i])&&!actual.offline.includes(section.body[i]));
  assert(baseline.renderer.includes(section.body[i])&&baseline.offline.includes(section.body[i]));
 }
 assert(actual.renderer.includes(section.keyJudgment)&&actual.offline.includes(section.keyJudgment));
 for(let j=0;j<n;j++)if(j!==i){assert(actual.renderer.includes(section.body[j]));assert(actual.offline.includes(section.body[j]));}
 assert(actual.renderer.includes('1개 장 · 세부 풀이 '+n+'개'));
 assert.match(actual.offline,/Content-Security-Policy/);
 assert.doesNotMatch(actual.offline,/<script\b/i);
 assert.doesNotMatch(actual.renderer,/facts\.targetYearBranchContext|natal\.|sourceProofSha256/);
 assert.doesNotMatch(actual.offline,/facts\.targetYearBranchContext|natal\.|sourceProofSha256/);
 return {id:f.id,report,i,n,actual,baseline};
});
const poisoned=structuredClone(fixtures[0].report),payload='<img src="https://invalid.example/x" onerror="window.__qaPwned=1"><script>window.__qaPwned=1</script>';
poisoned.sections[0].body[0]=payload;
const unsafe=vmOutput(poisoned);
for(const text of [unsafe.renderer,unsafe.offline]){
 assert.match(text,/&lt;img/);assert.match(text,/&lt;script/);assert.doesNotMatch(text,/<img src="https:\/\/invalid\.example|<script\b/i);
}
async function run(){
 assert.equal(providerCalls,0);
 if(process.argv.includes('--fixture-only')){
  console.log(JSON.stringify({status:'fixture-only',actualNormalDecodedFixtures:fixtures.length,projections:fixtures.filter(f=>f.i>=0).length,browserVerified:false,providerCalls,storageAccesses:0,xss:'escaped'}));return;
 }
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});
 if(version.error||version.status!==0)throw Error('QA_ANNUAL_PROJECTION_BROWSER_UNAVAILABLE');
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');
 const measures=[];
 try{
  for(const width of [320,390])for(const f of fixtures){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
   let externalRequests=0,storageAccesses=0,pageErrors=0;
   try{
    await context.route('**/*',async r=>{externalRequests++;await r.abort();});
    await context.exposeBinding('__qaStorageAccess',()=>storageAccesses++);
    const page=await context.newPage();page.on('pageerror',()=>pageErrors++);
    await page.goto('about:blank');
    await page.setContent('<!doctype html><html lang="ko"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body><main class="app"><section class="screen active"><div id="report"></div></section></main></body></html>');
    await page.evaluate(stubs,undefined);
    await page.evaluate(()=>{for(const name of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorageAccess();throw Error('Storage forbidden')}})});
    for(const js of source)await page.addScriptTag({content:js});
    const result=await page.evaluate(report=>{
     const raw=JSON.stringify(report);
     const gate=window.REPORT_RENDERER.render(report,document.querySelector('#report'));
     return {pass:gate.pass,rawUnchanged:raw===JSON.stringify(report),html:window.REPORT_READER_EXPORT.build(report)};
    },f.report);
    assert(result.pass&&result.rawUnchanged);assert.equal(result.html,f.actual.offline);
    const section=page.locator('#detail-year_2027');
    assert.equal(await section.locator('.copy-block').count(),f.n);
    const expected=f.i>=0?f.actual.projection.text:null;
    const normalize=s=>s.replace(/\s+/g,' ').trim();
    async function inspect(topic,bodyText){
     assert(await topic.isVisible());
     const text=await topic.innerText();
     assert(normalize(text).includes(normalize(bodyText)),f.id+' body absent');
     const metrics=await topic.evaluate(el=>{const p=el.querySelector('p'),r=p.getBoundingClientRect(),style=getComputedStyle(p);return {width:r.width,left:r.left,right:r.right,font:parseFloat(style.fontSize),line:parseFloat(style.lineHeight),lines:Math.round(r.height/parseFloat(style.lineHeight)),scroll:el.scrollWidth,client:el.clientWidth};});
     assert(metrics.font>=14&&metrics.line>=metrics.font*1.5,JSON.stringify(metrics));
     assert(metrics.width>0&&metrics.left>=0&&metrics.right<=width+1&&metrics.scroll<=metrics.client+1,JSON.stringify(metrics));
     assert(metrics.lines>0&&metrics.lines<=30,JSON.stringify(metrics));return metrics.lines;
    }
    let normalLines=0,offlineLines=0;
    for(let j=0;j<f.n;j++){
     const body=j===f.i?expected:f.report.sections[0].body[j];
     normalLines=Math.max(normalLines,await inspect(page.locator('#topic-year_2027-'+j),body));
    }
    assert((await section.innerText()).includes(f.report.sections[0].keyJudgment));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await page.setContent(result.html);
    assert.equal(await page.locator('article#part-1 section.topic').count(),f.n);
    for(let j=0;j<f.n;j++){
     const body=j===f.i?expected:f.report.sections[0].body[j];
     offlineLines=Math.max(offlineLines,await inspect(page.locator('#part-1-topic-'+(j+1)),body));
    }
    assert((await page.locator('#part-1').innerText()).includes(f.report.sections[0].keyJudgment));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    assert.equal(externalRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);
    measures.push({id:f.id,width,topics:f.n,projected:f.i>=0,normalLines,offlineLines});
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 assert.equal(providerCalls,0);
 console.log(JSON.stringify({status:'pass',actualNormalDecodedFixtures:fixtures.length,browserVerified:true,measures,providerCalls:0,externalRequests:0,storageAccesses:0,pageErrors:0,xss:'escaped'}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
