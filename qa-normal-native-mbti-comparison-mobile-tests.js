'use strict';
/* Ordinary no-marker spending and summary normal full generation.
 * Real reader/export and genuine delivery validator, legacy control vs normal candidate.
 * No provider-generated material, persistent job or sale. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_NATIVE_MBTI_COMPARISON_V2_OFFLINE_REQUIRED');
let deniedFetches=0;
global.fetch=()=>{deniedFetches++;throw Error('QA_NATIVE_MBTI_COMPARISON_NETWORK_DENIED')};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// Approved source-exact promise projection: only the displayed two
// sentences/watchout change; raw source paragraph and semantic h3 stay.
const oldPromise='새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.';
const revisedPromise='새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있습니다. 다만 먼저 빌린 책을 일요일까지 돌려주기로 한 약속은 그대로입니다. 반환 약속 자체를 바꾸고 싶다면 다시 합의해야 합니다.';
const oldWatchout='함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.';
const revisedWatchout='책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.';
const source=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-readable-export.js','report-validator.js','report-renderer.js'].map(read);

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
  const annual=exp.annualDayReaderProjection(section,report),mbti=exp.mbtiReaderProjections(section,report),moneyView=exp.mbtiMoneyContextProjection(section,report,gate);
  for(const [i,topic] of section.bodyTopics.entries()){
   const contextual=moneyView?.projection?.index===i,row=annual?.index===i?annual:contextual?moneyView.projection:mbti.find(p=>p.index===i);
   const promiseRow=section.id==='relationship'&&promise?.index===i?promise:null;
   if(promiseRow){assert.equal(topic,'closeness');assert(promiseRow.formatOnly);assert(section.body[i].includes(oldPromise));assert.equal(promiseRow.text,section.body[i].replace(oldPromise,revisedPromise));assert.equal(promiseRow.label,section.bodyLabels[i]);}
   const label=row?.label||(projected?core.bodyLabels[i]:null);
   const text=promiseRow?section.body[i].replace(oldPromise,revisedPromise):row?.text||(projected?core.body[i]:section.body[i]);
   const heading=!standalone&&!label?section.bodyLabels[i]:null;
   expectations[section.id+'.'+topic]={raw:label?label+text.split('\n\n').join(''):text,visible:label?label+' '+text:text,heading,contextual};
   const expectedMarkup=label?'<strong>'+escapeHtml(label)+'</strong><br><br>'+text.split('\n\n').map(escapeHtml).join('<br><br>'):escapeHtml(text);
   if(gate.pass)assertParagraph(target.innerHTML,'topic-'+section.id+'-'+i,expectedMarkup,heading);
   assertParagraph(html,'part-'+(sectionIndex+1)+'-topic-'+(i+1),expectedMarkup,heading);
  }
 }
 if(!standalone){
  const final=visibleFinal;
  if(gate.pass){assert(target.innerHTML.includes('<h2 class="hero-quote">'+escapeHtml(report.cover.headline)+'</h2>'));assert(target.innerHTML.includes('<p class="hero-description">'+escapeHtml(report.cover.description)+'</p>'));}
  const header=html.slice(html.indexOf('<header>'),html.indexOf('</header>'));
  assert(header.includes('<h2>'+escapeHtml(report.cover.headline)+'</h2>'));assert(header.includes('<p>'+escapeHtml(report.cover.description)+'</p>'));
  const conditional=exp.verifiedConditionalRecapLabels(report,gate);
  for(const [field,title,className] of [['strengths',conditional?.strengths||'강점','final-strengths'],['watchouts',conditional?.watchouts||'주의점','final-watchouts']]){
   const values=final[field];assert(Array.isArray(values)&&values.length>0);
   const list='<ul>'+values.map(t=>'<li>'+escapeHtml(t)+'</li>').join('')+'</ul>';
   if(gate.pass)assert(target.innerHTML.includes('<div class="'+className+'"><p><strong>'+title+'</strong></p>'+list+'</div>'));
   assert(html.slice(html.indexOf('id="final"')).includes('<p><strong>'+title+'</strong></p>'+list));
  }
  for(const line of [final.headline,...final.body,final.closingQuestion]){
   if(gate.pass)assert(target.innerHTML.includes('<p>'+escapeHtml(line)+'</p>')||target.innerHTML.includes('<p class="quote">'+escapeHtml(line)+'</p>'));
   assert(html.slice(html.indexOf('id="final"')).includes('<p>'+escapeHtml(line)+'</p>'));
  }
 }
 const d=report.meta.deliveryContract.valueDisclosure;
 const newScope=!standalone&&d.kind==='report-value-disclosure-v2'&&gate.pass&&gate.structuralPass;
 const countLine=newScope?'별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.':'위 숫자는 전체 풀이 항목 수입니다. 무료 풀이와 일부 내용이 겹치므로 모두 새로운 유료 해석이라는 뜻은 아닙니다.';
 const match=markup=>newScope?markup.match(/<details class="report-scope-details">([\s\S]*?)<\/details>/)?.[1]?.replace(/<[^>]*>/g,''):markup.match(/<p class="[^"]*report-value-disclosure[^"]*">([^<]*)<\/p>/)?.[1];
 const disclosure=match(html);assert(disclosure);if(gate.pass)assert.equal(match(target.innerHTML),disclosure);
 assert(html.includes(countLine));if(gate.pass)assert(target.innerHTML.includes(countLine));
 assert(disclosure.includes('무료 풀이와 근거 일부가 겹치는 항목 '+d.knownPublicSourceOverlapTopicCount+'개'));
 if(newScope){
  const names=["무료 풀이와 근거 일부가 겹치는 항목", "입력하신 MBTI 선호만 설명한 항목", "사주와 입력하신 MBTI를 비교한 항목", "출생 풀이에 나온 역할을 2027년에도 적용한 항목", "출생 풀이에 나온 관계를 2027년에도 적용한 항목", "다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목"],keys=["knownPublicSourceOverlap", "selfReportedOnly", "frameworkComparison", "annualRoleAlreadyNatal", "annualPairAlreadyNatal", "sameNatalPairAlreadyDelivered"];
  for(const [i,key] of keys.entries())assert(disclosure.includes(names[i]+' '+d[key+'TopicCount']+'개'));
  assert(disclosure.includes('한 항목이 여러 분류에 들어갈 수 있어 숫자를 더하면 전체 항목 수와 다를 수 있습니다.'));
  for(const out of [html,target.innerHTML])assert(out.includes('전체 '+d.topicCount+'개 중 무료 풀이와 일부 근거가 겹치는 항목은 '+d.knownPublicSourceOverlapTopicCount+'개입니다.'));
 }else assert(disclosure.includes('한 항목이 여러 분류에 들어갈 수 있으므로'));
 return {renderer:target.innerHTML,offline:html,gate,expectations,visibleFinal,promise:!!promise,promiseSummary:!!promiseSummary,disclosure};
}
const digest=x=>createHash('sha256').update(x).digest('hex');
const noSaleBanner='<aside role="note" style="padding:16px;background:#fff2ca;color:#312000;border:2px solid #925c00;font:700 16px/1.6 sans-serif;margin:12px">가상 입력값·모의 응답으로 정상 생성 흐름을 검수한 전체 보고서입니다. 실제 유료 분석 또는 판매용이 아닙니다.</aside>';
function savePreview(filename,html){const withNotice=html.replace(/<body[^>]*>/,s=>s+noSaleBanner);assert(withNotice.includes(noSaleBanner));fs.writeFileSync(filename,withNotice);return {bytes:Buffer.byteLength(withNotice),sha256:digest(withNotice)};}
async function run(){
 const full=true,mode='ordinary-native-mbti-comparison';
 const targetKeys=['mbti_contradiction.agreement'];
 const locate=report=>{for(const key of targetKeys){const [id,topic]=key.split('.'),s=report.sections.find(x=>x.id===id),i=s?.bodyTopics.indexOf(topic);if(i>=0)return {s,i,key};}throw Error('No target row');};
 const entries=[];
 if(full){
  for(const kst of [false,true])for(const reverse of [false,true]){
   const {run}=require('./qa-normal-native-mbti-comparison-rehearsal');
   const baseline=await run(reverse,kst,true),candidate=await run(reverse,kst,false);
   const oldReport=baseline.result.report,newReport=candidate.result.report,restored=structuredClone(newReport);
   for(const key of targetKeys){
     const [id,topic]=key.split('.'),oldSection=oldReport.sections.find(s=>s.id===id),section=restored.sections.find(s=>s.id===id);
     const i=section.bodyTopics.indexOf(topic);assert(i>=0);assert.equal(oldSection.bodyTopics.indexOf(topic),i);
     for(const field of ['body','bodyLabels','evidence']){assert.notEqual(section[field][i],oldSection[field][i]);section[field][i]=oldSection[field][i];}
     // The new native comparison also receives only its exact verified
     // reader-first header, while baseline keeps the original literal.
     const view=require('./report-native-mbti-header-view'),copy=require('./report-native-mbti-reader-copy'),m=newReport.meta,role=view.chartRole(m.chart.day[0],m.chart.month[0]),header=copy.headerFor(m.mbti,role);
     assert(header&&view.verified(newReport.sections.find(s=>s.id===id),newReport));
     assert.equal(section.title,header.title);assert.equal(section.keyJudgment,header.keyJudgment);
     assert.equal(oldSection.title,'입력한 성격 유형과 출생 풀이');assert.equal(oldSection.keyJudgment,'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.');
     section.title=oldSection.title;section.keyJudgment=oldSection.keyJudgment;
   }
   assert.deepEqual(oldReport.cover,newReport.cover);assert.deepEqual(oldReport.finalJudgment,newReport.finalJudgment);
   assert.deepEqual(newReport.finalJudgment.strengths,['새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다.']);
   assert.deepEqual(newReport.finalJudgment.watchouts,['함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.']);
   assert.deepEqual(restored,oldReport);assert.deepEqual(baseline.result.qa,candidate.result.qa);
   assert.deepEqual(baseline.result.coverage,candidate.result.coverage);
   assert.deepEqual(oldReport.meta.deliveryContract,newReport.meta.deliveryContract);
   for(const [id,pair] of [['legacy',baseline],['native',candidate]]){
    assert.equal(pair.result.status,'ready');assert.equal(pair.network,0);assert.equal(pair.requests.length,6);assert.equal(pair.checkpoints.length,5);
    entries.push({id:(kst?'kst-':'legacyclock-')+id+(reverse?'-reverse':'-forward'),report:pair.result.report,legacy:id==='legacy',kst});
   }
  }
 }
 const fixtures=entries.map(({id,report,legacy,kst})=>{
  const raw=JSON.stringify(report),actual=vmOutput(report,!full),{s,i}=locate(report);
  // Both clock modes and both option orders retain the same native
  // relationship row. A qualifying recap uses only the display watchout.
  assert(actual.promise);assert.equal(actual.promiseSummary,true);
  const relationship=report.sections.find(x=>x.id==='relationship');
  assert(relationship.body[relationship.bodyTopics.indexOf('closeness')].includes(oldPromise));
  for(const output of [actual.renderer,actual.offline]){assert(output.includes(revisedPromise));assert(!output.includes(oldPromise));}
  assert.equal(actual.gate.pass,true);assert.equal(actual.gate.scopeVerification,'verified-delivery-contract');if(full)assert.equal(actual.gate.customerSaleApproved,false);
  assert.equal(JSON.stringify(report),raw);assert(i>=0);
  const total=report.sections.reduce((n,s)=>n+s.bodyTopics.length,0);
  assert(actual.renderer.includes(report.sections.length+'개 장 · 세부 풀이 '+total+'개'));
  assert(actual.offline.includes(report.sections.length+'개 장'));
  const context=require('./report-native-mbti-money-context-view').project(s,report);
  if(context){
   assert(!legacy&&report.meta.readerDecision==='적금을 유지할지 대출을 상환할지 고민입니다.');
   assert(!actual.renderer.includes(s.body[i])&&!actual.offline.includes(s.body[i]));
   assert.equal(context.title,'함께 쓰는 돈이라면 누구와 상의할까');
   assert.equal(context.keyJudgment,'내 돈을 비교하는 기준과 함께 내기로 한 비용은 별개의 문제입니다.');
  }else assert(actual.renderer.includes(s.body[i])&&actual.offline.includes(s.body[i]));
  const headerMarkup='<h3 class="report-chapter-subtitle">'+(context?.title||s.title)+'</h3>';
  for(const html of [actual.renderer,actual.offline]){
   if(legacy)assert(!html.includes(headerMarkup));
   else assert(html.includes(headerMarkup));
  }
  assert.match(actual.offline,/Content-Security-Policy/);assert.doesNotMatch(actual.offline,/<script\b/i);
  for(const html of [actual.renderer,actual.offline])assert.doesNotMatch(html,/sourceProofSha256|natal\.hour\.hidden/);
  return {id,report,actual,i,total,legacy,kst,context};
 });
 const marked=full?fixtures[1]:fixtures[0];
 if(full){
  const old=fixtures[0];
  assert.equal(old.total,marked.total);assert.equal(marked.total,14);
  assert.equal(old.report.sections.length,6);
  for(const pairStart of [0,2,4,6]){
  const old=fixtures[pairStart],marked=fixtures[pairStart+1];
  assert.equal(old.total,marked.total);assert.equal(old.actual.disclosure,marked.actual.disclosure);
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
  poisonedSummary.finalJudgment.strengths=[payload];poisonedSummary.finalJudgment.watchouts=[payload];
  poisonedSummary.finalJudgment.body=[payload];poisonedSummary.finalJudgment.closingQuestion=payload;
  poisonedSummary.finalJudgment.headline=payload;poisonedSummary.cover.headline=payload;poisonedSummary.cover.description=payload;
  const unsafeSummary=vmOutput(poisonedSummary,false);
  for(const html of [unsafeSummary.renderer,unsafeSummary.offline])assert.doesNotMatch(html,/<img src="https:\/\/invalid\.example|<script\b/i);
  assert(unsafeSummary.renderer.includes('&lt;img')||unsafeSummary.gate.pass===false);
  assert.match(unsafeSummary.offline,/&lt;img/);assert.match(unsafeSummary.offline,/&lt;script/);
 }
 if(full&&process.argv.includes('--save-previews')){
  for(const f of fixtures)console.log(JSON.stringify({preview:f.id,...savePreview(path.join(__dirname,'..','native-normal-mbti-comparison-full-'+f.id+'-review.html'),f.actual.offline)}));
 }
 assert.equal(deniedFetches,0);
 const base={mode:full?'full-'+mode:'standalone-decoded',actualReports:fixtures.length,chapters:marked.report.sections.length,topics:marked.total,groupLengths,changedComparisonRows:1,recapFieldsRendered:2,providerCalls:0,merchantCalls:0,xss:'escaped-or-fail-closed'};

 // The native comparison's verified header also selects the coherent four
 // dimension rows. Raw non-target rows and evidence remain identical.
 const pairStarts=[0,2,4,6];
 function changedKeys(start){
  const old=fixtures[start],current=fixtures[start+1],id='mbti_contradiction';
  const a=old.report.sections.find(s=>s.id===id),b=current.report.sections.find(s=>s.id===id),view=require('./report-native-mbti-header-view');
  assert.equal(view.verified(a,old.report),false);assert.equal(view.verified(b,current.report),true);
  assert.equal(current.report.meta.mbti,'ISFP');
  const labels={information:'확인한 사실부터 보기',judgment:'중요한 가치와 다른 사람의 입장',energy:'혼자 생각을 정리할 시간',planning:'새 상황에 맞춰 바꿀 여유'};
  for(const [topic,label] of Object.entries(labels)){
   const i=a.bodyTopics.indexOf(topic),key=id+'.'+topic;assert(i>=0);assert.equal(b.bodyTopics.indexOf(topic),i);
   for(const field of ['body','bodyLabels','evidence'])assert.equal(a[field][i],b[field][i],key+' raw '+field);
   assert(current.actual.expectations[key].visible.startsWith(label+' '));
  }
  const notice='아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.';
  for(const kind of ['renderer','offline']){
   assert.equal(current.actual[kind].split(notice).length-1,1);
   assert(!old.actual[kind].includes(notice));
  }
  return [...targetKeys,...Object.keys(labels).map(key=>id+'.'+key)];
 }

 function assertPairSnapshots(a,b,start,kind){
  const changed=changedKeys(start);
  assert.deepEqual(Object.keys(a),Object.keys(b));
  assert(changed.every(key=>Object.hasOwn(a,key)),kind+' missing changed row');
  for(const key of Object.keys(a)){
   if(changed.includes(key))assert.notEqual(a[key],b[key],kind+' unchanged intended row '+key);
   else assert.equal(a[key],b[key],kind+' changed noncandidate '+key);
  }
 }
 if(full)for(const start of pairStarts){
  const snapshots=f=>Object.fromEntries(Object.entries(f.actual.expectations).map(([key,row])=>[key,row.raw]));
  assertPairSnapshots(snapshots(fixtures[start]),snapshots(fixtures[start+1]),start,'verified VM');
 }
  if(process.argv.includes('--fixture-only')){console.log(JSON.stringify({status:'fixture-only',...base,browserVerified:false}));return;}
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium',version=spawnSync(chrome,['--version'],{encoding:'utf8'});
 if(version.error||version.status!==0)throw Error('QA_NATIVE_MBTI_COMPARISON_V2_BROWSER_UNAVAILABLE');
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
      },{selector,expected:expected.visible,strict:target&&!f.legacy&&!expected.contextual});
      const text=await p.innerText();
      assert(text.trim(),key+' visible text is empty');
      assert.equal(normalized(text),normalized(expected.visible),key+' rendered text differs');
      const metrics=await p.evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {width:r.width,left:r.left,right:r.right,font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),whiteSpace:s.whiteSpace,lines:Math.round(r.height/parseFloat(s.lineHeight)),scroll:el.scrollWidth,client:el.clientWidth};});
      assert(metrics.font>=14&&metrics.line>=metrics.font*1.5,JSON.stringify(metrics));
      assert(metrics.width>0&&metrics.left>=0&&metrics.right<=width+1&&metrics.scroll<=metrics.client+1,JSON.stringify(metrics));
      if(target){
       if(expected.contextual){assert.equal(await p.textContent(),expected.raw);assert.equal(normalized(text),normalized(expected.visible));}
       else{assert.equal(await p.textContent(),body);if(!f.legacy)assert.equal(text.trim(),body.trim());}
       if(!f.legacy)assert.equal(metrics.whiteSpace,kind==='normal'?'pre-line':'pre-wrap');
       // Bound the verified source paragraph on mobile as well as each
       // of its readable groups; do not disable normal content-visibility.
       const lineBudget=42;
       assert(metrics.lines>0&&metrics.lines<=lineBudget,JSON.stringify({key,...metrics}));
      }
      return {text,lines:metrics.lines};
     }
     async function inspectSummary(selector){
      const final=page.locator(selector);
      const texts=[f.report.finalJudgment.headline,...f.report.finalJudgment.body,f.report.finalJudgment.closingQuestion];
      for(const t of texts){
       const p=final.locator('p').filter({hasText:t});assert.equal(await p.count(),1);await p.scrollIntoViewIfNeeded();
       assert.equal(await p.textContent(),t);assert.equal(await p.innerText(),t);
       const b=await p.boundingBox();assert(b&&b.x>=0&&b.x+b.width<=width+1&&b.y<844&&b.y+b.height>0);
       const m=await p.evaluate(el=>{const cs=getComputedStyle(el);return {font:parseFloat(cs.fontSize),line:parseFloat(cs.lineHeight),scroll:el.scrollWidth,client:el.clientWidth};});
       assert(m.font>=14&&m.line>=m.font*1.5&&m.scroll<=m.client+1,JSON.stringify(m));
      }
     }
     async function inspectRecap(kind){
      for(const [i,name] of ['strengths','watchouts'].entries()){
       const field=(kind==='normal'?page.locator('.final-'+name+' li'):page.locator('#final > ul').nth(i).locator('li'));
       const expected=f.actual.visibleFinal[name];
       assert.equal(await field.count(),expected.length);
       for(const [j,t] of expected.entries()){
        const item=field.nth(j);await item.scrollIntoViewIfNeeded();await item.waitFor({state:'visible'});
        assert.equal(await item.textContent(),t);assert.equal(await item.innerText(),t);
        const b=await item.boundingBox();assert(b&&b.x>=0&&b.x+b.width<=width+1&&b.y<844&&b.y+b.height>0);
        const m=await item.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));assert(m.scroll<=m.client+1,JSON.stringify(m));
       }
      }
     }
     async function inspectCover(kind){
      const rows=kind==='normal'?[['.hero-quote',f.report.cover.headline],['.hero-description',f.report.cover.description]]:[['header > h2',f.report.cover.headline],['header > p',f.report.cover.description]];
      for(const [selector,text] of rows){
       const e=page.locator(selector).filter({hasText:text});
       assert.equal(await e.count(),1);await e.scrollIntoViewIfNeeded();await e.waitFor({state:'visible'});
       assert.equal(await e.textContent(),text);assert.equal(await e.innerText(),text);
       const b=await e.boundingBox();assert(b&&b.x>=0&&b.x+b.width<=width+1&&b.y<844&&b.y+b.height>0);
       const m=await e.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));
       assert(m.scroll<=m.client+1,JSON.stringify({selector,...m}));
      }
     }
     async function inspectChapterSubtitle(kind){
      const section=f.report.sections.find(s=>s.id==='mbti_contradiction'),index=f.report.sections.indexOf(section);
      const chapter=page.locator(kind==='normal'?'#detail-mbti_contradiction':'#part-'+(index+1));
      const headline=chapter.locator(kind==='normal'?'.detail-head h2':':scope > h2');
      assert.equal(await headline.textContent(),'사주와 MBTI');
      const h=chapter.locator('.report-chapter-subtitle');
      assert.equal(await h.count(),f.legacy?0:1);
      if(!f.legacy){
       if(kind==='normal')await chapter.scrollIntoViewIfNeeded();
       await h.scrollIntoViewIfNeeded();await h.waitFor({state:'visible'});
       assert.equal(await h.textContent(),f.context?.title||section.title);
       await page.waitForFunction(({id,kind,text})=>{const parent=document.querySelector(id),e=parent?.querySelector('.report-chapter-subtitle');if(!e)return false;const b=e.getBoundingClientRect();return e.innerText===text&&b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0;},{id:kind==='normal'?'#detail-mbti_contradiction':'#part-'+(index+1),kind,text:f.context?.title||section.title});
       const m=await h.evaluate(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return {left:b.left,right:b.right,height:b.height,width:b.width,font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),scroll:e.scrollWidth,client:e.clientWidth};});
       assert(m.left>=0&&m.right<=width+1&&m.height>0&&m.width>0&&m.scroll<=m.client+1&&m.font>=15&&(!Number.isFinite(m.line)?m.height>=m.font:m.line>=m.font*1.15),JSON.stringify(m));
      }
     }
     let normalLines=0,offlineLines=0;await inspectCover('normal');await inspectChapterSubtitle('normal');const expectedDisclosure=f.actual.disclosure;assert.equal(await page.locator('.report-scope-details, .report-value-disclosure').textContent(),expectedDisclosure);
     for(const s of f.report.sections){
      assert.equal(await page.locator('#detail-'+s.id+' .copy-block').count(),s.body.length);
      for(const [j,body] of s.body.entries()){
       const selector='#topic-'+s.id+'-'+j,topic=page.locator(selector),key=s.id+'.'+s.bodyTopics[j],target=targetKeys.includes(key);
       if(await topic.evaluate(el=>el.tagName==='DETAILS'))await topic.evaluate(el=>el.open=true);
       const info=await inspect(topic,selector,key,'normal',body,target);snapshots.normal[key]=info.text;if(target)normalLines=Math.max(normalLines,info.lines);
      }
     }
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
     if(full){await inspectSummary('.final-card');await inspectRecap('normal');}
     await page.setContent(result.html);await inspectCover('offline');await inspectChapterSubtitle('offline');assert.equal(await page.locator('.report-scope-details, .report-value-disclosure').textContent(),expectedDisclosure);
     for(const [k,s] of f.report.sections.entries()){
      assert.equal(await page.locator('article#part-'+(k+1)+' section.topic').count(),s.body.length);
      for(const [j,body] of s.body.entries()){
       const selector='#part-'+(k+1)+'-topic-'+(j+1),topic=page.locator(selector),key=s.id+'.'+s.bodyTopics[j],target=targetKeys.includes(key);
       const info=await inspect(topic,selector,key,'offline',body,target);snapshots.offline[key]=info.text;if(target)offlineLines=Math.max(offlineLines,info.lines);
      }
     }
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
     if(full){await inspectSummary('#final');await inspectRecap('offline');}
     assert.equal(externalRequests,0);assert.equal(storageAccesses,0);assert.equal(pageErrors,0);
     outputs.push(snapshots);
     measures.push({id:f.id,width,chapters:f.report.sections.length,topics:f.total,normalLines,offlineLines});
    }finally{await context.close();}
   }
   if(full)for(const start of pairStarts)for(const kind of ['normal','offline'])
    assertPairSnapshots(outputs[start][kind],outputs[start+1][kind],start,kind);
  }
 }finally{await browser.close();}
 assert.equal(deniedFetches,0);
 console.log(JSON.stringify({status:'pass',...base,browserVerified:true,measures,externalRequests:0,storageAccesses:0,pageErrors:0}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
