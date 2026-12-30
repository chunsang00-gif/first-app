'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('report-readable-export.js','utf8');
const context={window:{},console};
vm.runInNewContext(fs.readFileSync('report-paid-reader-question-domain.js','utf8'),context);
for(const file of ['report-native-mbti-reader-copy.js','report-native-mbti-header-view.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
vm.runInNewContext(source,context);
const exp=context.window.REPORT_READER_EXPORT;
assert.equal(typeof exp.build,'function');
const ids=['saju_core','mbti_contradiction','decision','money','career',
 'relationship','stress','integrated_judgment','year_2027'];
const sections=ids.map((id,i)=>({
 id,title:'제목 '+(i+1),keyJudgment:'구체적인 해석 '+(i+1),
 body:['작성된 첫 번째 풀이 '+(i+1),'작성된 두 번째 풀이 '+(i+1)],
 bodyTopics:['first','second'],bodyLabels:['첫 해석','두 번째 해석'],
 evidence:['natal.hour.stem','내부 근거만 이곳에 있습니다']
}));
const report={meta:{name:'테스트 독자',mbti:'ISFP',readerDecision:'새 일로 <script>alert(9)</script> 갈까요?',
 chart:{year:'甲子',month:'乙丑',day:'丙寅',hour:'丁卯'}},
 cover:{headline:'이번 해석에서 확인할 일',description:'본문을 기준으로 살펴봅니다.',
  keywords:['해석','실행'],
  highlights:[{sectionId:'career',title:'진로에서 볼 핵심',description:'직업 본문에 있는 내용'},
  {sectionId:'year_2027_career',title:'제외되어야 할 연도 장',description:'없어야 합니다'}]},
 sections,finalJudgment:{headline:'종합 결론',body:['마지막 정리입니다.'],
  strengths:['검증된 장점'],watchouts:['주의해야 할 점'],
  routines:[{trigger:'결정하기 전에',action:'정보를 한 번 확인',reason:'설명하기 위해'}],
  closingQuestion:'선택에 앞서 두 조건을 구분하는 것이 이 해석의 핵심입니다.'}};
const html=exp.build(report);
assert(!html.includes('class="choice-shortcut"'),
 'invalid legacy buyer question must not create an unsupported topic shortcut');
const buyer=structuredClone(report);
buyer.meta.readerDecision='기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.';
buyer.sections.find(s=>s.id==='career').bodyTopics=['growth','workstyle'];
const genericHtml=exp.build(buyer);
assert(genericHtml.includes('href="#part-3"'));
assert(!genericHtml.includes('href="#part-5-topic-1"'),
 'an actually delivered but irrelevant growth paragraph must not be advertised as the answer');
buyer.sections.find(s=>s.id==='career').body[0]=
 '기존 일을 유지할 때에는 익숙한 작업을 이어갈 수 있는 조건을 확인합니다. '+
 '새로운 기술을 배울 경우에는 설명을 이해할 시간과 준비할 도구를 별도로 확보해야 하는지 비교합니다.';
const choiceHtml=exp.build(buyer);
assert(choiceHtml.includes('class="choice-shortcut"'));
assert(choiceHtml.includes('href="#part-3"'),
 'the decision chapter actually exists in the exported manuscript');
assert(choiceHtml.includes('href="#part-5-topic-1"'),
 'career chapter has a delivered growth paragraph');
assert(choiceHtml.includes('id="part-5-topic-1"'));
assert.equal(choiceHtml.split(buyer.meta.readerDecision).length-1,1,
 'do not repeat buyer question in both navigation and decision paragraph');
// Work72: a 6-chapter adaptive report may intentionally omit decision.
const topicalWithoutDecision=structuredClone(buyer);
topicalWithoutDecision.sections=topicalWithoutDecision.sections.filter(s=>s.id!=='decision');
const directTopicHtml=exp.build(topicalWithoutDecision);
assert(directTopicHtml.includes('class="choice-shortcut"'));
assert(directTopicHtml.includes('href="#part-4-topic-1"'),
 'the real career paragraph is reachable even without a decision chapter');
assert(directTopicHtml.includes('id="part-4-topic-1"'));
assert(!directTopicHtml.includes('>선택·결정 풀이</a>'),
 'do not create a dead link to an omitted decision chapter');
assert.equal(directTopicHtml.split(buyer.meta.readerDecision).length-1,1,
 'the buyer question is shown only in the actual related chapter');
const topicalGeneric=structuredClone(topicalWithoutDecision);
topicalGeneric.sections.find(s=>s.id==='career').body[0]='일반적인 직업 해석을 위한 계산 설명입니다.';
assert(!exp.build(topicalGeneric).includes('class="choice-shortcut"'),
 'no relevant delivered paragraph means no buyer-specific navigation');
const excluded=structuredClone(buyer);
excluded.sections.find(s=>s.id==='career').bodyTopics=['first','second'];
const omitted=exp.build(excluded);
assert(omitted.includes('href="#part-3"'));
assert(!omitted.includes('href="#part-5-topic-1"'),
 'do not link an unrelated career paragraph as the answer');

assert(html.startsWith('<!doctype html><html lang="ko">'));
assert(html.includes('<html lang="ko">')&&html.includes('<style>'));
assert(html.includes('Content-Security-Policy'));
assert(!html.includes('<script'));
assert(!html.includes('src="https://')&&!html.includes('href="https://'));
assert(html.includes('실제로 작성된 내용: 9개 장 · 세부 풀이 18개'));
assert.equal((html.match(/<article id="part-/g)||[]).length,9);
assert.equal((html.match(/<section class="topic" id="part-\d+-topic-\d+">/g)||[]).length,18);
assert(!html.includes('2027년 직업')&&!html.includes('제외되어야 할 연도 장'));
for(let i=1;i<=9;i++)assert(html.includes('href="#part-'+i+'"'));
assert(!html.includes('진로에서 볼 핵심'));
assert(html.includes('<h2>일</h2>')&&html.includes('작성된 첫 번째 풀이 5'));
assert(!html.includes('<h3>첫 해석</h3>'));
assert(html.includes('이번 해석에서 확인할 일'));
assert(html.includes('종합 결론')&&html.includes('정보를 한 번 확인'));
assert(html.includes('<h2>총평</h2>')&&html.includes(report.finalJudgment.closingQuestion));
assert(!html.includes('<h3>가장 중요한 결론</h3>'));
assert(!html.includes('<h3>마지막 질문</h3>'));
assert(html.includes('&#39;none&#39;'), 'offline document must block active resources');
assert(!html.includes('natal.hour.stem'),'internal source IDs must never leak to reader document');
assert(!html.includes('내부 근거만 이곳에 있습니다'));
assert(html.includes('새 일로 &lt;script&gt;alert(9)&lt;/script&gt; 갈까요?'));
assert.equal(html.split('새 일로 &lt;script&gt;alert(9)&lt;/script&gt; 갈까요?').length-1,1);
assert(!html.includes('<script>alert(9)</script>'));
assert(html.includes('인쇄')&&html.includes('@media print'));
// Paid first-chapter provenance: its mandatory strength paragraph reuses
// the FREE month evidence. Offline HTML must preserve it for review while
// excluding it from the number of additional interpretations promised.
const coreRecap=structuredClone(report);
coreRecap.sections[0].bodyTopics=['temperament','strength'];
coreRecap.sections[0].bodyLabels=['추가 출생시간 풀이','출생월 기본 복습'];
const recapHtml=exp.build(coreRecap);
assert(recapHtml.includes('실제로 작성된 내용: 9개 장 · 세부 풀이 18개 · 그중 출생월 복습 1개'));
assert(recapHtml.includes('위 숫자는 전체 풀이 항목 수입니다. 무료 풀이와 일부 내용이 겹치므로 모두 새로운 유료 해석이라는 뜻은 아닙니다.'));
assert(!recapHtml.includes('추가 세부 풀이'));
const disclosed=structuredClone(coreRecap);
disclosed.sections.find(s=>s.id==='year_2027').bodyTopics=['change','impact'];
disclosed.sections.find(s=>s.id==='mbti_contradiction').bodyTopics=['information','agreement'];
const d={kind:'report-value-disclosure-v1',scope:'delivered',topicCount:18,independentPaidValueApproved:false};
for(const [prefix,ids] of Object.entries({
 knownPublicSourceOverlap:['saju_core.strength','year_2027.change'],
 selfReportedOnly:['mbti_contradiction.information'],
 frameworkComparison:['mbti_contradiction.agreement'],
 annualRoleAlreadyNatal:['year_2027.change'],
 annualPairAlreadyNatal:[]
})){d[prefix+'TopicIds']=ids;d[prefix+'TopicCount']=ids.length;}
disclosed.meta.deliveryContract={valueDisclosure:d};
const dh=exp.build(disclosed);
assert(dh.includes('무료 풀이와 근거 일부가 겹치는 항목 2개'));
assert(dh.includes('입력하신 MBTI 선호만 설명한 항목 1개'));
assert(dh.includes('한 항목이 여러 분류에 들어갈 수 있으므로'));
assert(!dh.includes('year_2027.change'));
for(const mut of [x=>x.knownPublicSourceOverlapTopicIds.push('year_2027.change'),x=>x.knownPublicSourceOverlapTopicCount=4,x=>x.independentPaidValueApproved=true,x=>x.selfReportedOnlyTopicIds=['money.absent']]){
 const bad=structuredClone(disclosed);mut(bad.meta.deliveryContract.valueDisclosure);
 assert(!exp.build(bad).includes('무료 풀이와 근거 일부가 겹치는 항목 2개'));
 assert(exp.build(bad).includes('무료 풀이와 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다'));
}

assert(recapHtml.includes('class="topic free-month-recap" id="part-1-topic-2"'));
assert(recapHtml.includes('기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음'));
assert(recapHtml.includes('작성된 두 번째 풀이 1'),
 'the original month paragraph remains available in the offline evidence record');
assert(recapHtml.includes('2개 작성 · 출생월 복습 1개'));
assert.equal((recapHtml.match(/<section class="topic(?: free-month-recap)?" id="part-\d+-topic-\d+">/g)||[]).length,18,
 'labeling the free source must not silently delete evidence or change delivered section shape');
assert(!html.includes('기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음'),
 'do not mislabel missing or unknown topic IDs as a verified free month slot');

const withoutMbti=structuredClone(report);withoutMbti.meta.mbti='모름';
const withoutMbtiHtml=exp.build(withoutMbti);
assert(!withoutMbtiHtml.includes('직접 입력한 MBTI:'));
assert(withoutMbtiHtml.includes('<div class="eyebrow">사주 · 개인 보관용</div>'));
assert(!withoutMbtiHtml.includes('사주와 MBTI 비교'),
 'do not advertise a missing MBTI preference as a delivered interpretation');
assert(!withoutMbtiHtml.includes('사주 × MBTI 보고서'));
assert(withoutMbtiHtml.includes('<a href="#part-2">성격 풀이의 다른 관점</a>'));
assert(withoutMbtiHtml.includes('<a href="#part-8">사주 종합</a>'));
assert(withoutMbtiHtml.includes('<h2>성격 풀이의 다른 관점</h2>'));
assert(withoutMbtiHtml.includes('<h2>사주 종합</h2>'));
const withoutHour=structuredClone(withoutMbti);
delete withoutHour.meta.chart.hour;
const withoutHourHtml=exp.build(withoutHour);
assert(withoutHourHtml.includes('<th scope="row">태어난 시간</th><td>시간 모름 — 출생시간을 입력하지 않아 계산하지 않음</td>'),
 'offline reading must disclose the fourth pillar is uncalculated, as the live app does');
assert(withoutHourHtml.includes('출생정보에서 계산된 자리와 시간 미상 안내'));
assert(!withoutHourHtml.includes('丁卯'),
 'an unknown time must never be replaced with a guessed pillar');
assert(!html.includes('시간 모름 — 출생시간을 입력하지 않아 계산하지 않음'),
 'the known-time sample must not be misrepresented as unknown');
const narrow=structuredClone(report);narrow.sections=narrow.sections.slice(0,3);
const narrowHtml=exp.build(narrow);
assert(narrowHtml.includes('실제로 작성된 내용: 3개 장 · 세부 풀이 6개'));
assert.equal((narrowHtml.match(/<article id="part-/g)||[]).length,3);
assert.equal((narrowHtml.match(/<section class="topic" id="part-\d+-topic-\d+">/g)||[]).length,6);
assert(!narrowHtml.includes('직업 본문에 있는 내용'),'omitted chapter highlights cannot leak into export');
const legacy=structuredClone(narrow);for(const item of legacy.sections)delete item.bodyTopics;
const legacyHtml=exp.build(legacy);
assert(legacyHtml.includes('실제로 작성된 내용: 3개 장'));
assert(!legacyHtml.includes('세부 풀이 6개'),
 'legacy data without source-owned topic IDs must not claim exact volume');
const malicious=structuredClone(narrow);malicious.meta.name='<img src=x onerror=alert(9)>';
malicious.sections[0].body[0]='</article><script>alert(9)</script>';
const safe=exp.build(malicious);
assert(!safe.includes('</article><script>'));
assert(safe.includes('&lt;/article&gt;&lt;script&gt;alert(9)&lt;/script&gt;'));
const invalid=structuredClone(report);invalid.sections[0].body[1]='  ';
assert.throws(()=>exp.build(invalid),/READABLE_EXPORT_INVALID_COMPLETED_CHAPTER/);
assert.throws(()=>exp.build({sections:[]}),/READABLE_EXPORT_NO_COMPLETED_CHAPTERS/);
const repeated=structuredClone(report);repeated.sections.push(repeated.sections[0]);
assert.throws(()=>exp.build(repeated),/READABLE_EXPORT_DUPLICATE_CHAPTER/);
// Work95: the offline report must retain the SAME question-to-hour-answer
// route as the real app, even if adaptive selection omits decision and money.
const moneyQuestion='적금을 유지할지 대출을 상환할지 고민입니다.';
const work85=fs.readFileSync(
 'qa/work85-authored-first-paid-hour-money-reader-1982-0715-0220-20261124.md','utf8');
const realProse=work85.split(
 '### 적금을 그대로 둘까, 대출을 갚을까 — 태어난 시간에서 따로 나오는 질문')[1]
 ?.split('## 내부 출처 확인')[0].replace(/\\*/g,'').trim();
assert(realProse&&realProse.length>800);
const onlyHourReport=structuredClone(report);
onlyHourReport.meta.readerDecision=moneyQuestion;
onlyHourReport.sections=[{
 ...onlyHourReport.sections[0],
 bodyTopics:['temperament','strength'],bodyLabels:['출생시간 별도 풀이','무료 출생월 복습'],
 body:[realProse,'이 출생월 내용은 이미 무료에서 공개한 기본 풀이의 복습입니다.']
}];
const firstOnlyHtml=exp.build(onlyHourReport);
assert(firstOnlyHtml.includes('href="#part-1-topic-1"'));
assert(firstOnlyHtml.includes('>태어난 시간으로 더 살펴본 선택</a>'));
assert(firstOnlyHtml.includes('id="part-1-topic-1"'));
assert(!firstOnlyHtml.includes('href="#part-1-topic-2"'));
assert(firstOnlyHtml.includes('기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음'));
assert(firstOnlyHtml.includes('세부 풀이 2개 · 그중 출생월 복습 1개'));
assert(firstOnlyHtml.includes('<strong>내가 직접 적은 고민</strong>'));
assert.equal(firstOnlyHtml.split(moneyQuestion).length-1,1);
assert(!firstOnlyHtml.includes('>선택·결정 풀이</a>'),
 'do not link any omitted decision section in saved offline file');
const noMoneyAnswer=structuredClone(onlyHourReport);
noMoneyAnswer.sections[0].body[0]='태어난 시간에 돈에 관해 묻는 전통적 질문이 있습니다. 실제 적금과 대출의 유불리를 미리 결정하지는 않습니다.';
assert(!exp.build(noMoneyAnswer).includes('class="choice-shortcut"'),
 'an unsupported first-chapter slogan must not create an offline paid-answer shortcut');
console.log('PASS work95 offline saved report has the same exact buyer-hour anchor and unique question ownership as live reader');

console.log('PASS offline readable HTML export: delivered-only chapters/paragraphs, exact source-owned counts, bounded final summary, escaped private input, no network or script or fake chapter');
// The source-owned canonical pair is produced by the existing deterministic
// reader functions, not a saved provider manuscript. Projection changes only
// displayed wording, never the original report or its evidence/counts.
{
 const hourPair={elementDirection:'day-controls',hourVisibleRole:'겁재',hourHiddenRole:'정재',sourceRefs:['natal.hour.stem','natal.hour.hidden.己']};
 const opening={text:'태어난 시간의 겉글자가 안쪽 글자를 제약합니다.',refs:hourPair.sourceRefs};
 const hour=require('./report-paid-core-hour-pair-meaning').composeReaderParagraph(hourPair,opening);
 const month=require('./report-paid-core-reader-value-plan').composeReaderParagraph({evidenceFocus:{tenGodFocus:{monthStem:{sourceId:'natal.month.stem',tenGod:'비견'},monthMainHidden:{sourceId:'natal.month.hidden.戊',tenGod:'편재'},elementLink:{kind:'visible-controls-hidden'}}}},{'natal.month.stem':{tenGod:'비견'},'natal.month.hidden.戊':{tenGod:'편재'}});
 const core={id:'saju_core',title:'기존 제목',keyJudgment:'기존 판단',bodyTopics:['temperament','strength'],
  bodyLabels:[hour.label,month.label],body:[hour.text,month.text],evidence:[
   'temperament: natal.hour.stem (시간 乙 겁재); natal.hour.hidden.己 (시지 己 정재) / 해석: '+hour.basis.interpretation+' / 조건: '+hour.basis.condition+' / 한계: '+hour.basis.limit,
   'strength: natal.month.stem (월간 甲 비견); natal.month.hidden.戊 (월지 戊 편재) / 해석: '+month.basis.interpretation+' / 조건: '+month.basis.condition+' / 한계: '+month.basis.limit
  ]};
 const before=JSON.stringify(core),view=exp.coreReaderProjection(core);
 assert.equal(view.title,'같이 내는 돈, 내 뜻대로 쓸 수 있는 돈');
 assert.match(view.keyJudgment,/내가 책임질 몫과 마음대로 쓸 수 있는 몫/);
 assert(!view.body.join(' ').includes('겉글자'));
 assert.match(view.body[0],/예를 들어 가족과 반씩 부담하던 생활비를 어느 달부터 혼자 내게 되었다고 해 볼까요/);
 assert.match(view.body[1],/두 상황은 이해를 돕기 위해 가정한 사례입니다/);
 assert.match(view.body[1],/사주만으로 개인의 재산이나 금전적 성과를 알 수는 없습니다/);
 assert(!/유리한 점:|주의할 점:|60만 원|120만 원/.test(view.body.join(' ')));
 assert.equal(JSON.stringify(view.evidence),JSON.stringify(core.evidence));
 assert.equal(JSON.stringify(core),before);
 const visible=exp.build({...report,sections:[core]});
 for(const body of view.body)for(const segment of body.split('\n\n'))assert(visible.includes(segment));
 assert(visible.includes(view.title)&&visible.includes(view.keyJudgment)&&visible.includes('<br><br>'));
 assert(view.bodyLabels.every(label=>visible.includes(label)));
 assert(!visible.includes(opening.text));
 const sandbox={window:{
  CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},
  LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},
  REPORT_VALIDATOR:{validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract'})},
  REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}
 },document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:fn=>fn()};
 for(const script of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'])
  vm.runInNewContext(fs.readFileSync(script,'utf8'),sandbox);
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const complete={...report,sections:[core]};
 sandbox.window.REPORT_RENDERER.render(complete,target);
 for(const body of view.body)for(const segment of body.split('\n\n'))assert(target.innerHTML.includes(segment));
 assert(target.innerHTML.includes(view.title)&&target.innerHTML.includes(view.keyJudgment)&&target.innerHTML.includes('<br><br>'));
 assert(view.bodyLabels.every(label=>target.innerHTML.includes(label)));
 assert(!target.innerHTML.includes(opening.text));
 assert.equal(JSON.stringify(core),before);
 const withoutCover={...complete,cover:null};
 sandbox.window.REPORT_RENDERER.render(withoutCover,target);
 assert(!target.innerHTML.includes(core.keyJudgment));
 assert(target.innerHTML.includes(view.keyJudgment));
 const actualTitle='검증된 별도 표지 제목';
 const independentCover={...complete,cover:{...report.cover,headline:actualTitle}};
 sandbox.window.REPORT_RENDERER.render(independentCover,target);
 assert(target.innerHTML.includes(actualTitle),'actual cover remains authoritative');
 assert(!target.innerHTML.includes('natal.hour.stem'));
 for(const change of [
  s=>s.evidence[0]=s.evidence[0].replace('natal.hour.hidden.己','natal.hour.hidden.丁'),
  s=>s.body[0]+=' 다른 조건입니다.',
  s=>s.bodyTopics.reverse(),
  s=>s.bodyLabels[1]='다른 달 풀이',
  s=>s.evidence.pop(),
  s=>s.evidence[0]+=' 다른 근거입니다.'
 ]){
  const other=structuredClone(core);change(other);
  assert.equal(exp.coreReaderProjection(other),other,'unaltered causal ground must match exactly');
 }
 console.log('PASS exact source-owned reader pair presentation, original body/evidence unchanged and contrast refused');
}

// Use the actual normal mocked report, not a hand-built second chart.
const previousNodeEnv=process.env.NODE_ENV;
process.env.NODE_ENV='test';
(async()=>{
 const rehearsal=await require('./qa-authored-money00-full-rehearsal').rehearse();
 assert.equal(rehearsal.result.status,'ready');assert.equal(rehearsal.actualModelCalls,0);
 const complete=rehearsal.result.report;
 const core=complete.sections.find(s=>s.id==='saju_core'),before=JSON.stringify(complete);
 const view=exp.coreReaderProjection(core);
 assert.notEqual(view,core,'normal money00 reader gets reviewed wording');
 assert.equal(view.title,'갑작스러운 일을 맡게 된다면');
 assert.match(view.body[0],/필요한 돈이나 물품을 마련할 수 있는지가/);
 assert.match(view.body[0],/차나 장비를 빌릴 수 있는지에 따라 어디까지 맡을 수 있을지 달라집니다/);
 assert.match(view.body[0],/실제로 그런 일이 생긴다는 예측은 아닙니다/);
 assert.match(view.body[1],/처음 접하는 자료를 자기 방식으로 이해하는 일/);
 assert(!/겉글자|안쪽 글자|편인|편관|편재|정재/.test(view.body.join(' ')));
 assert.equal(JSON.stringify(view.evidence),JSON.stringify(core.evidence));
 assert.equal(JSON.stringify(view.bodyTopics),JSON.stringify(core.bodyTopics));
 const html=exp.build(complete);
 const sandbox={window:{
  CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},
  LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},
  REPORT_VALIDATOR:{validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract'})},
  REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}
 },document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:fn=>fn()};
 for(const script of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'])
  vm.runInNewContext(fs.readFileSync(script,'utf8'),sandbox);
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 sandbox.window.REPORT_RENDERER.render(complete,target);
 for(const rendered of [html,target.innerHTML]){
  assert(rendered.includes(view.title));
  for(const body of view.body)for(const segment of body.split('\n\n'))assert(rendered.includes(segment));
  assert(rendered.includes('기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음'));
  assert(!rendered.includes(core.body[0]));
 }
 for(const mutate of [
  s=>s.evidence[0]+=' 변조',s=>s.evidence[1]+=' 변조',s=>s.body[0]+=' 다릅니다.',
  s=>s.body[1]+=' 다릅니다.',s=>s.bodyTopics.reverse(),s=>s.bodyLabels[0]='임의 제목',
  s=>s.bodyLabels.pop(),s=>s.evidence.pop(),s=>s.id='career'
 ]){
  const other=structuredClone(core);mutate(other);assert.equal(exp.coreReaderProjection(other),other);
 }
 const money94=(await require('./qa-authored-money-full-rehearsal').rehearse()).result.report.sections.find(s=>s.id==='saju_core');
 const mixed=structuredClone(core);
 for(const field of ['body','bodyLabels','evidence'])mixed[field][1]=money94[field][1];
 assert.equal(exp.coreReaderProjection(mixed),mixed,'mixed approved topics do not imply an approved chapter');
 assert.equal(JSON.stringify(complete),before);
 console.log('PASS money00 normal mock actual reader/export projection, source-exact and mixed-topic refusal');
})().then(async()=>{
 // The normal completed report's actual "읽기용 전체 보고서 저장" button
 // must produce a Korean-readable calculation table, not a raw technical export.
 const cases=[
  ['./qa-authored-money-full-rehearsal',['갑술 · 큰 나무 / 개','갑술 · 큰 나무 / 개','갑술 · 큰 나무 / 개','을축 · 풀과 덩굴 / 소']],
  ['./qa-authored-money00-full-rehearsal',['경진 · 단단한 쇠 / 용','신사 · 정제된 쇠 / 뱀','계유 · 작은 물 / 닭','기미 · 부드러운 흙 / 양']]
 ];
 for(const [file,expected] of cases){
  const result=await require(file).rehearse();
  assert.equal(result.result.status,'ready');
  assert.equal(result.actualModelCalls,0);
  const r=result.result.report,before=JSON.stringify(r);
  let download,callback;
  const sandbox={window:{
   CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},
   LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},
   REPORT_VALIDATOR:{validate:()=>({pass:true,errors:[],scopeVerification:'verified-delivery-contract'})},
   REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}
  },document:{body:{classList:{add(){}}},getElementById(){return null},
   createElement:()=>({click(){}})},console,requestAnimationFrame:fn=>fn(),
   Blob,URL:{createObjectURL(blob){download=blob;return 'blob:mock'},revokeObjectURL(){}},setTimeout(){}};
  for(const script of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'])
   vm.runInNewContext(fs.readFileSync(script,'utf8'),sandbox);
  const target={innerHTML:'',closest(){return null},querySelector(selector){
   if(selector==='#saveReadableReport')return {addEventListener(event,fn){assert.equal(event,'click');callback=fn}};
   return null;
  },querySelectorAll(){return []}};
  sandbox.window.REPORT_RENDERER.render(r,target);
  assert(target.innerHTML.includes('id="saveReadableReport"')&&typeof callback==='function');
  assert(!target.innerHTML.includes('class="saju-table"'),'the unused live table is not reader-facing');
  callback();
  const actual=await download.text();
  const table=actual.match(/<table class="chart">[\s\S]*?<\/table>/)?.[0];
  assert(table);
  assert(!/[\p{Script=Han}]/u.test(table)&&!/연주|월주|일주|시주/.test(table));
  assert(actual.includes('<div class="eyebrow">사주 × MBTI · 개인 보관용</div>'));
  for(const [i,label] of ['태어난 해','태어난 달','태어난 날','태어난 시간'].entries())
   assert(table.includes('<th scope="row">'+label+'</th><td>'+expected[i]+'</td>'));
  assert.equal(JSON.stringify(r),before,'display must never mutate actual calculation or report');
  const unknown=structuredClone(r);delete unknown.meta.chart.hour;
  const unknownTable=sandbox.window.REPORT_READER_EXPORT.build(unknown).match(/<table class="chart">[\s\S]*?<\/table>/)[0];
  assert(unknownTable.includes('<th scope="row">태어난 시간</th><td>시간 모름 — 출생시간을 입력하지 않아 계산하지 않음</td>'));
  assert(!unknownTable.includes(expected[3]));
 }
 console.log('PASS actual normal report reader-save button, exact Korean calculation chart for two contrast profiles, unknown hour not inferred, stored report unchanged');
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 if(previousNodeEnv===undefined)delete process.env.NODE_ENV;
 else process.env.NODE_ENV=previousNodeEnv;
});
