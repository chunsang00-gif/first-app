'use strict';
/* Ordinary no-marker fixed reader normal full generation.
 * Real reader/export and genuine delivery validator, legacy control vs normal candidate.
 * No provider-generated material, persistent job or sale. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_NATIVE_FIXED_V2_OFFLINE_REQUIRED');
let deniedFetches=0;
global.fetch=()=>{deniedFetches++;throw Error('QA_NATIVE_FIXED_NETWORK_DENIED')};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// Earlier approved promise reader changes exactly these two sentences and
// the displayed watchout, while the raw source proof and topic heading stay.
const oldPromise='새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.';
const revisedPromise='새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있습니다. 다만 먼저 빌린 책을 일요일까지 돌려주기로 한 약속은 그대로입니다. 반환 약속 자체를 바꾸고 싶다면 다시 합의해야 합니다.';
const oldWatchout='함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.';
const revisedWatchout='책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.';
const source=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js'].map(read);

function stubs(win=window){
 win.CHARACTER_ASSETS={badge:()=>'',hero:()=>'',detail:()=>''};
 win.LIVE_REPORT_UI={input:()=>({mbti:'ISFP'})};
 win.REPORT_SHARE={mount(){},mountFull(){}};
}
function vmOutput(report,standalone=false){
 const win={addEventListener(){}};stubs(win);
 const sandbox={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const js of source)vm.runInNewContext(js,sandbox);
 if(standalone)win.REPORT_VALIDATOR={validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract',customerSaleApproved:false})};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const before=JSON.stringify(report),gate=win.REPORT_RENDERER.render(report,target),html=win.REPORT_READER_EXPORT.build(report);
 assert.equal(JSON.stringify(report),before);
 const expectations={};
 const exp=win.REPORT_READER_EXPORT;
 const promise=exp.relationshipPromiseProjection(report.sections.find(s=>s.id==='relationship'),report,gate);
 const promiseSummary=exp.promiseSummaryProjection(report,gate);
 const visibleFinal=promiseSummary?{...report.finalJudgment,watchouts:[revisedWatchout]}:report.finalJudgment;
 if(promiseSummary){assert.deepEqual(report.finalJudgment.watchouts,[oldWatchout]);assert.equal(JSON.stringify(promiseSummary),JSON.stringify(visibleFinal));}
 const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const assertParagraph=(markup,id,expected,heading)=>{
  const offset=markup.indexOf('id="'+id+'"');
  assert(offset>=0,id+' missing from HTML');
  // Every generated topic uses a single reader paragraph. Bound extraction
  // to that first <p> before the next topic, not a global string match.
  const tail=markup.slice(offset+('id="'+id+'"').length),next=tail.search(/id="(?:topic-|part-\d+-topic-)/);
  const match=(next<0?tail:tail.slice(0,next)).match(/^[\s\S]*?<p>([\s\S]*?)<\/p>/);
  assert(match,id+' missing paragraph');
  assert.equal(match[1],expected,id+' exact paragraph markup differs');
  const beforeP=tail.slice(0,tail.indexOf('<p>'));
  const headings=[...beforeP.matchAll(/<h3(?:\s[^>]*)?>([\s\S]*?)<\/h3>/g)].map(x=>x[1]);
  assert.deepEqual(headings,heading?[escapeHtml(heading)]:[],id+' heading missing/duplicated');
 };
 for(const [sectionIndex,section] of report.sections.entries()){
  const core=exp.coreReaderProjection(section,report), projected=core!==section;
  const annual=exp.annualDayReaderProjection(section,report),mbti=exp.mbtiReaderProjections(section,report),moneyContext=exp.mbtiMoneyContextProjection(section,report,gate);
  for(const [i,topic] of section.bodyTopics.entries()){
   const row=annual?.index===i?annual:moneyContext?.projection?.index===i?moneyContext.projection:mbti.find(p=>p.index===i);
   const promiseRow=section.id==='relationship'&&promise?.index===i?promise:null;
   if(promiseRow){assert.equal(topic,'closeness');assert(promiseRow.formatOnly);assert(section.body[i].includes(oldPromise));assert.equal(promiseRow.text,section.body[i].replace(oldPromise,revisedPromise));assert.equal(promiseRow.label,section.bodyLabels[i]);}
   const label=row?.label||(projected?core.bodyLabels[i]:null);
   // formatOnly preserves the original h3 + plain paragraph.
   const text=promiseRow?section.body[i].replace(oldPromise,revisedPromise):row?.text||(projected?core.body[i]:section.body[i]);
   const heading=!standalone&&!label?section.bodyLabels[i]:null;
   expectations[section.id+'.'+topic]={raw:label?label+text.split('\n\n').join(''):text,visible:label?label+' '+text:text,heading};
   const expectedMarkup=label?'<strong>'+escapeHtml(label)+'</strong><br><br>'+text.split('\n\n').map(escapeHtml).join('<br><br>'):escapeHtml(text);
   if(gate.pass)assertParagraph(target.innerHTML,'topic-'+section.id+'-'+i,expectedMarkup,heading);
   assertParagraph(html,'part-'+(sectionIndex+1)+'-topic-'+(i+1),expectedMarkup,heading);
  }
 }
 if(!standalone){
  const final=visibleFinal;
  for(const line of [...final.body,final.closingQuestion]){
   if(gate.pass)assert(target.innerHTML.includes('<p>'+escapeHtml(line)+'</p>')||target.innerHTML.includes('<p class="quote">'+escapeHtml(line)+'</p>'));
   assert(html.slice(html.indexOf('id="final"')).includes('<p>'+escapeHtml(line)+'</p>'));
  }
  for(const line of [...final.strengths,...final.watchouts]){
   if(gate.pass)assert(target.innerHTML.includes('<li>'+escapeHtml(line)+'</li>'));
   assert(html.slice(html.indexOf('id="final"')).includes('<li>'+escapeHtml(line)+'</li>'));
  }
 }
 return {renderer:target.innerHTML,offline:html,gate,expectations,visibleFinal,promise:!!promise};
}
const digest=x=>createHash('sha256').update(x).digest('hex');
const noSaleBanner='<aside role="note" style="padding:16px;background:#fff2ca;color:#312000;border:2px solid #925c00;font:700 16px/1.6 sans-serif;margin:12px">가상 입력값·모의 응답으로 정상 생성 흐름을 검수한 전체 보고서입니다. 실제 유료 분석 또는 판매용이 아닙니다.</aside>';
function savePreview(filename,html){const withNotice=html.replace(/<body[^>]*>/,s=>s+noSaleBanner);assert(withNotice.includes(noSaleBanner));fs.writeFileSync(filename,withNotice);return {bytes:Buffer.byteLength(withNotice),sha256:digest(withNotice)};}
async function run(){
 const full=true,mode='ordinary-native-fixed';
 const targetKeys=['relationship.closeness','career.teamwork'];
 const locate=report=>{for(const key of targetKeys){const [id,topic]=key.split('.'),s=report.sections.find(x=>x.id===id),i=s?.bodyTopics.indexOf(topic);if(i>=0)return {s,i,key};}throw Error('No target row');};
 const entries=[];
 if(full){
  for(const reverse of [false,true]){
  const {run}=require('./report-native-fixed-normal-tests');
  const baseline=await run(reverse,'legacy'),candidate=await run(reverse);
  // Independent full-output equality check: remove only the selected new row payloads.
  const oldReport=baseline.result.report,newReport=candidate.result.report,restored=structuredClone(newReport);
  for(const key of targetKeys){
   const [id,topic]=key.split('.'),oldSection=oldReport.sections.find(s=>s.id===id),section=restored.sections.find(s=>s.id===id);
   const i=section.bodyTopics.indexOf(topic);assert(i>=0);assert.equal(oldSection.bodyTopics.indexOf(topic),i);
   for(const field of ['body','bodyLabels','evidence']){assert.notEqual(section[field][i],oldSection[field][i]);section[field][i]=oldSection[field][i];}
  }
  // Only actual native relationship/closeness can activate this recap.
  // Independently assert the exact two newly delivered arrays; all other
  // final and report fields remain identical to the old adapter baseline.
  const writer=require('./report-generation-request');
  const task=pair=>writer.compile(pair.requests.find(x=>x.q.stage==='synthesis').q).task.sourceOwnedBuyerSynthesis;
  assert.equal(task(baseline).recap,undefined);
  const recap=task(candidate).recap;assert(recap);
  const exact={strengths:['새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다.'],watchouts:['함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.']};
  for(const field of ['strengths','watchouts']){
   assert.deepEqual(recap[field],exact[field]);assert.deepEqual(restored.finalJudgment[field],exact[field]);
   assert.notDeepEqual(restored.finalJudgment[field],oldReport.finalJudgment[field]);
   restored.finalJudgment[field]=structuredClone(oldReport.finalJudgment[field]);
  }
  assert.equal(recap.additionalPaidTopic,false);assert.equal(recap.saleApproved,false);
  assert.deepEqual(restored,oldReport);assert.deepEqual(baseline.result.qa,candidate.result.qa);
  assert.deepEqual(oldReport.meta.deliveryContract,newReport.meta.deliveryContract);
  assert.equal(candidate.requests.length,6);assert.equal(candidate.checkpoints.length,5);assert.equal(candidate.network,0);
  for(const [id,pair] of [['legacy',baseline],['native',candidate]]){
   assert.equal(pair.result.status,'ready');
   assert.equal(pair.network,0);assert.equal(pair.requests.length,6);
   entries.push({id:id+(reverse?'-reverse':'-forward'),report:pair.result.report,legacy:id==='legacy'});
  }
  }
 }
 const fixtures=entries.map(({id,report,legacy})=>{
  const raw=JSON.stringify(report),actual=vmOutput(report,!full),{s,i}=locate(report);
  assert.equal(actual.gate.pass,true);assert.equal(actual.gate.scopeVerification,'verified-delivery-contract');if(full)assert.equal(actual.gate.customerSaleApproved,false);
  assert.equal(JSON.stringify(report),raw);assert(i>=0);
  const total=report.sections.reduce((n,s)=>n+s.bodyTopics.length,0);
  assert(actual.renderer.includes(report.sections.length+'개 장 · 세부 풀이 '+total+'개'));
  assert(actual.offline.includes(report.sections.length+'개 장'));
  // Exactly the native forward/reverse fixture qualifies; legacy raw text
  // is unchanged and all non-target topic checks remain exact.
  assert.equal(actual.promise,!legacy);
  const visible=actual.promise?s.body[i].replace(oldPromise,revisedPromise):s.body[i];
  assert(actual.renderer.includes(visible)&&actual.offline.includes(visible));
  if(actual.promise){assert(s.body[i].includes(oldPromise));assert(!actual.renderer.includes(oldPromise)&&!actual.offline.includes(oldPromise));}
  assert.match(actual.offline,/Content-Security-Policy/);assert.doesNotMatch(actual.offline,/<script\b/i);
  for(const html of [actual.renderer,actual.offline])assert.doesNotMatch(html,/sourceProofSha256|natal\.hour\.hidden/);
  return {id,report,actual,i,total,legacy};
 });
 const marked=full?fixtures[1]:fixtures[0];
 if(full){
  const old=fixtures[0];
  assert.equal(old.total,marked.total);assert.equal(marked.total,14);
  assert.equal(old.report.sections.length,6);
  for(const pairStart of [0,2]){
  const old=fixtures[pairStart],marked=fixtures[pairStart+1];
  assert.equal(old.total,marked.total);
  for(const [j,section] of old.report.sections.entries()){
   const other=marked.report.sections[j];assert.equal(other.id,section.id);assert.deepEqual(other.bodyTopics,section.bodyTopics);
   for(const [k,body] of section.body.entries()){
    const key=section.id+'.'+section.bodyTopics[k];
    if(targetKeys.includes(key)){
     assert.notEqual(other.body[k],body);
     assert(!marked.actual.renderer.includes(body)&&!marked.actual.offline.includes(body));
    }else assert.equal(other.body[k],body);
   }
  }
  }
 }else assert.equal(new Set(fixtures.map(f=>locate(f.report).key)).size,targetKeys.length);
 const groupLengths=[];
 for(const f of fixtures){
  if(f.legacy)continue;
  for(const key of targetKeys){const [id,topic]=key.split('.'),s=f.report.sections.find(x=>x.id===id),i=s?.bodyTopics.indexOf(topic);if(!(i>=0))continue;const groups=s.body[i].split('\n\n');assert([3,4].includes(groups.length));
  assert(groups.every(g=>g.trim()&&g.length<=320),'paragraph exceeds readability bound');
  groupLengths.push({id:f.id,key,lengths:groups.map(g=>g.length)});}
 }
 const payload='<img src="https://invalid.example/x" onerror="window.__qaPwned=1"><script>window.__qaPwned=1</script>';
 for(const key of targetKeys){
 const [id,topic]=key.split('.'),f=fixtures.find(f=>!f.legacy&&f.report.sections.some(s=>s.id===id&&s.bodyTopics.includes(topic)));
 assert(f);const poisoned=structuredClone(f.report),s=poisoned.sections.find(s=>s.id===id);s.body[s.bodyTopics.indexOf(topic)]=payload;
 const unsafe=vmOutput(poisoned,!full);
 for(const html of [unsafe.renderer,unsafe.offline])assert.doesNotMatch(html,/<img src="https:\/\/invalid\.example|<script\b/i);
 assert(unsafe.renderer.includes('&lt;img')||unsafe.gate.pass===false);
 assert.match(unsafe.offline,/&lt;img/);assert.match(unsafe.offline,/&lt;script/);
 }
 if(full){
  const poisonedSummary=structuredClone(marked.report);
  poisonedSummary.finalJudgment.body=[payload];poisonedSummary.finalJudgment.closingQuestion=payload;
  const unsafeSummary=vmOutput(poisonedSummary,false);
  for(const html of [unsafeSummary.renderer,unsafeSummary.offline])assert.doesNotMatch(html,/<img src="https:\/\/invalid\.example|<script\b/i);
  assert(unsafeSummary.renderer.includes('&lt;img')||unsafeSummary.gate.pass===false);
  assert.match(unsafeSummary.offline,/&lt;img/);assert.match(unsafeSummary.offline,/&lt;script/);
 }
 if(full&&process.argv.includes('--save-previews')){
  for(const f of fixtures)console.log(JSON.stringify({preview:f.id,...savePreview(path.join(__dirname,'..','native-fixed-'+mode+'-full-'+f.id+'-review.html'),f.actual.offline)}));
 }
 assert.equal(deniedFetches,0);
 const base={mode:full?'full-'+mode:'standalone-decoded',actualReports:fixtures.length,chapters:marked.report.sections.length,topics:marked.total,groupLengths,providerCalls:0,merchantCalls:0,xss:'escaped-or-fail-closed'};
 if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({status:'fixture-only',...base,browserVerified:false}));return;}
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});
 if(version.error||version.status!==0)throw Error('QA_NATIVE_FIXED_V2_BROWSER_UNAVAILABLE');
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).concat(['character-assets.css','result-dashboard.css'].map(read)).join('\n');
 const measures=[];
 try{
  for(const width of [320,390]){
   const outputs=[];
   for(const f of fixtures){
    const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
    let externalRequests=0,storageAccesses=0,pageErrors=0;
    try{
     await context.route('**/*',async r=>{externalRequests++;await r.abort();});
     await context.exposeBinding('__qaStorageAccess',()=>storageAccesses++);
     const page=await context.newPage();page.on('pageerror',()=>pageErrors++);
     await page.goto('about:blank');await page.setContent('<!doctype html><html lang="ko"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body><main class="app"><section class="screen active"><div id="report"></div></section></main></body></html>');
     await page.evaluate(stubs,undefined);
     // The standalone fixtures are real strict-decoded chapters in a synthetic shell;
     // only full reports exercise the genuine delivery validator.
     const standalone=!full;
     await page.evaluate(()=>{for(const name of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,name,{configurable:true,get(){window.__qaStorageAccess();throw Error('Storage forbidden')}})});
     for(const js of source)await page.addScriptTag({content:js});
     if(standalone)await page.evaluate(()=>{window.REPORT_VALIDATOR={validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract',customerSaleApproved:false})}});
     const result=await page.evaluate(report=>{
      const raw=JSON.stringify(report);
      const gate=window.REPORT_RENDERER.render(report,document.querySelector('#report'));
      return {pass:gate.pass,scope:gate.scopeVerification,sale:gate.customerSaleApproved,rawUnchanged:raw===JSON.stringify(report),html:window.REPORT_READER_EXPORT.build(report)};
     },f.report);
     assert(result.pass&&result.rawUnchanged);assert.equal(result.scope,'verified-delivery-contract');if(full)assert.equal(result.sale,false);assert.equal(result.html,f.actual.offline);
     await page.waitForFunction(count=>{
      const sections=[...document.querySelectorAll('.detail-section')];
      return sections.length===count&&sections.every(s=>s.classList.contains('ui-ready')&&getComputedStyle(s).contentVisibility==='auto');
     },f.report.sections.length);
     assert.match(await page.locator('.report-delivered-scope').innerText(),new RegExp(f.report.sections.length+'개 장 · 세부 풀이 '+f.total+'개'));
     const snapshots={normal:{},offline:{}};
     async function inspect(topic,selector,key,kind,body,target){
      const expected=f.actual.expectations[key];assert(expected);
      const normalized=s=>s.replace(/\s+/g,' ').trim();
      const p=topic.locator('p'); assert.equal(await p.count(),1);
      assert.equal(await p.textContent(),expected.raw,key+' DOM text differs');
      const h=topic.locator('h3');assert.equal(await h.count(),expected.heading?1:0,key+' heading missing/duplicated');
      if(expected.heading){
       if(kind==='normal')await topic.locator('xpath=ancestor::section[contains(@class,"detail-section")]').scrollIntoViewIfNeeded();
       await h.scrollIntoViewIfNeeded();await h.waitFor({state:'visible'});
       await page.waitForFunction(({selector,heading})=>{const el=document.querySelector(selector+' h3');if(!el)return false;const b=el.getBoundingClientRect();return el.innerText===heading&&b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0;},{selector,heading:expected.heading});
       assert.equal(await h.textContent(),expected.heading);assert.equal(await h.innerText(),expected.heading);
       const b=await h.boundingBox();assert(b&&b.width>0&&b.height>0&&b.x>=0&&b.x+b.width<=width+1&&b.y<844&&b.y+b.height>0);
       assert(await h.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      }
      // Normal detail sections use content-visibility:auto after ui-ready.
      // A skipped offscreen subtree can have an empty innerText even though
      // its DOM text exists. Scroll the section first, then the actual topic,
      // and wait for paint and viewport intersection; do not disable CSS.
      if(kind==='normal')await topic.locator('xpath=ancestor::section[contains(@class,"detail-section")]').scrollIntoViewIfNeeded();
      await p.scrollIntoViewIfNeeded();await p.waitFor({state:'visible'});
      await page.waitForFunction(({selector,expected,strict})=>{
       const e=document.querySelector(selector+' p');if(!e)return false;
       const b=e.getBoundingClientRect(),text=e.innerText.trim();
       return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&!!text&&
        (strict?text===expected.trim():text.replace(/\s+/g,' ')===expected.replace(/\s+/g,' ').trim());
      },{selector,expected:expected.visible,strict:target&&!f.legacy});
      const text=await p.innerText();
      assert(text.trim(),key+' visible text is empty');
      assert.equal(normalized(text),normalized(expected.visible),key+' rendered text differs');
      const metrics=await p.evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {width:r.width,left:r.left,right:r.right,font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),whiteSpace:s.whiteSpace,lines:Math.round(r.height/parseFloat(s.lineHeight)),scroll:el.scrollWidth,client:el.clientWidth};});
      assert(metrics.font>=14&&metrics.line>=metrics.font*1.5,JSON.stringify(metrics));
      assert(metrics.width>0&&metrics.left>=0&&metrics.right<=width+1&&metrics.scroll<=metrics.client+1,JSON.stringify(metrics));
      if(target){
       assert.equal(await p.textContent(),body);
       if(!f.legacy){assert.equal(text.trim(),body.trim());assert.equal(metrics.whiteSpace,kind==='normal'?'pre-line':'pre-wrap');}
       // The verified three-role relationship prose is ~570 chars, longer
       // than the annual (single-role) ~230-char example. Both remain
       // three readable groups; bound each group's length above and
       // keep a topic-specific total rendered line budget.
       const lineBudget=key==='relationship.closeness'?48:40;
       assert(metrics.lines>0&&metrics.lines<=lineBudget,JSON.stringify({key,...metrics}));
      }
      return {text,lines:metrics.lines};
     }
     async function inspectSummary(selector){
      const final=page.locator(selector);
      const texts=[...f.actual.visibleFinal.body,f.actual.visibleFinal.closingQuestion];
      for(const t of texts){
       const p=final.locator('p').filter({hasText:t});assert.equal(await p.count(),1);await p.scrollIntoViewIfNeeded();
       assert.equal(await p.textContent(),t);assert.equal(await p.innerText(),t);
       const b=await p.boundingBox();assert(b&&b.x>=0&&b.x+b.width<=width+1&&b.y<844&&b.y+b.height>0);
       const m=await p.evaluate(el=>{const cs=getComputedStyle(el);return {font:parseFloat(cs.fontSize),line:parseFloat(cs.lineHeight),scroll:el.scrollWidth,client:el.clientWidth};});
       assert(m.font>=14&&m.line>=m.font*1.5&&m.scroll<=m.client+1,JSON.stringify(m));
      }
      for(const t of [...f.actual.visibleFinal.strengths,...f.actual.visibleFinal.watchouts]){
       const li=final.locator('li').filter({hasText:t});assert.equal(await li.count(),1);await li.scrollIntoViewIfNeeded();await li.waitFor({state:'visible'});
       assert.equal(await li.textContent(),t);assert.equal(await li.innerText(),t);
       const b=await li.boundingBox();assert(b&&b.x>=0&&b.x+b.width<=width+1&&b.y<844&&b.y+b.height>0);
       assert(await li.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      }
     }
     let normalLines=0,offlineLines=0;
     for(const s of f.report.sections){
      assert.equal(await page.locator('#detail-'+s.id+' .copy-block').count(),s.body.length);
      for(const [j,body] of s.body.entries()){
       const selector='#topic-'+s.id+'-'+j,topic=page.locator(selector),key=s.id+'.'+s.bodyTopics[j],target=targetKeys.includes(key);
       if(await topic.evaluate(el=>el.tagName==='DETAILS'))await topic.evaluate(el=>el.open=true);
       const visibleBody=f.actual.promise&&key==='relationship.closeness'?body.replace(oldPromise,revisedPromise):body;
       const info=await inspect(topic,selector,key,'normal',visibleBody,target);snapshots.normal[key]=info.text;if(target)normalLines=Math.max(normalLines,info.lines);
      }
     }
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
     if(full)await inspectSummary('.final-card');
     await page.setContent(result.html);
     for(const [k,s] of f.report.sections.entries()){
      assert.equal(await page.locator('article#part-'+(k+1)+' section.topic').count(),s.body.length);
      for(const [j,body] of s.body.entries()){
       const selector='#part-'+(k+1)+'-topic-'+(j+1),topic=page.locator(selector),key=s.id+'.'+s.bodyTopics[j],target=targetKeys.includes(key);
       const visibleBody=f.actual.promise&&key==='relationship.closeness'?body.replace(oldPromise,revisedPromise):body;
       const info=await inspect(topic,selector,key,'offline',visibleBody,target);snapshots.offline[key]=info.text;if(target)offlineLines=Math.max(offlineLines,info.lines);
      }
     }
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
     if(full)await inspectSummary('#final');
     assert.equal(externalRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);
     outputs.push(snapshots);
     measures.push({id:f.id,width,chapters:f.report.sections.length,topics:f.total,normalLines,offlineLines});
    }finally{await context.close();}
   }
   if(full)for(const start of [0,2])for(const kind of ['normal','offline']){
    assert.deepEqual(Object.keys(outputs[start][kind]),Object.keys(outputs[start+1][kind]));
    for(const key of Object.keys(outputs[start][kind]))if(!targetKeys.includes(key))assert.equal(outputs[start][kind][key],outputs[start+1][kind][key],kind+' changed noncandidate '+key);
    for(const key of targetKeys)assert.notEqual(outputs[start][kind][key],outputs[start+1][kind][key]);
   }
  }
 }finally{await browser.close();}
 assert.equal(deniedFetches,0);
 console.log(JSON.stringify({status:'pass',...base,browserVerified:true,measures,externalRequests:0,storageAccesses:0,pageErrors:0}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
