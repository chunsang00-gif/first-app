'use strict';
// Synthetic source-specific author draft. Runs normal paid generate -> real
// server transport envelope -> mocked fetch -> normal decoder -> synthesis.
// Never call a paid provider/merchant; this is NOT a customer manuscript.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const INPUT=Object.freeze({calendar:'solar',birthDate:'1990-01-05',birthTime:'14:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',
 readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'});
const authored={
 saju_core:{
  temperament:['새 계획과 반복 비용','태어난 시간의 겉글자가 안쪽 글자를 뒷받침합니다. 겉글자는 기존 방법을 바꿔 제안하는 뜻이고, 안쪽 글자는 반복 비용을 꾸준히 관리하는 질문입니다. 가령 난방 시간을 바꾸는 계획을 세워도 바뀐 요금의 월별 차이를 비교하지 않으면 반복해서 낼 비용은 알 수 없습니다. 실제 지출 내역은 알 수 없습니다.',['natal.hour.stem','natal.hour.hidden.乙']],
  strength:['갑작스러운 요구와 변경 제안','태어난 달의 겉글자는 갑작스러운 요구에 대응하는 책임 범위를, 안쪽 글자는 익숙한 방식에 다른 방법을 제안하는 뜻을 묻습니다. 실제 대응 능력이나 결과는 판단하지 않습니다.',['natal.month.stem','natal.month.hidden.癸']]},
 mbti_contradiction:{
  agreement:['참여 전 살필 서로 다른 질문','직접 입력한 ISFP는 구체적으로 확인한 정보와 중요하게 여기는 가치 및 사람에게 미칠 영향을 먼저 살피는 선호입니다. 봉사 행사에서 맡을 활동의 안내와 참가하기로 한 목적을 확인하는 쪽입니다. 태어난 달의 안쪽 글자는 이와 별도로 불편한 안내가 있는지 찾아 다른 방법을 제안하는 질문입니다. 참가 목적이 의미 있어도 실제 진행 방식의 개선안을 낼지는 별도의 문제입니다. 두 관점은 서로 다른 질문이며 실제 행동을 증명하거나 서로 일치한다고 결론 내리지 않습니다.',['person.mbti','natal.month.hidden.癸']],
  energy:['생각을 먼저 적는 시간','입력한 ISFP의 I는 혼자 생각을 정리하는 시간이 편하다는 선호입니다. 모임에 참석할 때 논의할 안건을 혼자 읽는 시간을 먼저 가질지 만나서 바로 이야기할지는 서로 다른 준비 순서입니다. 실제 말수나 사회성은 측정하지 않았습니다.',['person.mbti']],
  planning:['바뀐 안내에 맞춘 일정','입력한 ISFP의 P는 새 정보가 생기면 원래 계획을 조정하는 쪽을 선호한다는 뜻입니다. 야외 모임의 날씨 예보가 바뀔 때 일정을 확정할 때와 장소를 바꿀 여유를 둘 때는 서로 다릅니다. 실제 성실함이나 일정 준수 능력은 확인하지 않았습니다.',['person.mbti']]},
 money:{
  earning:['변경 방법과 지속 비용','태어난 달의 안쪽 글자는 기존 방법과 다른 방법을 제안하는 뜻이고 태어난 시간의 안쪽 글자는 반복하는 비용을 꾸준히 관리하는 질문입니다. 첫 번째 뜻이 두 번째를 뒷받침하는 계산 방향입니다. 예를 들어 수리 작업에서 다른 재료를 쓰기로 했다면 기존 재료의 기능을 새 재료가 대신할 수 있는지와 매번 드는 재료비를 살펴야 합니다. 바꿀 재료만 골라도 매번 필요한 금액이 빠지고, 비용만 정해도 어느 재료를 쓸지는 남습니다. 실제 수입과 비용을 확인한 결과는 아닙니다.',['natal.month.hidden.癸','natal.hour.hidden.乙','natal.hour.stem']],
  spending:['적금 납입과 상환 뒤 남는 돈','태어난 시간의 안쪽 글자는 매달 정해진 비용을 관리하는 뜻입니다. 적금을 유지하려면 납입하고도 생활비와 긴급 지출을 감당할 수 있는 현금이 남는지 살펴야 합니다. 반면 대출을 상환하려면 상환 비용을 뺀 절약 이자와 상환한 뒤의 남은 현금을 별도로 확인해야 합니다. 실제 재정 내역이 없으므로 선택의 우열을 판단하지 않습니다.',['natal.hour.hidden.乙']]},
 career:{
  workstyle:['익힌 지침과 개선안','태어난 해의 겉글자는 설명을 듣고 배우며 지원을 받는 뜻이고 태어난 달의 안쪽 글자는 기존 방법을 바꿔 제안하는 뜻입니다. 앞의 질문이 뒤의 질문을 제약하는 계산 방향입니다. 새 조립 방법을 제안할 때 기존 지침이 막으려는 실수와 변경한 방법을 확인하는 기준이 필요합니다. 한쪽만 남으면 비교할 기준이나 익혀야 할 근거가 빠집니다. 실제 업무 성과는 확인하지 않았습니다.',['natal.year.stem','natal.month.hidden.癸','natal.hour.stem']]},
 relationship:{
  closeness:['도움을 받는 때와 맡은 책임','태어난 날의 안쪽 글자 중 하나는 합의한 책임과 약속을, 다른 하나는 도움이나 설명을 받아 익히는 질문을 맡습니다. 가령 처음 써 보는 공용 도구의 사용법을 다른 사람에게 배우더라도 수리를 맡을 책임을 상대에게 넘기기로 합의한 것은 아닙니다. 도움을 받는 일과 책임을 변경하는 일은 따로 구별할 수 있습니다. 실제 다른 사람의 마음이나 경험은 알 수 없습니다.',['natal.day.hidden.丁','natal.day.hidden.己']],
  conflict:['같은 물건에 대한 서로 다른 요구','태어난 달의 아래 글자는 쥐, 태어난 날의 아래 글자는 말을 나타냅니다. 전통 관계표에서 두 글자는 서로 마주 보는 배치입니다. 가령 공동 물건을 그대로 보관한다는 요청과 버린다는 요청이 동시에 있다면 두 요구를 그대로 시행할 수 없습니다. 실제로 누가 결정할 권한이 있는지 확인할 문제이지 관계 결과를 뜻하지 않습니다.',['facts.natalClashes']]},
 year_2027:{
  change:['정해진 역할을 읽는 한 해','2027년의 겉글자는 정해진 역할과 규칙을 지키는 질문에 해당합니다. 한 해의 계산은 입춘부터 다음 입춘 직전까지입니다. 실제로 담당이 바뀌거나 새로운 역할을 맡는다는 뜻은 아닙니다.',['facts.annualTenGods']]},
 year_2027_career:{change:['연간 역할의 차이','태어난 해의 안쪽 글자와 2027년의 겉글자는 갑작스러운 요구와 정해진 역할의 질문을 각각 다룹니다. 실제 사건을 예측하지 않습니다.',['annual.stem','natal.year.hidden.丙']]},
 year_2027_relationship:{change:['연간 관계표','태어난 날의 말과 2027년의 양 글자는 짝을 이루는 배치입니다. 실제 관계의 결과는 예측하지 않습니다.',['facts.targetYearBranchContext.annualContext.day']]}
};
const titles={mbti_contradiction:'참여 전 살필 두 질문',money:'매달 납입과 상환 비용',career:'익힌 지침과 새 제안',relationship:'도움과 책임, 달라지는 요구',year_2027:'2027년의 맡은 역할'};
const judgments={mbti_contradiction:'입력한 참가 목적의 선호와 진행 방식에 대한 제안을 따로 살핍니다.',money:'정기 납입 후 현금과 상환 비용을 따로 확인합니다.',career:'배운 설명과 새 방법의 확인 조건을 나눕니다.',relationship:'도움을 받았다고 맡은 책임이 자동으로 바뀌지 않습니다.',year_2027:'그해의 정해진 역할은 실제 담당 변경을 뜻하지 않습니다.'};
function responseFor(p,s,summaryVariant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  response.cover={headline:c.headline.enum?.[0]||'출생 정보와 입력 선호로 살펴본 선택',description:'돈을 쓰기 전에 구분할 기준을 중심으로 전통 풀이와 입력 선호를 살폈습니다.',keywords:['공동 부담','결과물','새 배치'],highlights:[
   {sectionId:'money',title:'적금과 상환',description:'각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다.'},
   {sectionId:'career',title:'배움과 변경',description:'기존 지침과 개선안의 근거를 구별했습니다.'},
   {sectionId:'relationship',title:'도움과 책임',description:'도움을 받는 일과 합의한 책임을 따로 살폈습니다.'}]};
  response.finalJudgment={headline:f.headline.enum?.[0]||'두 선택의 서로 다른 기준',
   body:['적금을 유지하려면 납입 이후에도 긴급 지출에 쓸 현금이 충분한지 살펴야 합니다. 반면 대출을 상환할 경우에는 중도상환 비용이 있다면 이를 빼고 같은 기간에 실제로 아낄 이자와 이후 남는 현금을 구별해 살펴야 합니다. 재정 내역을 확인하지 않았으므로 어느 선택이 유리한지 단정할 수 없습니다.'],
   strengths:['기존 방법이 예방하던 실수와 변경 방법의 확인 조건을 구별하는 관점'],
   watchouts:['도구 사용을 배우고도 수리 책임을 옮겼는지 따로 확인하지 않는 경우'],
   routines:[],closingQuestion:'두 선택에 필요한 실제 금액과 비용을 확인했는지부터 판단할 수 있습니다.',afterClosingText:''};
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
   const nativeComparison=id==='mbti_contradiction'&&topic==='agreement'&&p.task.chapters[id].topics[topic].sourceOwnedNativeMbtiComparisonReader;
   const refs=nativeComparison?['person.mbti','natal.month.stem']:row[2];
   if(nativeComparison){assert.deepEqual(nativeComparison.sourceRefs,refs);assert.deepEqual(b.refs.items.enum,refs);}
   par[topic]={label:f.label.enum?.[0]||row[0],text:f.text.enum?.[0]||row[1],basis:{
    refs,interpretation:b.interpretation.enum?.[0]||(id==='year_2027'&&topic==='change'?'2027년 겉글자 丁 정관의 전통적 의미를 구별합니다.':'두 출처의 전통적 의미를 구별합니다.'),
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
   requests.push({stage:p.stage,chapters:Object.keys(p.task.chapters||{}),buyerQuestionInWire:o.body.includes(INPUT.readerDecision)});
   const response=responseFor(p,s,summaryVariant);
   if(p.stage==='synthesis')authoredSummary=structuredClone(response.finalJudgment);
   return {ok:true,json:async()=>({output_text:JSON.stringify(response)})};
  };
  const result=await generate(INPUT,callOpenAI,()=>{},b=>checkpoints.push(structuredClone(b)),[],{
   paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(calls,7);assert.equal(checkpoints.length,6);
  assert(authoredSummary);
  return {kind:'hand-authored-offline-normal-pipeline-rehearsal',fixture:INPUT,summaryVariant,
   mockedProviderAttempts:calls,actualModelCalls:0,merchantCalls:0,requests,checkpoints,authoredSummary,result,
   providerGenerated:false,saleApproved:false};
 }finally{
  global.fetch=previousFetch;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;
 }
}
if(require.main===module)rehearse(process.argv[2]||'authored').then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={rehearse,INPUT};
