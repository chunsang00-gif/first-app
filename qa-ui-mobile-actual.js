'use strict';
// Real Chromium visual/interaction check. No provider, merchant or external network.
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const http=require('node:http');
const {once}=require('node:events');
let stage='startup';
const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
const executable=spawnSync(chrome,['--version'],{encoding:'utf8'});
if(executable.error||executable.status!==0)console.error('UI_MOBILE_FAILURE_STAGE=startup');
if(executable.error||executable.status!==0)throw Error('UI_MOBILE_CHROMIUM_UNAVAILABLE: '+(executable.error?.message||executable.stderr));
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
// Reject any production configuration before importing the actual server.
if(Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))
 throw Error('UI_MOBILE_OFFLINE_ENV_REQUIRED');
const {handler}=require('./server');
const {classify,disabledCheckout}=require('./qa-ui-mobile-route-policy');
async function probe(){
 // Same manually authored normal pipeline output as the full regression,
 // entirely local mock Responses transport; the browser never generates it.
 const rehearsal=await require('./qa-authored-money-full-rehearsal').rehearse();
 assert.equal(rehearsal.result.status,'ready');
 assert.equal(rehearsal.actualModelCalls,0);
 assert.equal(rehearsal.result.report.meta.deliveryContract.actualTopicCount,12);
 const report=rehearsal.result.report;
 // This second fixture is a private QA-only buyer-route preview. The
 // production pressure purchase remains blocked; no browser generation.
 const pressure=await require('./qa-authored-pressure-full-rehearsal').rehearse();
 assert.equal(pressure.result.status,'ready');
 assert.equal(pressure.normalRouteBlocked,true);
 assert.equal(pressure.networkAttempts,0);
 assert.equal(pressure.actualModelCalls,0);
 assert.equal(pressure.result.report.meta.deliveryContract.actualTopicCount,11);
 const pressureReport=pressure.result.report;
 const third=await require('./qa-authored-money64-full-rehearsal').rehearse();
 assert.equal(third.result.status,'ready');assert.equal(third.actualModelCalls,0);
 assert.equal(third.result.report.meta.deliveryContract.actualTopicCount,12);
 const thirdReport=third.result.report;
 const fourth=await require('./qa-authored-money90-full-rehearsal').rehearse();
 assert.equal(fourth.result.status,'ready');assert.equal(fourth.actualModelCalls,0);
 assert.equal(fourth.result.report.meta.deliveryContract.actualTopicCount,13);
 const fourthReport=fourth.result.report;
 const fifth=await require('./qa-authored-money00-full-rehearsal').rehearse();
 assert.equal(fifth.result.status,'ready');assert.equal(fifth.actualModelCalls,0);
 assert.equal(fifth.result.report.meta.deliveryContract.actualTopicCount,12);
 const fifthReport=fifth.result.report;
 const sixth=await require('./qa-authored-stress86-full-rehearsal').rehearse();
 assert.equal(sixth.result.status,'ready');assert.equal(sixth.actualModelCalls,0);
 assert.equal(sixth.result.report.meta.deliveryContract.actualTopicCount,13);
 const sixthReport=sixth.result.report;
 const seventh=await require('./qa-authored-work62-full-rehearsal').rehearse();
 assert.equal(seventh.result.status,'ready');assert.equal(seventh.actualModelCalls,0);
 assert.equal(seventh.result.report.meta.deliveryContract.actualTopicCount,13);
 const seventhReport=seventh.result.report;
 const eighth=await require('./qa-authored-money94entp-full-rehearsal').rehearse();
 assert.equal(eighth.result.status,'ready');assert.equal(eighth.actualModelCalls,0);
 assert.equal(eighth.result.report.meta.deliveryContract.actualTopicCount,14);
 const eighthReport=eighth.result.report;
 // Same original ISFP birth fixture, optional S/F explanations now
 // available; never count this as another independent catalog/profile.
 const sf=await require('./qa-authored-money-full-rehearsal').rehearse('all-dimensions');
 assert.equal(sf.result.status,'ready');assert.equal(sf.actualModelCalls,0);
 assert.equal(sf.result.report.meta.deliveryContract.actualTopicCount,14);
 const sfReport=sf.result.report;
 const server=http.createServer((req,res)=>{
  const origin='http://127.0.0.1:'+server.address().port;
  const decision=classify(origin,req.method,origin+req.url);
  // Only the read-only config GET may reach the actual keyless server.
  if(decision==='disabled-checkout'&&req.url==='/api/checkout/config')return handler(req,res);
  if(decision==='asset'||decision==='preview')return handler(req,res);
  res.writeHead(403);res.end();
 }).listen(0,'127.0.0.1');
 try{
  await once(server,'listening');
  const addr='http://127.0.0.1:'+server.address().port;
  stage='browser-launch';
  const browser=await chromium.launch({executablePath:chrome,headless:true,
   args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
  try{
   for(const width of [320,390]){
    const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR'});
    try{
     let prohibited=0,pageErrors=0,dialogs=0,configReads=0;
     // Only during this one owner-recovery fixture, intercept exactly three
     // read-only requests in Chromium. The actual keyless server and
     // shared route policy never permit /api/report-status.
     const recoveryId='qa-mobile-existing-report',recoveryToken='a'.repeat(64);
     const recoveryUrl=addr+'/api/report-status?id='+recoveryId;
     let recoveryActive=false,recoveryGets=0;
     await context.route('**/*',route=>{
      const r=route.request(),decision=classify(addr,r.method(),r.url());
      if(recoveryActive&&r.url()===recoveryUrl){
       if(r.method()!=='GET'||r.headers()['x-report-access-token']!==recoveryToken||recoveryGets>=3){
        prohibited++;return route.abort();
       }
       recoveryGets++;
       if(recoveryGets===1)return route.abort('failed');
       return route.fulfill(recoveryGets===2?{
        status:503,json:{errors:['일시적인 조회 실패 (모의)']}
       }:{status:200,json:{status:'ready',report,deliveryContractRequired:true}});
      }
      // No POST or other API is allowed during this owner-only lookup,
      // including preview calls otherwise approved earlier in this test.
      if(recoveryActive&&(r.method()!=='GET'||decision==='disabled-checkout'||decision==='blocked')){
       prohibited++;return route.abort();
      }
      if(decision==='disabled-checkout')configReads++;
      if(decision==='asset'||decision==='preview'||decision==='disabled-checkout')return route.continue();
      // External assets are not loaded. Any attempted API must fail the test.
      if(decision==='blocked')prohibited++;
      return route.abort();
     });
     const page=await context.newPage();
     page.on('pageerror',()=>pageErrors++);
     page.on('dialog',d=>{dialogs++;return d.dismiss();});
     const layout=async label=>{
      const dims=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);
      assert(dims[1]<=dims[0]+2,label+': horizontal overflow '+dims);
     };
     const open=async()=>{
      stage='navigation';
      await page.goto(addr,{waitUntil:'domcontentloaded'});
      stage='birth-input';
      await page.locator('#birthYear').selectOption('2026');
      await page.locator('#birthMonth').selectOption('2');
      await page.locator('#birthDay').selectOption('4');
      await page.locator('#city').fill('천안');
      await page.locator('#birthCountry').selectOption('KR');
      await page.locator('#name').fill('모바일 점검');
     };
     await open();
     stage='birth-input';
     await layout(width+' input');
     stage='required-country';
     await page.locator('#birthCountry').selectOption('');
     await page.locator('#time').fill('04:30');
     await page.locator('#next').click();
     await page.locator('#birthCountry[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/출생 국가를 선택/);
     await layout(width+' missing country');
     await open();
     stage='unsupported-country';
     await page.locator('#birthCountry').selectOption('OTHER');
     await page.locator('#time').fill('04:30');
     await page.locator('#next').click();
     await page.locator('#birthCountry[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/아직 검증되지/);
     await layout(width+' unsupported country');
     await open();
     stage='minute-boundary';
     await page.locator('#time').fill('05:02');
     await page.locator('#next').click();
     await page.locator('#time[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/절기 경계/);
     await layout(width+' numerical-boundary error');
     await open();
     stage='unknown-boundary';
     await page.locator('#unknownTime').check();
     await page.locator('#next').click();
     await page.locator('#unknownTime[aria-invalid="true"]').waitFor();
     assert.match(await page.locator('#inputError').innerText(),/출생 시간에 따라/);
     await open();
     stage='multiple-choice-field';
     await page.locator('#readerDecision').fill('현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.');
     await page.locator('#workSkillContext').waitFor({state:'visible'});
     await page.locator('#currentWork').fill('출하 검수');
     await page.locator('#targetSkill').fill('엑셀 실습');
     const multi='현재 일을 유지할지 엑셀 기술을 배울지 아니면 이직할지 고민입니다.';
     await page.locator('#readerDecision').fill(multi);
     await page.locator('#workSkillContext').waitFor({state:'hidden'});
     assert.equal(await page.locator('#currentWork').inputValue(),'');
     assert.equal(await page.locator('#targetSkill').inputValue(),'');
     assert.equal(await page.locator('#readerDecision').inputValue(),multi);
     stage='multiple-choice-coverage';
     await page.locator('#time').fill('04:30');
     await page.locator('#next').click();
     await page.locator('.screen.active[data-step="2"]').waitFor();
     const multiPreview=page.waitForResponse(r=>r.url()===addr+'/api/report-coverage'&&r.request().method()==='POST');
     await page.locator('#next').click();
     await page.locator('.screen.active[data-step="3"]').waitFor();
     await page.locator('#reportBody .report-coverage').waitFor();
     const multiResponse=await multiPreview;
     assert.equal(multiResponse.status(),200);
     assert.equal(multiResponse.request().postDataJSON().readerDecision,multi);
     const multiData=await multiResponse.json();
     assert.equal(multiData.estimate.canAttemptGeneration,false);
     assert.equal(multiData.firstChapterFeasibility.buyerQuestionRouteAvailable,false);
     assert.match(await page.locator('.report-first-chapter-status').innerText(),/유료 판매 불가/);
     assert.match(await page.locator('.report-first-chapter-status').innerText(),/현재 화면에서는 계산에 따른 구성안만 확인할 수 있습니다/);
     assert.equal(await page.locator('#reportCheckoutSection').count(),0);
     assert.equal(configReads,0);
     await layout(width+' multiple-choice coverage');
     await page.locator('#coverageBackToInput').click();
     await page.locator('.screen.active[data-step="1"]').waitFor();
     await page.locator('#readerDecision').fill('');
     stage='confirmation';
     await page.locator('#time').fill('04:30');
     await page.locator('#next').click();
     await page.locator('.screen.active[data-step="2"]').waitFor();
     await layout(width+' confirmation');
     const configDone=page.waitForResponse(r=>r.url()===addr+'/api/checkout/config'&&r.request().method()==='GET');
     await page.locator('#next').click();
     stage='coverage';
     await page.locator('.screen.active[data-step="3"]').waitFor();
     await page.locator('#reportBody .report-coverage').waitFor();
     assert.match(await page.locator('#reportTitle').innerText(),/모바일 점검/);
     await layout(width+' result');
     const configResponse=await configDone;
     assert.equal(configResponse.status(),200);
     assert.deepEqual(await configResponse.json(),disabledCheckout());
     stage='final-check';
     assert.equal(await page.locator('#reportCheckoutSection').count(),0);
     assert.match(await page.locator('#coverageSalesNotice').innerText(),/결제나 유료 AI 생성 요청은 진행하지 않습니다/);
     const candidateDisclosure=await page.locator('#reportBody .report-coverage .report-value-disclosure').innerText();
     assert.match(candidateDisclosure,/기본 풀이 초안과 근거 일부가 겹치는 항목 [1-9][0-9]*개/);
     assert.match(await page.locator('.report-coverage').innerText(),/현재 화면에서는 풀이 본문을 제공하지 않습니다/);
     assert(candidateDisclosure.includes('한 항목이 여러 분류에 들어갈 수 있으므로'));
     assert(!candidateDisclosure.includes('추가 풀이 후보'));

     const assertReport=async(expectedReport,topicCount)=>{
      stage='report-structure';
      await page.locator('#reportBody .report-contents').waitFor();
      const ids=await page.locator('#reportBody [data-report-id]').evaluateAll(nodes=>nodes.map(n=>n.dataset.reportId));
      assert.deepEqual(ids,expectedReport.sections.map(x=>x.id));
      assert.equal(await page.locator('#reportBody .copy-block').count(),topicCount);
      assert.equal(await page.locator('#reportBody .free-month-recap').count(),1);
      stage='report-volume';
      const volume=await page.locator('#reportBody .report-delivered-scope').innerText();
      assert(volume.includes(expectedReport.sections.length+'개 장 · 세부 풀이 '+topicCount+'개 · 그중 출생월 복습 1개'));
      assert(!volume.includes('추가 세부 풀이'));
      const value=expectedReport.meta?.deliveryContract?.valueDisclosure;
      const scopeReader=page.locator('#reportBody .report-scope-reader'),scopeDetails=scopeReader.locator('.report-scope-details'),scopeSummary=scopeDetails.locator('summary');
      assert.equal(await scopeReader.count(),1);assert.equal(await page.locator('#reportBody .report-value-disclosure').count(),0);
      assert.equal(await scopeReader.locator('p').nth(0).textContent(),'전체 '+topicCount+'개 중 무료 풀이와 일부 근거가 겹치는 항목은 '+value.knownPublicSourceOverlapTopicCount+'개입니다.');
      assert.equal(await scopeReader.locator('p').nth(1).textContent(),'별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.');
      assert.equal(await scopeSummary.textContent(),'풀이 범위와 겹치는 항목 자세히 보기');
      assert.equal(await scopeDetails.evaluate(e=>e.open),false);await scopeSummary.scrollIntoViewIfNeeded();await scopeSummary.click();assert.equal(await scopeDetails.evaluate(e=>e.open),true);
      const shownDisclosure=await scopeDetails.innerText();
      const scopeLabels=['무료 풀이와 근거 일부가 겹치는 항목','입력하신 MBTI 선호만 설명한 항목','사주와 입력하신 MBTI를 비교한 항목','출생 풀이에 나온 역할을 2027년에도 적용한 항목','출생 풀이에 나온 관계를 2027년에도 적용한 항목','다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목'],scopeKeys=['knownPublicSourceOverlap','selfReportedOnly','frameworkComparison','annualRoleAlreadyNatal','annualPairAlreadyNatal','sameNatalPairAlreadyDelivered'];
      assert.deepEqual(await scopeDetails.locator('li').allTextContents(),scopeLabels.map((label,i)=>label+' '+value[scopeKeys[i]+'TopicCount']+'개'));
      await layout(width+' expanded scope');await scopeSummary.click();assert.equal(await scopeDetails.evaluate(e=>e.open),false);
      assert.equal(value?.scope,'delivered');
      assert.equal(value.topicCount,topicCount);
      assert.equal(value.kind,'report-value-disclosure-v2');
      const repeats=value.sameNatalPairAlreadyDeliveredTopicIds;
      assert.equal(await page.locator('#reportBody .annual-repeat-note').count(),repeats.length);
      if(repeats.length){
       assert(shownDisclosure.includes('다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목 '+repeats.length+'개'));
       for(const id of repeats){
        const [chapter]=id.split('.');
        assert.match(await page.locator('#detail-'+chapter+' .annual-repeat-note').textContent(),/새로운 분류가 두 개 늘어난 것은 아닙니다/);
       }
      }
      assert(shownDisclosure.includes('무료 풀이와 근거 일부가 겹치는 항목 '+value.knownPublicSourceOverlapTopicCount+'개'));
      assert(shownDisclosure.includes('한 항목이 여러 분류에 들어갈 수 있어 숫자를 더하면 전체 항목 수와 다를 수 있습니다.'));
      assert(!shownDisclosure.includes('saju_core.strength'));
      if(value.selfReportedOnlyTopicCount)
       assert(shownDisclosure.includes('입력하신 MBTI 선호만 설명한 항목 '+value.selfReportedOnlyTopicCount+'개'));

      // Detail sections use content-visibility:auto: exact offscreen
      // DOM content is checked first, then actual viewport presentation.
      // Scroll the section before its paragraph, as in the independent
      // native-annual mobile harness. A skipped section initially has only
      // an intrinsic placeholder height; scrolling its descendant first can
      // target stale geometry when the section expands to its full content.
      // Do not change CSS or skip any rendered-text/viewport assertions.
      const revealDetail=async paragraph=>{
       const section=paragraph.locator('xpath=ancestor::section[contains(@class,"detail-section")]');
       assert.equal(await section.count(),1);
       await section.scrollIntoViewIfNeeded();
       await paragraph.scrollIntoViewIfNeeded();
       await paragraph.waitFor({state:'visible'});
      };
      stage='annual-detail-content';
      // The reviewed reader projection deliberately replaces the annual
      // impact wording for these three exact rehearsals only. Assert the
      // independent reviewed copy at its exact topic, not a dynamic expected
      // string returned by the renderer (which could mask a regression).
      if([report,pressureReport,sfReport].includes(expectedReport)){
       const section=expectedReport.sections.find(s=>s.id==='year_2027');
       const impactIndex=section.bodyTopics.indexOf('impact');
       assert(impactIndex>=0);
       const annual=page.locator('#topic-year_2027-'+impactIndex+' p');
       const heading=expectedReport===sfReport?"계산 참고: 태어난 날과 2027년":'태어난 날과 2027년의 글자 조합';
       const lines=expectedReport===sfReport?["전통 사주에서 태어난 날은 개, 2027년은 양으로 표시합니다. 관계표에서 개와 양은 두 가지 세부 분류에 해당합니다. 하지만 서로 마주 보는 조합이나 짝이 되는 조합은 아닙니다. 분류가 두 가지라고 해서 실제 일이 두 번 일어난다는 뜻도 아닙니다.", "태어난 날과 태어난 시간을 나타내는 글자 사이에도 별도의 관계가 표시되어 있습니다.", "어느 관계가 더 강한지, 실제 인간관계에 어떤 변화가 생길지는 이 표만으로 알 수 없습니다. 이 항목은 구체적인 사건 풀이가 아니라 계산 참고입니다."]:[
        '전통 사주에서 태어난 날을 표시하는 동물은 개이고, 2027년을 표시하는 동물은 양입니다. 이 두 글자의 조합은 관계표의 세부 분류 두 가지에 해당합니다. 다만 글자가 마주 서는 조합이나 짝을 이루는 조합에는 해당하지 않습니다. 이 숫자는 실제로 생길 일의 횟수가 아닙니다.',
        expectedReport===pressureReport?
         '출생 당시의 해·달·시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.':
         '출생 당시의 시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.',
        ...(expectedReport===pressureReport?['특히 출생 당시의 시간을 표시하는 글자도 양에 해당합니다. 태어난 날과 이 글자의 조합에는 같은 두 가지 분류가 이미 있어 2027년에 처음 생기는 분류로 보지 않습니다.']:[]),
        '이 표만으로는 어느 조합의 영향이 더 큰지, 실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다.'
       ];
       assert.equal(await annual.count(),1);
       assert.equal(await annual.locator('strong').textContent(),heading);
       assert.equal(await annual.textContent(),heading+lines.join(''));
       assert.equal(await annual.locator('br').count(),lines.length*2);
       assert(!((await page.locator('#detail-year_2027 .copy-block').allTextContents()).join('')).includes('태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양'));
       // Preserve the exact unprojected companion and its topic identity.
       for(let i=0;i<section.body.length;i++)if(i!==impactIndex)
        assert.equal(await page.locator('#topic-year_2027-'+i+' p').textContent(),section.body[i]);
       stage='annual-detail-visible';
       await revealDetail(annual);
       const selector='#topic-year_2027-'+impactIndex+' p';
       await page.waitForFunction(({selector,heading,lines})=>{
        const e=document.querySelector(selector);
        if(!e)return false;
        const b=e.getBoundingClientRect();
        return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&
         [heading,...lines].every(t=>e.innerText.includes(t));
       },{selector,heading,lines});
       assert.equal((await annual.innerText()).replace(/\s+/g,' '),[heading,...lines].join(' '));
       await layout(width+' projected annual detail');
      }
      // Exact reviewed ENTP core projection on the real re-opened report.
      // The free month stays one closed recap, never a new paid topic.
      if(expectedReport===eighthReport){
       stage='core-pair-reader-detail';
       const detail=page.locator('#detail-saju_core');
       const coreHeading=detail.locator('.detail-head h3');
       assert.equal(await coreHeading.textContent(),'방법을 아는 것과 해 볼 수 있는 것');
       await revealDetail(coreHeading);
       assert.equal(await coreHeading.innerText(),'방법을 아는 것과 해 볼 수 있는 것');
       assert.equal(await detail.locator('.copy-block').count(),2);
       const items=[
 [
  "오래된 사진을 파일로 정리하려면",
  [
   "생각해 낸 방법이 많다고 모두 해 볼 수 있는 것은 아닙니다. 태어난 시간에 따른 전통 사주 풀이에서는 필요한 자료나 도구를 구할 수 있는 범위에 따라 낯선 내용을 이해하는 방법도 제한된다고 봅니다.",
   "예를 들어 필름으로만 남은 오래된 사진을 파일로 정리하고 싶다고 가정해 봅시다. 필름을 읽을 수 있는 스캐너가 없다면 스캐너를 빌리거나 사진을 파일로 바꿔 주는 곳을 찾아야 합니다. 정리 방법을 여러 가지 알아도 장비를 구하지 못하면 그중 일부는 써 볼 수 없습니다. 반대로 사진을 파일로 옮겼다고 찍은 날짜와 장소까지 저절로 알게 되는 것은 아닙니다.",
   "이럴 때 자료를 이해하려다 막혔다면 무엇이 문제였는지 나눠 생각해 볼 수 있습니다. 방법을 몰랐던 건지, 써 볼 자료나 도구가 없었던 건지 말이죠. 사진 이야기는 가정한 사례이며 실제로 사진을 보관한 경험이나 자료를 이해하는 능력을 알아낸 것은 아닙니다."
  ]
 ],
 [
  "맡은 일에 도움이 되는 배움",
  [
   "혼자 맡은 일이라고 해서 모든 것을 혼자 알아내야 하는 것은 아닙니다. 태어난 달의 전통 사주 풀이에서는 필요한 설명을 듣고 배운 것이 각자 맡은 일을 하는 데 힘을 보탠다고 봅니다. 실제로 도움을 받았는지, 어떤 성과를 냈는지는 이 풀이로 알 수 없습니다."
  ]
 ]
];
       const recap=detail.locator('#topic-saju_core-1'),summary=recap.locator('summary');
       assert.equal(await recap.evaluate(e=>e.open),false);
       assert.match(await summary.textContent(),/별도 유료 가치로 보지 않음/);
       for(const [i,[label,lines]] of items.entries()){
        stage=i===0?'core-pair-reader-hour':'core-pair-reader-recap';
        if(i===1){await revealDetail(summary);await summary.click();assert.equal(await recap.evaluate(e=>e.open),true);}
        const selector='#topic-saju_core-'+i+' p',p=page.locator(selector);
        assert.equal(await p.count(),1);assert.equal(await p.locator('strong').textContent(),label);
        assert.equal(await p.textContent(),label+lines.join(''));
        assert.equal(await p.locator('br').count(),lines.length*2);
        await revealDetail(p);
        await page.waitForFunction(({selector,label,lines})=>{
         const e=document.querySelector(selector);if(!e)return false;
         const b=e.getBoundingClientRect();
         return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&[label,...lines].every(t=>e.innerText.includes(t));
        },{selector,label,lines});
        assert.equal((await p.innerText()).replace(/\s+/g,' '),[label,...lines].join(' '));
        await layout(width+' ENTP core detail');
       }
       await revealDetail(summary);await summary.click();assert.equal(await recap.evaluate(e=>e.open),false);
       assert(!/natal\.|겉글자|안쪽 글자|오행|[\p{Script=Han}]/u.test(await detail.textContent()));
       stage='annual-detail-content';
      }
      // A verified native anchor gets exactly one subtitle; ordinary legacy and
      // grouped paths remain on their previous generic h2. Keep all body checks.
      {
       const mbti=expectedReport.sections.find(s=>s.id==='mbti_contradiction');
       if(mbti){
        const expectedTitle=new Map([[report,'참여하기 전에 맡을 일을 나눌 때'],[thirdReport,'참여를 정하기 전에 준비할 분량'],
         [fourthReport,'행사 도중 뜻밖의 부탁을 받는다면'],[fifthReport,'처음 맡은 준비와 새로운 도구'],
         [seventhReport,'행사 도중 뜻밖의 부탁을 받는다면'],[eighthReport,'참여하기 전에 맡을 일을 나눌 때'],
         [sfReport,'참여하기 전에 맡을 일을 나눌 때']]).get(expectedReport);
        const expected=expectedTitle!==undefined;
        const moneyContext=require('./report-native-mbti-money-context-view').project(mbti,expectedReport),expectedContext=[report,eighthReport,sfReport].includes(expectedReport);
        const workContext=require('./report-native-mbti-work-context-view').project(mbti,expectedReport),stressContext=require('./report-native-mbti-grouped-stress-view').project(mbti,expectedReport);
        const expectedWork=expectedReport===seventhReport,expectedStress=expectedReport===sixthReport;
        assert.equal(!!moneyContext,expectedContext);assert.equal(!!workContext,expectedWork);assert.equal(!!stressContext,expectedStress);
        assert.equal(require('./report-native-mbti-header-view').verified(mbti,expectedReport),expected);
        assert.equal(mbti.title,expectedTitle??'입력한 성격 유형과 출생 풀이');
        const detail=page.locator('#detail-mbti_contradiction');
        const subtitle=detail.locator('.report-chapter-subtitle');
        assert.equal(await detail.locator('.detail-head h2').textContent(),'사주와 MBTI');
        assert.equal(await subtitle.count(),expected?1:0);
        if(expected){
         stage='mbti-verified-subtitle';
         const displayTitle=expectedContext?'함께 쓰는 돈이라면 누구와 상의할까':expectedWork?'새 기술을 배우려는데 뜻밖의 일이 생긴다면':mbti.title;
         assert.equal(await subtitle.textContent(),displayTitle);
         await revealDetail(subtitle);
         assert.equal(await subtitle.innerText(),displayTitle);
         await layout(width+' verified MBTI subtitle');
        }
        if(expectedContext){
         const expectedJudgment='돈을 비교하는 관점과 함께 부담하기로 한 비용은 따로 살펴볼 수 있습니다.',p=detail.locator('#topic-mbti_contradiction-0 p'),selector='#topic-mbti_contradiction-0 p';
         assert.equal(moneyContext.title,'함께 쓰는 돈이라면 누구와 상의할까');assert.equal(moneyContext.keyJudgment,expectedJudgment);
         assert.equal(await detail.locator(':scope > p').textContent(),expectedJudgment);
         const heading='돈을 비교하는 선호와 함께 정한 몫',lines=moneyContext.projection.text.split('\n\n');
         assert.equal(moneyContext.projection.index,0);assert.equal(moneyContext.projection.label,heading);assert.equal(lines.length,3);
         assert(lines[0].startsWith('적금을 유지할지 대출을 상환할지 고민이라고 하셨지요.'));
         assert(lines[2].includes('사주와 MBTI가 실제 성격에서 일치하는지'));
         assert.equal(await p.locator('strong').textContent(),heading);assert.equal(await p.textContent(),heading+lines.join(''));
         assert.equal(await p.locator('br').count(),6);
         stage='annual-detail-visible';await revealDetail(p);
         await page.waitForFunction(({selector,heading,lines})=>{const e=document.querySelector(selector);if(!e)return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&[heading,...lines].every(t=>e.innerText.includes(t));},{selector,heading,lines});
         assert.equal((await p.innerText()).replace(/\s+/g,' '),[heading,...lines].join(' '));
         await layout(width+' money context MBTI detail');
        }
        if(expectedWork||expectedStress){
         const context=expectedWork?workContext:stressContext,p=detail.locator('#topic-mbti_contradiction-0 p'),selector='#topic-mbti_contradiction-0 p';
         const heading=expectedWork?"배울 여건과 갑작스러운 업무 요청":'안내를 읽고 참여할 때';
         const lines=expectedWork?["지금 일을 계속할지 새로운 기술을 배울지 고민이라고 하셨지요. 입력하신 ISFP는 실제 상황을 먼저 확인하고, 결정이 다른 사람에게 미치는 영향도 고려하는 방식을 선호한다는 뜻입니다. 예를 들어 교육 과정을 알아본다면 실제 수업 시간과 장소를 확인할 수 있습니다. 수업 일정이 근무 시간과 겹친다면 함께 일하는 사람에게 어떤 영향이 있을지도 생각해 볼 수 있겠지요.", "태어난 달의 전통 사주 풀이에서는 이와 별도로 뜻밖의 요청이 생겼을 때 어디까지 책임질지를 살핍니다. 가령 퇴근 후 수업을 듣기로 했는데 갑자기 다른 사람의 일을 대신해 달라는 요청이 들어왔다고 해 봅시다. 먼저 원래 맡은 업무인지 뒤늦게 받은 부탁인지 구분할 수 있습니다. 이렇게 수업 시간과 맡아야 할 업무의 범위를 각각 생각해 볼 수 있습니다.", "사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다."]:["ISFP라고 답하셨습니다. 이 유형은 정보를 이해할 때 구체적인 사실과 경험부터 살피고, 결정을 내릴 때는 중요하게 여기는 가치와 다른 사람에게 미칠 영향을 고려하는 방식을 선호한다는 뜻입니다. 예를 들어 새로운 모임에 참여할지 알아볼 때는 실제 장소와 일정을 확인하는 문제와 모임의 취지가 마음에 드는지를 생각하는 문제가 있습니다.", "같은 모임에서 여러 사람이 물품을 빌려 쓴다면, 모임의 취지에 공감하는 것과 각자 얼마나 물품을 사용할 수 있는지는 별개의 문제입니다. 출생월의 전통 사주 풀이에서는 이처럼 함께 쓰는 물건을 어떻게 나눌지에 관한 뜻을 읽습니다. 모임이 마음에 든다고 모두에게 충분한 물품이 있다는 뜻은 아닙니다.", "이는 입력한 선호와 전통 풀이를 같은 가상 상황에서 비교한 것입니다. 실제로 어떻게 행동할지나 두 풀이가 실제 성격에서 일치하는지는 알 수 없습니다."];
         const title=expectedWork?"새 기술을 배우려는데 뜻밖의 일이 생긴다면":'입력한 성격 유형과 출생 풀이';
         const judgment=expectedWork?"새 기술을 배울 시간을 냈다고 해서 갑작스러운 업무 요청까지 감당할 수 있는 것은 아닙니다.":'직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.';
         assert.equal(context.title,title);assert.equal(context.keyJudgment,judgment);assert.equal(await detail.locator(':scope > p').textContent(),judgment);
         assert.equal(context.projection.index,0);assert.equal(context.projection.label,heading);assert.equal(context.projection.text,lines.join('\n\n'));
         assert.equal(await p.locator('strong').textContent(),heading);assert.equal(await p.textContent(),heading+lines.join(''));assert.equal(await p.locator('br').count(),lines.length*2);
         stage='annual-detail-visible';await revealDetail(p);
         await page.waitForFunction(({selector,heading,lines})=>{const e=document.querySelector(selector);if(!e)return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&[heading,...lines].every(t=>e.innerText.includes(t));},{selector,heading,lines});
         assert.equal((await p.innerText()).replace(/\s+/g,' '),[heading,...lines].join(' '));
         await layout(width+' exact work/stress context MBTI detail');
        }
       }
      }
      // Exact source-owned MBTI projections: all four dimensions are
      // checked here on actual normal, re-opened reports. Other rows stay raw.
      if([sfReport,eighthReport].includes(expectedReport)){
       const section=expectedReport.sections.find(s=>s.id==='mbti_contradiction');
       const type=expectedReport.meta.mbti;
       assert.equal(type,expectedReport===sfReport?'ISFP':'ENTP');
       const copy={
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
       for(let index=0;index<section.bodyTopics.length;index++){
        const topic=section.bodyTopics[index];
        const locator='#topic-mbti_contradiction-'+index+' p';
        const paragraph=page.locator(locator);
        if(!['information','judgment','energy','planning'].includes(topic)){
         if(topic==='agreement'&&[sfReport,eighthReport].includes(expectedReport)){
          const view=require('./report-native-mbti-money-context-view').project(section,expectedReport);assert(view);
          assert.equal(await paragraph.textContent(),view.projection.label+view.projection.text.split('\n\n').join(''));
         }else assert.equal(await paragraph.textContent(),section.body[index]);
         continue;
        }
        const code=type[{information:1,judgment:2,energy:0,planning:3}[topic]];
        const lines=copy[code].map(p=>p.replaceAll('{type}',type));
        const heading=section.bodyLabels[index];
        assert.equal(await paragraph.count(),1);
        assert.equal(await paragraph.locator('strong').textContent(),heading);
        assert.equal(await paragraph.textContent(),heading+lines.join(''));
        assert.equal(await paragraph.locator('br').count(),6);
        if(['energy','planning'].includes(topic))assert.equal(section.body[index],lines.join(' '));
        else assert(!(await paragraph.textContent()).includes(section.body[index]));
        stage='annual-detail-visible';
        await revealDetail(paragraph);
        await page.waitForFunction(({locator,heading,lines})=>{
         const e=document.querySelector(locator);
         if(!e)return false;
         const b=e.getBoundingClientRect();
         return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&[heading,...lines].every(t=>e.innerText.includes(t));
        },{locator,heading,lines});
        assert.equal((await paragraph.innerText()).replace(/\s+/g,' '),[heading,...lines].join(' '));
        await layout(width+' projected MBTI detail');
        stage='annual-detail-content';
       }
      }
      const excerpts=expectedReport===sfReport?[]:expectedReport===eighthReport?[
       ['relationship','여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고'],
       ['relationship','비용을 나누기로 했다고 사용한 뒤 누가 정리할지까지 정해진 것은 아닙니다.']
      ]:expectedReport===seventhReport?[
       ['money','태어난 달은 용, 시간은 개로 표시되고 전통 관계표에서는 서로 마주 보는 배치입니다.'],
       ['career','처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다.']
      ]:expectedReport===sixthReport?[
       ['stress','예를 들어 가족과 저녁에 만나기로 했는데 지인이 같은 시간에 새 부탁을 했다고 해 볼까요.'],
       ['stress','계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고, 받은 답을 원래 설명과 비교해 무엇이 달라졌는지 살펴볼 수 있습니다.']
      ]:expectedReport===fifthReport?[
       ['relationship','말의 뜻을 이해하는 것과 함께 맡을 일을 나누는 일은 별개의 문제입니다.'],
       ['year_2027_money','태어난 때의 금전 풀이에서는 정기적으로 드는 비용을 관리하는 데 주목합니다.']
      ]:expectedReport===fourthReport?[
       ['relationship','태어난 날의 아래 글자는 말을 나타냅니다. 태어난 달의 아래 글자는 쥐를 나타냅니다'],
       ['year_2027_career','태어난 때의 직업 풀이에서는 예상하지 못한 요구가 들어올 때의 대응을 살핍니다.'],
       ['year_2027_relationship','태어난 시간의 아래 글자에도 양이 있습니다']
      ]:expectedReport===thirdReport?[
       ['relationship','나누기로 한 시간만 정했다고 새로운 방식에 동의한 것은 아니며'],
       ['year_2027','태어난 날의 아래 글자는 돼지, 태어난 해의 아래 글자는 토끼를 나타냅니다'],
       ['year_2027','2027년의 양 글자와 태어난 달의 소 글자는 전통 관계표에서 서로 마주 보는 배치지만']
      ]:[];
      assert(excerpts.length||[report,pressureReport,sfReport].includes(expectedReport));
      for(const [sectionId,expected] of excerpts){
      stage='annual-detail-content';
      const selector='#detail-'+sectionId+' .copy-block p';
      const annual=page.locator(selector).filter({hasText:expected});
      assert.equal(await annual.count(),1);
      assert((await annual.textContent()).includes(expected));
      stage='annual-detail-visible';
      await revealDetail(annual);
      await page.waitForFunction(({expected,selector})=>{
       const e=[...document.querySelectorAll(selector)].find(p=>p.textContent.includes(expected));
       if(!e)return false;
       const b=e.getBoundingClientRect();
       return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&e.innerText.includes(expected);
      },{expected,selector});
      assert((await annual.innerText()).includes(expected));
      await layout(width+' annual detail');
      }

      stage='report-summary';
      assert((await page.locator('#reportBody .final-card').innerText()).includes(expectedReport.finalJudgment.headline));
      assert((await page.locator('#reportBody .final-strengths').innerText()).includes(expectedReport.finalJudgment.strengths[0]));
      assert((await page.locator('#reportBody .final-watchouts').innerText()).includes(expectedReport.finalJudgment.watchouts[0]));
      stage='report-contract';
      const scope=await page.evaluate(()=>{
       const cached=JSON.parse(sessionStorage.getItem('reportCompleted'));
       const gate=window.REPORT_VALIDATOR.validate(cached.report);
       return {pass:gate.pass,scope:gate.scopeVerification,approval:gate.customerSaleApproved};
      });
      assert.deepEqual(scope,{pass:true,scope:'verified-delivery-contract',approval:false});
      stage='report-layout';
      await layout(width+' mock report');
     };
     stage='final-check';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),report);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(report,12);
     // Existing normal money94 rehearsal has the identical validated local
     // reader pair; no paid provider response or private evidence is loaded.
     // content-visibility:auto may leave an offscreen detail section skipped.
     // Verify exact DOM first, then wait for each actual viewport rendering,
     // including the closed-by-default recap, before using innerText.
     stage='core-pair-reader-detail';
     const core=page.locator('#detail-saju_core');
     const coreTitle=core.locator('.detail-head h3');
     const title="함께 내기로 한 돈, 내가 쓸 수 있는 돈";
     assert.equal(await coreTitle.textContent(),title);
     assert.equal(await core.locator('.copy-block').count(),2);
     const renderedText=async(locator,selector,expected)=>{
      await locator.scrollIntoViewIfNeeded();
      await locator.waitFor({state:'visible'});
      await page.waitForFunction(({selector,expected})=>{
       const e=document.querySelector(selector);
       if(!e)return false;
       const b=e.getBoundingClientRect();
       return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&e.innerText.includes(expected);
      },{selector,expected});
      return locator.innerText();
     };
     assert.equal(await renderedText(coreTitle,'#detail-saju_core .detail-head h3',title),title);
     stage='core-pair-reader-hour';
     const hourCopy=core.locator('#topic-saju_core-0 p');
     const hourLabel='같이 부담하던 돈이 달라질 때';
     assert.equal(await hourCopy.locator('strong').textContent(),hourLabel);
     const hourText=await renderedText(hourCopy,'#topic-saju_core-0 p',hourLabel);
     const hourLines=["수입은 그대로인데 생활비가 버거워질 때가 있습니다. 태어난 시간에 관한 사주 풀이에서는 공동으로 내는 돈 중 내 몫에 따라 매달 감당할 비용도 달라진다고 봅니다.", "예를 들어 가족과 반씩 부담하던 생활비를 어느 달부터 혼자 내게 되었다고 해 볼까요. 전체 생활비가 그대로여도 내 몫은 늘어납니다. 비용 자체가 늘어난 것과 내가 내기로 한 몫이 늘어난 것은 다른 문제라는 뜻입니다. 수입과 다른 지출이 그대로라면 내게 남는 돈은 줄어들겠지요.", "실제로 가족과 생활비를 나눠 내고 있다는 뜻은 아닙니다. 함께 내기로 한 돈이 있을 때 그중 내 몫이 매달 부담할 비용에 어떻게 연결되는지 설명하기 위한 예입니다."];
     assert.equal(await hourCopy.textContent(),hourLabel+hourLines.join(''));
     assert.equal(hourText.replace(/\s+/g,' '),[hourLabel,...hourLines].join(' '));
     assert(!/유리한 점:|주의할 점:|60만 원/.test(hourText));
     assert.equal(await hourCopy.locator('br').count(),6);
     stage='core-pair-reader-recap';
     const monthRecap=core.locator('#topic-saju_core-1');
     const summary=monthRecap.locator('summary');
     const monthCopy=monthRecap.locator('p');
     assert.match(await summary.textContent(),/별도 유료 가치로 보지 않음/);
     assert.equal(await monthRecap.evaluate(e=>e.open),false);
     await summary.scrollIntoViewIfNeeded();
     await summary.click();
     assert.equal(await monthRecap.evaluate(e=>e.open),true);
     const monthLabel="맡아 관리하는 돈을 쓸 수 있는 범위";
     assert.equal(await monthCopy.locator('strong').textContent(),monthLabel);
     const monthText=await renderedText(monthCopy,'#topic-saju_core-1 p',monthLabel);
     const monthLines=["태어난 달에 관한 사주 풀이에서는 맡은 일에 따라 돈이나 물건을 어디까지 쓸 수 있는지도 달라진다고 봅니다.", "가령 여러 사람이 공동으로 물건을 사기로 하고 필요한 돈을 한 사람에게 맡겼다고 해 봅시다. 돈이 모여 있어도 그중 정해진 물건값은 다른 용도로 마음대로 사용할 수 없습니다. 필요한 돈이나 물건을 마련할 수 있더라도 맡기로 한 일의 범위 안에서만 쓸 수 있다는 뜻입니다.", "앞의 풀이는 함께 내는 비용에서 내 몫을, 여기서는 맡은 돈이나 물건을 어디까지 쓸 수 있는지를 설명합니다. 이 부분은 출생월의 기존 무료 풀이이며 실제로 다른 사람의 돈을 맡았거나 어떤 일을 하고 있다는 사실을 알아낸 것은 아닙니다."];
     assert.equal(await monthCopy.textContent(),monthLabel+monthLines.join(''));
     assert.equal(monthText.replace(/\s+/g,' '),[monthLabel,...monthLines].join(' '));
     assert(!/유리한 점:|주의할 점:|120만 원/.test(monthText));
     assert.equal(await monthCopy.locator('br').count(),monthLines.length*2);
     assert(!/natal\.|겉글자|안쪽 글자|오행|[\p{Script=Han}]/u.test(await core.textContent()));
     await summary.click();
     assert.equal(await monthRecap.evaluate(e=>e.open),false);
     stage='core-pair-reader-layout';
     await layout(width+' core pair reader detail');
     stage='money-navigation';
     const link=page.locator('.report-contents a[href="#detail-money"]');
     await link.click();await page.locator('#detail-money').waitFor({state:'visible'});
     await layout(width+' money detail');
     stage='final-check';
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(report,12);
     stage='pressure-preview-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),pressureReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(pressureReport,11);
     const checkPressure=async()=>{
      stage='pressure-preview-body';
      const p=page.locator('#detail-saju_core .copy-block p').filter({hasText:'마감 일정을 조정할 때'});
      assert.equal(await p.count(),1);
      await p.scrollIntoViewIfNeeded();await p.waitFor({state:'visible'});
      await page.waitForFunction(()=>{
       const e=[...document.querySelectorAll('#detail-saju_core .copy-block p')].find(x=>x.textContent.includes('마감 일정을 조정할 때'));
       if(!e)return false;const b=e.getBoundingClientRect();
       return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&e.innerText.includes('업무 요청을 거절할 때');
      });
      const text=await p.innerText();
      assert(text.includes('담당자가 승인할 수 있는 납기'));
      assert(text.includes('대체 담당자가 있는지'));
      await layout(width+' pressure preview');
     };
     await checkPressure();
     stage='pressure-preview-cache';
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(pressureReport,11);
     await checkPressure();
     stage='third-report-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),thirdReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(thirdReport,12);
     assert.equal(await page.locator('#detail-year_2027 .copy-block').count(),3);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(thirdReport,12);
     stage='fourth-report-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),fourthReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(fourthReport,13);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(fourthReport,13);
     stage='fifth-report-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),fifthReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(fifthReport,12);
     // The second reviewed topic pair must show its own reader wording on
     // the actual mobile screen, not the money94 chapter or raw definitions.
     stage='fifth-report-cache';
     assert.equal(await core.locator('.copy-block').count(),2);
     const fifthTitle='갑작스러운 일을 맡게 된다면';
     assert.equal(await coreTitle.textContent(),fifthTitle);
     assert.equal(await renderedText(coreTitle,'#detail-saju_core .detail-head h3',fifthTitle),fifthTitle);
     const fifthHourLabel='맡을 일에 필요한 자원';
     assert.equal(await hourCopy.locator('strong').textContent(),fifthHourLabel);
     const fifthHourText=await renderedText(hourCopy,'#topic-saju_core-0 p',fifthHourLabel);
     assert(fifthHourText.includes('차나 장비를 빌릴 수 있는지에 따라 어디까지 맡을 수 있을지 달라집니다.'));
     assert(fifthHourText.includes('실제로 그런 일이 생긴다는 예측은 아닙니다.'));
     assert.equal(await hourCopy.locator('br').count(),4);
     assert.match(await summary.textContent(),/별도 유료 가치로 보지 않음/);
     assert.equal(await monthRecap.evaluate(e=>e.open),false);
     await summary.scrollIntoViewIfNeeded();
     await summary.click();
     assert.equal(await monthRecap.evaluate(e=>e.open),true);
     const fifthMonthLabel='새로운 자료를 이해하는 일과 꾸준히 드는 비용';
     assert.equal(await monthCopy.locator('strong').textContent(),fifthMonthLabel);
     const fifthMonthText=await renderedText(monthCopy,'#topic-saju_core-1 p',fifthMonthLabel);
     assert(fifthMonthText.includes('처음 접하는 자료를 자기 방식으로 이해하는 일'));
     assert.equal(await monthCopy.locator('br').count(),4);
     assert(!/natal\.|겉글자|안쪽 글자|오행|[\p{Script=Han}]/u.test(await core.textContent()));
     await summary.click();
     assert.equal(await monthRecap.evaluate(e=>e.open),false);
     await layout(width+' fifth reviewed core');
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(fifthReport,12);
     stage='sixth-report-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),sixthReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(sixthReport,13);
     assert.equal(await page.locator('#detail-stress .copy-block').count(),2);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(sixthReport,13);
     stage='seventh-report-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),seventhReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(seventhReport,13);
     assert.equal(await page.locator('#detail-money .copy-block').count(),3);
     assert.equal(await page.locator('#detail-career .copy-block').count(),2);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(seventhReport,13);
     stage='eighth-report-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),eighthReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(eighthReport,14);
     assert.equal(await page.locator('#detail-mbti_contradiction .copy-block').count(),5);
     assert.equal(await page.locator('#detail-relationship .copy-block').count(),2);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(eighthReport,14);
     stage='sf-variant-cache';
     await page.evaluate(report=>sessionStorage.setItem('reportCompleted',JSON.stringify({
      status:'ready',report,deliveryContractRequired:true})),sfReport);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(sfReport,14);
     assert.equal(await page.locator('#detail-mbti_contradiction .copy-block').count(),5);
     await page.reload({waitUntil:'domcontentloaded'});
     await assertReport(sfReport,14);
     stage='report-owner-retry';
     await page.evaluate(({id,token})=>{
      sessionStorage.removeItem('reportCompleted');
      sessionStorage.removeItem('reportQualityDraft');
      sessionStorage.setItem('reportJobId',id);
      sessionStorage.setItem('reportJobAccessToken',token);
     },{id:recoveryId,token:recoveryToken});
     recoveryActive=true;
     await page.reload({waitUntil:'domcontentloaded'});
     const retry=page.locator('#retryExistingReport');
     await retry.waitFor({state:'visible'});
     assert.equal(recoveryGets,1,'resume first checks the same stored job');
     assert.match(await page.locator('#reportBody').innerText(),/다시 결제하거나 새 보고서를 생성하지 말고/);
     assert.equal(await page.locator('#retryReport').count(),0);
     await layout(width+' owner retry after transport failure');
     await retry.click();
     // The next exact owner GET returns a temporary HTTP 503, rather than a
     // rejected fetch. It must remain separately recoverable, without POST.
     await retry.waitFor({state:'visible'});
     assert.equal(recoveryGets,2,'retry after transport failure uses the original owner job');
     assert.match(await page.locator('#reportBody').innerText(),/다시 결제하거나 새 보고서를 생성하지 말고/);
     assert.equal(await page.locator('#retryReport').count(),0);
     await layout(width+' owner retry after HTTP 503');
     await retry.click();
     await page.locator('#reportBody .report-contents').waitFor({state:'visible'});
     assert.equal(recoveryGets,3,'retry after HTTP 503 must only lookup the original owner job');
     assert.equal(await retry.count(),0);
     assert.equal(await page.locator('#reportBody .copy-block').count(),12);
     const recovered=await page.evaluate(()=>{
      const cached=JSON.parse(sessionStorage.getItem('reportCompleted'));
      return {jobId:sessionStorage.getItem('reportJobId'),report:cached.report};
     });
     assert.equal(recovered.jobId,null);
     assert.deepEqual(recovered.report,JSON.parse(JSON.stringify(report)));
     await layout(width+' owner report recovered');
     recoveryActive=false;
     stage='report-network-counts';
     const counts={prohibited,pageErrors,dialogs,configReads,recoveryGets};
     console.log('UI_MOBILE_FINAL_COUNTS='+JSON.stringify(counts));
     assert.deepEqual(counts,{prohibited:0,pageErrors:0,dialogs:0,configReads:1,recoveryGets:3});
     console.log('PASS local app input, Korean boundary errors, confirmation, free result, cached mock full report, reopen and owner GET retry at viewport '+width);
    }finally{await context.close();}
   }
  }finally{await browser.close();}
 }finally{server.close();}
}
probe().catch(err=>{console.error('UI_MOBILE_FAILURE_STAGE='+stage);console.error(err);process.exitCode=1;});
