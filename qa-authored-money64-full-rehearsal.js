'use strict';
// Synthetic source-specific author draft. Runs normal paid generate -> real
// server transport envelope -> mocked fetch -> normal decoder -> synthesis.
// Never call a paid provider/merchant; this is NOT a customer manuscript.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const INPUT=Object.freeze({calendar:'solar',birthDate:'1964-01-15',birthTime:'20:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',
 readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'});
const authored={
 saju_core:{
  temperament:['공동 부담과 외부 자원','태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 겉글자는 함께 쓰는 자원의 몫을 나누는 뜻이고 안쪽 글자는 밖에서 필요한 돈과 재료를 마련하는 질문입니다. 두 사람이 필요한 장비를 함께 빌린다고 가정하면 빌려 올 곳을 알아도 각자의 부담액이 결정되지 않으면 내가 지불할 금액을 계산할 수 없습니다. 실제 자산이나 행동을 확인한 것은 아닙니다.',['natal.hour.stem','natal.hour.hidden.丁']],
  strength:['결과물과 갑작스러운 요구','태어난 달의 겉글자는 결과물을 만들어 표현하는 뜻이며 안쪽 글자는 갑작스러운 요구에 대응하는 책임 범위의 뜻입니다. 실제 능력이나 업무 성과를 나타내지는 않습니다.',['natal.month.stem','natal.month.hidden.己']]},
 mbti_contradiction:{
  agreement:['제안의 정보와 결과물','직접 입력한 ISFP는 구체적 경험이나 확인된 사실을 살피고 판단할 때 소중한 가치와 사람에게 미치는 영향을 살피는 선호입니다. 동네 행사에 참여한다고 가정하면 실제 활동 안내와 참가자가 중요하게 여기는 목적을 읽는 질문입니다. 태어난 달의 겉글자는 별도로 무엇을 완성하여 전달할지를 묻습니다. 두 관점은 서로 다른 질문을 다루며 실제 행동을 증명하거나 서로 일치한다고 결론 내리지 않습니다.',['person.mbti','natal.month.stem']],
  energy:['의견을 정리하는 시간','입력한 ISFP의 I는 혼자 생각을 정리하는 과정이 편하다는 선호입니다. 글쓰기 모임에서 서로의 글을 읽기 전 혼자 생각을 적을 시간이 있는지와 즉석에서 의견을 나눌 조건은 다릅니다. 실제 대화 능력은 측정하지 않았습니다.',['person.mbti']],
  planning:['변경 여부를 결정하는 시점','입력한 ISFP의 P는 새로운 정보에 따라 선택의 여지를 남기는 선호입니다. 행사 참가 인원이 바뀔 수 있는 상황이라면 장소 예약을 언제 확정할지와 변경 신청을 언제까지 받는지는 다른 질문입니다. 실제 일정 준수 능력을 확인한 결과는 아닙니다.',['person.mbti']]},
 money:{
  earning:['완성할 물건과 재료 마련','태어난 해의 안쪽 글자는 만들어 낼 결과물을, 태어난 시간의 안쪽 글자는 외부에서 필요한 재료와 돈을 확보하는 질문입니다. 첫 번째 뜻이 두 번째 뜻을 뒷받침하는 계산 방향입니다. 의뢰 물품의 수량과 마감일을 정했더라도 그 재료를 어디서 구할지가 남습니다. 반대로 자재를 살 돈을 구해도 어떤 수량을 완성해야 대가를 받을지는 별도 조건입니다. 실제 수입은 알 수 없습니다.',['natal.year.hidden.乙','natal.hour.hidden.丁']],
  spending:['적금 납입과 상환 자금','태어난 시간의 안쪽 글자는 필요한 돈을 여러 경로에서 마련하는 질문을 다룹니다. 적금을 유지하려면 매달 납입한 뒤에도 생활비와 긴급 지출을 감당할 수 있는지를 따져야 합니다. 반면 대출을 상환하려면 상환 비용을 뺀 절약 이자와 상환 후 남는 현금을 별도로 확인해야 합니다. 실제 금융 내역이 없어 어느 쪽이 낫다고 판단하지 않습니다.',['natal.hour.hidden.丁']]},
 career:{
  workstyle:['낯선 자료와 결과물','태어난 달의 안쪽 글자는 낯선 자료를 자기 방식으로 이해하는 질문이고 태어난 해의 안쪽 글자는 결과물을 완성하는 질문입니다. 첫째가 둘째에게 제약을 받는 방향입니다. 새로운 양식의 내용을 알아보는 일만 한다면 언제 어떤 결과를 제출해야 할지가 남습니다. 반대로 기한만 정해도 양식의 의미를 이해했는지는 알 수 없습니다. 실제 업무 능력을 확인한 것이 아닙니다.',['natal.month.hidden.辛','natal.year.hidden.乙']]},
 relationship:{
  closeness:['공동 사용과 변경 제안','태어난 날의 두 안쪽 글자는 함께 쓸 자원의 몫과 기존 약속을 바꾸는 제안을 각각 묻습니다. 전통적인 계산에서는 처음 뜻이 두 번째를 뒷받침하는 방향입니다. 가령 공동으로 쓰는 공간에서 각자 사용할 시간이 정해져 있다면, 새 이용 순서를 제안할 때 누구의 기존 몫이 줄어드는지와 어떤 변경에 동의해야 하는지를 구별할 수 있습니다. 실제 상대방의 반응이나 감정은 알 수 없습니다.',['natal.day.hidden.壬','natal.day.hidden.甲']]},
 year_2027:{
  change:['외부에서 마련할 자원','2027년의 겉글자는 외부 자원을 확보하고 활용하는 전통적 뜻입니다. 태어난 시간의 안쪽에서도 같은 글자가 확인되므로 새로 생긴 분류는 아닙니다. 한 해의 계산은 입춘부터 다음 입춘 직전까지이며 실제 돈이나 거래 기회를 예측하지 않습니다.',['facts.annualTenGods']],
  new_triad:['새로 확인되는 세 글자','전통 관계표에서 태어난 날과 해의 두 글자에 2027년 글자가 더해져 새로운 세 글자 배치가 확인됩니다. 실제 변화는 예측하지 않습니다.',['facts.targetYearBranchRelations']],
  root_contrast:['서로 다른 두 자리','태어난 달과 날의 두 자리에 같은 성질의 글자가 있지만 한 해의 배치는 두 자리 중 하나와 마주 봅니다. 뿌리가 사라진다거나 실제 사건이 생긴다는 뜻은 아닙니다.',['facts.rootConditions']]}
};
const titles={mbti_contradiction:'정보와 완성할 결과의 구별',money:'납입과 상환에서 필요한 돈',career:'양식 이해와 제출 조건',relationship:'함께 쓰는 공간과 일정의 합의',year_2027:'2027년의 자원과 배치'};
const judgments={mbti_contradiction:'입력한 선호와 출생월의 결과물 질문을 구별합니다.',money:'정기 납입과 상환 후의 현금 여력을 각각 묻습니다.',career:'자료를 이해하는 조건과 실제 제출 기준을 나눕니다.',relationship:'이미 정한 사용 시간을 변경할 때 동의 조건을 살핍니다.',year_2027:'해당 연도의 기존 분류와 새롭게 계산된 관계표를 구별합니다.'};
function responseFor(p,s,summaryVariant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  response.cover={headline:c.headline.enum?.[0]||'출생 정보와 입력 선호로 살펴본 선택',description:'돈을 쓰기 전에 구분할 기준을 중심으로 전통 풀이와 입력 선호를 살폈습니다.',keywords:['공동 부담','결과물','새 배치'],highlights:[
   {sectionId:'money',title:'적금과 상환',description:'각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다.'},
   {sectionId:'career',title:'배움과 변경',description:'새 양식을 이해하는 문제와 제출 범위를 구별했습니다.'},
   {sectionId:'relationship',title:'공동 사용과 합의',description:'기존 이용 시간과 변경할 순서를 구별했습니다.'}]};
  response.finalJudgment={headline:f.headline.enum?.[0]||'두 선택의 서로 다른 기준',
   body:['적금을 유지하려면 납입 이후에도 긴급 지출에 쓸 현금이 충분한지 살펴야 합니다. 반면 대출을 상환할 경우에는 중도상환 비용이 있다면 이를 빼고 같은 기간에 실제로 아낄 이자와 이후 남는 현금을 구별해 살펴야 합니다. 재정 내역을 확인하지 않았으므로 어느 선택이 유리한지 단정할 수 없습니다.'],
   strengths:['자료를 이해하는 일과 결과물 제출 범위를 서로 확인하는 관점'],
   watchouts:['공동 이용 시간을 바꾸면서 이미 합의한 몫을 놓치는 경우'],
   routines:[],closingQuestion:'두 선택에 필요한 실제 금액과 비용을 확인했는지부터 판단할 수 있습니다.',afterClosingText:''};
  if(summaryVariant==='one-sided')response.finalJudgment.body=['대출을 상환할 때는 수수료를 빼고 남길 금액과 기간을 먼저 확인합니다. 먼저 갚은 경우에는 늦게 갚은 경우와 실제 이자 차이를 별도로 확인하는 것이 기준입니다.'];
  if(summaryVariant==='generic-both')response.finalJudgment.body=['적금을 유지할 때는 적금 조건을 비교하고 필요한 사항을 먼저 확인합니다. 대출을 상환할 때는 대출 조건을 비교하고 필요한 사항을 먼저 확인합니다.'];
  return response;
 }
 assert.equal(p.stage,'body');
 for(const [id,chap] of Object.entries(s.properties.chapters.properties)){
  assert(authored[id]);const h=chap.properties,par={};
  for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
   const row=summaryVariant==='expression-family'&&id==='relationship'&&topic==='expression'?[
    '전하고 싶은 말과 정하는 방식',
    '태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고 태어난 날의 안쪽 글자는 이미 정한 방식을 바꾸자는 의견을 표현하는 뜻입니다. 두 글자는 같은 성질이며 어느 쪽이 다른 쪽을 돕거나 제약하는 방향으로 읽지 않습니다. 가령 가족이 다음 달에 함께할 행사에 대해 이야기한다고 해 봅시다. 행사 장소를 의논하고 싶다는 말과 기존처럼 한 사람이 날짜를 정하기보다 모두의 일정을 모아 날짜를 정하자는 요청은 다릅니다. 장소 이야기만 하면 날짜를 정하는 방식의 변경이 빠집니다. 날짜를 함께 정하자는 말만 하면 어디에서 무엇을 의논할지는 남습니다. 실제 상대방의 감정과 말투, 관계가 어떻게 될지는 알 수 없습니다.',
    ['natal.year.hidden.乙','natal.day.hidden.甲']
   ]:authored[id][topic];
   if(!row){par[topic]=null;continue;}
   const f=slot.anyOf?.[0]?.properties||slot.properties,b=f.basis.properties;
   par[topic]={label:f.label.enum?.[0]||row[0],text:f.text.enum?.[0]||row[1],basis:{
    refs:row[2],interpretation:b.interpretation.enum?.[0]||'두 출처의 전통적 의미를 구별합니다.',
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
   calls++;assert(calls<=6,'Unexpected extra provider attempt in exact fixture');
   requests.push({stage:p.stage,chapters:Object.keys(p.task.chapters||{}),buyerQuestionInWire:o.body.includes(INPUT.readerDecision)});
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
module.exports={rehearse,rehearseExpressionFamily:()=>rehearse('expression-family'),INPUT,responseFor};
