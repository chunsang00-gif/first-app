'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {inspect}=require('./report-paid-final-choice-application');
const question='기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.';
const packet={person:{readerDecision:question}};
const decision={id:'decision',body:['입력 자료가 무엇을 비교하도록 하는지 먼저 구별합니다.']};
const career={id:'career',body:['기술 습득과 기존 일의 경험은 서로 다른 검증 조건입니다.']};
const report=body=>({sections:[decision,career],finalJudgment:{
 body:Array.isArray(body)?body:[body],closingQuestion:'선택의 기준을 한 가지씩 확인하는 일이 중요합니다.'}});
const applied=inspect(report('현재 일에서 쌓은 경험을 유지하는 조건과 새로운 기술을 배울 시간을 확보하는 조건을 비교하면, 어느 부분부터 시작할지 판단할 수 있습니다.'),packet);
assert.deepEqual(applied.errors,[]);
assert.equal(applied.applicable,true);
assert.equal(applied.semanticApproval,'not-assessed');
const unrelated=inspect(report('정보를 확인하고 기준을 세운 다음 결정을 내려야 합니다. 다양한 조건을 살펴보는 것이 좋습니다.'),packet);
assert(unrelated.errors.includes('paid-final-buyer-question-not-applied-to-delivered-summary'),
 'a generic final conclusion without the buyer-specific subject must not pass');
const echo=inspect(report(question),packet);
assert(echo.errors.includes('paid-final-buyer-question-echo-without-independent-conclusion'),
 'the original question is not an independent paid conclusion');
const partial=inspect(report('기술을 배우려면 시간이 드는 조건을 먼저 살펴보세요. 어떤 방식으로 시작할지 정할 수 있습니다.'),packet);
assert.deepEqual(partial.errors,[]);
assert(partial.warnings.includes('paid-final-buyer-choice-both-aspects-need-human-review'),
 'one chosen focus may be valid, but the missing alternative needs an editor');
const otherDomains=[
 ['저축을 계속할지 주식에 투자할지 고민입니다.','저축할 때 남길 금액과 투자를 시작할 때의 비용을 비교한 뒤 조건을 선택할 수 있습니다.'],
 ['친구에게 서운한 마음을 말할지 그냥 넘길지 고민입니다.','친구에게 서운했던 점을 표현할 때 상대가 들을 시간을 선택하고 넘길 경우도 구별합니다.'],
 ['스트레스를 풀고 휴식할지 계속할지 고민입니다.','압박과 스트레스가 커졌다면 잠시 휴식할 때와 계속 진행할 조건을 비교해 볼 수 있습니다.']
];
for(const [q,summary] of otherDomains){
 const result=inspect(report(summary),{person:{readerDecision:q}});
 assert.deepEqual(result.errors,[],q+' must accept a topic-specific conditional summary');
 assert.equal(result.applicable,true);
}
// A grounded related paragraph about both choices must not be narrowed
// to just one option in the paid final synthesis.
const grounded=body=>({
 ...report(body),meta:{readerDecision:question},
 sections:[decision,{
  id:'career',bodyTopics:['growth'],body:["기존 일을 계속 유지할 때는 이미 익힌 방법을 활용해 필요한 시간을 줄이는 조건을 살펴봅니다. 새로운 기술을 배울 경우에는 그 기술을 이해할 시간과 준비할 도구를 별도로 확보하는 조건을 비교합니다."]
 }]
});
const oneSided=inspect(grounded(
 '새로운 기술을 배울 경우에는 먼저 시간을 확보하고 낯선 내용을 이해할 도구를 준비해야 합니다. 준비할 조건을 확인한 다음에 그 선택을 검토할 수 있습니다.'),packet);
assert(oneSided.errors.includes('paid-final-delivered-two-choice-contrast-not-explained'));
const both=inspect(grounded("기존 일을 계속 유지할 때는 이미 익힌 방법을 활용해 필요한 시간을 줄이는 조건을 살펴봅니다. 새로운 기술을 배울 경우에는 그 기술을 이해할 시간과 준비할 도구를 별도로 확보하는 조건을 비교합니다."),packet);
assert.deepEqual(both.errors,[],'a real, distinct two-choice comparison is kept');
const boilerplate=inspect(grounded(
 '기존 일을 유지할 때와 새로운 기술을 배울 때에는 누구나 정보를 확인하고 계획을 검토해야 합니다. 중요한 선택에는 언제나 여러 조건을 비교하는 것이 좋습니다.'),packet);
assert(boilerplate.errors.includes('paid-final-delivered-two-choice-contrast-not-explained'),
 'the two labels in one generic clause are not a paid conclusion');
assert.equal(inspect(report('기술을 배우는 선택의 조건을 구별합니다.'),{person:{}}).applicable,false);
assert.equal(inspect({sections:[career],finalJudgment:report('일을 배울 때 생각할 조건이 있습니다.').finalJudgment},packet).applicable,false);
assert.equal(inspect(report('기술을 배우는 선택의 조건을 구별합니다.'),
 {person:{readerDecision:'이직과 주식 투자 중 무엇을 할까요?'}}).applicable,false,
 'a mixed-domain question is not silently assigned to one field');
const adaptiveCareer={id:'career',bodyTopics:['workstyle'],body:['작업 순서를 바꾸는 방법과 결과를 확인하는 조건을 비교합니다.']};
const adaptive=body=>({sections:[adaptiveCareer],finalJudgment:{body:[body]}});
const incorrect='이번 고민에서 기존 일을 유지할지는 새 기술을 배우는 데 필요한 비용을 감당할 수 있는지가 기준입니다.';
assert(inspect(adaptive(incorrect),packet).errors.includes(
 'paid-final-existing-work-criterion-substituted-with-training-cost'));
assert.deepEqual(inspect(adaptive('기존 일을 이어간다면 바꾼 방법으로 만든 결과를 이전 결과와 비교합니다. 새 기술을 배울 때는 매달 드는 비용을 확인합니다.'),packet).errors,[]);
assert.deepEqual(inspect(adaptive('기존 일을 유지할지와 새 기술을 배울 때의 비용을 함께 살핍니다.'),packet).errors,[]);
const compose=require('./report-paid-final-choice-application').composeWorkAndLearningSummary;
const facts=require('./report-facts-node');
const original={body:['기존 일을 이어갈 조건을 따로 확인합니다.']};
const core={id:'saju_core',bodyTopics:['strength'],evidence:[
 'strength: natal.month.stem (근거); natal.month.hidden.甲 (근거) / 해석: 비용과 배움'
]};
const workWith=(ref)=>({id:'career',bodyTopics:['workstyle'],evidence:[
 'workstyle: '+ref+' (근거); natal.day.hidden.壬 (근거) / 해석: 일'
]});
const built=facts.build({calendar:'solar',birthDate:'1990-02-15',birthTime:'08:20',
 gender:'male',mbti:'ISFP',readerDecision:question},2027);
const manuscript={meta:{readerDecision:question},sections:[core,workWith('natal.year.hidden.己')]};
assert.equal(compose(manuscript,built,original),original,'cited sources without any actual buyer body cannot replace a summary');
const actualStudy='기존 일을 유지할 때에는 이미 익힌 방법을 계속 활용할 수 있는 조건을 확인합니다. 새로운 기술을 배울 경우에는 익히는 시간과 준비할 도구를 따로 확보해야 하는지 설명합니다.';
const studySummary={headline:'두 질문을 구별하는 조건',body:[actualStudy],strengths:['이미 확인된 기준'],watchouts:['실제 비용 별도 확인'],routines:[],closingQuestion:'두 가지 조건을 따로 확인합니다.'};
const actualStudyReport={...manuscript,sections:[{...core,body:['태어난 달에서 계산된 두 뜻을 살펴봅니다.']},{...manuscript.sections[1],body:[actualStudy]}],finalJudgment:studySummary};
assert.equal(compose(actualStudyReport,built,studySummary),studySummary);
assert.deepEqual(inspect(actualStudyReport,built).errors,[]);
const oneStudy={...actualStudyReport,finalJudgment:{...(studySummary),body:['새로운 기술을 배울 경우에는 시간과 도구 확보가 필요합니다. 준비할 시간을 먼저 점검해야 합니다.']}};
assert(inspect(oneStudy,built).errors.includes('paid-final-delivered-two-choice-contrast-not-explained'));
assert.equal(compose({...manuscript,sections:manuscript.sections.slice(0,1)},built,original),original);
assert.equal(compose({...manuscript,sections:[{...core,evidence:[]},manuscript.sections[1]]},built,original),original);
function composedBody(result){return result.body.join(' ');}
// Work85 is a stored authored reference, not a new provider response.
const moneyQuestion='적금을 유지할지 대출을 상환할지 고민입니다.';
const moneyPacket={person:{readerDecision:moneyQuestion}};
const moneyCore=fs.readFileSync(path.join(__dirname,'qa',
 'work85-authored-first-paid-hour-money-reader-1982-0715-0220-20261124.md'),'utf8')
 .split('### 적금을 그대로 둘까, 대출을 갚을까 — 태어난 시간에서 따로 나오는 질문')[1]
 ?.split('## 내부 출처 확인')[0].replace(/\*/g,'').trim();
assert(moneyCore&&moneyCore.length>800);
const adaptiveMoney=body=>({
 meta:{readerDecision:moneyQuestion},
 sections:[{id:'saju_core',bodyTopics:['temperament'],body:[moneyCore]}],
 finalJudgment:{body:[body]}
});
const incompleteMoney=inspect(adaptiveMoney(
 '대출을 상환하려면 수수료를 확인하고 실제 이자가 얼마나 줄어드는지 먼저 비교합니다. 이미 정한 상환 계획이 현실적인지도 살펴봅니다.'),moneyPacket);
assert(incompleteMoney.errors.includes('paid-final-delivered-two-choice-contrast-not-explained'));
assert.deepEqual(inspect(adaptiveMoney(
 '적금을 유지할 때는 공동 지출을 치른 뒤에도 매달 남길 수 있는 금액을 먼저 확인합니다. 대출을 상환할 경우에는 수수료를 제하고 같은 기간에 실제로 줄일 이자를 비교합니다.'),moneyPacket).errors,[]);
assert.equal(inspect(adaptiveMoney(moneyQuestion),moneyPacket).applicable,true);
// Real chart and exact money question must not select a deterministic summary.
// Ensure its two conditions still pass the SAME final guard that buyers use.
const moneyCalc=facts.build({calendar:'solar',gender:'male',mbti:'ISFP',
 birthDate:'1994-10-15',birthTime:'02:20',readerDecision:moneyQuestion},2027);
const reviewedMoney=adaptiveMoney(moneyQuestion);
reviewedMoney.sections[0].evidence=[
 'temperament: natal.hour.stem (근거); natal.hour.hidden.己 (근거) / 해석: 공동 부담과 남길 돈'];
const authoredMoney={headline:'두 선택의 서로 다른 기준',
 body:['적금을 유지하려면 월 납입 뒤 생활비와 긴급 지출에 쓸 금액이 있는지 확인합니다. 대출을 상환할 경우에는 상환 비용을 제외하고 같은 기간에 줄어드는 이자와 상환 후 남는 현금을 비교합니다.'],
 strengths:['같이 쓰는 돈에서 맡을 몫과 정기 비용을 구별하는 관점'],
 watchouts:['실제 소득, 금리, 잔액은 알 수 없음'],
 routines:[{trigger:'납입일이 정해질 때',action:'예정 지출 점검',reason:'남은 금액 확인'}],
 closingQuestion:'현재 금융 자료가 없어 두 선택 중 하나를 결정하지 않습니다.'};
reviewedMoney.finalJudgment=compose(reviewedMoney,moneyCalc,authoredMoney);
assert.equal(reviewedMoney.finalJudgment,authoredMoney,
 'the actual authored two-choice summary and balanced details must not be replaced');
assert.deepEqual(inspect(reviewedMoney,moneyCalc).errors,[]);

const server=fs.readFileSync(path.join(__dirname,'report-server-contract.js'),'utf8');
assert(server.includes("require('./report-paid-final-choice-application')"));
assert(server.includes("pass:Boolean(qa.pass)&&choiceReview.errors.length===0"));
assert(server.includes("blockingCodes:choiceReview.errors.slice()"));
assert(server.includes("semanticApproval:'not-assessed'"));
console.log('PASS existing real paid final-generation gate rejects buyer-question echo and unrelated generic response, preserves valid condition and human-review ambiguity; 0 paid calls');

// A current natal-only chapter can cite both hour symbols without discussing
// either buyer option. The [optional] money topic may be absent in that report.
const natalOnlyMoney={meta:{readerDecision:moneyQuestion},sections:[
 {...reviewedMoney.sections[0],body:['태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 한정된 몫을 여러 사람이 나눌수록 각각 맡을 몫이 겹쳐 자원을 꾸준히 남기는 데 제약이 생기는 조건을 살핍니다.']},
 {id:'money',bodyTopics:['earning'],body:['정해진 대가에 맞추려면 필요한 자원을 외부에서 확보할 경로를 미리 구분합니다.']}
]};
assert.equal(require('./report-paid-reader-question-domain').locateDelivered(natalOnlyMoney),null);
assert.equal(compose(natalOnlyMoney,moneyCalc,original),original,
 'natal-only citations must not manufacture missing money choices at synthesis');
const unresponsiveMoney={...natalOnlyMoney,sections:[
 natalOnlyMoney.sections[0],{...natalOnlyMoney.sections[1],bodyTopics:['earning','spending'],
 body:[...natalOnlyMoney.sections[1].body,'돈 쓸 곳을 기록해야 비교 기준이 분명해집니다.']}
]};
assert.equal(compose(unresponsiveMoney,moneyCalc,original),original,
 'a spending paragraph without delivered contrast is not evidence for synthesis');
const realRelatedMoney={...unresponsiveMoney,sections:[
 unresponsiveMoney.sections[0],{...unresponsiveMoney.sections[1],
  evidence:['spending: natal.hour.hidden.己 (근거); natal.year.hidden.戊 (근거) / 해석: 남기는 자원과 활용할 자원'],
  body:[unresponsiveMoney.sections[1].body[0],
   '적금을 유지할 때는 공동 지출을 치른 뒤에도 매달 남길 수 있는 금액을 먼저 확인합니다. 대출을 상환할 경우에는 수수료를 제하고 같은 기간에 실제로 줄일 이자를 비교합니다.']}
]};
assert.equal(require('./report-paid-reader-question-domain').locateDelivered(realRelatedMoney)?.related?.topicId,'spending');
assert.equal(compose(realRelatedMoney,moneyCalc,authoredMoney),authoredMoney,
 'a rendered two-option money paragraph must retain authored synthesis');
const missingMoney={...realRelatedMoney,finalJudgment:compose(realRelatedMoney,moneyCalc,original)};
assert.equal(missingMoney.finalJudgment,original);
assert(inspect(missingMoney,moneyCalc).errors.length,'must reject absent authored answer, not invent one');
const oneMoney={...authoredMoney,body:['대출을 상환할 경우 줄어드는 이자와 상환 후 남는 현금을 비교합니다. 먼저 실제 계약 금리를 살펴야 합니다.']};
const oneMoneyReport={...realRelatedMoney,finalJudgment:compose(realRelatedMoney,moneyCalc,oneMoney)};
assert.equal(oneMoneyReport.finalJudgment,oneMoney);
assert(inspect(oneMoneyReport,moneyCalc).errors.includes('paid-final-delivered-two-choice-contrast-not-explained'));

// Actual chart pressure fixture: citations alone did not answer the buyer.
// A later deterministic rewrite must never manufacture a final answer.
const pressureQuestion='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
const pressureInput={calendar:'solar',birthDate:'1982-01-15',birthTime:'14:20',
 gender:'male',mbti:'ISFP',readerDecision:pressureQuestion};
const genericPressure='태어난 시간의 겉글자와 안쪽 글자가 각자 맡은 책임의 조건을 살피는 전통적인 관계를 보여 줍니다. 실제 업무 경험이나 앞으로의 성과를 확인한 것이 아닙니다.';
const bothPressure='태어난 시간의 겉글자는 일을 나눌 몫, 안쪽 글자는 정해진 책임을 묻습니다. 안쪽 글자가 겉글자를 제약하는 관계입니다. 마감 일정을 조정할 경우에는 날짜를 조정해 승인할 수 있는 작업인지 먼저 확인합니다. 업무 요청을 거절할 때에는 최종 승인 권한이 다른 사람에게 있다면 그 결재까지 맡을 수 없으므로 책임 범위를 따로 확인합니다. 실제 직업 성과는 예측할 수 없습니다.';
const onePressure='태어난 시간의 겉글자와 안쪽 글자는 책임 범위를 살핍니다. 마감 일정을 조정할 경우에는 승인 조건과 기간을 확인합니다. 실제 직업 성과는 예측할 수 없습니다.';
const actualSummary={headline:'완성된 풀이에서 살펴볼 기준',body:[bothPressure],
 strengths:['검토할 조건을 분리하는 관점'],watchouts:['실제 권한과 책임은 별도 확인'],
 routines:[{trigger:'실제 요청',action:'권한 확인',reason:'책임 범위'}],
 closingQuestion:'두 선택의 책임 범위를 구별합니다.',afterClosingText:''};
function pressureReport(text,refs=['natal.hour.stem','natal.hour.hidden.乙'],final=actualSummary){
 return {meta:{readerDecision:pressureQuestion},sections:[
  {id:'saju_core',bodyTopics:['temperament'],body:[text],evidence:[
   'temperament: '+refs.map(r=>r+' (근거)').join('; ')+' / 해석: 별도 계산 관계']},
  {id:'career',bodyTopics:['workstyle'],body:['업무 방식의 실제 결과는 확인하지 않았습니다.']}
 ],finalJudgment:final};
}
for(const geography of [{},{birthCountry:'KR',birthplace:'천안'}]){
 const p=facts.build({...pressureInput,...geography},2027);
 for(const text of [genericPressure,onePressure,bothPressure]){
  const r=pressureReport(text);
  assert.equal(compose(r,p,actualSummary),actualSummary,
   'pressure postprocessing must preserve the actual summary, including balanced fields');
 }
 assert.deepEqual(inspect(pressureReport(bothPressure),p).errors,[]);
 assert(inspect(pressureReport(genericPressure),p).errors.includes('paid-final-pressure-delivered-contrast-missing'));
 assert(inspect(pressureReport(onePressure),p).errors.includes('paid-final-pressure-delivered-contrast-missing'));
 assert(inspect(pressureReport(bothPressure,['natal.hour.stem','natal.hour.hidden.丁']),p).errors
  .includes('paid-final-pressure-delivered-contrast-missing'));
 const missingSummary={...actualSummary,body:[onePressure]};
 assert(inspect(pressureReport(bothPressure,undefined,missingSummary),p).errors
  .includes('paid-final-pressure-summary-contrast-missing'));
}
// Actual synthesis schema sees the verified existing contrast, not merely
// the presence of a pressure question or its exact source references.
const kstPressure=facts.build({...pressureInput,birthCountry:'KR',birthplace:'천안'},2027);
const headerFor=require('./report-kst-synthesis-headlines').canonicalHeadlines;
function pressureSynthesis(text){
 const completed=pressureReport(text);
 completed.sections.push({id:'year_2027',bodyTopics:['change'],body:['해당 해의 상징을 설명합니다.']});
 return {stage:'synthesis',facts:kstPressure,requestedSections:[],includeFinal:true,includeCover:true,
  completedReport:{meta:completed.meta,sections:completed.sections}};
}
for(const [text,expected] of [[bothPressure,true],[genericPressure,false],[onePressure,false]]){
 const prompt=pressureSynthesis(text);
 const schema=require('./report-generation-request').schema(prompt,
  require('./report-wire').schemaFor(prompt,require('./report-schema.json')));
 assert.equal(schema.properties.finalJudgment.properties.body.description
  .includes('마감 일정 조정과 업무 요청 거절의 서로 다른 조건'),expected);
 assert.equal(headerFor(prompt).finalHeadline,expected?'업무에 관한 두 선택의 판단 조건':'완성된 풀이에서 살펴볼 기준');
}
console.log('PASS exact pressure source and delivered two-choice inspection; no pressure or work-learning summary replacement, no provider calls');
const pressureGate=require('./report-paid-final-choice-application').inspectPressureContrast;
assert.deepEqual(pressureGate(pressureReport(genericPressure),kstPressure),{applicable:true,delivered:false});
assert.deepEqual(pressureGate(pressureReport(bothPressure),kstPressure),{applicable:true,delivered:true});
assert(server.indexOf('.inspectPressureContrast({meta,sections},packet)')<
 server.indexOf('let summary=await callModel(summaryPrompt)'),
 'missing paid pressure contrast must be checked before any synthesis model call');
