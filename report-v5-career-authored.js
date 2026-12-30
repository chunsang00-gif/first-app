'use strict';
// Reviewed, exact-profile offline candidate. Neither a provider response nor a
// paid delivery. No general fallback, normal writer modifications or I/O.
const {isDeepStrictEqual:eq}=require('node:util');
const {createHash}=require('node:crypto');
const facts=require('./report-facts-node'),guide=require('./report-analysis-guidance');
const writer=require('./report-generation-request'),wire=require('./report-wire');
const decoder=require('./report-response-decoder'),schema=require('./report-schema.json');
const {sectionGoals}=require('./report-prompt'),{verify}=require('./report-interpretation-invariants');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const spec={
 workstyle:{
  refs:['natal.month.hidden.庚','natal.hour.stem'],stems:['庚','甲'],roles:['편인','식신'],direction:'control-on-day',
  label:'방법을 이해하는 일과 결과를 확인하는 일',
  text:'태어난 달의 안쪽 글자는 낯선 방법의 원리를 살피는 뜻이고, 태어난 시간의 겉글자는 직접 완성한 결과물을 확인하는 뜻입니다. 전통 계산에서는 원리를 살피는 쪽이 결과를 만드는 쪽을 제약하는 관계지만, 실제로 어느 능력이 더 강하다는 의미는 아닙니다. 새 장비의 작업 순서를 검토한다고 가정해 보세요. 설명서를 이해해도 완성품의 허용 오차를 점검하지 않으면 제대로 작업했는지 알 수 없습니다. 반면 완성품이 맞아도 원리를 놓치면 새로운 방법을 평가할 이유가 부족합니다. 결과를 검토할 때 어떤 기준을 사용하고, 그 기준의 이유까지 설명할 수 있을까요?',
  interpretation:'월지의 편인 庚과 시간의 식신 甲은 원리를 이해하는 의미와 결과 표현의 의미를 각각 나타내며 첫 글자가 둘째 글자를 극하는 관계다.',
  limit:'실제 업무 능력과 성과를 검증하지 않는다.',
  title:'원리를 아는 것과 결과를 만드는 것',
  paragraphs:['새 장비를 다룰 때는 작업 방법을 이해하는 일과 제대로 된 결과를 내는 일이 모두 중요합니다. 설명서를 숙지했더라도 완성품이 허용 오차 안에 들어오는지 확인하지 않으면 작업의 정확성을 알기 어렵습니다. 반면 완성품에 문제가 없더라도 그 이유를 설명할 수 없다면 새로운 작업 조건에 대응하기 어려울 수 있습니다.','작업 순서를 얼마나 잘 아는지와 실제 작업물의 상태는 따로 확인해 보세요.'],
  question:'완성품을 확인하는 기준과 그 기준이 필요한 이유를 각각 설명할 수 있나요?',
  readerLimit:'태어난 달에는 낯선 자료의 원리를 파악하는 뜻이, 태어난 시간에는 직접 만든 결과를 표현하는 뜻이 나타납니다. 전통적인 관계에서 앞의 글자가 뒤의 글자를 제약하지만 실제 능력의 강약은 알 수 없습니다.'
 },
 growth:{
  refs:['natal.day.hidden.辛','natal.month.hidden.庚'],stems:['辛','庚'],roles:['정인','편인'],direction:'same-element',
  label:'배운 것을 다른 상황에서도 쓸 수 있을까',
  text:'태어난 날의 안쪽 글자에는 지침과 도움으로 배우는 뜻이, 달의 안쪽 글자에는 낯선 자료를 비교해 독자적으로 이해하는 뜻이 함께 나타납니다. 두 계산은 같은 성질이지만 서로 다른 학습 질문이며 어느 쪽이 앞서거나 우세하다고 할 수 없습니다. 예를 들어 처음 배운 도구를 그대로 따라 사용하면 기본 조작을 놓치지 않는 데 도움이 됩니다. 반면 예제의 입력이 달라졌을 때 무슨 이유로 다른 설정이 필요한지 설명하지 못하면 달라진 상황에서 다시 도움을 구해야 할 수 있습니다. 스스로 설명해 본 내용 중 지침이나 설명을 다시 확인해야 할 부분은 무엇인가요?',
  interpretation:'일지 정인 辛은 지침·배움·보호, 월지 편인 庚은 독자적 이해를 각각 나타내며 둘은 같은 오행이다.',
  condition:'새 도구를 배울 때 지침을 따라 기본 조작을 확인하는 질문과 조건이 달라질 때 이유를 직접 이해했는지 묻는 질문을 구별한다. 두 글자 사이의 생극 방향은 없다.',
  limit:'실제 학습 능력이나 속도, 평가 결과는 검증하지 않는다.',
  title:'배운 내용을 다른 상황에도 적용할 수 있을까',
  paragraphs:['새 프로그램을 배울 때 안내 화면에 적힌 순서를 따라 해 볼 수 있습니다. 그런데 다른 자료를 불러왔을 때 같은 순서로 처리해도 될지는 별개의 문제입니다. 이전에 배운 방법을 왜 그렇게 쓰는지 스스로 설명할 수 있는지 확인해 보세요.'],
  question:'다루는 자료가 달라졌을 때, 혼자 판단할 수 있는 부분과 다시 설명을 들어야 할 부분은 무엇인가요?',
  readerLimit:'태어난 날에는 지침과 도움을 통해 배우는 뜻이, 달에는 새로운 자료를 스스로 이해하는 뜻이 나타납니다. 두 글자는 같은 성질이며 어느 쪽이 우세하거나 먼저 작용하는지 이 계산만으로는 판단할 수 없습니다.'
 }
};
function context(packet){
 const p=facts.build(input,2027);
 if(!eq(p,packet)||!eq(facts.build(packet.calculationInput,2027),p))return null;
 const blueprint=guide.preflight(p);
 if(!verify(p,blueprint).pass)return null;
 const prompt={stage:'body',facts:p,requestedSections:['career'],analysisGuidance:{...guide.forRequest(['career'],p.person.mbti),editorialBlueprint:blueprint},rules:{sectionGoals}};
 const compiled=writer.compile(prompt),strict=writer.schema(prompt,wire.schemaFor(prompt,schema)).properties.chapters.properties.career;
 const tasks=compiled.task.chapters.career.topics,proofs={};
 for(const [id,s] of Object.entries(spec)){
  const t=tasks[id],th=t.sourceOwnedInterpretiveThesis,r=th?.sourceElementRelation;
  if(t.mode!=='use-primary'||!eq(r?.refs,s.refs)||!eq(r?.stems,s.stems)||r.elementalDirection!==s.direction||
     r.relativeStrength!=='not-assessed'||r.realizedEffect!==false||r.predictedIncomeOrBehavior!==false||
     !eq(th.sourceRoles.map(v=>v.ref),s.refs)||!eq(th.sourceRoles.map(v=>v.tenGod),s.roles)||
     !s.refs.every((ref,i)=>t.allowedSourceRefs.includes(ref)&&compiled.source[ref]?.stem===s.stems[i]&&compiled.source[ref]?.tenGod===s.roles[i]&&compiled.source[ref]?.observedBehavior===false))return null;
  proofs[id]={thesis:th,sourceFacts:s.refs.map(ref=>compiled.source[ref])};
 }
 if(tasks.change.mode!=='state-limits')return null;
 return {p,prompt,strict,proofs};
}
function response(ctx){
 const props=ctx.strict.properties,fields=props.paragraphs.properties;
 const paragraphs={workstyle:null,teamwork:null,growth:null,change:null};
 for(const [id,s] of Object.entries(spec)){
  const f=fields[id].properties||fields[id].anyOf.find(v=>v.type==='object').properties;
  paragraphs[id]={label:s.label,text:s.text,basis:{refs:[...s.refs],interpretation:s.interpretation,condition:s.condition??f.basis.properties.condition.enum[0],limit:s.limit}};
 }
 return {chapters:{career:{title:props.title.enum[0],keyJudgment:props.keyJudgment.enum[0],mood:'reflective',paragraphs}}};
}
function reviewedResponse(packet){try{const c=context(packet);return c?response(c):null;}catch{return null;}}
function compose(packet,raw){
 try{
  const c=context(packet);if(!c)return null;
  const expected=response(c);
  if(raw===undefined)raw=expected;
  // Exact whole reviewed response, including the prose direction and hidden
  // interpretation (the normal decoder alone permits a directional reversal).
  if(!eq(raw,expected))return null;
  const decoded=decoder.decode(raw,c.prompt);
  const chapter=decoded.sections?.find(v=>v.id==='career');
  const expectedEvidence=Object.entries(expected.chapters.career.paragraphs).filter(([,v])=>v).map(([id,v])=>{
   const b=v.basis,source=c.proofs[id].sourceFacts;
   return id+': '+source.map(s=>s.id+' ('+s.position+' '+s.stem+' '+s.tenGod+')').join('; ')+' / 해석: '+b.interpretation+' / 조건: '+b.condition+' / 한계: '+b.limit;
  });
  if(!chapter||decoded.sections.length!==1||!eq(chapter.bodyTopics,Object.keys(spec))||!eq(chapter.body,Object.values(spec).map(v=>v.text))||!eq(chapter.bodyLabels,Object.values(spec).map(v=>v.label))||!eq(chapter.evidence,expectedEvidence)||chapter.title!==expected.chapters.career.title||chapter.keyJudgment!==expected.chapters.career.keyJudgment)return null;
  return {id:'career',kind:'v5-career-reviewed-authored-candidate',title:'일과 직업',profileBinding:hash(c.p),topics:Object.entries(spec).map(([id,s])=>({
   id,title:s.title,paragraphs:[...s.paragraphs],question:s.question,sourceType:'전통 사주 해석',readerLimit:s.readerLimit,
   original:structuredClone(raw.chapters.career.paragraphs[id]),proof:structuredClone(c.proofs[id]),
   bodySha256:createHash('sha256').update(raw.chapters.career.paragraphs[id].text).digest('hex'),decodedEvidence:chapter.evidence[chapter.bodyTopics.indexOf(id)],reviewedResponseSha256:hash(expected),completedNormalSection:false
  })),saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0};
 }catch{return null;}
}
module.exports={reviewedResponse,compose};
