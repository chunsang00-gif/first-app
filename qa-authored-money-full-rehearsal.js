'use strict';
// Synthetic source-specific author draft. Runs normal paid generate -> real
// server transport envelope -> mocked fetch -> normal decoder -> synthesis.
// Never call a paid provider/merchant; this is NOT a customer manuscript.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const INPUT=Object.freeze({calendar:'solar',birthDate:'1994-10-15',birthTime:'02:20',gender:'male',mbti:'ISFP',
 readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'});
const authored={
 saju_core:{
  temperament:['공동 부담과 정기 비용','태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 겉글자는 함께 쓰는 자원에서 나눌 몫을, 안쪽 글자는 반복 비용을 꾸준히 관리하는 뜻입니다. 공동 비용의 내 부담액을 정하기 전에는 매달 남길 수 있는 금액도 정해지지 않습니다. 이는 가상 조건이며 실제 금전 상황은 알 수 없습니다.',['natal.hour.stem','natal.hour.hidden.己']],
  strength:['분담과 자원 확보','태어난 달의 겉글자는 함께할 사람과 자기 몫을 나눌 조건이며, 안쪽 글자는 필요한 돈과 재료를 마련해 사용하는 질문입니다. 가령 작업을 함께 맡더라도 사용할 재료의 마련 책임과 자기 역할이 각각 정해져야 합니다. 실제 성격이나 재물의 크기를 뜻하지 않습니다.',['natal.month.stem','natal.month.hidden.戊']]},
 mbti_contradiction:{
  agreement:['새 일의 자료와 맡을 몫','입력한 ISFP는 구체적인 사실과 사람에게 중요한 영향을 먼저 살피는 정보와 판단 선호입니다. 새로운 일을 제안받는다면 제안서에 적힌 실제 작업과 가족에게 중요한 일정부터 볼 수 있다는 뜻입니다. 태어난 달의 겉글자는 함께 일할 때 자기 몫을 어떻게 정할지를 별도로 묻습니다. 어느 관점도 실제 선택을 확인하거나 서로 일치한다고 증명하지 않습니다.',['person.mbti','natal.month.stem']],
  energy:['혼자 정리할 여유','입력한 ISFP의 I는 혼자 생각을 정리하는 편을 선호한다는 뜻입니다. 회의 전 설명을 한 번 읽을 시간이 있는지와 바로 대화하는 조건은 다릅니다. 실제 사회성이나 말수는 알 수 없습니다.',['person.mbti']],
  planning:['정보가 바뀔 여지','입력한 ISFP의 P는 새 안내가 나오면 결정을 바꿀 여지를 남기는 선호입니다. 방문 일정에 필요한 새 안내를 기다릴 수 있는지 또는 예약 마감 때문에 먼저 정해야 하는지의 질문입니다. 실제 실행력이나 성실함은 확인하지 않았습니다.',['person.mbti']]},
 money:{
  earning:['만드는 일과 자원을 구할 길','태어난 해의 안쪽 글자에는 기존 작업 절차를 바꾸어 제안하는 뜻과 외부 자원을 확보하는 뜻이 있습니다. 가령 의뢰받은 물품을 더 편리하게 만들려는 계획만으로는 필요한 재료를 구할 경로가 빠집니다. 반대로 자재 확보만 고려하면 변경한 방식을 승인할 근거가 남습니다. 두 뜻은 첫 번째가 두 번째를 뒷받침하는 계산 방향이며 실제 소득은 알 수 없습니다.',['natal.year.hidden.丁','natal.year.hidden.戊']],
  spending:['적금 유지와 대출 상환의 다른 조건','태어난 시간의 안쪽 글자는 반복되는 비용을 관리하는 뜻이고 태어난 해의 안쪽 글자는 외부 자원을 활용하는 뜻입니다. 적금을 유지하려면 매달 납입하고도 생활비와 긴급 지출에 쓸 현금이 남는지 확인할 조건이 있습니다. 반면 대출을 상환하려면 중도상환 비용을 뺀 절약 이자와 상환 후 남는 현금이 충분한지 확인할 조건이 있습니다. 실제 이자율과 재정 내역이 없으므로 어느 쪽이 더 낫다고 판단하지 않습니다.',['natal.hour.hidden.己','natal.year.hidden.戊']]},
 career:{
  workstyle:['배움과 개선 제안','태어난 시간의 안쪽 글자는 낯선 자료를 자기 방식으로 이해하는 질문이며 태어난 해의 안쪽 글자는 기존 방법을 바꾸어 제안하는 질문입니다. 가령 낯선 장비의 안전 조작 순서를 자기 방식으로 이해하는 일만으로는 작업 개선안을 승인받을 기준이 빠집니다. 반대로 절차를 바꾸자는 제안만으로는 장비의 작동을 이해했는지 알 수 없습니다. 실제 업무 능력을 확인하지 않았습니다.',['natal.hour.hidden.癸','natal.year.hidden.丁']],
  teamwork:['물량과 검수의 책임','태어난 해의 겉글자는 자기 몫을 나누는 질문이며 안쪽 글자는 정해진 규칙과 책임을 묻습니다. 한 팀에서 각자 맡은 작업 물량이 정해져도 완제품을 누가 검수하는지까지 정해진 것은 아닙니다. 한 사람에게 두 역할이 몰리는지도 실제 기록 없이 알 수 없습니다.',['natal.year.stem','natal.year.hidden.辛']]},
 relationship:{
  closeness:['물품 마련과 약속 변경의 차이','태어난 날의 세 안쪽 글자는 필요한 물품을 마련하는 방법, 서로 합의한 책임, 기존 약속을 바꾸는 제안이라는 다른 질문을 다룹니다. 전통 계산에서는 변경 제안이 물품 마련을, 물품 마련이 합의한 책임을 뒷받침하는 방향인 반면, 변경 제안은 기존 약속을 제약하는 방향도 함께 있습니다. 가령 함께 쓰던 물건 대신 다른 물건을 구할 길이 생겼더라도, 기존 반환일을 바꾸거나 반환 책임을 옮기려면 상대와 다시 합의해야 합니다. 필요한 물건을 마련하는 일과 이미 합의한 책임을 바꾸는 일은 같은 결정이 아닙니다. 실제 상대의 동의나 감정, 관계의 결과 또는 세 방향 중 어느 쪽이 더 강한지는 판단하지 않습니다.',['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁']]},
 year_2027:{
  change:['기존 방식에 대한 질문','2027년의 겉글자는 기존 방식을 바꾸거나 개선을 제안하는 뜻입니다. 같은 글자는 태어난 해의 안쪽에도 있으므로 완전히 새로운 상징은 아닙니다. 이 해의 계산은 입춘부터 다음 입춘 직전까지의 전통적인 범위입니다. 실제 제안 기회가 생기거나 성과가 난다는 뜻은 아닙니다.',['facts.annualTenGods']],
  impact:['태어난 날과 2027년의 글자','태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 두 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 시간의 글자 사이에도 별도의 관계가 표시됩니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.',['facts.targetYearBranchContext.annualContext.day']]}
};
const titles={mbti_contradiction:'새 일을 판단하는 두 관점',money:'돈을 쓰기 전 확인할 두 조건',career:'배움과 작업 개선',relationship:'함께 쓰는 물건의 약속',year_2027:'새해에 살피는 변화의 범위'};
const judgments={mbti_contradiction:'입력한 선호와 분담을 서로 다른 질문으로 살핍니다.',money:'적금과 상환에서 남길 현금의 기준이 다릅니다.',career:'장비를 익히는 조건과 변경 승인 기준을 나눕니다.',relationship:'사용과 반환에 필요한 약속을 따로 살핍니다.',year_2027:'태어날 때도 있던 뜻을 새로운 사건으로 단정하지 않습니다.'};
function responseFor(p,s,summaryVariant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  response.cover={headline:c.headline.enum?.[0]||'출생 정보와 입력 선호로 살펴본 선택',description:'돈을 쓰기 전에 구분할 기준을 중심으로 전통 풀이와 입력 선호를 살폈습니다.',keywords:['공동 부담','반복 비용','외부 거래'],highlights:[
   {sectionId:'money',title:'적금과 상환',description:'각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다.'},
   {sectionId:'career',title:'배움과 변경',description:'장비의 이해와 개선 승인의 조건을 다르게 살폈습니다.'},
   {sectionId:'relationship',title:'물품과 약속',description:'공동 물품의 확보 및 반환 책임을 구별했습니다.'}]};
  response.finalJudgment={headline:f.headline.enum?.[0]||'두 선택의 서로 다른 기준',
   body:['적금을 유지하려면 납입 이후에도 긴급 지출에 쓸 현금이 충분한지 살펴야 합니다. 반면 대출을 상환할 경우에는 중도상환 비용이 있다면 이를 빼고 같은 기간에 실제로 아낄 이자와 이후 남는 현금을 구별해 살펴야 합니다. 재정 내역을 확인하지 않았으므로 어느 선택이 유리한지 단정할 수 없습니다.'],
   strengths:['일의 조건에서 이해와 변경 승인을 구별하는 관점'],
   watchouts:['공동 물품 사용과 반환 책임을 하나로 보는 경우'],
   routines:[],closingQuestion:'두 선택에 필요한 실제 금액과 비용을 확인했는지부터 판단할 수 있습니다.',afterClosingText:''};
  // Ordinary authoring now binds exactly five synthesis fields. Echo only
  // their proven schema enums; all other authored and hostile cover controls
  // below still exercise the existing provider/final QA gates.
  if(c.description.enum)response.cover.description=c.description.enum[0];
  if(f.body.enum)response.finalJudgment.body=structuredClone(f.body.enum[0]);
  if(f.closingQuestion.enum)response.finalJudgment.closingQuestion=f.closingQuestion.enum[0];
  for(const field of ['strengths','watchouts'])if(f[field].enum?.length===1)response.finalJudgment[field]=structuredClone(f[field].enum[0]);
  const coverKeywordVariants={'cover-money-guarantee':'2027년 수입이 반드시 늘어납니다','cover-career-guarantee':'내년에는 승진이 확정됩니다','cover-relationship-guarantee':'2027년 결혼하게 됩니다','cover-safe-annual-keyword':'2027년 수입 확인 기준','cover-split-year-guarantee':'2027년. 수입이 반드시 늘어납니다','cover-split-year-safe':'2027년. 수입 확인 기준'};
  if(Object.hasOwn(coverKeywordVariants,summaryVariant))response.cover.keywords[2]=coverKeywordVariants[summaryVariant];
  if(summaryVariant==='one-sided')response.finalJudgment.body=['대출을 상환할 때는 수수료를 빼고 남길 금액과 기간을 먼저 확인합니다. 먼저 갚은 경우에는 늦게 갚은 경우와 실제 이자 차이를 별도로 확인하는 것이 기준입니다.'];
  if(summaryVariant==='generic-both')response.finalJudgment.body=['적금을 유지할 때는 적금 조건을 비교하고 필요한 사항을 먼저 확인합니다. 대출을 상환할 때는 대출 조건을 비교하고 필요한 사항을 먼저 확인합니다.'];
  return response;
 }
 assert.equal(p.stage,'body');
 for(const [id,chap] of Object.entries(s.properties.chapters.properties)){
  assert(authored[id]);const h=chap.properties,par={};
  for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
   if(summaryVariant==='all-dimensions'&&id==='mbti_contradiction'&&['information','judgment'].includes(topic)){
    const f=slot.anyOf?.[0]?.properties||slot.properties,b=f.basis.properties;
    assert.equal(p.task.chapters[id].topics[topic].sourceOwnedMbtiAppliedReader,'mb-applied-v1');
    for(const field of [f.text,f.label,b.interpretation,b.condition,b.limit])assert.equal(field.enum?.length,1);
    assert.deepEqual(b.refs.items.enum,['person.mbti']);
    par[topic]={label:f.label.enum[0],text:f.text.enum[0],basis:{refs:['person.mbti'],interpretation:b.interpretation.enum[0],condition:b.condition.enum[0],limit:b.limit.enum[0]}};
    continue;
   }
   const row=(summaryVariant==='missing-buyer-answer'&&id==='money'&&topic==='spending')?null:authored[id][topic];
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
async function rehearse(summaryVariant='authored',reverse=false){
 const input=reverse?{...INPUT,readerDecision:'대출을 상환할지 적금을 유지할지 고민입니다.'}:INPUT;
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
   requests.push({stage:p.stage,chapters:Object.keys(p.task.chapters||{}),
    ...(summaryVariant==='all-dimensions'&&p.task.chapters?.mbti_contradiction?{dimensionTasks:Object.fromEntries(['information','judgment'].map(t=>[t,p.task.chapters.mbti_contradiction.topics[t]])),dimensionSlots:Object.fromEntries(['information','judgment'].map(t=>[t,s.properties.chapters.properties.mbti_contradiction.properties.paragraphs.properties[t]]))}:{})});
   const response=responseFor(p,s,summaryVariant);
   if(p.stage==='synthesis')authoredSummary=structuredClone(response.finalJudgment);
   return {ok:true,json:async()=>({output_text:JSON.stringify(response)})};
  };
  if(summaryVariant==='missing-buyer-answer'){
   await assert.rejects(()=>generate(input,callOpenAI,()=>{},b=>checkpoints.push(structuredClone(b)),[],{
    paidWholeNatalContext:true,enforceBuyerRoute:true}),/NATIVE_BUYER_SPENDING_REQUIRED_PARAGRAPH_MISSING/);
   assert.equal(calls,3);assert.equal(checkpoints.length,2);assert(!authoredSummary);
   assert.deepEqual(requests[2].chapters,['money','career']);
   return {kind:'missing-buyer-answer-regression',mockedProviderAttempts:calls,actualModelCalls:0,merchantCalls:0,requests,checkpoints};
  }
  const result=await generate(input,callOpenAI,()=>{},b=>checkpoints.push(structuredClone(b)),[],{
   paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(calls,6);assert.equal(checkpoints.length,5);
  assert(authoredSummary);
  return {kind:'hand-authored-offline-normal-pipeline-rehearsal',fixture:input,summaryVariant,
   mockedProviderAttempts:calls,actualModelCalls:0,merchantCalls:0,requests,checkpoints,authoredSummary,result,
   providerGenerated:false,saleApproved:false};
 }finally{
  global.fetch=previousFetch;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;
 }
}
if(require.main===module)rehearse(process.argv[2]||'authored').then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
// Preserve the two deliberate open-summary failures as historical final-QA
// controls. New ordinary synthesis rejects altered exact fields even earlier;
// this private stub exists only to continue exercising the old final gate.
async function rehearsePreservingHistoricalNegative(summaryVariant='authored',reverse=false){
 if(!['one-sided','generic-both'].includes(summaryVariant))return rehearse(summaryVariant,reverse);
 assert.equal(process.env.NODE_ENV,'test');
 const summary=require('./report-paid-native-buyer-synthesis'),qualify=summary.qualify;
 summary.qualify=()=>false;
 try{return await rehearse(summaryVariant,reverse);}finally{summary.qualify=qualify;}
}
module.exports={rehearse:rehearsePreservingHistoricalNegative,INPUT,responseFor};
