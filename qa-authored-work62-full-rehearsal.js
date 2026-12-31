'use strict';
// Synthetic source-specific author draft. Runs normal paid generate -> real
// server transport envelope -> mocked fetch -> normal decoder -> synthesis.
// Never call a paid provider/merchant; this is NOT a customer manuscript.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const INPUT=Object.freeze({calendar:'solar',birthDate:'1962-04-20',birthTime:'20:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',
 readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'});
const authored={
 saju_core:{
  temperament:['다른 아이디어와 필요한 재료','태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 안쪽 글자는 기존에 없던 다른 방법을 제안하는 뜻이고 겉글자는 외부에서 필요한 자원을 확보하는 뜻입니다. 가령 빗물이 들어오는 창문에 새로운 덮개를 제안했다면 실제로 사용할 수 있는 재료를 어디서 마련할지 별도의 문제로 남습니다. 두 글자의 전통적 관계에 해당하는 가상의 경우입니다.',['natal.hour.stem','natal.hour.hidden.辛']],
  strength:['새로운 요구와 직접 맡을 몫','태어난 달의 겉글자는 갑작스러운 요구에 대응하는 책임 범위를 살피는 뜻이고 안쪽 글자는 자기 몫을 직접 맡는 뜻입니다. 두 가지 전통 질문은 실제 성격을 확인한 결과가 아닙니다.',['natal.month.stem','natal.month.hidden.戊']]},
 mbti_contradiction:{
  agreement:['활동을 고르는 두 질문','직접 입력한 ISFP는 구체적 사실을 알아보고 판단할 때 중요하게 여기는 가치와 사람에게 미치는 영향을 고려하는 선호입니다. 가령 지역 행사에 참가할 활동을 고른다면 운영 시간과 가족에게 의미 있는 활동을 먼저 볼 수 있다는 뜻입니다. 태어난 달의 안쪽 글자는 그와 별도로 각자 맡을 몫을 어떻게 정할지를 묻습니다. 두 관점은 서로 다른 질문이며 실제 선택을 증명하거나 서로 일치한다고 결론 내리지 않습니다.',['person.mbti','natal.month.hidden.戊']],
  energy:['감상을 먼저 고르는 시간','입력한 ISFP의 I는 혼자 숙고하며 생각을 정리하는 쪽이 편하다는 선호입니다. 전시에서 여러 작품을 보았을 때 마음에 들었던 작품의 이유를 먼저 혼자 적을지 바로 이야기할지의 차이입니다. 실제 말수나 능력을 알 수 없습니다.',['person.mbti']],
  planning:['일정이 바뀔 여유','입력한 ISFP의 P는 새로운 정보가 들어오면 계획을 조정하는 쪽을 선호한다는 뜻입니다. 모임에 새 참가자가 합류할 수 있다면 좌석 배치를 먼저 확정할지 참가 인원이 정해질 때까지 기다릴지의 차이입니다. 일정 선택의 선호에 관한 질문입니다.',['person.mbti']]},
 money:{
  earning:['새 방식과 공급할 자원','태어난 시간의 안쪽 글자는 기존 방법을 바꾸어 제안하는 뜻이고 태어난 해의 겉글자는 외부에서 필요한 자원을 확보하는 질문입니다. 첫 번째 뜻이 두 번째를 뒷받침하는 계산 방향입니다. 가령 목재 제품의 새 마감 방식을 고르면 구할 수 있는 마감재와 그 쓰임새가 남는 문제입니다. 마감재 확보만 생각하면 어떤 새 방법을 쓸지 남고, 새 방법만 계획하면 재료를 어디서 구할지 남습니다. 실제 수입을 확인한 것은 아닙니다.',['natal.hour.hidden.辛','natal.year.stem']],
  spending:['매월 들어갈 돈과 외부 거래','태어난 달의 안쪽 글자는 반복되는 비용을 관리하는 뜻이며 태어난 해의 겉글자는 외부 자원을 활용하는 뜻입니다. 두 글자는 같은 성질의 다른 분류입니다. 예를 들어 공동 공간의 매달 이용료와 필요한 장비를 외부에서 빌리는 비용은 서로 다른 자금 문제입니다. 정기적으로 낼 돈과 한 번 빌리는 조건을 따로 살펴야 합니다.',['natal.month.hidden.癸','natal.year.stem']],
  risk:['뒤에 숨은 글자와 맞서는 자리','태어난 달의 아래 글자는 용이고 태어난 시간의 아래 글자는 개입니다. 전통 관계표에서 서로 마주 보는 배치입니다. 달의 안쪽에 반복 비용을 관리하는 뜻의 글자가 있으며, 중심 글자와 다릅니다. 이 글자는 다른 겉글자에서 그대로 드러나지 않습니다. 맞서는 관계가 있다고 해서 안쪽의 돈을 뜻하는 글자가 열리거나 사라진다고 판단하지 않습니다. 실제 수입과 손실을 알 수 없습니다.',['natal.month.hidden.癸','facts.natalClashes']]},
 career:{
  workstyle:['낯선 자료와 새 방식','태어난 해의 안쪽 글자는 낯선 자료를 자기 방식으로 이해하는 뜻이고 태어난 시간의 안쪽 글자는 기존 방법을 바꾸어 제안하는 질문입니다. 앞의 뜻이 뒤의 뜻을 제약하는 계산 방향입니다. 가령 생소한 설명서에서 조립 순서를 이해하는 일만 하면 새로 제안한 부품 연결이 적절한지는 남습니다. 반대로 부품을 다르게 연결하겠다고 제안해도 설명서 속 기능을 이해했는지 알 수 없습니다. 이런 두 조건을 구별하는 전통 풀이입니다.',['natal.year.hidden.丙','natal.hour.hidden.辛']],
  growth:['기존 일과 새 기술을 익히는 두 조건','태어난 시간의 안쪽 글자는 다른 사람의 설명이나 도움을 받아 익히는 뜻이고 태어난 해의 안쪽 글자는 낯선 자료를 자기 방식으로 이해하는 뜻입니다. 두 글자는 같은 성질이지만 서로 다른 전통 질문입니다. 기존 일을 유지할 경우에는 지금 하는 일에서 잘 모르는 부분을 설명하거나 도와줄 사람이 있는지와 실제로 도움을 받을 시간을 살펴볼 수 있습니다. 새로운 기술을 배울 경우에는 처음 보는 안내를 스스로 순서대로 이해하고 작은 결과를 확인할 수 있도록 연습할 자료와 시간을 구할 수 있는지를 살펴봅니다. 실제 능력이나 직장 결과를 예측하지 않습니다.',['natal.hour.hidden.丁','natal.year.hidden.丙']]},
 relationship:{
  closeness:['지속적으로 나누는 비용','태어난 날의 안쪽 글자는 매달 드는 비용을 꾸준히 관리하는 질문입니다. 가령 가족이 함께 구독하는 자료가 있다면 매달 누가 얼마를 내기로 했는지와 한 사람이 그만 이용할 때 남은 구독료를 어떻게 나눌지가 다릅니다. 실제 가족의 지출이나 관계를 확인한 결과는 아닙니다.',['natal.day.hidden.癸']]},
 year_2027:{
  change:['설명과 도움을 읽는 해','2027년의 겉글자는 도움을 받아 필요한 내용을 배우는 전통적 뜻입니다. 태어난 시간의 안쪽에도 같은 글자가 있어 완전히 새로운 뜻은 아닙니다. 한 해는 입춘부터 다음 입춘 직전까지이며 교육이나 지원을 받는 사건의 예측은 아닙니다.',['facts.annualTenGods']]},
 year_2027_career:{change:['출생 때와 한 해의 배움 차이','태어난 해의 안쪽 글자는 낯선 내용을 이해하는 뜻이고 2027년은 도움을 받아 배우는 뜻입니다. 실제 업무 성과를 예측하지 않습니다.',['annual.stem','natal.year.hidden.丙']]}
};
const titles={mbti_contradiction:'참여 여부를 살피는 두 관점',money:'필요한 재료와 드는 비용',career:'낯선 설명서와 다른 배움',relationship:'함께 쓰는 자료의 구독료',year_2027:'2027년에 읽는 도움과 배움'};
const judgments={mbti_contradiction:'입력한 참가 선호와 각자 몫을 정하는 질문을 구별합니다.',money:'정해진 비용과 밖에서 마련할 자원의 조건은 다릅니다.',career:'설명을 이해하는 일과 다른 방법을 제안하는 일이 같지 않습니다.',relationship:'공동으로 쓰는 자료의 반복 비용을 나누는 문제를 살핍니다.',year_2027:'해당 연도의 도움이나 배움은 실제 사건을 예고하지 않습니다.'};
function responseFor(p,s,summaryVariant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  response.cover={headline:c.headline.enum?.[0]||'출생 정보와 입력 선호로 살펴본 선택',description:'기존 일과 새 기술을 익힐 때의 서로 다른 질문을 전통 풀이와 입력 선호로 살폈습니다.',keywords:['배움','자료 이해','비용'],highlights:[
   {sectionId:'career',title:'기존 일과 새 기술',description:'설명을 받을 길과 새 자료를 이해할 조건을 나누었습니다.'},
   {sectionId:'money',title:'재료와 비용',description:'새 재료에 드는 돈과 반복 비용을 구별했습니다.'},
   {sectionId:'relationship',title:'함께 쓰는 자료',description:'공동 자료의 매달 비용을 나누는 질문을 살폈습니다.'}]};
  response.finalJudgment={headline:f.headline.enum?.[0]||'기존 일과 새 기술의 조건',
   body:['기존 일을 유지할 경우에는 이전 작업 기록과 받은 피드백을 대조해 어떤 반복 실수를 더 익힐지 정할 수 있는지 살펴볼 수 있습니다. 새로운 기술을 배울 경우에는 교육자의 시범을 따라 해 보고 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 이해가 맞는지 확인받을 곳이 있는지를 살펴볼 수 있습니다. 실제 업무 환경을 알 수 없어 어느 쪽이 좋다고 단정하지 않습니다.'],
   strengths:['생소한 설명을 이해하는 일과 새 연결 방법을 제안하는 문제를 구별하는 관점'],
   watchouts:['공동으로 쓰는 자료에서 이용을 그만둘 때 남은 구독료를 어떻게 나눌지 놓치는 경우'],
   routines:[],closingQuestion:'두 경우에는 기존 작업에서 다시 익힐 부분과 처음 접한 예제의 이해를 확인받을 기회를 각각 살핍니다.',afterClosingText:''};
  if(c.description.enum)response.cover.description=c.description.enum[0];
  for(const k of ['body','closingQuestion','strengths','watchouts'])if(f[k].enum)response.finalJudgment[k]=structuredClone(f[k].enum[0]);
  if(summaryVariant==='one-sided')response.finalJudgment.body=['기존 일을 유지할 때는 잘 모르는 부분을 물어볼 사람과 도움받을 시간을 살펴봅니다.'];
  if(summaryVariant==='generic-both')response.finalJudgment.body=['기존 일을 유지할 때는 조건을 확인합니다. 새로운 기술을 배울 때도 필요한 조건을 확인합니다.'];
  if(summaryVariant==='generic-long')response.finalJudgment.body=['기존 일을 유지할 때는 필요한 조건과 관련 정보를 정리하여 충분히 검토한 다음 결정할 수 있는지 살펴봅니다. 새로운 기술을 배울 때는 필요한 조건과 관련 정보를 정리하여 충분히 검토한 다음 결정할 수 있는지 살펴봅니다.'];
  if(summaryVariant==='closing-repair'){
   response.finalJudgment.body=['기존 일을 유지할 경우에는 이전 작업 기록과 받은 피드백을 대조해 반복 실수를 다시 익힐 시간을 살펴볼 수 있습니다.'];
   response.finalJudgment.closingQuestion='새로운 기술을 배울 경우에는 처음 보는 예제의 원리를 풀어 말하고 교육자에게 이해가 맞는지 확인받을 수 있는지를 살펴볼 수 있습니다.';
  }
  if(summaryVariant==='guaranteed-summary')response.finalJudgment.body[0]+=' 새로운 기술을 배우면 반드시 취업에 성공합니다.';
  return response;
 }
 assert.equal(p.stage,'body');
 for(const [id,chap] of Object.entries(s.properties.chapters.properties)){
  assert(authored[id]);const h=chap.properties,par={};
  for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
   const row=authored[id][topic];
   if(summaryVariant==='omit-growth'&&id==='career'&&topic==='growth'){par[topic]=null;continue;}
   if(!row){par[topic]=null;continue;}
   const f=slot.anyOf?.[0]?.properties||slot.properties,b=f.basis.properties;
   const nativeComparison=id==='mbti_contradiction'&&topic==='agreement'&&p.task.chapters[id].topics[topic].sourceOwnedNativeMbtiComparisonReader;
   const refs=nativeComparison?['person.mbti','natal.month.stem']:row[2];
   if(nativeComparison){assert.deepEqual(nativeComparison.sourceRefs,refs);assert.deepEqual(b.refs.items.enum,refs);}
   par[topic]={label:f.label.enum?.[0]||row[0],text:f.text.enum?.[0]||row[1],basis:{
    refs,interpretation:b.interpretation.enum?.[0]||(id==='year_2027'&&topic==='change'?'2027년 겉글자 丁 정인의 전통적 의미를 구별합니다.':'두 출처의 전통적 의미를 구별합니다.'),
    condition:b.condition.enum?.[0]||'제시한 가상 상황에서만 비교합니다.',limit:b.limit.enum?.[0]||'실제 사건을 예측하지 않습니다.'}};
  }
  response.chapters[id]={title:h.title.enum?.[0]||titles[id],keyJudgment:h.keyJudgment.enum?.[0]||judgments[id],mood:'reflective',paragraphs:par};
 }
 return response;
}
async function rehearse(summaryVariant='authored',_legacyReverse=false,readerQuestion=INPUT.readerDecision){
 const input=readerQuestion===INPUT.readerDecision?INPUT:Object.freeze({...INPUT,readerDecision:readerQuestion});
 assert.equal(process.env.NODE_ENV,'test');
 assert.notEqual(process.env.RENDER,'true');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL'])
  assert(!Object.hasOwn(process.env,key),'Use clean test environment only');
 const previousFetch=global.fetch;
 let calls=0,authoredSummary,moneyPrompt;const requests=[],checkpoints=[];
 process.env.OPENAI_API_KEY='offline-fake-key-not-a-credential';process.env.REPORT_MODEL='gpt-6-luna';
 try{
  global.fetch=async(u,o)=>{
   assert.equal(u,'https://api.openai.com/v1/responses');
   const q=JSON.parse(o.body),p=JSON.parse(q.input[1].content),s=q.text.format.schema;
   calls++;assert(calls<=8,'Unexpected extra provider attempt in exact fixture');
   requests.push({stage:p.stage,chapters:Object.keys(p.task.chapters||{}),buyerQuestionInWire:o.body.includes(input.readerDecision),
    buyerQuestionChapters:Object.entries(p.task.chapters||{}).filter(([,c])=>JSON.stringify(c).includes(input.readerDecision)).map(([id])=>id),
    ...(p.task.chapters?.money?{riskProof:p.task.chapters.money.topics.risk.sourceOwnedWealthClash??null,riskLock:p.task.chapters.money.topics.risk.sourceOwnedNativeStorageRiskReader??p.task.chapters.money.topics.risk.sourceOwnedStorageWealthReader??null,
     priorRiskLock:p.task.chapters.money.topics.risk.sourceOwnedStorageWealthReader??null,nativeSpending:p.task.chapters.money.topics.spending.sourceOwnedNativeNonbuyerSpendingReader??null,
     nativeMoneyRequest:structuredClone(moneyPrompt),
     riskTextLock:s.properties.chapters.properties.money.properties.paragraphs.properties.risk.anyOf?.[0]?.properties?.text?.enum?.[0]??null}:{}),
    ...(p.task.chapters?.career?{growthLock:p.task.chapters.career.topics.growth.sourceOwnedNativeCareerGrowthReader??p.task.chapters.career.topics.growth.sourceOwnedCareerGrowth??null,priorGrowthLock:p.task.chapters.career.topics.growth.sourceOwnedCareerGrowth??null}:{} )});
   const response=responseFor(p,s,summaryVariant);
   if(p.stage==='synthesis')authoredSummary=structuredClone(response.finalJudgment);
   return {ok:true,json:async()=>({output_text:JSON.stringify(response)})};
  };
  let result;
  try{result=await generate(input,(q,...args)=>{if(q.stage==='body'&&q.requestedSections.includes('money'))moneyPrompt=structuredClone(q);return callOpenAI(q,...args);},()=>{},b=>checkpoints.push(structuredClone(b)),[],{
   paidWholeNatalContext:true,enforceBuyerRoute:true});}
  catch(err){
   if(summaryVariant!=='omit-growth')throw err;
   return {kind:'hand-authored-offline-normal-pipeline-omitted-growth-diagnostic',mockedProviderAttempts:calls,
    actualModelCalls:0,merchantCalls:0,requests,checkpoints,error:String(err.message||err),providerGenerated:false,saleApproved:false};
  }
  assert.equal(calls,7);assert.equal(checkpoints.length,6);
  assert(authoredSummary);
  return {kind:'hand-authored-offline-normal-pipeline-rehearsal',fixture:input,summaryVariant,
   mockedProviderAttempts:calls,actualModelCalls:0,merchantCalls:0,requests,checkpoints,authoredSummary,result,
   providerGenerated:false,saleApproved:false};
 }finally{
  global.fetch=previousFetch;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;
 }
}
if(require.main===module)rehearse(process.argv[2]||'authored').then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
// Legacy final-QA negatives retain their original deliberately open synthesis contract.
async function historical(summaryVariant='authored',reverse=false){
 if(!['one-sided', 'generic-both', 'generic-long', 'closing-repair', 'guaranteed-summary'].includes(summaryVariant))return rehearse(summaryVariant,reverse);
 assert.equal(process.env.NODE_ENV,'test');
 const summary=require('./report-paid-native-buyer-synthesis'),qualify=summary.qualify;summary.qualify=()=>false;
 try{return await rehearse(summaryVariant,reverse);}finally{summary.qualify=qualify;}
}
module.exports={rehearse:historical,INPUT,rehearseReversed:()=>rehearse('authored',false,'새로운 기술을 배울지 기존 일을 유지할지 고민입니다.')};
