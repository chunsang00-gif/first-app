'use strict';
// Synthetic source-specific author draft. Runs normal paid generate -> real
// server transport envelope -> mocked fetch -> normal decoder -> synthesis.
// Never call a paid provider/merchant; this is NOT a customer manuscript.
const assert=require('node:assert/strict');
const {generate}=require('./report-server-contract');
const {callOpenAI}=require('./server');
const INPUT=Object.freeze({calendar:'solar',birthDate:'2000-05-15',birthTime:'14:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',
 readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'});
const authored={
 saju_core:{
  temperament:['외부 자원과 뜻밖의 요구','태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 안쪽 글자는 필요한 돈과 재료를 외부에서 확보하는 질문이고, 겉글자는 갑작스러운 요구에 대응하는 책임 범위를 묻습니다. 가령 급히 수리할 물건의 부품을 구할 수 있는지 알면 기존에 맡기로 하지 않았던 일도 어디까지 맡을지 살펴볼 수 있습니다. 실제 수리 경험이나 대응 능력을 확인한 것은 아닙니다.',['natal.hour.stem','natal.hour.hidden.丁']],
  strength:['낯선 자료와 반복 비용','태어난 달의 겉글자는 낯선 자료를 자기 방식으로 이해하는 뜻이며 안쪽 글자는 반복되는 비용을 꾸준히 관리하는 뜻입니다. 낯선 자료의 뜻을 알아보는 일과 반복 비용을 계산하는 질문은 구별합니다.',['natal.month.stem','natal.month.hidden.丙']]},
 mbti_contradiction:{
  agreement:['자료에서 묻는 다른 질문','직접 입력한 ISFP는 확인한 구체적인 사실과 중요하게 여기는 가치 및 사람에게 미칠 영향을 살피는 선호입니다. 도서관 행사 안내를 읽을 때 실제 참여할 활동과 다른 참가자에게 중요한 목적부터 볼 수 있다는 뜻입니다. 태어난 달의 겉글자는 같은 안내에서 낯선 내용을 자기 방식으로 이해할 질문을 더합니다. 두 관점은 서로 다른 질문이며 실제 행동이나 서로 일치한다는 사실을 증명하지 않습니다.',['person.mbti','natal.month.stem']],
  energy:['혼자 기록하는 시간','입력한 ISFP의 I는 혼자 생각을 정리할 때 편하다는 선호입니다. 전시회를 함께 보더라도 감상을 먼저 짧게 적어 볼지 바로 말로 나눌지는 별개의 방식입니다. 이 차이는 생각을 정리하는 순서에 관한 선호입니다.',['person.mbti']],
  planning:['새 정보가 들어올 여지','입력한 ISFP의 P는 일정이나 계획을 새로운 정보에 맞게 조정하는 쪽을 선호한다는 뜻입니다. 전시 일정에 아직 확정되지 않은 작품이 있다면 방문 날짜를 먼저 정할지 추가 안내를 기다릴지는 다른 질문입니다. 날짜를 잡을 때 어떤 정보를 더 기다릴지에 관한 선호입니다.',['person.mbti']]},
 money:{
  earning:['완성품과 지속 비용','태어난 해의 안쪽 글자는 결과물을 만들어 표현하는 뜻이고 태어난 달의 안쪽 글자는 반복해서 드는 비용을 관리하는 질문입니다. 첫 번째 뜻이 두 번째를 뒷받침하는 방향입니다. 가령 작은 주문품을 제작한다면 완성할 수량과 재료를 꾸준히 사들일 비용을 각각 살펴야 합니다. 수량만 정하면 비용을 놓치고 비용만 계산하면 무엇을 전달할지가 남습니다. 이 비교는 주문품을 가정한 예입니다.',['natal.year.hidden.乙','natal.month.hidden.丙']],
  spending:['매달 납입과 상환 여력','태어난 달의 안쪽 글자는 반복 비용을 관리하는 뜻이며 태어난 시간의 안쪽 글자는 외부 자원을 활용하는 뜻입니다. 두 글자는 같은 성질이나 질문이 다릅니다. 적금을 유지하려면 월 납입 뒤에도 생활비와 긴급 지출을 감당할 현금이 충분한지 살펴야 합니다. 반면 대출을 상환하려면 중도상환 비용을 뺀 절약 이자와 상환 뒤 남는 현금을 따로 확인합니다. 실제 금융 내역이 없어 어느 선택이 낫다고 판단하지 않습니다.',['natal.month.hidden.丙','natal.hour.hidden.丁']]},
 career:{
  workstyle:['설명을 익히고 완성할 결과','태어난 해의 겉글자는 도움과 설명을 받아 배우는 뜻이며 같은 글자가 태어난 달의 안쪽에도 확인됩니다. 태어난 해의 안쪽의 다른 글자는 결과물을 완성하는 질문입니다. 첫 번째 뜻이 두 번째를 제약하는 계산 방향입니다. 가령 처음 맡은 장비의 사용법을 배워야 어떤 부품을 완성품으로 낼지 정할 수 있습니다. 설명만 듣고 완성하지 못하면 실제로 배운 방법을 적용했는지 알 수 없고, 결과만 보아도 어떤 방법을 배웠는지는 알 수 없습니다. 두 질문은 처음 사용하는 장비의 경우를 가정한 것입니다.',['natal.year.stem','natal.year.hidden.乙','natal.month.hidden.庚']]},
 relationship:{
  closeness:['상대가 전한 내용을 이해하는 일','태어난 날의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문입니다. 가령 가까운 사람이 생소한 줄임말로 소식을 보냈다면 그 단어의 뜻을 짐작하는 일과 상대에게 그 의미를 직접 물어보는 일은 다릅니다. 물어 보는 대상은 단어의 뜻이지 상대의 마음이 아닙니다.',['natal.day.hidden.辛']],
  coordination:['태어난 날과 해의 짝 배치','태어난 날의 아래 글자는 닭이고 태어난 해의 아래 글자는 용입니다. 전통 관계표에서 두 글자는 짝을 이루며 이 두 자리에 다른 관계가 겹치지 않습니다. 가령 한 사람은 전시를 보고 싶고 다른 사람은 쉬는 자리도 필요하다면 두 사람이 함께 동의할 방문 순서를 찾는 질문입니다. 실제 마음이 잘 맞는지, 관계가 좋아지거나 결혼할지는 알 수 없습니다.',['facts.natalBranchRelations']]},
 year_2027:{
  change:['밖에서 마련할 자원','2027년의 겉글자는 외부 자원을 확보하고 활용하는 전통적 뜻입니다. 태어난 시간의 안쪽 글자에서도 같은 뜻을 읽으므로 새로운 분류라는 의미는 아닙니다. 한 해는 입춘부터 다음 입춘 직전까지이며 실제 수입이나 거래 기회를 예측하지 않습니다.',['facts.annualTenGods']]},
 year_2027_money:{change:['해마다 달라지는 자원 질문','태어난 달의 안쪽 글자는 지속 비용을 관리하는 뜻이고 2027년의 겉글자는 외부 자원 확보를 묻습니다. 실제 돈의 결과는 예측하지 않습니다.',['annual.stem','natal.month.hidden.丙']]}
};
const titles={mbti_contradiction:'자료에서 묻는 두 질문',money:'매달 납입과 상환 뒤 여력',career:'설명과 작업 결과',relationship:'서로의 뜻과 함께하는 순서',year_2027:'2027년의 자원 질문'};
const judgments={mbti_contradiction:'입력한 정보 선호와 낯선 안내를 이해하는 질문은 구별합니다.',money:'납입 뒤 현금과 대출을 갚은 뒤의 비용을 따로 살핍니다.',career:'배운 방법과 완성할 물건의 범위는 서로 다른 질문입니다.',relationship:'상대가 전한 내용의 뜻을 알고 함께할 순서를 정하는 질문을 구별합니다.',year_2027:'해당 연도의 자원 분류는 실제 돈이 들어오는 사건이 아닙니다.'};
function responseFor(p,s,summaryVariant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  response.cover={headline:c.headline.enum?.[0]||'출생 정보와 입력 선호로 살펴본 선택',description:'돈을 쓰기 전에 구분할 기준을 중심으로 전통 풀이와 입력 선호를 살폈습니다.',keywords:['공동 부담','결과물','새 배치'],highlights:[
   {sectionId:'money',title:'적금과 상환',description:'각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다.'},
   {sectionId:'career',title:'배움과 결과',description:'설명을 듣는 일과 전달할 결과를 구별했습니다.'},
   {sectionId:'relationship',title:'함께하는 순서',description:'서로 전한 뜻과 공동 방문의 조건을 구별했습니다.'}]};
  response.finalJudgment={headline:f.headline.enum?.[0]||'두 선택의 서로 다른 기준',
   body:['적금을 유지하려면 납입 이후에도 긴급 지출에 쓸 현금이 충분한지 살펴야 합니다. 반면 대출을 상환할 경우에는 중도상환 비용이 있다면 이를 빼고 같은 기간에 실제로 아낄 이자와 이후 남는 현금을 구별해 살펴야 합니다. 재정 내역을 확인하지 않았으므로 어느 선택이 유리한지 단정할 수 없습니다.'],
   strengths:['설명을 받아 익힌 내용과 실제 전달할 결과물을 구별하는 관점'],
   watchouts:['상대가 전한 낯선 말을 실제 뜻과 구분하지 않고 짐작하는 경우'],
   routines:[],closingQuestion:'두 선택에 필요한 실제 금액과 비용을 확인했는지부터 판단할 수 있습니다.',afterClosingText:''};
  if(c.description.enum)response.cover.description=c.description.enum[0];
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
    refs:row[2],interpretation:b.interpretation.enum?.[0]||(id==='year_2027'&&topic==='change'?'2027년 겉글자 丁 편재의 전통적 의미를 구별합니다.':'두 출처의 전통적 의미를 구별합니다.'),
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
 let calls=0,authoredSummary,relationshipPrompt;const requests=[],checkpoints=[];
 process.env.OPENAI_API_KEY='offline-fake-key-not-a-credential';process.env.REPORT_MODEL='gpt-6-luna';
 try{
  global.fetch=async(u,o)=>{
   assert.equal(u,'https://api.openai.com/v1/responses');
   const q=JSON.parse(o.body),p=JSON.parse(q.input[1].content),s=q.text.format.schema;
   calls++;assert(calls<=8,'Unexpected extra provider attempt in exact fixture');
   requests.push({...(p.task.sourceOwnedBuyerSynthesis?{nativeKstSynthesis:structuredClone(p.task.sourceOwnedBuyerSynthesis)}:{}),stage:p.stage,chapters:Object.keys(p.task.chapters||{}),buyerQuestionInWire:o.body.includes(INPUT.readerDecision),...(p.task.chapters?.relationship?{nativeRelationshipRequest:structuredClone(relationshipPrompt)}:{})});
   const response=responseFor(p,s,summaryVariant);
   if(p.stage==='synthesis')authoredSummary=structuredClone(response.finalJudgment);
   return {ok:true,json:async()=>({output_text:JSON.stringify(response)})};
  };
  const result=await generate(INPUT,(q,...args)=>{if(q.stage==='body'&&q.requestedSections.includes('relationship'))relationshipPrompt=structuredClone(q);return callOpenAI(q,...args);},()=>{},b=>checkpoints.push(structuredClone(b)),[],{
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
function singletonProof(run){
 const h=require('./report-native-relationship-singleton-reader'),W=require('./report-generation-request'),req=run.requests.find(r=>r.chapters.includes('relationship')).nativeRelationshipRequest,c=W.compile(req);
 assert.equal(req[h.FLAG],true);const ch=c.task.chapters.relationship,proof=h.build(req,ch,c.source);assert(proof);
 assert.deepEqual(proof,ch[h.KEY]);assert.equal(proof.additionalPaidTopic,false);assert.equal(proof.realRelationshipObserved,false);
 h.assertRows(req,c,run.result.report.sections);
 return proof;
}
module.exports={singletonProof,rehearse:rehearsePreservingHistoricalNegative,INPUT};
