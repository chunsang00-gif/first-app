'use strict';
// Synthetic source-specific author draft. Runs normal paid generate -> real
// server transport envelope -> mocked fetch -> normal decoder -> synthesis.
// Never call a paid provider/merchant; this is NOT a customer manuscript.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const INPUT=Object.freeze({calendar:'solar',birthDate:'1994-11-15',birthTime:'14:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ENTP',
 readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'});
const authored={
 saju_core:{
  temperament:['쓸 자원과 낯선 자료','태어난 시간의 안쪽 글자가 겉글자를 제약합니다. 안쪽 글자는 밖에서 필요한 자원을 확보하는 뜻이고 겉글자는 낯선 자료를 자기 방식으로 이해하는 질문입니다. 가령 오래된 사진을 여러 방식으로 보관하려면 읽을 수 있는 파일이나 장비를 실제로 구할 길이 있어야 그 방식의 차이를 이해할 수 있습니다. 두 출처의 전통 질문이지 실제 보관 경험은 아닙니다.',['natal.hour.stem','natal.hour.hidden.己']],
  strength:['자기 몫과 배움','태어난 달의 겉글자는 자기 몫을 직접 맡는 뜻이며 안쪽 글자는 설명이나 도움을 받아 배우는 뜻입니다. 맡은 일과 배우기 위해 필요한 도움이라는 두 질문을 구별합니다.',['natal.month.stem','natal.month.hidden.壬']]},
 mbti_contradiction:{
  agreement:['관점을 넓혀도 맡은 몫은 별도','직접 입력한 ENTP는 자료에서 가능한 관계나 새로운 해석을 살피고 판단할 때 일관된 논리를 따지는 선호입니다. 가령 친구들과 벼룩시장을 준비한다면 두 물품을 묶어 소개할 가능성을 떠올리고 그 묶음에 일관된 기준이 있는지 살피는 선호입니다. 태어난 달의 겉글자는 그와 별도로 당일 실제로 누가 물품을 가져오기로 했는지처럼 자기 몫을 묻습니다. 두 관점은 서로 다른 질문이며 실제 행동을 증명하거나 서로 일치한다고 결론 내리지 않습니다.',['person.mbti','natal.month.stem']],
  information:['한 장의 지도에서 다른 길 읽기','입력한 ENTP의 N은 정보를 볼 때 여러 사실을 이어 가능성과 의미를 살피는 선호입니다. 가령 동네 지도에서 길이 막힌 곳을 읽고 다른 길로 연결될 가능성을 떠올리는 질문은 실제 표시된 거리만 확인하는 질문과 다릅니다. 실제 길 찾기 능력을 측정한 것은 아닙니다.',['person.mbti']],
  judgment:['같은 규칙으로 사례를 비교','입력한 ENTP의 T는 판단할 때 논리와 일관된 기준을 선호한다는 뜻입니다. 두 응모작에 같은 평가표를 적용할 경우 한 작품에만 추가 점수를 주는 이유가 평가 규정과 맞는지 구별해 보는 상황입니다. 실제 판단 정확도나 공감 능력을 확인한 것은 아닙니다.',['person.mbti']],
  energy:['말로 나누며 생각을 정리','입력한 ENTP의 E는 다른 사람과 의견을 주고받을 때 생각이 정리되는 선호입니다. 가령 읽은 책에 대한 질문을 만나는 자리에서 대화하며 떠올릴지 먼저 혼자 글로 적을지의 차이입니다. 실제 사회성이나 말수와는 다른 선호 질문입니다.',['person.mbti']],
  planning:['새로 안내된 일정의 반영','입력한 ENTP의 P는 정보가 추가되면 계획을 조정하는 쪽을 선호한다는 뜻입니다. 가령 특별 전시의 장소가 뒤늦게 공지된다면 방문 순서를 먼저 확정할지 추가 내용이 들어올 때 바꿀 여유를 둘지의 차이입니다. 이는 실행 능력을 측정하는 문항은 아닙니다.',['person.mbti']]},
 money:{
  earning:['만들 수량과 반복 비용','태어난 해의 안쪽 글자 중 하나는 결과물을 완성해 표현하는 뜻이며 다른 하나는 반복되는 비용을 꾸준히 관리하는 질문입니다. 첫 번째 뜻이 두 번째를 뒷받침하는 계산 방향입니다. 의뢰한 물품의 수량과 마감일을 정했더라도 꾸준히 구할 재료의 비용은 남습니다. 반대로 재료를 사들일 돈을 정하더라도 무엇을 완성해야 대가를 받는지는 별개의 질문입니다. 실제 수입 기록을 확인한 것은 아닙니다.',['natal.year.hidden.丁','natal.year.hidden.戊']],
  spending:['적금 납입과 상환 뒤 남는 금액','태어난 해의 안쪽 글자는 반복 비용을 관리하는 뜻이며 태어난 시간의 안쪽 글자는 외부 자원을 활용하는 뜻입니다. 같은 성질의 다른 전통 질문입니다. 적금을 유지하려면 매달 납입한 뒤 생활비와 긴급 지출에 사용할 현금이 남는지 살펴야 합니다. 반면 대출을 상환하려면 중도상환 비용을 뺀 절약 이자와 상환 뒤 남는 돈을 따로 살펴야 합니다. 실제 금융 내역이 없어 어느 쪽이 낫다고 판단하지 않습니다.',['natal.year.hidden.戊','natal.hour.hidden.己']]},
 career:{
  workstyle:['배운 설명과 완성품','태어난 달의 안쪽 글자는 도움과 설명을 받아 배우는 뜻이고 태어난 해의 안쪽 글자는 결과물을 완성하는 질문입니다. 첫째가 둘째를 제약하는 계산 방향입니다. 처음 작업 도구를 배우려면 사용법과 안전하게 완성할 결과가 각각 필요합니다. 방법을 익히는 일만 하면 완성품의 검수가 빠지고, 결과만 보아도 실제로 어떤 방법을 이해했는지는 남습니다. 가상의 작업 상황에 한정한 질문입니다.',['natal.month.hidden.壬','natal.year.hidden.丁']]},
 relationship:{
  closeness:['나눌 비용과 지킬 약속','태어난 날의 두 안쪽 글자는 반복 비용을 관리하는 뜻과 서로 맡기로 정한 책임을 묻습니다. 첫 번째 뜻이 두 번째를 뒷받침하는 방향입니다. 공동으로 쓰는 물품의 보관료를 나누기로 했다고 해도 사용 후 누가 정리할지까지 합의한 것은 아닙니다. 반대로 정리를 맡기로 했어도 반복 비용을 누가 지불할지는 따로 정할 문제입니다. 실제 관계의 성패나 상대의 마음은 알 수 없습니다.',['natal.day.hidden.戊','natal.day.hidden.庚']],
  expression:['완성한 표현과 바꿀 표현','태어난 해의 안쪽 글자는 완성해서 전할 표현을, 태어난 날의 안쪽 글자는 기존 말이나 표현을 바꾸는 제안에 해당합니다. 두 글자는 같은 성질의 서로 다른 질문입니다. 가까운 사람에게 전달할 감사 카드의 글을 완성하는 경우와 이전에 전한 부탁의 모호한 표현을 수정하는 경우는 서로 다릅니다. 완성한 카드가 있더라도 상대가 부탁의 정확한 의미를 들었다는 뜻은 아닙니다. 실제로 의사를 전하거나 상대가 어떻게 받아들였는지는 알 수 없습니다.',['natal.year.hidden.丁','natal.day.hidden.丙']]},
 year_2027:{
  change:['만들어 전할 결과를 읽는 해','2027년의 겉글자는 결과물을 만들어 표현하는 전통적 뜻입니다. 태어난 해의 안쪽에도 같은 글자가 있으므로 완전히 새로운 분류가 아닙니다. 한 해는 입춘부터 다음 입춘 직전까지이며 결과나 실제 수입을 예측하는 내용은 아닙니다.',['facts.annualTenGods']]},
 year_2027_money:{change:['출생 때와 연도의 결과물 질문','태어난 날의 안쪽 글자는 기존 방식을 바꾸어 제안하는 뜻이고 2027년의 겉글자는 결과물을 완성하는 뜻입니다. 실제 돈을 예측하지 않습니다.',['annual.stem','natal.day.hidden.丙']]}
};
const titles={mbti_contradiction:'가능성과 맡은 몫의 구별',money:'매달 납입과 재료비',career:'배운 설명과 완성품의 차이',relationship:'공동 비용과 전할 말',year_2027:'2027년의 결과물 질문'};
const judgments={mbti_contradiction:'입력한 가능성 선호와 직접 맡을 몫을 구별합니다.',money:'납입 뒤 현금과 상환 비용은 따로 살핍니다.',career:'작업을 익히는 일과 완성품 검수는 다른 질문입니다.',relationship:'비용을 나누더라도 사용 뒤 맡은 일이 같지는 않습니다.',year_2027:'해당 연도의 분류는 실제 성과를 의미하지 않습니다.'};
function responseFor(p,s,summaryVariant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  response.cover={headline:c.headline.enum?.[0]||'출생 정보와 입력 선호로 살펴본 선택',description:'돈을 쓰기 전에 구분할 기준을 중심으로 전통 풀이와 입력 선호를 살폈습니다.',keywords:['공동 부담','결과물','새 배치'],highlights:[
   {sectionId:'money',title:'적금과 상환',description:'각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다.'},
   {sectionId:'career',title:'배움과 결과',description:'작업 방법과 실제 완성품을 구별했습니다.'},
   {sectionId:'relationship',title:'공동 비용과 전할 말',description:'공동 물품의 비용과 맡은 일을 구별했습니다.'}]};
  response.finalJudgment={headline:f.headline.enum?.[0]||'두 선택의 서로 다른 기준',
   body:['적금을 유지하려면 납입 이후에도 긴급 지출에 쓸 현금이 충분한지 살펴야 합니다. 반면 대출을 상환할 경우에는 중도상환 비용이 있다면 이를 빼고 같은 기간에 실제로 아낄 이자와 이후 남는 현금을 구별해 살펴야 합니다. 재정 내역을 확인하지 않았으므로 어느 선택이 유리한지 단정할 수 없습니다.'],
   strengths:['배워 익힌 작업 방법과 완성품을 구별하는 관점'],
   watchouts:['공동 비용을 정하고 맡을 일을 정하지 않는 경우'],
   routines:[],closingQuestion:'두 선택에 필요한 실제 금액과 비용을 확인했는지부터 판단할 수 있습니다.',afterClosingText:''};
  if(c.description.enum)response.cover.description=c.description.enum[0];
  for(const k of ['strengths','watchouts'])if(f[k].enum)response.finalJudgment[k]=structuredClone(f[k].enum[0]);
  if(f.body.enum)response.finalJudgment.body=structuredClone(f.body.enum[0]);
  if(f.closingQuestion.enum)response.finalJudgment.closingQuestion=f.closingQuestion.enum[0];
  if(summaryVariant==='one-sided')response.finalJudgment.body=['대출을 상환할 때는 수수료를 빼고 남길 금액과 기간을 먼저 확인합니다. 먼저 갚은 경우에는 늦게 갚은 경우와 실제 이자 차이를 별도로 확인하는 것이 기준입니다.'];
  if(summaryVariant==='generic-both')response.finalJudgment.body=['적금을 유지할 때는 적금 조건을 비교하고 필요한 사항을 먼저 확인합니다. 대출을 상환할 때는 대출 조건을 비교하고 필요한 사항을 먼저 확인합니다.'];
  return response;
 }
 assert.equal(p.stage,'body');
 for(const [id,chap] of Object.entries(s.properties.chapters.properties)){
  assert(authored[id]);const h=chap.properties,par={};
  for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
   const row=authored[id][topic];
   if(!row){par[topic]=null;continue;}
   const f=slot.anyOf?.[0]?.properties||slot.properties,b=f.basis.properties;
   par[topic]={label:f.label.enum?.[0]||row[0],text:f.text.enum?.[0]||row[1],basis:{
    refs:row[2],interpretation:b.interpretation.enum?.[0]||(id==='year_2027'&&topic==='change'?'2027년 겉글자 丁 식신의 전통적 의미를 구별합니다.':'두 출처의 전통적 의미를 구별합니다.'),
    condition:b.condition.enum?.[0]||'제시한 가상 상황에서만 비교합니다.',limit:b.limit.enum?.[0]||'실제 사건을 예측하지 않습니다.'}};
  }
  response.chapters[id]={title:h.title.enum?.[0]||titles[id],keyJudgment:h.keyJudgment.enum?.[0]||judgments[id],mood:'reflective',paragraphs:par};
 }
 return response;
}
async function rehearse(summaryVariant='authored'){
 assert.equal(process.env.NODE_ENV,'test');
 assert.notEqual(process.env.RENDER,'true');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL'])
  assert(!Object.hasOwn(process.env,key),'Use clean test environment only');
 const previousFetch=global.fetch;
 let calls=0,authoredSummary;const requests=[],checkpoints=[];
 process.env.OPENAI_API_KEY='offline-fake-key-not-a-credential';process.env.REPORT_MODEL='gpt-6-luna';
 try{
  global.fetch=async(u,o)=>{
   assert.equal(u,'https://api.openai.com/v1/responses');
   const q=JSON.parse(o.body),p=JSON.parse(q.input[1].content),s=q.text.format.schema;
   calls++;assert(calls<=8,'Unexpected extra provider attempt in exact fixture');
   requests.push({...(p.task.sourceOwnedBuyerSynthesis?{nativeKstSynthesis:structuredClone(p.task.sourceOwnedBuyerSynthesis)}:{}),stage:p.stage,chapters:Object.keys(p.task.chapters||{}),buyerQuestionInWire:o.body.includes(INPUT.readerDecision),
    buyerQuestionChapters:Object.entries(p.task.chapters||{}).filter(([,c])=>JSON.stringify(c).includes(INPUT.readerDecision)).map(([id])=>id),
    ...(p.task.chapters?.relationship?{expressionTask:p.task.chapters.relationship.topics.expression,expressionSchema:s.properties.chapters.properties.relationship.properties.paragraphs.properties.expression}:{}),
    ...(p.task.chapters?.mbti_contradiction?{mbtiTasks:Object.fromEntries(['information','judgment'].map(id=>[id,p.task.chapters.mbti_contradiction.topics[id]])),mbtiSlots:Object.fromEntries(['information','judgment'].map(id=>[id,s.properties.chapters.properties.mbti_contradiction.properties.paragraphs.properties[id]]))}:{} )});
   const response=responseFor(p,s,summaryVariant);
   if(p.stage==='synthesis')authoredSummary=structuredClone(response.finalJudgment);
   return {ok:true,json:async()=>({output_text:JSON.stringify(response)})};
  };
  const result=await generate(INPUT,callOpenAI,()=>{},b=>checkpoints.push(structuredClone(b)),[],{
   paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(calls,6);assert.equal(checkpoints.length,5);
  assert(authoredSummary);
  return {kind:'hand-authored-offline-normal-pipeline-rehearsal',fixture:INPUT,summaryVariant,
   mockedProviderAttempts:calls,actualModelCalls:0,merchantCalls:0,requests,checkpoints,authoredSummary,result,
   providerGenerated:false,saleApproved:false};
 }finally{
  global.fetch=previousFetch;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;
 }
}
if(require.main===module)rehearse(process.argv[2]||'authored').then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
// Retain original final-QA negative controls under their deliberate legacy
// open-synthesis contract; new exact candidate rejects mutations earlier.
async function rehearsePreservingHistoricalNegative(summaryVariant='authored'){
 if(!['one-sided','generic-both'].includes(summaryVariant))return rehearse(summaryVariant);
 assert.equal(process.env.NODE_ENV,'test');
 const summary=require('./report-paid-native-buyer-synthesis'),qualify=summary.qualify;
 summary.qualify=()=>false;
 try{return await rehearse(summaryVariant);}finally{summary.qualify=qualify;}
}
module.exports={rehearse:rehearsePreservingHistoricalNegative,INPUT};
