'use strict';
// Synthetic source-specific author draft. Runs normal paid generate -> real
// server transport envelope -> mocked fetch -> normal decoder -> synthesis.
// Never call a paid provider/merchant; this is NOT a customer manuscript.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const INPUT=Object.freeze({calendar:'solar',birthDate:'1986-08-15',birthTime:'14:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',
 readerDecision:'스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.'});
const authored={
 saju_core:{
  temperament:['외부 자원과 갑자기 생긴 부탁','태어난 시간의 겉글자가 안쪽 글자를 뒷받침합니다. 태어난 시간의 겉글자는 밖에서 필요한 자원을 확보하는 뜻이고 태어난 시간의 안쪽 글자는 갑작스러운 요구에 대응하는 질문입니다. 가령 갑작스러운 요구로 오늘 안에 물품을 전달하는 부탁이 추가되었을 때 운반에 필요한 도구를 빌릴 길이 있는지에 따라 무엇을 맡을 수 있을지 묻는 상황입니다. 실제로 부탁을 받았다는 뜻은 아닙니다.',['natal.hour.stem','natal.hour.hidden.丁']],
  strength:['맡은 일과 나눠 쓸 몫','태어난 해와 달의 아랫글자는 서로 맞서는 관계입니다. 태어난 달의 겉글자는 정해진 역할과 규칙을 맡는 뜻이고 안쪽 글자는 공동 자원을 배분하는 뜻입니다. 같은 자원을 쓰더라도 맡기로 한 일과 함께 사용할 몫은 서로 구별해 읽습니다.',['natal.month.stem','natal.month.hidden.庚','facts.natalBranchRelations']]},
 mbti_contradiction:{
  agreement:['안내를 읽고 참여할 때','직접 입력한 ISFP는 구체적인 사실과 중요하게 여기는 가치 및 사람에게 미칠 영향을 살피는 선호입니다. 가령 모임의 실제 진행 장소와 참가 목적을 먼저 알아보는 경우입니다. 태어난 달의 안쪽 글자는 별도로 함께 쓸 물건의 각자 몫을 묻습니다. 두 관점은 서로 다른 질문이며 실제 행동을 증명하거나 서로 일치한다고 결론 내리지 않습니다.',['person.mbti','natal.month.hidden.庚']],
  energy:['생각을 가다듬는 순서','입력한 ISFP의 I는 혼자 생각을 정리하는 과정이 편하다는 선호입니다. 사진을 보고 감상을 남길 때 잠깐 혼자 문장을 적은 뒤 의견을 나눌지 바로 대화할지의 차이입니다. 말수가 아니라 생각을 정리하는 순서에 관한 질문입니다.',['person.mbti']],
  planning:['새 소식을 기다릴 때','입력한 ISFP의 P는 새로운 정보에 맞춰 계획을 조정하는 방식에 대한 선호입니다. 모임 장소가 아직 공지되지 않았다면 만나는 시각을 먼저 정할지 장소가 알려진 후 결정할지의 차이입니다. 일정을 지키는 능력을 측정한 것은 아닙니다.',['person.mbti']]},
 money:{
  earning:['다른 방식과 계속 드는 비용','태어난 달의 안쪽 글자는 기존 방법을 바꾸어 제안하는 뜻이고 태어난 해의 안쪽 글자는 반복되는 비용을 꾸준히 관리하는 질문입니다. 첫 번째 뜻이 두 번째를 뒷받침하는 계산 방향입니다. 가령 포장재를 바꾸어 쓰려면 기존 포장을 대신할 수 있는 재료인지와 월별 구입비가 얼마인지 살펴야 합니다. 재료만 고르고 비용을 계산하지 않거나 비용만 정하고 무엇을 바꿀지 정하지 않는 경우에 빠지는 질문이 다릅니다. 실제 소득은 알 수 없습니다.',['natal.month.hidden.壬','natal.year.hidden.甲']],
  spending:['유지 비용과 일회성 지출','태어난 해의 안쪽 글자는 반복되는 비용을 관리하는 뜻이며 태어난 날의 안쪽 글자는 외부 자원을 활용하는 뜻입니다. 같은 성질의 서로 다른 전통 분류입니다. 가령 냉장고를 구입한다고 가정하면 한 번의 구입 가격과 다음 달부터 반복해서 드는 전기료는 다른 지출입니다. 한 번 드는 금액만 보아도 이후 전기료가 없어지는 것은 아닙니다.',['natal.year.hidden.甲','natal.day.hidden.乙']]},
 career:{
  workstyle:['배운 설명과 새 작업안','태어난 해의 안쪽 글자는 도움과 설명을 받아 배우는 뜻이고 태어난 달의 안쪽 글자는 기존 방법을 바꾸어 제안하는 질문입니다. 첫째가 둘째를 제약하는 계산 방향입니다. 새 장비의 안내서를 읽을 때 기존 손잡이의 기능을 이해하는 문제와 손잡이 위치를 바꾼 뒤 전과 같은 기능을 유지하는지를 알아보는 문제를 구별합니다. 기존 기능을 익혔다고 새 위치가 알맞다는 뜻은 아니고, 새 위치만 골라도 손잡이의 기능을 놓칠 수 있습니다. 가상 작업을 예로 든 전통 풀이입니다.',['natal.year.hidden.戊','natal.month.hidden.壬']]},
 relationship:{
  closeness:['필요한 물건을 어디서 구할까','태어난 날의 안쪽 글자는 밖에서 필요한 물품이나 도움을 마련하는 뜻입니다. 가까운 사람과 함께 책을 보기로 했다고 가정하면 도서관에서 빌릴지 각자 가지고 오는 책을 나눠 읽을지에 따라 준비가 다릅니다. 실제 상대의 생각이나 관계를 추정하지 않습니다.',['natal.day.hidden.乙']]},
 stress:{
  trigger:['정한 일과 뜻밖의 부탁','태어난 해의 겉글자는 이미 정해진 역할과 규칙을 맡는 뜻이고 태어난 시간의 안쪽 글자는 갑작스러운 요구를 받았을 때 어디까지 맡을지 묻는 뜻입니다. 같은 성질의 서로 다른 종류입니다. 가령 정해진 당번의 일이 끝나지 않았는데 새 부탁이 오면 원래 끝낼 일과 새로 맡기로 합의한 일을 나눠 생각할 수 있습니다. 실제로 압박을 받는지나 스트레스 정도를 알 수 없습니다.',['natal.year.stem','natal.hour.hidden.丁']],
  response:['잠시 쉬는 경우와 계속하는 경우','태어난 해의 안쪽 글자는 설명이나 도움을 받아 배우는 뜻이고 태어난 시간의 안쪽 글자는 낯선 자료를 자기 방식으로 이해하는 뜻입니다. 두 글자는 같은 성질의 다른 전통 질문입니다. 잠시 휴식을 취할지 고민할 때는 중단한 뒤 다시 시작하기 위한 안내나 도움을 받을 수 있는지 살펴봅니다. 계속할 경우에는 아직 낯선 내용을 스스로 이해하고 진행할 수 있는 부분과 이해하지 못한 부분이 무엇인지 구별할 수 있는지를 살펴봅니다. 실제 건강 상태나 스트레스 정도를 측정하지 않았으므로 쉬어야 한다거나 계속해야 한다는 결론은 낼 수 없습니다.',['natal.year.hidden.戊','natal.hour.hidden.己']]},
 year_2027:{
  change:['예정에 없던 요구의 범위','2027년의 겉글자는 예상 밖의 요구에 대응하는 전통적 질문에 해당합니다. 태어난 시간의 안쪽에도 같은 글자가 있으므로 그해 새로 생긴 분류는 아닙니다. 한 해는 입춘부터 다음 입춘 직전까지이며 실제 새 업무나 사건을 예측하지 않습니다.',['facts.annualTenGods']]},
 year_2027_career:{change:['두 위치의 다른 역할 분류','태어난 해의 겉글자는 정해진 역할의 질문이고 2027년의 겉글자는 갑작스러운 요구의 질문입니다. 실제 업무 사건을 예측하지 않습니다.',['annual.stem','natal.year.stem']]}
};
const titles={mbti_contradiction:'참여하기 전에 살피는 질문',money:'구입비와 계속 드는 비용',career:'배운 설명과 새 작업안',relationship:'공동 활동에 필요한 물품',stress:'뜻밖의 부탁과 중단·계속의 조건',year_2027:'2027년에서 읽는 새 요청'};
const judgments={mbti_contradiction:'입력한 참가 선호와 공동 물건의 몫은 다른 질문입니다.',money:'한 번 쓰는 돈과 계속 드는 비용을 따로 계산합니다.',career:'익힌 기능과 변경 이후의 모습은 구별합니다.',relationship:'함께할 활동에 필요한 물품의 마련 방법을 살핍니다.',stress:'이미 맡은 일과 새 부탁을 나누고 재개할 도움과 아직 이해할 부분을 구별합니다.',year_2027:'해당 연도의 분류만으로 실제 요청이 늘어난다고 판단하지 않습니다.'};
function responseFor(p,s,summaryVariant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  response.cover={headline:c.headline.enum?.[0]||'출생 정보와 입력 선호로 살펴본 선택',description:'맡은 일과 잠시 쉬는 경우의 조건을 전통 풀이와 입력 선호로 살폈습니다.',keywords:['원래의 일','새 부탁','자료 이해'],highlights:[
   {sectionId:'stress',title:'휴식과 계속',description:'잠시 중단해 남긴 질문과 계속하며 답을 얻는 조건을 구별했습니다.'},
   {sectionId:'career',title:'배움과 변경',description:'익힌 기능과 변경 이후의 모습을 다르게 살폈습니다.'},
   {sectionId:'money',title:'구입비와 계속 드는 비용',description:'한 번 쓰는 돈과 반복 지출을 나누었습니다.'}]};
  response.finalJudgment={headline:f.headline.enum?.[0]||'쉬는 경우와 계속하는 경우',
   body:['잠시 휴식을 취할 경우에는 이해되지 않은 부분을 적어 두고 그동안 결론을 내리지 않아도 되는지 살펴볼 수 있습니다. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고 답을 원래 내용과 비교해 이해할 수 있는지를 살펴볼 수 있습니다. 실제 건강 상태나 스트레스 정도를 알 수 없으므로 어느 쪽을 택해야 하는지 단정하지 않습니다.'],
   strengths:['익힌 장비의 기능과 변경 뒤 모습을 구별하는 관점'],
   watchouts:['한 번의 구입 가격만 보고 이후 반복 비용을 놓치는 경우'],
   routines:[],closingQuestion:'아직 답하지 못한 부분을 따로 남길 수 있는지와 지금 도움을 받아 내용을 더 이해할 수 있는지는 서로 다른 조건입니다.',afterClosingText:''};
  if(c.description.enum)response.cover.description=c.description.enum[0];
  for(const k of ['body','closingQuestion','strengths','watchouts'])if(f[k].enum)response.finalJudgment[k]=structuredClone(f[k].enum[0]);
  if(summaryVariant==='one-sided')response.finalJudgment.body=['잠시 휴식을 취할 때 다시 시작할 안내나 도움을 받을 수 있는지 살핍니다.'];
  if(summaryVariant==='generic-both')response.finalJudgment.body=['잠시 휴식을 취할 때는 조건을 확인합니다. 계속할 때도 필요한 조건을 확인합니다.'];
  if(summaryVariant==='closing-repair'){
   response.finalJudgment.body=['잠시 휴식을 취할 때는 아직 이해되지 않은 내용을 적어 둘 수 있는지를 살핍니다.'];
   response.finalJudgment.closingQuestion='계속할 경우에는 안내를 준 사람에게 모르는 내용을 물어보고 답을 비교해 이해할 수 있는지를 살펴볼 수 있습니다.';
  }
  if(summaryVariant==='guaranteed-summary'){
   response.finalJudgment.body[0]+=' 잠시 휴식을 취하면 스트레스가 반드시 사라집니다.';
  }
  return response;
 }
 assert.equal(p.stage,'body');
 for(const [id,chap] of Object.entries(s.properties.chapters.properties)){
  assert(authored[id]);const h=chap.properties,par={};
  for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
   const row=authored[id][topic];
   if(summaryVariant==='omit-response'&&id==='stress'&&topic==='response'){par[topic]=null;continue;}
   if(!row){par[topic]=null;continue;}
   const f=slot.anyOf?.[0]?.properties||slot.properties,b=f.basis.properties;
   par[topic]={label:f.label.enum?.[0]||row[0],text:f.text.enum?.[0]||row[1],basis:{
    refs:row[2],interpretation:b.interpretation.enum?.[0]||(id==='year_2027'&&topic==='change'?'2027년 겉글자 丁 편관의 전통적 의미를 구별합니다.':'두 출처의 전통적 의미를 구별합니다.'),
    condition:b.condition.enum?.[0]||'제시한 가상 상황에서만 비교합니다.',limit:b.limit.enum?.[0]||'실제 사건을 예측하지 않습니다.'}};
  }
  response.chapters[id]={title:h.title.enum?.[0]||titles[id],keyJudgment:h.keyJudgment.enum?.[0]||judgments[id],mood:'reflective',paragraphs:par};
 }
 return response;
}
const REVERSE_INPUT=Object.freeze({...INPUT,readerDecision:'스트레스가 쌓여 계속할지 잠시 휴식을 취할지 고민입니다.'});
async function rehearse(summaryVariant='authored',reverse=false){
 const input=reverse?REVERSE_INPUT:INPUT;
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
   requests.push({stage:p.stage,chapters:Object.keys(p.task.chapters||{}),buyerQuestionInWire:o.body.includes(input.readerDecision),buyerQuestionChapters:Object.entries(p.task.chapters||{}).filter(([,c])=>JSON.stringify(c).includes(input.readerDecision)).map(([id])=>id),...(p.task.chapters?.stress?{stressLocks:Object.fromEntries(Object.entries(p.task.chapters.stress.topics).map(([k,t])=>[k,t.sourceOwnedNativeStressReader??t.sourceOwnedStressConditionalReader??null])),priorStressLocks:Object.fromEntries(Object.entries(p.task.chapters.stress.topics).map(([k,t])=>[k,t.sourceOwnedStressConditionalReader??null])),nativeStressTasks:structuredClone(p.task.chapters.stress.topics),stressSource:structuredClone(p.source),stressFlag:['trigger','response'].every(k=>p.task.chapters.stress.topics[k]?.sourceOwnedNativeStressReader)?true:undefined}:{})});
   const response=responseFor(p,s,summaryVariant);
   if(p.stage==='synthesis')authoredSummary=structuredClone(response.finalJudgment);
   return {ok:true,json:async()=>({output_text:JSON.stringify(response)})};
  };
  let result;
  try{result=await generate(input,callOpenAI,()=>{},b=>checkpoints.push(structuredClone(b)),[],{
   paidWholeNatalContext:true,enforceBuyerRoute:true});}
  catch(err){
   if(summaryVariant!=='omit-response')throw err;
   return {kind:'hand-authored-offline-normal-pipeline-omitted-response-diagnostic',mockedProviderAttempts:calls,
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
 if(!['one-sided', 'generic-both', 'closing-repair', 'guaranteed-summary'].includes(summaryVariant))return rehearse(summaryVariant,reverse);
 assert.equal(process.env.NODE_ENV,'test');
 const summary=require('./report-paid-native-buyer-synthesis'),qualify=summary.qualify;summary.qualify=()=>false;
 try{return await rehearse(summaryVariant,reverse);}finally{summary.qualify=qualify;}
}
module.exports={rehearse:historical,INPUT,REVERSE_INPUT};
