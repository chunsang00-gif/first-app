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
const EXPECT=require('./qa-ui-mobile-content-expectations');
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
      const profileKey=new Map([[report,'money'],[pressureReport,'pressure'],[thirdReport,'money64'],[fourthReport,'money90'],[fifthReport,'money00'],[sixthReport,'stress86'],[seventhReport,'work62'],[eighthReport,'money94entp'],[sfReport,'moneysf']]).get(expectedReport);assert(profileKey);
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
      stage='annual-impact-content-'+profileKey;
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
      // Newly reviewed work/stress core reader copies are exact view-only
      // projections; preserve the raw archive and closed free-month recap.
      if([sixthReport,seventhReport].includes(expectedReport)){
       const view=expectedReport===seventhReport?{"title": "새 방법을 생각할 때 필요한 것", "keyJudgment": "방법을 바꾸자는 생각이 구체적이면 필요한 물건도 분명해집니다. 태어난 시간에 관한 사주에서는 이런 관계에 주목합니다.", "bodyLabels": ["아이디어를 구체화할 때", "출생월 풀이: 뜻밖의 요구와 내가 맡을 일"], "body": ["새 방법을 떠올렸다고 필요한 재료가 저절로 마련되는 것은 아닙니다. 태어난 시간에 관한 사주에서는 다른 방법을 구상하는 일이 필요한 돈이나 물건을 마련하는 데 도움이 된다고 봅니다.\n\n예를 들어 빗물이 들어오는 창문에 덮개를 달기로 했다면, 어떤 모양으로 바꿀지 정하는 과정에서 필요한 재료의 종류와 크기도 구체적으로 정할 수 있습니다. 무엇을 구해야 할지 알면 준비할 물건을 찾아보기 쉬워집니다.\n\n이 풀이는 실제로 아이디어가 뛰어나다거나 필요한 물건을 구할 수 있다는 뜻이 아닙니다. 새 기술을 배우는 데 어떤 도움이 필요한지는 아래 일 풀이에서 별도로 살펴봅니다.", "태어난 달에 관한 사주에서는 갑작스러운 요구를 얼마나 맡아야 하는지에 따라 각자가 할 수 있는 일의 범위도 달라진다고 봅니다. 기존 무료 풀이에 해당하며 실제 요청이나 직장 생활을 확인한 내용은 아닙니다."]}:{"title": "필요한 물건을 구할 수 있는 길", "keyJudgment": "당장 가진 물건이 없더라도 밖에서 필요한 것을 마련할 길이 있는지를 보는 풀이입니다.", "bodyLabels": ["가지고 있는 물건과 빌릴 수 있는 물건", "출생월 풀이: 맡은 역할과 함께 쓰는 물건"], "body": ["태어난 시간에 관한 사주에서는 밖에서 필요한 물건을 마련하는 일이 뜻밖의 요구에 대응하는 데 도움이 된다고 풉니다. 주목하는 것은 이미 가지고 있는 것뿐 아니라 밖에서 구할 수 있는 것까지입니다.\n\n가령 짐을 옮기는 데 필요한 도구가 집에 없더라도 빌릴 곳이 있다면 가능한 운반 방법은 달라집니다. 반대로 빌릴 곳이 없다면 같은 방법을 그대로 쓸 수는 없습니다. 이미 가진 것과 밖에서 마련할 수 있는 것이 서로 다른 이유입니다.\n\n실제로 도구를 갖고 있거나 빌릴 수 있는지, 뜻밖의 부탁을 받았는지는 알 수 없습니다.", "태어난 달에 관한 사주에서는 어떤 역할을 맡았는지에 따라 함께 쓰는 물건이나 돈을 나눌 수 있는 범위도 달라진다고 봅니다. 맡은 역할이 있다고 모든 공동 자원을 자유롭게 쓸 수 있는 것은 아닙니다.\n\n태어난 해는 호랑이, 달은 원숭이로 표시됩니다. 전통 사주표에서 두 표시는 서로 마주 보는 조합이지만 실제 갈등이나 어느 한쪽이 더 강하다는 뜻은 아닙니다. 이 내용은 기존 무료 풀이의 복습입니다."]};
       stage='core-pair-reader-detail';const detail=page.locator('#detail-saju_core'),heading=detail.locator('.detail-head h3');
       assert.equal(await heading.textContent(),view.title);await revealDetail(heading);assert.equal(await heading.innerText(),view.title);
       assert.equal(await detail.locator(':scope > p').textContent(),view.keyJudgment);assert.equal(await detail.locator('.copy-block').count(),2);
       const recap=detail.locator('#topic-saju_core-1'),summary=recap.locator('summary');assert.equal(await recap.evaluate(e=>e.open),false);assert.match(await summary.textContent(),/별도 유료 가치로 보지 않음/);
       for(const i of [0,1]){
        stage=i===0?'core-pair-reader-hour':'core-pair-reader-recap';if(i===1){await revealDetail(summary);await summary.click();assert.equal(await recap.evaluate(e=>e.open),true);}
        const selector='#topic-saju_core-'+i+' p',p=page.locator(selector),label=view.bodyLabels[i],lines=view.body[i].split('\n\n');
        assert.equal(await p.locator('strong').textContent(),label);assert.equal(await p.textContent(),label+lines.join(''));assert.equal(await p.locator('br').count(),lines.length*2);
        await revealDetail(p);await page.waitForFunction(({selector,label,lines})=>{const e=document.querySelector(selector);if(!e)return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&[label,...lines].every(t=>e.innerText.includes(t));},{selector,label,lines});
        assert.equal((await p.innerText()).replace(/\s+/g,' '),[label,...lines].join(' '));await layout(width+' exact work/stress core');
       }
       await revealDetail(summary);await summary.click();assert.equal(await recap.evaluate(e=>e.open),false);
       assert(!/natal\.|겉글자|안쪽 글자|오행|[\p{Script=Han}]/u.test(await detail.textContent()));
      }
      // A verified native anchor gets exactly one subtitle; ordinary legacy and
      // grouped paths remain on their previous generic h2. Keep all body checks.
      {
       const mbti=expectedReport.sections.find(s=>s.id==='mbti_contradiction');
       if(mbti){
        const expectedTitle=EXPECT.mbtiHeaders[profileKey]??undefined;
        const family=EXPECT.visibleMbtiFamily[profileKey]||null;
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
         const displayTitle=expectedContext?'함께 쓰는 돈이라면 누구와 상의할까':expectedWork?'새 기술을 배우려는데 뜻밖의 일이 생긴다면':family?.subtitle||mbti.title;
         assert.equal(await subtitle.textContent(),displayTitle);
         await revealDetail(subtitle);
         assert.equal(await subtitle.innerText(),displayTitle);
         await layout(width+' verified MBTI subtitle');
        }
        if(family){
         assert(!expectedContext&&!expectedWork&&!expectedStress);
         const selector='#topic-mbti_contradiction-0 p:has(> strong)',p=detail.locator(selector),heading=family.label,lines=family.paragraphs;
         assert.equal(await detail.locator(':scope > p').textContent(),family.keyJudgment);
         assert.equal(await p.count(),1);assert.equal(await p.locator('strong').textContent(),heading);
         assert.equal(await p.textContent(),heading+lines.join(''));assert.equal(await p.locator('br').count(),lines.length*2);
         stage='mbti-role-family-visible-'+profileKey;await revealDetail(p);
         await page.waitForFunction(({selector,heading,lines})=>{const e=document.querySelector(selector);if(!e)return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&[heading,...lines].every(t=>e.innerText.includes(t));},{selector,heading,lines});
         assert.equal((await p.innerText()).replace(/\s+/g,' '),[heading,...lines].join(' '));
         await layout(width+' role-family MBTI detail');
        }
        if(expectedContext){
         const expectedJudgment='내 돈을 비교하는 기준과 함께 내기로 한 비용은 별개의 문제입니다.',p=detail.locator('#topic-mbti_contradiction-0 p:has(> strong)'),selector='#topic-mbti_contradiction-0 p:has(> strong)';
         assert.equal(moneyContext.title,'함께 쓰는 돈이라면 누구와 상의할까');assert.equal(moneyContext.keyJudgment,expectedJudgment);
         assert.equal(await detail.locator(':scope > p').textContent(),expectedJudgment);
         const heading='내가 비교할 돈과 함께 쓰기로 한 돈',lines=moneyContext.projection.text.split('\n\n');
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
         const context=expectedWork?workContext:stressContext,p=detail.locator('#topic-mbti_contradiction-0 p:has(> strong)'),selector='#topic-mbti_contradiction-0 p:has(> strong)';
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
      stage='mbti-source-fold-'+profileKey;
      const mbtiSourceFold=page.locator('.mbti-free-month-original');
      if(await mbtiSourceFold.count()){
       assert.equal(await mbtiSourceFold.count(),1);const original=mbtiSourceFold.locator('div'),raw=expectedReport.sections.find(s=>s.id==='mbti_contradiction').body[0];
       assert.equal(await mbtiSourceFold.evaluate(e=>e.open),false);assert(!(await original.isVisible()));
       await mbtiSourceFold.locator('summary').tap();assert(await original.isVisible());assert((await original.textContent()).replace(/\s+/g,'').includes(raw.replace(/\s+/g,'')));
       await mbtiSourceFold.locator('summary').tap();assert(!(await original.isVisible()));
       await page.emulateMedia({media:'print'});assert(await original.isVisible());await page.emulateMedia({media:'screen'});
      }
      stage='mbti-notice-'+profileKey;const dimensionNotice=EXPECT.notice;
      assert.equal((await page.locator('#detail-mbti_contradiction').textContent()).split(dimensionNotice).length-1,expectedReport===pressureReport?0:1);
      // Exact source-owned MBTI projections: all four dimensions are
      // checked here on actual normal, re-opened reports. Other rows stay raw.
      if([sfReport,eighthReport].includes(expectedReport)){
       const section=expectedReport.sections.find(s=>s.id==='mbti_contradiction');
       const type=expectedReport.meta.mbti;
       assert.equal(type,expectedReport===sfReport?'ISFP':'ENTP');
       const copy={
 S:['확인한 사실부터 보기','새 정보를 받아들일 때 구체적인 사실과 직접 경험부터 살피는 방식을 선호한다는 뜻입니다. 자료에 적힌 내용과 아직 확인하지 못한 부분을 나눠 두면 무엇을 더 알아야 하는지 분명해집니다. 실제 기억력이나 정보 판단의 정확성을 평가한 것은 아닙니다.'],
 N:['정보 사이의 연결 살피기','새 정보를 받아들일 때 서로 어떻게 연결되고 어떤 가능성이 있는지를 먼저 떠올리는 방식을 선호한다는 뜻입니다. 여러 가능성을 생각하더라도 확인된 정보와 아직 가정인 부분을 나눠 볼 수 있습니다. 실제 창의력이나 판단의 정확성을 측정한 것은 아닙니다.'],
 T:['같은 기준으로 선택하기','선택할 때 앞뒤가 맞는지, 같은 기준으로 비교할 수 있는지를 먼저 살피는 방식을 선호한다는 뜻입니다. 상황이 다르면 어느 경우에 예외를 둘 수 있는지도 따져볼 수 있습니다. 실제 지능이나 공감 능력, 판단의 우열을 평가한 것은 아닙니다.'],
 F:['중요한 가치와 다른 사람의 입장','선택할 때 자신이 중요하게 여기는 가치와 다른 사람에게 미칠 영향을 먼저 살피는 방식을 선호한다는 뜻입니다. 선택의 영향을 받는 사람이 있다면 그 입장을 함께 고려하는 기준입니다. 실제 친절함이나 공감 능력, 논리적 판단 능력을 평가한 것은 아닙니다.'],
 I:['혼자 생각을 정리할 시간','다른 사람과 이야기하기 전에 혼자 생각을 정리하는 편이 편안하다는 뜻입니다. 의견을 말하기 전에 궁금한 점을 적어 두는 것도 한 방법이겠지요. 말수가 적거나 사람을 사귀기 어렵다는 뜻은 아닙니다.'],
 E:['이야기를 나누며 생각 정리하기','다른 사람과 대화하거나 같이 활동하면서 생각을 정리하는 편을 선호한다는 뜻입니다. 대화 중 새 질문이나 관점을 발견할 수도 있습니다. 실제 말수나 사회성을 평가한 것은 아닙니다.'],
 J:['일정을 미리 정해 두기','결정할 일을 먼저 정하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다. 마감이 있는 일과 미리 정하기 어려운 일을 구별해 두면 상황이 달라져도 계획을 조정할 수 있습니다. 실제 성실함이나 마감 준수 여부를 평가한 것은 아닙니다.'],
 P:['새 상황에 맞춰 바꿀 여유','새로운 정보가 들어올 때 계획을 바꿀 여지를 남겨 두는 쪽을 선호한다는 뜻입니다. 바꿀 수 있는 일정과 기다리면 선택할 기회가 사라지는 일을 나눠 생각할 수 있습니다. 일을 미루거나 마감을 어기는 사람이라는 뜻은 아닙니다.']
};
       const notice='아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.';
       const firstDimension=section.bodyTopics.findIndex(t=>['information','judgment','energy','planning'].includes(t));
       for(let index=0;index<section.bodyTopics.length;index++){
        const topic=section.bodyTopics[index];
        const locator='#topic-mbti_contradiction-'+index+' p'+(topic==='agreement'?':has(> strong)':'');
        const paragraph=page.locator(locator);
        if(!['information','judgment','energy','planning'].includes(topic)){
         if(topic==='agreement'&&[sfReport,eighthReport].includes(expectedReport)){
          const view=require('./report-native-mbti-money-context-view').project(section,expectedReport);assert(view);
          assert.equal(await paragraph.textContent(),view.projection.label+view.projection.text.split('\n\n').join(''));
         }else assert.equal(await paragraph.textContent(),section.body[index]);
         continue;
        }
        const code=type[{information:1,judgment:2,energy:0,planning:3}[topic]];
        const [heading,text]=copy[code],lines=index===firstDimension?[notice,text]:[text];
        assert.equal(await paragraph.count(),1);
        assert.equal(await paragraph.locator('strong').textContent(),heading);
        assert.equal(await paragraph.textContent(),heading+lines.join(''));
        assert.equal(await paragraph.locator('br').count(),lines.length*2);
        assert(!(await paragraph.textContent()).includes(section.body[index]));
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
        stage='mbti-dimension-'+profileKey;
       }
       assert.equal((await page.locator('#detail-mbti_contradiction').textContent()).split(notice).length-1,1);
      }
      // Current exact annual repeat copy is reader-only. Raw Q1 source
      // assertion remains independent; no new chapter or event prediction.
      for(const [id,expected] of Object.entries(EXPECT.visibleAnnualRepeatFamily[profileKey]||{})){
       const raw=expectedReport.sections.find(s=>s.id===id);assert(raw);
       assert.equal(raw.title,expected.rawTitle);assert.equal(raw.keyJudgment,expected.rawJudgment);assert.equal(raw.bodyLabels[0],expected.rawLabel);assert.equal(raw.body[0],expected.rawBody);
       const detail=page.locator('#detail-'+id),subtitle=detail.locator('.report-chapter-subtitle'),selector='#topic-'+id+'-0 p',p=detail.locator(selector),heading=expected.label,lines=expected.paragraphs;
       assert.equal(await subtitle.count(),1);assert.equal(await subtitle.textContent(),expected.subtitle);
       assert.equal(await detail.locator(':scope > p').textContent(),expected.keyJudgment);
       assert.equal(await p.count(),1);assert.equal(await p.locator('strong').textContent(),heading);
       assert.equal(await p.textContent(),heading+lines.join(''));assert.equal(await p.locator('br').count(),lines.length*2);
       stage='annual-repeat-family-subtitle-'+id;await revealDetail(subtitle);assert.equal(await subtitle.innerText(),expected.subtitle);await layout(width+' annual repeat subtitle');
       stage='annual-repeat-family-body-'+id;await revealDetail(p);
       await page.waitForFunction(({selector,heading,lines})=>{const e=document.querySelector(selector);if(!e)return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&[heading,...lines].every(t=>e.innerText.includes(t));},{selector,heading,lines});
       assert.equal((await p.innerText()).replace(/\s+/g,' '),[heading,...lines].join(' '));await layout(width+' annual repeat body');
      }
      const excerpts=EXPECT.excerpts[profileKey];assert(Array.isArray(excerpts));
      assert(excerpts.length||[report,pressureReport,sfReport].includes(expectedReport));
      for(const [sectionId,expected] of excerpts){
      stage='detail-excerpt-'+profileKey+'-'+sectionId;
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

      stage='report-summary-'+profileKey;
      const finalCard=page.locator('#reportBody .final-card');
      await finalCard.scrollIntoViewIfNeeded();
      assert((await finalCard.innerText()).includes(expectedReport.finalJudgment.headline));
      const balanced=require('./report-native-balanced-recap-view').project(expectedReport);
      const eligible=['money94entp','work62','stress86'].includes(profileKey);
      assert.equal(!!balanced,eligible);
      if(eligible){
       assert.deepEqual(balanced.originalStrengths,expectedReport.finalJudgment.strengths);
       assert.deepEqual(balanced.originalWatchouts,expectedReport.finalJudgment.watchouts);
       assert.equal(balanced.heading,'앞선 풀이에서 다시 볼 점');
       const recap=finalCard.locator('.report-balanced-recap'),fold=recap.locator('.report-source-fold');
       const link=recap.locator('.report-flow-link a'),href='#topic-'+balanced.chapterId+'-'+balanced.topicIndex;
       assert.equal(await recap.count(),1);assert.equal(await link.count(),1);
       assert.equal(await link.getAttribute('href'),href);assert.equal(await link.textContent(),balanced.linkText);
       assert.equal(await page.locator(href).count(),1);
       assert.equal(await recap.locator(':scope > p strong').textContent(),balanced.heading);
       assert.equal(await fold.evaluate(e=>e.open),false);
       assert.equal(await fold.locator('summary').textContent(),'기존 총평의 살려 볼 점·주의할 점');
       assert.equal(await finalCard.locator('.final-strengths,.final-watchouts').count(),0);
       const summary=fold.locator('summary');await summary.scrollIntoViewIfNeeded();await summary.click();
       assert.equal(await fold.evaluate(e=>e.open),true);
       const lists=fold.locator('ul');assert.equal(await lists.count(),2);
       assert.deepEqual(await lists.nth(0).locator('li').allTextContents(),balanced.originalStrengths);
       assert.deepEqual(await lists.nth(1).locator('li').allTextContents(),balanced.originalWatchouts);
       const labels=await page.evaluate(report=>window.REPORT_READER_EXPORT.verifiedConditionalRecapLabels(report,window.REPORT_VALIDATOR.validate(report)),expectedReport);
       assert(labels);assert.equal(await fold.locator('.conditional-recap-note').textContent(),labels.note);
       assert.deepEqual(await fold.locator('p strong').allTextContents(),[labels.strengths,labels.watchouts]);
       for(const original of [...balanced.originalStrengths,...balanced.originalWatchouts])assert((await fold.innerText()).includes(original));
       await layout(width+' verified balanced recap');await summary.click();assert.equal(await fold.evaluate(e=>e.open),false);
      }else{
       assert.equal(await finalCard.locator('.report-balanced-recap').count(),0);
       assert((await page.locator('#reportBody .final-strengths').innerText()).includes(expectedReport.finalJudgment.strengths[0]));
       // The ordinary money + optional all-dimensions variant share the
       // independently reviewed day-hidden promise triangle. Only its visible
       // watchout was shortened; preserve the exact original report/receipt.
       const watchouts=page.locator('#reportBody .final-watchouts');
       if(['money','moneysf'].includes(profileKey)){
        const original='함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.';
        const reviewed='책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.';
        assert.deepEqual(expectedReport.finalJudgment.watchouts,[original]);
        const relationship=expectedReport.sections.find(s=>s.id==='relationship');
        assert.deepEqual(relationship.bodyTopics,['closeness']);
        assert.equal(relationship.evidence[0].split(' / 해석: ')[0],'closeness: natal.day.hidden.戊 (일지 戊 편재); natal.day.hidden.辛 (일지 辛 정관); natal.day.hidden.丁 (일지 丁 상관)');
        assert.deepEqual(await watchouts.locator('li').allTextContents(),[reviewed]);
        assert(!(await watchouts.innerText()).includes(original));
        const cached=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('reportCompleted')).report);
        assert.deepEqual(cached,expectedReport);
       }else assert((await watchouts.innerText()).includes(expectedReport.finalJudgment.watchouts[0]));
      }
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
