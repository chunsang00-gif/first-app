'use strict';
// Isolated offline editorial fixture. Not a production buyer route, no
// server.callOpenAI, no credentials, no external traffic or payment.
const assert=require('node:assert/strict');
const writer=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json');
const preflight=require('./report-provider-preflight'),decoder=require('./report-response-decoder');
const compact=require('./report-paid-core-compact-transport'),projector=require('./report-paid-core-v2-provider-projection');
const {generate}=require('./report-server-contract');
const QUESTION='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
const INPUT=Object.freeze({calendar:'solar',birthDate:'1982-01-15',birthTime:'14:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:QUESTION});
const TEXT='태어난 시간의 안쪽 글자가 겉글자를 제약합니다. 겉글자는 함께 맡을 몫을 나누는 문제, 안쪽 글자는 정해진 책임과 승인 기준을 묻는 전통적인 풀이입니다. 마감 일정을 조정할 때는 담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을 확인합니다. 업무 요청을 거절할 때에는 자신의 책임 범위를 넘어선 작업인지와 대체 담당자가 있는지 확인합니다. 이것은 실제 직장 상황을 관찰한 결과는 아닙니다.';
const authored={
 mbti_contradiction:{
  agreement:['입력한 선호와 제안의 근거','직접 입력한 ISFP의 S와 F는 구체적인 정보와 사람에게 중요한 가치를 살피는 선호입니다. 새 활동을 권유받는 가상 상황에서 설명에 적힌 실제 활동과 참여자가 중요하게 여기는 조건을 살필 수 있습니다. 태어난 달의 겉글자는 이미 정한 방식을 바꾸어 제안하는 뜻을 별도로 묻습니다. 어느 쪽도 실제 반응을 확인한 사실이나 두 해석이 일치한다는 증거는 아닙니다.',['person.mbti','natal.month.stem']],
  energy:['혼자 읽을 시간','직접 입력한 ISFP의 I는 혼자 생각을 정리하는 선호입니다. 새 안내문을 혼자 읽을 시간이 있는 경우와 설명을 듣는 자리에서 바로 답해야 하는 경우는 다릅니다. 실제 사회성이나 기억력을 뜻하지 않습니다.',['person.mbti']],
  planning:['변경 가능한 약속','직접 입력한 ISFP의 P는 새 정보에 맞추어 선택지를 열어 두는 선호입니다. 가령 방문할 장소의 새 안내가 나올 때까지 기다릴 수 있는지, 예매가 끝나기 전에 선택해야 하는지를 따로 볼 수 있습니다. 실제 실행력은 확인하지 않았습니다.',['person.mbti']]},
 money:{
  earning:['변경 제안과 비용','태어난 해의 겉글자는 기존 절차를 바꾸어 제안하는 뜻이고 태어난 달의 안쪽 글자는 반복 비용을 관리하는 뜻입니다. 결과물을 제공하고 그 대가를 정하는 가상 상황에서 변경한 방법을 승인할 기준만 보면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 반복 비용만 확인하면 바뀐 방법을 승인할 기준이 남습니다. 첫 번째 글자가 두 번째 글자를 돕는 계산 방향입니다. 태어난 달 안쪽에도 기존 절차를 바꾸어 제안하는 뜻이 드러납니다. 실제 소득을 예측하지 않습니다.',['natal.year.stem','natal.month.hidden.癸','natal.month.hidden.辛']]},
 career:{
  workstyle:['기존 지침과 변경 검증','태어난 날의 안쪽 글자는 안내와 조언에서 배우는 뜻이고 태어난 해의 겉글자는 기존 절차를 바꾸어 제안하는 뜻입니다. 새 작업 방식을 검토할 때 지침을 읽는 것만으로 변경한 방법의 결과를 검수할 기준이 생기지는 않습니다. 반대로 변경 방식을 제안하기만 하면 기존 지침이 막으려 했던 오류를 알 수 없습니다. 첫 번째 글자가 두 번째 글자를 제약하는 계산 방향입니다. 태어난 달 안쪽에도 변경 제안의 뜻이 확인됩니다. 실제 업무 능력은 알 수 없습니다.',['natal.day.hidden.丁','natal.year.stem','natal.month.hidden.辛']],
  change:['기존 설명과 낯선 자료','기존의 설명을 배우는 질문과 다른 관점의 자료를 해석하는 질문을 나누어 봅니다.',['fortune.activeDecade','natal.day.hidden.丁']]},
 relationship:{
  closeness:['변경 제안과 상대의 설명','태어난 날의 안쪽 글자 중 하나는 이미 정한 계획을 바꾸자고 말하는 뜻이고 다른 하나는 필요한 설명이나 조언을 듣는 뜻입니다. 가령 함께 가기로 한 장소를 바꾸자는 제안이 있으면 먼저 상대가 기존 장소를 골랐던 이유를 들을 수 있는지 살핍니다. 설명을 들었다고 해서 새 장소에 동의했다는 뜻은 아닙니다. 두 번째 글자가 첫 번째 글자를 제약하는 방향이며 실제 상대의 감정을 알 수 없습니다.',['natal.day.hidden.辛','natal.day.hidden.丁']]},
 year_2027:{
  change:['한 해의 배움 조건','2027년의 겉글자는 설명이나 조언에서 배우는 전통적인 뜻입니다. 태어난 날과 시간의 안쪽에서도 같은 분류가 확인됩니다. 설명을 듣는다고 해서 처음 접하는 내용을 모두 이해했다는 증거가 되는 것은 아닙니다. 이 해의 계산은 입춘부터 다음 입춘 직전까지의 범위이며 실제 일이 생긴다는 예측은 아닙니다.',['facts.annualTenGods']],
  impact:['태어난 날과 2027년의 글자','전통 관계표에서 확인된 정확한 두 글자의 관계입니다.',['facts.targetYearBranchContext.annualContext.day']]}
};
const titles={mbti_contradiction:'입력한 선호의 참고 범위',money:'바뀐 절차와 반복 지출',career:'배울 기준과 바꿀 방법',relationship:'같은 계획과 다른 제안',year_2027:'한 해에 살피는 배움'};
const judgments={mbti_contradiction:'입력한 선호는 실제 행동을 확인한 결과가 아닙니다.',money:'제공 방식이 달라져도 반복 비용의 관리가 별도로 필요합니다.',career:'기존 설명과 바꾼 절차의 결과를 다르게 검토합니다.',relationship:'장소 변경의 제안과 상대가 설명한 이유는 서로 다른 조건입니다.',year_2027:'같은 전통 분류가 다시 나타나더라도 실제 사건을 뜻하지 않습니다.'};
function rawFirst(p,c,text=TEXT){
 const t=c.task.chapters.saju_core.topics;
 const strength=require('./report-paid-core-reader-value-plan').composeReaderParagraph(t.strength,c.source);
 const pair=t.temperament.sourceOwnedHourPairMeaning;
 const th=require('./report-core-thesis').forPrompt(p);
 return {chapters:{saju_core:{title:th.title,keyJudgment:th.keyJudgment,mood:'reflective',paragraphs:{strength,temperament:{label:'일정과 책임 범위',text,basis:{refs:pair.sourceRefs.slice(),interpretation:pair.symbolicQuestion,condition:'마감 일정과 담당 책임을 서로 다른 조건으로 살핍니다.',limit:'실제 업무 성과는 확인할 수 없습니다.'}}}}},cover:null,finalJudgment:null};
}
function responseFor(p,c,s,variant){
 const response={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='synthesis'){
  const a=s.properties.cover.properties,b=s.properties.finalJudgment.properties;
  const choices=p.completedReport.sections.map(x=>x.id);
  assert(choices.includes('saju_core')&&choices.includes('career')&&choices.includes('relationship'));
  response.cover={headline:a.headline.enum?.[0]||'업무에 관한 두 선택의 판단 조건',description:'일정 변경과 맡을 책임을 서로 다른 조건으로 살피는 전통 풀이입니다.',keywords:['일정 변경','담당 범위','학습 방법'],highlights:[
   {sectionId:'saju_core',title:'두 선택의 기준',description:'마감 날짜를 바꾸는 조건과 업무를 맡을 범위가 다릅니다.'},
   {sectionId:'career',title:'지침과 변경',description:'설명을 익히는 일과 바꾼 절차의 검증을 구별했습니다.'},
   {sectionId:'relationship',title:'계획과 설명',description:'다른 장소의 제안과 기존 선택의 이유를 따로 비교합니다.'}]};
  response.finalJudgment={headline:b.headline.enum?.[0]||'업무에 관한 두 선택의 판단 조건',
   body:['마감 일정을 조정할 때에는 승인할 수 있는 사람과 바꾼 납기가 후속 작업에 맞는지 확인합니다. 업무 요청을 거절할 경우에는 이미 맡기로 한 책임에 포함되는지와 대신 맡을 담당자가 정해졌는지 살핍니다. 실제 맡은 업무와 권한을 확인하지 않았으므로 어느 쪽이 낫다고 단정할 수 없습니다.'],
   strengths:['새로운 방법을 검토할 때 기존에 배운 절차와 구별하는 관점'],
   watchouts:['반복해서 필요한 비용을 새 작업 방식의 검증과 혼동하는 경우'],
   routines:[],closingQuestion:'실제 작업의 범위와 권한이 확인되어야 두 선택을 비교할 수 있습니다.',afterClosingText:''};
  if(variant==='one-sided')response.finalJudgment.body=['업무 요청을 거절할 경우에는 지금 맡은 책임인지 확인합니다. 대신 담당할 사람이 있는지와 책임 범위를 살펴봅니다.'];
  if(variant==='generic-both')response.finalJudgment.body=['마감 일정을 조정할 때는 필요한 기준을 검토해야 합니다. 업무 요청을 거절할 때는 관련 조건을 다시 확인합니다.'];
  if(variant==='same-checklist')response.finalJudgment.body=['마감 일정을 조정할 때에는 담당자의 승인과 납기, 기존 책임 범위와 대체 담당자를 확인합니다. 업무 요청을 거절할 때에는 책임 범위와 대신 맡는 사람이 있는지, 승인받은 일정과 납기를 확인합니다.'];
  if(variant==='same-condition')response.finalJudgment.body=['마감 일정을 조정할 때에는 담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을 확인합니다. 업무 요청을 거절할 때에는 담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을 확인합니다.'];
  if(variant==='closing-rescue'){response.finalJudgment.closingQuestion='업무 요청을 거절할 때에는 자신의 책임 범위를 넘어선 작업인지와 대체 담당자가 있는지 확인합니다.';response.finalJudgment.body=['마감 일정을 조정할 때는 담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을 확인합니다.'];}
  if(variant==='reversed-conditions')response.finalJudgment.body=['마감 일정을 조정할 때에는 책임 범위를 넘어선 업무인지와 대체 담당자가 정해졌는지 살핍니다. 업무 요청을 거절할 경우에는 승인할 수 있는 사람과 바꾼 납기가 후속 작업에 맞는지 확인합니다.'];
  const falseClosings={'guaranteed-outcome':'업무 압박이 반드시 사라집니다.',
   'conditional-guarantee':'업무 요청을 거절하면 업무 압박이 사라집니다.',
   'conditional-stress':'업무 요청을 거절하면 스트레스가 없어질 것입니다.',
   'conditional-conflict':'마감 일정을 조정하면 직장 갈등이 해결됩니다.',
   'unsupported-preference':'두 선택 중 업무 요청 거절이 더 유리합니다.',
   'unsupported-promotion':'업무를 거절하면 승진할 수 있습니다.',
   'conditional-problem':'마감 일정을 조정하면 반드시 문제가 해결됩니다.'};
  if(falseClosings[variant])response.finalJudgment.closingQuestion=falseClosings[variant];
  if(variant==='cover-guarantee')response.cover.description='업무 요청을 거절하면 업무 압박이 사라집니다.';
  if(variant==='highlight-guarantee')response.cover.highlights[0].description='마감 일정을 조정하면 직장 갈등이 해결됩니다.';
  if(variant==='highlight-title-guarantee')response.cover.highlights[0].title='업무 압박이 반드시 사라집니다.';
  if(variant==='keyword-guarantee')response.cover.keywords[0]='업무 압박이 반드시 사라집니다.';
  if(variant==='disclaimer-mask')response.finalJudgment.closingQuestion='업무 요청을 거절하면 업무 압박이 사라집니다, 실제 상황은 알 수 없습니다.';
  return response;
 }
 for(const [id,chap] of Object.entries(s.properties.chapters.properties)){
  assert(authored[id]);const h=chap.properties,paragraphs={};
  for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
   const row=authored[id][topic];if(!row){paragraphs[topic]=null;continue;}
   const f=slot.anyOf?.find(x=>x.type==='object')?.properties||slot.properties,b=f.basis.properties;
   paragraphs[topic]={label:f.label.enum?.[0]||row[0],text:f.text.enum?.[0]||row[1],basis:{
    refs:[...row[2]],interpretation:b.interpretation.enum?.[0]||'실제 출처의 뜻을 구별하는 가상 풀이입니다.',
    condition:b.condition.enum?.[0]||'이 가상 상황에서 두 조건을 각각 살핍니다.',limit:b.limit.enum?.[0]||'실제 사건을 관찰하지 않았습니다.'}};
  }
  response.chapters[id]={title:h.title.enum?.[0]||titles[id],keyJudgment:h.keyJudgment.enum?.[0]||judgments[id],mood:'reflective',paragraphs};
  if(variant==='body-guarantee'&&id==='relationship')response.chapters[id].keyJudgment='업무 요청을 거절하면 업무 압박이 사라집니다.';
 }
 return response;
}
async function rehearse(variant='authored'){
 assert.equal(process.env.NODE_ENV,'test');assert.notEqual(process.env.RENDER,'true');
 for(const k of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL','TOSS_SECRET_KEY'])assert(!Object.hasOwn(process.env,k));
 const original=global.fetch;let network=0,normalCallbacks=0,authoredSummary;
 const requests=[],checkpoints=[];
 global.fetch=()=>{network++;throw Error('PRESSURE_PREVIEW_NETWORK_DENIED')};
 try{
  const blocked=await generate(INPUT,()=>{normalCallbacks++;throw Error('NORMAL_ROUTE_UNEXPECTED')},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  assert.equal(blocked.status,'blocked');assert.equal(normalCallbacks,0);
  const result=await generate(INPUT,async p=>{
   const first=p.stage==='body'&&JSON.stringify(p.requestedSections)==='["saju_core"]';
   const q=first?{...p,qaPressureBuyerRoutePreview:true}:p;
   const c=writer.compile(q),s=writer.schema(q,wire.schemaFor(q,schema));
   assert.deepEqual(preflight.inspect(q,c,s),[]);
   let raw;
   if(first){
    const v=compact.project(q,projector.project(q,c),s);
    assert.equal(v.payload.task.chapters.saju_core.readerQuestion,QUESTION);
    assert.equal(require('./report-qa-pressure-buyer-route').enabled(q),true);
    raw=rawFirst(q,c);
   }else raw=responseFor(q,c,s,variant);
   if(q.stage==='synthesis')authoredSummary=structuredClone(raw.finalJudgment);
   requests.push({stage:q.stage,chapters:q.requestedSections.slice(),pressurePreview:first});
   return decoder.decode(raw,q);
  },()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:false});
  assert.equal(network,0);
  return {kind:'hand-authored-pressure-offline-preview-only',actualModelCalls:0,merchantCalls:0,networkAttempts:network,normalRouteBlocked:true,normalCallbacks,requests,checkpoints,authoredSummary,result,providerGenerated:false,saleApproved:false};
 }finally{global.fetch=original;}
}
if(require.main===module)rehearse(process.argv[2]||'authored').then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={rehearse,INPUT,TEXT,QUESTION};
