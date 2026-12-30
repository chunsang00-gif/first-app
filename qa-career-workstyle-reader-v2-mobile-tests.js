'use strict';
// Actual test-only workstyle compiler/strict decoder -> normal browser renderer and reader export.
// Synthetic report shell, mock validator solely to exercise presentation, no payment or provider.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_CAREER_WORKSTYLE_V2_OFFLINE_REQUIRED');
let providerCalls=0;global.fetch=async()=>{providerCalls++;throw Error('No external fetch');};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const source=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'].map(read);
const fixture=require('./report-career-workstyle-reader-v2-tests').representatives();
function shell(f){
 return {meta:{...f.report.meta,name:'가상 검수 독자',mbti:f.input.mbti||'모름'},sections:structuredClone(f.report.sections),cover:{headline:'일하는 방식 화면 검수',description:'검증용 새 작성 방식, 판매용이 아닙니다.',keywords:[],highlights:[]},finalJudgment:{headline:'검수용 종합',body:['검수용 가상 화면입니다.']}};
}
function stubs(win=window){
 win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};
 win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};
 // Actual career chapter decoded by normal wire; not full validated report.
 win.REPORT_VALIDATOR={validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract'})};
 win.REPORT_SHARE={mount(){},mountFull(){}};
}
function vmOutput(report){
 const win={addEventListener(){}};stubs(win);
 const sandbox={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:fn=>fn()};
 for(const js of source)vm.runInNewContext(js,sandbox);
 const exp=win.REPORT_READER_EXPORT;
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 assert.equal(win.REPORT_RENDERER.render(report,target).pass,true);
 return {renderer:target.innerHTML,offline:exp.build(report)};
}
const fixtures=fixture.map(f=>{
 const report=shell(f),raw=JSON.stringify(report),actual=vmOutput(report);
 const section=report.sections.find(s=>s.id==='career'),i=section.bodyTopics.indexOf('workstyle'),n=section.body.length;
 assert.equal(report.sections.length,1);
 assert(i>=0,f.id+' missing validated candidate');
 assert.equal(JSON.stringify(report),raw,'raw report must not mutate');
 assert.equal(section.body[i],f.proof.text);
 assert.equal(section.bodyLabels[i],f.proof.label);
 const groups=section.body[i].split('\n\n');
 assert.equal(groups.length,3,'three native groups required');
 assert(groups.every(g=>g.length>0&&g.length<=260),'paragraph group too long');
 assert(actual.renderer.includes(section.keyJudgment)&&actual.offline.includes(section.keyJudgment));
 for(let j=0;j<n;j++){
  assert(actual.renderer.includes(section.body[j]),f.id+' missing normal topic '+j);
  assert(actual.offline.includes(section.body[j]),f.id+' missing export topic '+j);
 }
 assert(actual.renderer.includes('1개 장 · 세부 풀이 '+n+'개'));
 assert.match(actual.offline,/Content-Security-Policy/);
 assert.doesNotMatch(actual.offline,/<script\b/i);
 assert.doesNotMatch(actual.renderer,/facts\.targetYearBranchContext|natal\.|sourceProofSha256/);
 assert.doesNotMatch(actual.offline,/facts\.targetYearBranchContext|natal\.|sourceProofSha256/);
 return {id:f.id,report,i,n,actual};
});
assert.equal(fixtures.length,4);
assert.equal(new Set(fixtures.map(f=>f.report.sections[0].body[f.i])).size,4);
const poisoned=structuredClone(fixtures[0].report),payload='<img src="https://invalid.example/x" onerror="window.__qaPwned=1"><script>window.__qaPwned=1</script>';
poisoned.sections[0].body[0]=payload;
const unsafe=vmOutput(poisoned);
for(const text of [unsafe.renderer,unsafe.offline]){
 assert.match(text,/&lt;img/);assert.match(text,/&lt;script/);assert.doesNotMatch(text,/<img src="https:\/\/invalid\.example|<script\b/i);
}
async function run(){
 assert.equal(providerCalls,0);
 if(process.argv.includes('--fixture-only')){
  console.log(JSON.stringify({status:'fixture-only',actualNormalDecodedFixtures:fixtures.length,workstyleCandidates:fixtures.length,groupLengths:fixtures.map(f=>({id:f.id,lengths:f.report.sections[0].body[f.i].split('\n\n').map(g=>g.length)})),browserVerified:false,providerCalls,storageAccesses:0,xss:'escaped'}));return;
 }
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});
 if(version.error||version.status!==0)throw Error('QA_CAREER_WORKSTYLE_V2_BROWSER_UNAVAILABLE');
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
    const section=page.locator('#detail-career');
    assert.equal(await section.locator('.copy-block').count(),f.n);
    const expected=f.report.sections[0].body[f.i];
    const normalize=s=>s.replace(/\s+/g,' ').trim();
    async function inspect(topic,bodyText,space){
     assert(await topic.isVisible());
     const text=await topic.innerText();
     assert(normalize(text).includes(normalize(bodyText)),f.id+' body absent');
     const metrics=await topic.evaluate(el=>{const p=el.querySelector('p'),r=p.getBoundingClientRect(),style=getComputedStyle(p);return {width:r.width,left:r.left,right:r.right,font:parseFloat(style.fontSize),line:parseFloat(style.lineHeight),whiteSpace:style.whiteSpace,lines:Math.round(r.height/parseFloat(style.lineHeight)),scroll:el.scrollWidth,client:el.clientWidth};});
     assert(metrics.font>=14&&metrics.line>=metrics.font*1.5,JSON.stringify(metrics));
     if(bodyText.includes('\n\n')){
      assert.equal(metrics.whiteSpace,space,'paragraph spacing must be visible');
      assert.equal(await topic.locator('p').textContent(),bodyText,'raw paragraph lost');
      assert.equal((await topic.locator('p').innerText()).trim(),bodyText.trim(),'visible paragraph breaks lost');
      const groups=bodyText.split('\n\n'); assert(groups.every(g=>g.length>0&&g.length<=260),'paragraph group too long');
     }
     assert(metrics.width>0&&metrics.left>=0&&metrics.right<=width+1&&metrics.scroll<=metrics.client+1,JSON.stringify(metrics));
     assert(metrics.lines>0&&metrics.lines<=30,JSON.stringify(metrics));return metrics.lines;
    }
    let normalLines=0,offlineLines=0;
    for(let j=0;j<f.n;j++){
     const body=j===f.i?expected:f.report.sections[0].body[j];
     normalLines=Math.max(normalLines,await inspect(page.locator('#topic-career-'+j),body,'pre-line'));
    }
    assert((await section.innerText()).includes(f.report.sections[0].keyJudgment));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await page.setContent(result.html);
    assert.equal(await page.locator('article#part-1 section.topic').count(),f.n);
    for(let j=0;j<f.n;j++){
     const body=j===f.i?expected:f.report.sections[0].body[j];
     offlineLines=Math.max(offlineLines,await inspect(page.locator('#part-1-topic-'+(j+1)),body,'pre-wrap'));
    }
    assert((await page.locator('#part-1').innerText()).includes(f.report.sections[0].keyJudgment));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    assert.equal(externalRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);
    measures.push({id:f.id,width,topics:f.n,workstyleCandidate:true,normalLines,offlineLines});
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 assert.equal(providerCalls,0);
 console.log(JSON.stringify({status:'pass',actualNormalDecodedFixtures:fixtures.length,browserVerified:true,measures,providerCalls:0,externalRequests:0,storageAccesses:0,pageErrors:0,xss:'escaped'}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
