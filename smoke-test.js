const {spawn}=require('child_process');const assert=require('assert');const Q=require('./report-quality-node');
const IDS=Q.IDS;
function mockReport(){
 const bodies={
  saju_core:'새로운 일을 맡을 때 혼자 해 보는 경우와 다른 사람에게 방법을 묻는 경우를 나눠 설명합니다. 바로 답해야 하는 상황에서는 충분히 시간을 갖고 고를 때와 무엇이 달라지는지 살펴봅니다. 실제 개인에 대한 판단이 아닌 연결 상태 검사용 예문입니다.',
  mbti_contradiction:'겉으로 표현하는 반응과 사주 계산에서 읽히는 내부 반응이 같은 방향인지 비교합니다. 서로 어긋나는 지점에서는 한쪽을 정답으로 두지 않고 어떤 조건에서 표현 차이가 커지는지 분석합니다. 두 체계를 단순 대응하지 않는 것이 이 장의 핵심입니다.',
  decision:'선택 상황에서는 정보를 모으는 단계와 결론을 내리는 단계를 나누어 봅니다. 계산 근거가 가리키는 속도와 신중함이 실제 의사결정에서 어느 순서로 드러나는지 설명합니다. 결정을 미루는 경우와 빠르게 확정하는 경우의 조건 차이도 구분합니다.',
  money:'금전 영역은 수입 자체보다 비용 확대와 손실 허용 범위 그리고 같은 선택을 반복할 수 있는지를 중심으로 분석합니다. 사주 계산 근거와 성향 선호가 소비나 위험 판단에 어떤 기준을 더하는지 연결합니다. 다른 장의 성격 설명을 재사용하지 않습니다.',
  career:'일에서는 숙련도와 역할 범위 그리고 판단 권한을 따로 봅니다. 어떤 업무 구조에서 책임이 커지고 어떤 조건에서 자율성이 필요한지를 계산 근거와 성향 정보로 설명합니다. 직업명을 예언하지 않고 역할과 보상의 비대칭을 구분해 판단합니다.',
  relationship:'관계에서는 친밀도 자체보다 정보 공유 시점과 역할 조정 방식을 봅니다. 갈등이 생길 때 설명을 먼저 하는지 결론을 먼저 내리는지, 상대와 기대치를 언제 맞추는지가 핵심입니다. 사주에서 읽히는 서로 다른 관계 반응이 강화되거나 엇갈리는 조건을 분리합니다.',
  stress:'압박이 커질 때 평소 반응에서 무엇이 먼저 변하는지 분석합니다. 판단 속도와 표현량 그리고 직접 챙기려는 일이 얼마나 늘어나는지를 근거에 연결합니다. 스트레스 해소법을 일반 조언으로 제시하지 않고 과부하 시 나타날 수 있는 변화만 다룹니다.',
  integrated_judgment:'앞 장의 결론을 합산하지 않고 두 체계를 함께 볼 때만 드러나는 함께 볼 때 새로 보이는 점을 정리합니다. 사주에서 서로 다른 반응이 동시에 나타날 때 무엇이 강화되고 무엇이 상쇄되는지를 구분합니다. 모순을 없애지 않고 조건별 역할 차이로 해석합니다.',
  year_2027:'2027년의 계산 결과를 평생 성향과 구분해 비교합니다. 태어난 때와 해당 연도를 비교해 평소보다 더 자주 드러날 반응과 덜 드러날 반응이 있는지 확인합니다. 변화 근거가 약하면 변화가 크다고 만들지 않고 기존 패턴이 유지되는 쪽으로 판정합니다.',
  year_2027_money:'2027년 금전 판단은 평소 비용 기준과 비교해 손실 허용 범위와 반복 가능한 지출의 변화 여부를 봅니다. 해당 연도의 계산값이 책임이나 비용 부담을 더 키우는지 확인하고 근거가 약하면 기존 기준 유지로 설명합니다. 수입 증가 같은 사건은 확정하지 않습니다.',
  year_2027_career:'2027년 일에서는 평소 역할과 비교해 책임 범위와 판단권의 변화 가능성을 살핍니다. 연간 계산 근거가 기존 직업 성향을 더 강하게 만드는지 또는 다른 우선순위를 요구하는지 구분합니다. 이직이나 합격 같은 사건을 예측하지 않습니다.',
  year_2027_relationship:'2027년 관계는 평소 정보 공유와 역할 배분 방식에 연간 변화가 더해지는지를 봅니다. 시간 배분과 기대치 조정의 압력이 기존보다 강해지는지 비교하고 근거가 약하면 유지로 판정합니다. 특정 만남이나 결혼 같은 사건은 확정하지 않습니다.'
 };
 // Distinct offline-only paragraphs; don't fill later topics with the
 // same test sentence or suppress the real quality gate.
 const supplements={
  mbti_contradiction:{
   information:'입력한 성격 유형의 정보 선호는 구체적인 사실을 먼저 읽는 방식과 가능한 연결을 먼저 살피는 방식이라는 다른 질문을 가리킵니다. 실제 정보 처리 능력을 측정한 결과는 아닙니다.',
   judgment:'선택지의 일관된 원칙과 사람에게 미치는 영향을 판단 기준으로 보는 선호는 구별해서 다룹니다. 이는 감정의 유무나 개인의 인품을 판정한 자료가 아닙니다.',
   energy:'상호작용 선호를 질문할 때는 혼자 차분히 생각을 정리할지 대화하며 정리할지를 구분합니다. 이는 사회성이나 실제 말수에 대한 검사 결과를 뜻하지 않습니다.',
   planning:'일정을 확정하는 선호를 질문할 때는 미리 마감일을 정할지 선택지를 열어 두고 조정할지를 구분합니다. 이는 부지런함이나 실제 마감 준수 여부를 측정하지 않습니다.'
  },
  career:{change:'장기간의 전통적 시기 분류와 출생 당시의 일 관련 분류는 서로 다른 시간 범위의 자료입니다. 실제 두 세부 종류가 다를 때만 이를 설명하며 이직·승진을 예고하지 않습니다.'},
  relationship:{coordination:'태어난 날과 다른 출생 자리의 짝 관계가 겹침 없이 계산되면 두 위치의 연결 조건만 풀이합니다. 그 짝을 현실의 인연이나 결혼이 성립한다는 약속으로 바꾸지 않습니다.'},
  year_2027:{
   new_triad:'출생 당시 미완성이었던 세 자리 조합이 2027년의 새 글자로 완성된다면 전후의 구성 차이를 살펴볼 수 있습니다. 그 조합은 현실에서 좋은 일이 생긴다는 증거는 아닙니다.',
   root_contrast:'출생 사주에서 같은 종류의 숨은 글자를 품은 두 자리가 계산되더라도 2027년의 글자와 직접 충을 맺는 위치는 따로 구별해야 합니다. 한 자리의 충만으로 다른 뿌리가 사라지거나 실제 운이 약해진다고 판단하지 않습니다.'
  }
 };
 const judgments={
  saju_core:'처음 해 보는 일을 맡을 때 무엇부터 확인하는지 설명합니다.',
  mbti_contradiction:'외부 표현과 내부 반응의 간격이 두 체계의 핵심 차이입니다.',
  decision:'결정 전 정보 수집과 결정 후 실행 속도를 분리해서 봐야 합니다.',
  money:'금전 판단은 비용 확대와 손실 허용 범위를 우선 확인합니다.',
  career:'일의 적합성은 역할 범위와 판단 권한의 조합으로 구분합니다.',
  relationship:'관계의 변수는 정보 공유 시점과 역할 기대의 차이입니다.',
  stress:'압박 시에는 표현량과 챙기려는 일이 얼마나 늘어나는지가 먼저 드러납니다.',
  integrated_judgment:'두 체계의 충돌은 조건별 작동 차이로 통합해 해석합니다.',
  year_2027:'2027년 변화는 평소 패턴과 비교해 연간 근거가 있는 부분만 반영합니다.',
  year_2027_money:'2027년 돈은 평소보다 비용과 반복 가능성의 변화 여부를 봅니다.',
  year_2027_career:'2027년 일은 평소 역할에서 책임과 판단권이 달라지는지를 비교합니다.',
  year_2027_relationship:'2027년 관계는 기존 정보 공유와 시간 배분의 변화를 비교합니다.'
 };
 return {meta:{name:'',mbti:'모름',chart:{year:'甲子',month:'甲子',day:'甲子',hour:'甲子',calculationStatus:'complete'},targetYear:2027,versions:{ruleset:'test',prompt:'test',schema:'test'}},sections:Q.IDS.map((id,i)=>({id,title:'테스트 '+(i+1),mood:['confident','reflective','encouraging','cautious'][i%4],bodyTopics:Object.keys(require('./report-outline').topics[id]),bodyLabels:Object.keys(require('./report-outline').topics[id]).map((_,i)=>'검증 항목 '+i),body:Object.keys(require('./report-outline').topics[id]).map((topic,j)=>supplements[id]?.[topic]||bodies[id].split(/(?<=다\.)\s+/)[j]||('이 항목은 '+id+'의 '+topic+'에 관한 자료 점검을 위해 작성된 모의 문단입니다. 실제 개인의 과거 경험은 이 문장에서 주장하지 않습니다.')),keyJudgment:judgments[id],evidence:['검증된 계산 사실 '+i]})),cover:{headline:'선택을 확인하고 행동으로 옮기는 사람',description:'테스트용 개인별 요약 설명입니다.',keywords:['직접확인','실행력','의견표현'],highlights:['money','relationship','career'].map(id=>({sectionId:id,title:'선별 '+id,description:judgments[id]}))},finalJudgment:{headline:'다음 선택에 강점을 쓰세요',strengths:['확인하고 실행하는 선택'],watchouts:['다른 의견을 늦게 듣는 선택'],routines:[{trigger:'결정하기 전',action:'반대 의견 한 가지를 먼저 확인해보세요',reason:'누락된 정보를 찾는 데 도움이 됩니다'}],body:['전체 판단을 종합합니다.'],closingQuestion:'서로 다른 의견을 들은 뒤 판단하면 놓치기 쉬운 문제를 줄일 수 있습니다.',afterClosingText:''}}}

assert.equal(Q.validate(mockReport()).pass,true,JSON.stringify(Q.validate(mockReport()).errors));
const privateSourceOnly=mockReport();
privateSourceOnly.sections[0].evidence.push(
 'strength: natal.month.stem / 해석: qa_internal_source_token / 조건: 모의 / 한계: 사람 관찰 아님');
assert.equal(Q.validate(privateSourceOnly).pass,true,
 'internal source identifiers may remain in audit evidence without appearing to customers');
const visibleLeak=mockReport();
visibleLeak.sections[0].body[0]+=' qa_internal_source_token';
assert(Q.validate(visibleLeak).errors.includes('internal field leaked into prose'),
 'the SAME source token must still be rejected when it leaks into the actual reader-facing body');

const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'3210',REPORT_MODEL_URL:'http://127.0.0.1:3211/report'},stdio:'ignore'});
let modelCalls=0,editorialCalls=0,rejectFixture=false;
const model=httpServer();
function httpServer(){const http=require('http');const s=http.createServer((req,res)=>{if(req.method==='POST'&&req.url==='/report'){let b='';req.on('data',c=>b+=c);req.on('end',()=>{const p=JSON.parse(b||'{}');modelCalls++;if(p.editorialDraft){editorialCalls++;assert(p.editorialDraft.sections.length>=1&&p.editorialDraft.sections.length<=12);assert.ok(p.editorialTask)}if(p.stage==='synthesis'){assert(editorialCalls>=0);assert(p.completedReport.sections.length>=1&&p.completedReport.sections.length<=12);assert.deepEqual(p.requestedSections,[]);assert(p.includeCover&&p.includeFinal)}else{assert(!p.includeCover&&!p.includeFinal)}const full=mockReport();if(p.stage==='body'&&p.requestedSections?.includes('saju_core')){const thesis=require('./report-core-thesis').forPrompt(p);const first=full.sections.find(s=>s.id==='saju_core');const main=first.bodyTopics.indexOf('strength');if(main<0)throw Error('smoke must provide core month paragraph');first.body[main]+=' '+require('./qa/core-meaning-mock').body(p);}if(rejectFixture)full.sections[0].body[0]+=' 이 점이 중요합니다.';const ids=p.requestedSections||IDS,sections=full.sections.filter(x=>ids.includes(x.id));
if(p.stage==='body')for(const section of sections){
 const tasks=p.analysisGuidance?.editorialBlueprint?.[section.id]?.topicTasks;
 if(!tasks)throw Error('smoke missing actual preflight topic plan: '+section.id);
 const allowed=section.bodyTopics.map((topic,i)=>({topic,i}))
  .filter(({topic})=>tasks[topic]?.mode!=='state-limits');
 section.bodyTopics=allowed.map(x=>x.topic);
 section.bodyLabels=allowed.map(x=>section.bodyLabels[x.i]);
 section.body=allowed.map(x=>section.body[x.i]);
 // An old fixture used "검증된 계산 사실" with no canonical references.
 // That could pass the prose validator but NOT the independent source
 // coverage check. Build evidence from the actual provider-bound scope.
 const sourcePlan=require('./report-generation-request').compile(p);
 section.evidence=section.bodyTopics.map(topic=>{
  const rows=sourcePlan.task.chapters[section.id]?.topics[topic]?.citableFacts||[];
  const cited=rows.filter(row=>row.id.startsWith('natal.')||row.id.startsWith('annual.')||
   row.id.startsWith('facts.')||row.id==='person.mbti');
  if(!cited.length)throw Error('smoke active topic has no canonical cited source: '+section.id+':'+topic);
  return topic+': '+cited.slice(0,3).map(row=>row.id+
   (row.position?' ('+row.position+' '+(row.stem||'')+' '+(row.tenGod||'')+')':'')).join('; ')+
   ' / 해석: '+section.title+'의 '+topic+' 근거를 연결한 모의 데이터'+
   ' / 조건: 합성 테스트 / 한계: 실제 생활 행동을 관찰한 결과가 아님';
 });
 if(!section.bodyTopics.includes(p.analysisGuidance.editorialBlueprint[section.id].anchorTopic))
  throw Error('smoke mocked body is missing the active anchor: '+section.id);
}
res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({sections,finalJudgment:p.includeFinal?full.finalJudgment:null,cover:p.includeCover?full.cover:null}))});return}res.writeHead(404);res.end()});s.listen(3211);return s}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{try{await wait(700);const healthResponse=await fetch('http://127.0.0.1:3210/api/health');assert.equal(healthResponse.status,200);const health=await healthResponse.json();assert.equal(health.status,'ok');assert.ok(Object.hasOwn(health,'deployCommit'));assert.ok(!JSON.stringify(health).includes('OPENAI_API_KEY'));console.log('PASS health endpoint exposes deploy commit without secrets');const home=await fetch('http://127.0.0.1:3210/?utm_source=smoke');assert.equal(home.status,200);const html=await home.text();assert.ok(html.includes('SAJU × MBTI'));assert.ok(html.includes('data-step="1"'));assert.ok(html.includes('data-step="2"'));assert.ok(html.includes('data-step="3"'));assert.ok(html.includes('id="reportBody"'));assert.ok(html.includes('report-renderer.js'));assert.ok(html.includes('live-report-ui.js'));assert.ok(html.includes('report-checkout-ui.js'));assert.equal((await fetch('http://127.0.0.1:3210/report-checkout-ui.js')).status,200);console.log('PASS root page, 3-step UI, and report scripts');for(const privatePath of ['/server.js','/report-schema.json','/.env','/node_modules/lunar-javascript/index.js','/qa-kst-2027-month-calendar.js','/qa-2027-month-role-feasibility.js','/qa-35-delivery-evidence-audit.js'])assert.equal((await fetch('http://127.0.0.1:3210'+privatePath)).status,404);const invalid=await fetch('http://127.0.0.1:3210/api/calculate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({calendar:'solar',birthDate:'2000-02-30',gender:'male',unknownBirthTime:true})});assert.equal(invalid.status,422);
for(const birthDate of ['2999-01-01','2026-12-01']){
 const calendar=birthDate==='2026-12-01'?'lunar':'solar';
 const response=await fetch('http://127.0.0.1:3210/api/calculate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({calendar,birthDate,gender:'male',unknownBirthTime:true})});
 assert.equal(response.status,422,'future '+calendar+' date must fail at HTTP boundary');
}
const validLunar=await fetch('http://127.0.0.1:3210/api/calculate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({calendar:'lunar',birthDate:'2026-09-01',gender:'male',unknownBirthTime:true,mbti:'모름'})});
assert.equal(validLunar.status,200,'valid past lunar date must pass at HTTP boundary');
console.log('PASS HTTP blocks private files and invalid/future solar-lunar dates while accepting valid lunar input');for(const asset of require('./assets/characters/manifest.json').assets){const r=await fetch('http://127.0.0.1:3210/assets/characters/'+asset.file);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert((await r.arrayBuffer()).byteLength>10000)}console.log('PASS all 18 character images served with image/webp MIME');for(const asset of require('./assets/result/manifest.json').assets){const r=await fetch('http://127.0.0.1:3210/assets/result/'+asset.file);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert((await r.arrayBuffer()).byteLength>1000)}console.log('PASS all '+require('./assets/result/manifest.json').assets.length+' reference-style assets served with image/webp MIME');const input={calendar:'solar',birthDate:'2000-06-15',birthTime:'12:00',birthplace:'서울',gender:'female',mbti:'모름',name:''};const r=await fetch('http://127.0.0.1:3210/api/calculate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});assert.equal(r.status,200);const x=await r.json();assert.equal(x.status,'ready');assert.equal(x.targetYear.pillar,'丁未');assert.ok(x.chart.year&&x.chart.month&&x.chart.day&&x.chart.hour);console.log('PASS calculate API end-to-end');
const coverageResponse=await fetch('http://127.0.0.1:3210/api/report-coverage',{
 method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify(input)});
assert.equal(coverageResponse.status,200);
assert.equal(coverageResponse.headers.get('cache-control'),'no-store');
const estimated=await coverageResponse.json();
assert.equal(estimated.status,'ready');
assert.equal(Object.hasOwn(estimated,'readingSample'),false);
assert.equal(Object.hasOwn(estimated,'interpretivePreviews'),false);
// The scope may disclose overlap with free readings, never their full text
// or internal provenance. Compare against the actual server-side free cards.
const actualPublic=require('./report-product-coverage').calculate(input);
for(const card of [...actualPublic.readingSample.cards,...actualPublic.interpretivePreviews])
 assert(!JSON.stringify(estimated).includes(card.text));
const candidateIds=estimated.estimate.chapters.flatMap(c=>c.eligibleTopics.map(t=>c.id+'.'+t.id));
assert(require('./report-value-disclosure').validate(estimated.valueDisclosure,{scope:'candidate',topicIds:candidateIds}));
assert.equal(estimated.valueDisclosure.independentPaidValueApproved,false);
assert(!/natal\.|facts\.|annual\.stem|person\.mbti/.test(JSON.stringify(estimated.valueDisclosure)));
assert.equal(estimated.catalog.chapterDefinitions,12);
assert.equal(estimated.catalog.topicDefinitions,35);
assert.equal(estimated.productProposal.kind,'chart-specific-evidence-scoped-product-proposal-v1');
assert.equal(estimated.productProposal.plannedChapterCount,estimated.estimate.plannedChapters);
assert.equal(estimated.productProposal.topicCandidateUpperBound,
 estimated.estimate.evidenceEligibleTopicUpperBound);
assert.equal(estimated.productProposal.paymentEnabled,false);
assert.equal(estimated.productProposal.humanEditorialApproved,false);
assert.equal(estimated.productProposal.fixed12ChaptersPromised,false);
assert.equal(estimated.productProposal.fixed35TopicsPromised,false);
assert(estimated.estimate.plannedChapters>=4);
assert(estimated.estimate.evidenceEligibleTopicUpperBound<=22);
assert.equal(estimated.estimate.chapters.reduce((n,ch)=>n+ch.eligibleTopics.length,0),
 estimated.estimate.evidenceEligibleTopicUpperBound);
assert(estimated.estimate.chapters.filter(ch=>!ch.includedInPlan)
 .every(ch=>ch.eligibleTopics.length===0));
assert(estimated.estimate.chapters.filter(ch=>ch.includedInPlan)
 .every(ch=>ch.eligibleTopics.every(t=>typeof t.title==='string'&&t.title.length>8)));
assert(estimated.estimate.chapters.find(ch=>ch.id==='money')
 .eligibleTopics.every(t=>t.id!=='risk'),'disabled financial loss prediction must not be advertised');
assert.equal(estimated.purchaseEnabled,false);
assert.equal(estimated.paymentVerificationAvailable,false);
assert.equal(estimated.modelCalls,0);
assert.equal(JSON.stringify(estimated).includes('서울'),false);
const invalidCoverage=await fetch('http://127.0.0.1:3210/api/report-coverage',{
 method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({...input,birthDate:'2000-02-30'})});
assert.equal(invalidCoverage.status,422);
const invalidScope=await invalidCoverage.json();
assert.equal(invalidScope.status,'blocked');
const servedUI=await(await fetch('http://127.0.0.1:3210/live-report-ui.js')).text();
const servedApiClient=await(await fetch('http://127.0.0.1:3210/report-api-contract.js')).text();
assert(servedUI.includes('showCoverage(lastAnalysis.calculationInput,isCurrent)'),
 'free coverage must use the active-view guard to prevent stale screen updates');
assert(servedUI.includes('현재 유료 구매와 정식 보고서 생성은 준비 중입니다'));
assert(servedUI.includes('catalog.chapterDefinitions')&&servedUI.includes('catalog.topicDefinitions'),'HTTP UI must use actual scope counts');
assert(!servedUI.includes('12개 장을 작성한 뒤'),'HTTP free-scope UI must not promise paid generation');
assert(servedUI.includes('returnFromCoverageError'),'HTTP free-scope UI must allow failure recovery');
assert(servedUI.includes('맞춤형 심화 풀이 구성안')&&
 servedUI.includes('proposal.mainChapterCount')&&
 servedUI.includes('proposal.conditionalChapterCount')&&
 servedUI.includes('조건부 2027년 분야별')===false,
 'HTTP buyer-facing UI must render computed main and annual supplemental groups, not old fixed promises');
assert(servedUI.includes('별도 계산 근거가 있는 2027년 추가 분야'),
 'conditional annual source group must be visible separately');
assert(servedUI.includes('작성 후보 질문 보기')&&servedUI.includes('x.eligibleTopics.map'),
 'HTTP reader must render exact source-eligible questions rather than fabricated fixed 35 topics');
assert(servedUI.includes('지금은 구성안만 확인할 수 있습니다. 현재 화면에서는 풀이 본문을 제공하지 않습니다. 실제 원고 검증과 판매 승인이 완료되기 전에는 결제할 수 없습니다.'));
assert(!servedUI.includes('sample.cards.map')&&!servedUI.includes('interpretivePreviews'),
 'purchase UI must not render an interpretation before payment');
assert(servedApiClient.includes("'/api/report-coverage'"));
console.log('PASS actual HTTP pre-purchase coverage, invalid birth rejection, no paid call, UI disclosure');

const mbtiTypes=['INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP','ISTJ','ISTP','ESTJ','ESTP','ISFJ','ISFP','ESFJ','ESFP','모름'];
const apiProfiles=[
 {calendar:'solar',birthDate:'1990-05-15',birthTime:'10:30',gender:'male'},
 {calendar:'solar',birthDate:'1988-08-21',birthTime:'22:10',gender:'female'},
 {calendar:'lunar',birthDate:'1995-05-12',birthTime:'14:20',gender:'female'},
 {calendar:'solar',birthDate:'2001-11-03',birthTime:'',unknownBirthTime:true,gender:'male'}
];
for(const profile of apiProfiles)for(const mbti of mbtiTypes){
 const response=await fetch('http://127.0.0.1:3210/api/calculate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...profile,mbti})});
 assert.equal(response.status,200,'API '+JSON.stringify({...profile,mbti}));
 const packet=await response.json();
 assert.equal(packet.status,'ready');
 assert.equal(Boolean(packet.chart.hour),!profile.unknownBirthTime);
 assert.equal(packet.calculationInput.mbti,mbti);
}
console.log('PASS all 68 solar/lunar, known/unknown-hour, MBTI HTTP calculation cases');const rr=await fetch('http://127.0.0.1:3210/api/report',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({analysisInput:x,requestId:'smoke-unique-job-20261011'})});assert.equal(rr.status,202);const started=await rr.json();assert.equal(started.status,'processing');assert.ok(started.jobId);assert.match(started.accessToken,/^[a-f0-9]{64}$/);const duplicate=await fetch('http://127.0.0.1:3210/api/report',{method:'POST',headers:{'content-type':'application/json','x-report-access-token':started.accessToken},body:JSON.stringify({analysisInput:x,requestId:'smoke-unique-job-20261011'})});assert.equal(duplicate.status,202);assert.equal((await duplicate.json()).jobId,started.jobId,'identical request must reuse the existing paid job');const denied=await fetch('http://127.0.0.1:3210/api/report-status?id='+encodeURIComponent(started.jobId));
assert.equal(denied.status,403,'a known job id alone must never reveal private paid report');
console.log('PASS repeated user request shares one paid generation job');let done=null,failedState=null;for(let i=0;i<20;i++){await wait(100);const sr=await fetch('http://127.0.0.1:3210/api/report-status?id='+encodeURIComponent(started.jobId),{headers:{'x-report-access-token':started.accessToken}});const sx=await sr.json();if(sr.status===200&&sx.status==='ready'){done=sx;break}if(sx.status!=='processing'){failedState={http:sr.status,status:sx.status,code:sx.code,issues:sx.qa?.releaseGate?.failedTechnicalChecks||[],errors:(sx.qa?.errors||[]).slice(0,4)};break}}assert.ok(done,'async report job did not complete: '+JSON.stringify(failedState));assert.equal(done.qualityWarning,undefined);const report=done.report;assert(report.sections.length>=1&&report.sections.length<=12);assert.equal(report.sections[0].id,'saju_core');assert(report.sections.some(s=>s.id==='year_2027'),'annual overview remains');assert.equal(report.meta.mbti,'모름');assert.equal(report.meta.profileBalance.mode,'saju-only');assert.ok(report.meta.profileBalance.note.includes('사주 결과'));assert.ok(report.meta.profileBalance.scaleLabel.includes('측정한 점수가 아닙니다'));assert.ok(!report.finalJudgment.closingQuestion.endsWith('?'));assert.equal(report.cover.keywords[0],'직접확인');assert.equal(report.sections[0].bodyLabels.length,2);assert.equal(report.sections.find(s=>s.id==='money').mood,'cautious');assert(!report.sections.some(s=>['decision','stress','integrated_judgment'].includes(s.id)),'buyer-neutral repetitive chapters must not appear in adaptive-v1 HTTP delivery');assert.equal(report.finalJudgment.routines[0].trigger,'결정하기 전');console.log('PASS evidence-selected report API end-to-end with cover, content moods, paragraph labels and final routines');assert(modelCalls>=2&&modelCalls<=7);assert.equal(editorialCalls,0);rejectFixture=true;const badStart=await (await fetch('http://127.0.0.1:3210/api/report',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({analysisInput:x})})).json();let rejected;for(let i=0;i<20;i++){await wait(100);const res=await fetch('http://127.0.0.1:3210/api/report-status?id='+badStart.jobId,{headers:{'x-report-access-token':badStart.accessToken}});const value=await res.json();if(value.status!=='processing'){rejected={http:res.status,...value};break}}assert.equal(rejected.http,422);assert.equal(rejected.code,'REPORT_QUALITY_REJECTED');assert.ok(rejected.report);assert.ok(rejected.qa);console.log('PASS full-report editorial review and rejection without exposing failed report')}catch(e){console.error('FAIL',e.message);process.exitCode=1}finally{child.kill();model.close()}})();

