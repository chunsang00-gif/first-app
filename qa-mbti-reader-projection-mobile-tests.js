'use strict';
// Actual normal decoder output -> normal browser renderer and buyer-readable export.
// Synthetic report shell, mock validator solely to exercise presentation, no payment or provider.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_MBTI_PROJECTION_OFFLINE_REQUIRED');
let providerCalls=0;global.fetch=async()=>{providerCalls++;throw Error('No external fetch');};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const source=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'].map(read);
const fixture=require('./report-mbti-reader-projection-fixture').buildAll();
function shell(f){
 return {meta:{...f.report.meta,name:'가상 검수 독자',mbti:f.input.mbti||'모름'},sections:structuredClone(f.report.sections),cover:{headline:'성격 유형 풀이 화면 검수',description:'실제 정상 해독 문단의 표시 검수',keywords:[],highlights:[]},finalJudgment:{headline:'검수용 종합',body:['검수용 가상 화면입니다.']}};
}
function stubs(win=window){
 win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};
 win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};
 // Actual MBTI chapter decoded by normal wire; not full validated report.
 win.REPORT_VALIDATOR={validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract'})};
 win.REPORT_SHARE={mount(){},mountFull(){}};
}
function vmOutput(report,enabled=true){
 const win={addEventListener(){}};stubs(win);
 const sandbox={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:fn=>fn()};
 for(const js of source)vm.runInNewContext(enabled?js:js.replace("function mbtiReaderProjections(section,report){","function mbtiReaderProjections(section,report){return [];"),sandbox);
 const exp=win.REPORT_READER_EXPORT;
 if(!enabled)exp.mbtiReaderProjections=()=>[];
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 assert.equal(win.REPORT_RENDERER.render(report,target).pass,true);
 return {renderer:target.innerHTML,offline:exp.build(report)};
}
const nativeCopy={
 "S": [
  "입력하신 {type}에서 S는 새 정보를 접할 때 구체적인 사실과 직접 경험부터 살피는 쪽을 뜻합니다.",
  "어떤 장소의 안내문에 주소와 문 여는 시간은 나와 있는데 휴무일은 빠져 있다고 해봅시다. 적혀 있는 주소와 시간부터 확인하고, 휴무일은 방문 전에 따로 알아볼 수 있습니다. 전에 비슷한 장소가 문을 열었다고 해서 이번 장소도 같은 요일에 영업한다고 볼 수는 없습니다.",
  "이 설명만으로 실제 기억력이 얼마나 좋은지, 정보를 얼마나 정확하게 판단하는지는 알 수 없습니다."
 ],
 "N": [
  "입력하신 {type}에서 N은 새 정보를 읽을 때 서로 다른 자료가 어떻게 연결되는지, 어떤 해석이 가능한지부터 생각하는 쪽을 뜻합니다.",
  "처음 가는 장소의 안내문에 건물 이름과 버스 정류장 정보가 따로 나와 있다고 해봅시다. 두 정보를 연결해 보면 몇 가지 길을 떠올릴 수 있습니다. 하지만 실제로 그 길을 이용하려면 지도에서 걸어갈 수 있는 길이 있는지, 지금 열려 있는 출입구가 어디인지 따로 확인해야 합니다. 길을 떠올리는 것과 실제로 갈 수 있는지는 별개의 문제입니다.",
  "입력하신 유형만으로 실제로 길을 얼마나 잘 찾는지, 정보를 얼마나 정확하게 판단하는지는 알 수 없습니다."
 ],
 "T": [
  "입력하신 {type}에서 T는 판단할 때 앞뒤가 맞는지, 같은 원칙을 적용할 수 있는지부터 살피는 쪽을 뜻합니다.",
  "모임에서 두 사람의 제안서를 받아 하나를 고른다고 해봅시다. 제출된 자료를 살펴보고 두 제안이 모두 충족해야 할 조건을 먼저 정할 수 있습니다. 한쪽에만 예외를 두려면 다른 쪽에도 그 예외를 적용할 수 있는지 따져 봐야 합니다. 다만 자료가 충분하지 않다면 같은 기준을 적용해도 어느 제안이 더 적합한지는 아직 알 수 없습니다.",
  "이 유형만으로 다른 사람보다 판단을 더 잘하는지, 공감 능력이나 지능이 어느 정도인지는 알 수 없습니다."
 ],
 "F": [
  "입력하신 {type}에서 F는 결정을 내릴 때 중요하게 여기는 가치와 그 결정이 사람들에게 어떤 영향을 줄지부터 살피는 쪽을 뜻합니다.",
  "모임 공지를 종이로 할지 화면으로 보여 줄지 고른다고 해봅시다. 화면의 작은 글씨를 읽기 어려운 사람이 있을 수 있고, 반대로 종이 안내를 받기 어려운 사람도 있을 수 있습니다. 누구도 중요한 안내를 놓치지 않는 것이 중요하다면, 각각의 방식이 참여자에게 어떤 영향을 주는지 비교해 볼 수 있습니다.",
  "입력하신 유형만으로 실제로 얼마나 친절한지, 공감을 얼마나 잘하는지, 논리적으로 얼마나 잘 판단하는지는 알 수 없습니다."
 ],
 "I": [
  "입력하신 {type}에서 I는 다른 사람과 의견을 나누기 전에 혼자 생각을 정리하는 과정이 더 편안하다는 선호를 뜻합니다.",
  "친구들과 함께 읽은 책에 대해 이야기한다고 해봅시다. 모임 전에 인상 깊었던 부분과 궁금한 점을 짧게 적어 두면 대화를 시작하기가 한결 수월할 수 있습니다. 그렇다고 모든 답을 혼자 정해 갈 필요는 없습니다. 대화에서 생각이 달라지거나 새로운 질문이 생길 수도 있으니까요.",
  "어떤 방식이 더 편안한지에 관한 입력이며, 친구가 많거나 적다는 뜻은 아닙니다."
],
 "E": [
  "입력하신 {type}에서 E는 다른 사람과 이야기하거나 활동을 함께하면서 생각을 정리하는 쪽을 선호한다는 뜻입니다.",
  "친구들과 같은 책을 읽고 모인다고 해봅시다. 처음부터 의견을 완성해 가기보다 서로 인상 깊었던 부분을 이야기하는 중에 궁금한 점이나 다른 해석을 발견할 수 있습니다. 하지만 대화에서 떠오른 생각을 모두 결론으로 삼기보다 필요한 내용은 책을 다시 읽으며 확인할 수 있습니다.",
  "이 설명은 대화를 시작하는 방식의 차이를 다룹니다. 실제 말수나 사람을 사귀는 능력에 대한 평가는 아닙니다."
],
 "J": [
  "입력하신 {type}에서 J는 결정할 일을 미리 정리하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했는데 전시 장소는 아직 공지되지 않았다고 해봅시다. 예매 마감과 만날 시간을 먼저 정해 두면 당일 서두르지 않을 수 있습니다. 장소나 이동 시간을 모르는 상태에서 모든 일정을 확정하면 다시 계획을 세워야 하므로, 확정 가능한 것과 남겨 둘 것을 나눠 놓는 방법도 있습니다.",
  "계획을 먼저 세우려는 선호를 설명한 것이며, 성실함이나 실제 마감 준수 여부와는 별개입니다."
],
 "P": [
  "입력하신 {type}에서 P는 새 정보가 들어올 때 계획을 바꿀 수 있도록 결정의 여지를 남겨 두는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했지만 아직 장소가 확정되지 않았다고 해봅시다. 이동 순서를 미리 확정하지 않으면 장소 공지에 맞춰 일정을 조정하기 쉽습니다. 다만 예매 마감처럼 기다리면 선택 자체가 사라지는 일은 먼저 정해야 합니다. 바꿀 수 있는 일정과 결정해야 할 시점을 나누는 것이 도움이 됩니다.",
  "일정을 정하는 방식에 관한 선호이며, 일을 미루거나 마감을 어긴다는 뜻은 아닙니다."
]
};
const expectedFor=(type,topic)=>{
 const code=type[{energy:0,information:1,judgment:2,planning:3}[topic]];
 return nativeCopy[code].map(p=>p.replaceAll('{type}',type));
};
const fixtures=fixture.map(f=>{
 const report=shell(f),raw=JSON.stringify(report),actual=vmOutput(report),baseline=vmOutput(report,false);
 const section=report.sections[0],n=section.body.length,expected={};
 assert.equal(section.id,'mbti_contradiction');
 assert.equal(JSON.stringify(report),raw,'raw report must not mutate');
 for(let j=0;j<n;j++){
  const topic=section.bodyTopics[j];
  if(['information','judgment','energy','planning'].includes(topic)){
   expected[j]=expectedFor(f.type,topic);
   assert(baseline.renderer.includes(section.body[j])&&baseline.offline.includes(section.body[j]));
   if(['information','judgment'].includes(topic))assert(!actual.renderer.includes(section.body[j])&&!actual.offline.includes(section.body[j]));
   else assert.equal(section.body[j],expected[j].join(' '),'native normal body mismatch');
   for(const p of expected[j])assert(actual.renderer.includes(p)&&actual.offline.includes(p),f.id+' missing independent literal');
   const formatted='<strong>'+section.bodyLabels[j]+'</strong><br><br>'+expected[j].join('<br><br>');
   assert(actual.renderer.includes(formatted)&&actual.offline.includes(formatted),f.id+' exact groups and title');
  }else{
   assert(actual.renderer.includes(section.body[j]));assert(actual.offline.includes(section.body[j]));
  }
 }
 assert.equal(Object.keys(expected).length,4);
 assert(actual.renderer.includes(section.keyJudgment)&&actual.offline.includes(section.keyJudgment));
 assert(actual.renderer.includes('1개 장 · 세부 풀이 '+n+'개'));
 assert.match(actual.offline,/Content-Security-Policy/);
 assert.doesNotMatch(actual.offline,/<script\b/i);
 assert.doesNotMatch(actual.renderer,/person\.mbti|sourceProofSha256/);
 assert.doesNotMatch(actual.offline,/person\.mbti|sourceProofSha256/);
 return {id:f.id,report,n,expected,actual,baseline};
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
  console.log(JSON.stringify({status:'fixture-only',actualNormalDecodedFixtures:fixtures.length,projections:fixtures.length*4,browserVerified:false,providerCalls,storageAccesses:0,xss:'escaped'}));return;
 }
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});
 if(version.error||version.status!==0)throw Error('QA_MBTI_PROJECTION_BROWSER_UNAVAILABLE');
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
    const section=page.locator('#detail-mbti_contradiction');
    assert.equal(await section.locator('.copy-block').count(),f.n);
    const normalize=s=>s.replace(/\s+/g,' ').trim();
    async function inspect(topic,bodyText,heading){
     await topic.scrollIntoViewIfNeeded();await topic.waitFor({state:'visible'});
     assert(await topic.isVisible());
     const text=await topic.innerText();
     assert(normalize(text).includes(normalize(bodyText)),f.id+' body absent');
     if(heading){
      const p=topic.locator('p');
      assert.equal(await p.locator('strong').count(),1);
      assert.equal(await p.locator('br').count(),6);
      assert.equal(await p.locator('strong').textContent(),heading);
     }
     const metrics=await topic.evaluate(el=>{const p=el.querySelector('p'),r=p.getBoundingClientRect(),style=getComputedStyle(p);return {width:r.width,left:r.left,right:r.right,font:parseFloat(style.fontSize),line:parseFloat(style.lineHeight),lines:Math.round(r.height/parseFloat(style.lineHeight)),scroll:el.scrollWidth,client:el.clientWidth};});
     assert(metrics.font>=14&&metrics.line>=metrics.font*1.5,JSON.stringify(metrics));
     assert(metrics.width>0&&metrics.left>=0&&metrics.right<=width+1&&metrics.scroll<=metrics.client+1,JSON.stringify(metrics));
     assert(metrics.lines>0&&metrics.lines<=30,JSON.stringify(metrics));return metrics.lines;
    }
    let normalLines=0,offlineLines=0;
    for(let j=0;j<f.n;j++){
     const body=f.expected[j]?f.expected[j].join(' '):f.report.sections[0].body[j];
     normalLines=Math.max(normalLines,await inspect(page.locator('#topic-mbti_contradiction-'+j),body,f.expected[j]?f.report.sections[0].bodyLabels[j]:null));
    }
    assert((await section.innerText()).includes(f.report.sections[0].keyJudgment));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    // Verify escaped payload in normal browser DOM before loading export CSP.
    if(f.id===fixtures[0].id){
     const poison=await page.evaluate(report=>{
      window.REPORT_RENDERER.render(report,document.querySelector('#report'));
      return {pwned:!!window.__qaPwned,escaped:document.querySelector('#report').textContent.includes('<img'),html:window.REPORT_READER_EXPORT.build(report)};
     },poisoned);
     assert.equal(poison.pwned,false);assert.equal(poison.escaped,true);
     assert.equal(await page.locator('#report img[src^="https://invalid.example"]').count(),0);
     assert(!/<script\b/i.test(poison.html));
    }
    await page.setContent(result.html);
    assert.equal(await page.locator('article#part-1 section.topic').count(),f.n);
    for(let j=0;j<f.n;j++){
     const body=f.expected[j]?f.expected[j].join(' '):f.report.sections[0].body[j];
     offlineLines=Math.max(offlineLines,await inspect(page.locator('#part-1-topic-'+(j+1)),body,f.expected[j]?f.report.sections[0].bodyLabels[j]:null));
    }
    assert((await page.locator('#part-1').innerText()).includes(f.report.sections[0].keyJudgment));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    assert.equal(externalRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);
    measures.push({id:f.id,width,topics:f.n,projected:4,normalLines,offlineLines});
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 assert.equal(providerCalls,0);
 console.log(JSON.stringify({status:'pass',actualNormalDecodedFixtures:fixtures.length,browserVerified:true,measures,providerCalls:0,externalRequests:0,storageAccesses:0,pageErrors:0,xss:'escaped'}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
