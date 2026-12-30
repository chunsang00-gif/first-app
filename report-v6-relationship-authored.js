'use strict';
// Reviewed, exact-profile relationship candidate. Neither a provider response nor a
// paid delivery. No general fallback, normal writer modifications or I/O.
const {isDeepStrictEqual:eq}=require('node:util');
const {createHash}=require('node:crypto');
const facts=require('./report-facts-node'),guide=require('./report-analysis-guidance');
const writer=require('./report-generation-request'),wire=require('./report-wire');
const decoder=require('./report-response-decoder'),schema=require('./report-schema.json');
const {sectionGoals}=require('./report-prompt'),{verify}=require('./report-interpretation-invariants');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Freeze the reviewed archive: any future source, schema or decoder change
// requires a fresh review rather than inheriting this candidate's evidence.
const reviewed={packet:'365470e1c5436fe9fd135a225c1d233fc4b50bbe79e06dcf6bd678fe73a3ae2e',raw:'ed31f4a1f4a8e996b6165f1e779bf7b84a8c35d7456a5fb1abb6e7b9f4bd2fa8',proofs:'cdc1cb36ad3805da35d2828688f3f66da161fbf74ee03ac68f35521db9286ee9',canonical:'708ab0e34a2338517d3f3f63007879f66c23cae2384cca731a5295aa13c35bc3'};
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const spec={
 closeness:{
  refs:['natal.day.hidden.丁','natal.day.hidden.戊'],stems:['丁','戊'],roles:['정재','편관'],direction:'resource',
  label:'함께 관리하는 일과 새 부탁',
  text:'태어난 날의 안쪽 글자에는 함께 쓰는 물품을 꾸준히 관리한다는 뜻과 뜻밖의 부탁을 맡을 때의 부담을 살핀다는 뜻이 있습니다. 전통적인 계산에서는 앞의 글자가 뒤의 글자를 돕는 방향이지만 실제로 책임이나 부담이 커졌다는 뜻은 아닙니다. 가령 가족이 함께 쓰는 정수기의 관리비를 나누기로 했는데 한 사람이 고장 난 정수기 수리도 맡아 달라고 부탁한다고 생각해 보세요. 관리비를 나누기로 했어도 수리할 책임까지 정한 것은 아닙니다. 반대로 수리할 사람만 정했다면, 앞으로 관리비를 어떻게 나눌지는 여전히 남습니다.',
  interpretation:'일지의 정재 丁은 공동 자원과 반복 비용, 편관 戊는 뜻밖의 부탁을 맡을 책임의 범위를 살피며 첫 번째 글자가 두 번째 글자를 생하는 방향이다.',
  limit:'실제 성격, 상대방 반응과 관계의 성패는 확인하지 않았다.',
  title:'가까운 사이에도 부탁은 따로',
  paragraphs:['태어난 날의 글자 두 개를 함께 읽으면 가까운 사이에서 물건을 같이 관리하는 문제와 뜻밖에 부탁받은 일의 책임을 함께 살펴보게 됩니다. 사주에서는 물건을 함께 관리하는 문제에서 새 부탁에 따른 책임까지 이어서 봅니다. 그렇다고 실제로 새로운 책임이 늘어난다는 뜻은 아닙니다.','가령 가족이 함께 쓰는 정수기의 필터를 번갈아 교체하기로 했다고 생각해 보세요. 그런데 갑자기 고장이 나서 수리까지 부탁받는다면 처음에 나눈 일과는 다릅니다. 수리까지 늘 맡아 달라는 뜻인지, 이번에만 부탁하는 것인지 이야기해 볼 수 있습니다. 반대로 수리할 사람만 정했다면 평소의 필터 교체를 누가 할지는 따로 정해야 합니다.'],
  question:'가까운 사람에게 새로 부탁받은 일이 있다면, 이번 한 번인지 앞으로도 계속 맡아야 하는 일인지 서로 같은 생각인가요?',
  readerLimit:'태어난 날의 두 글자는 공동으로 쓰는 물건과 꾸준한 수고, 뜻밖의 부탁과 그에 따르는 책임을 살피는 뜻이 있습니다. 전통 계산에서는 첫 글자가 뒤의 글자를 돕는 관계입니다. 실제로 함께 사는 가족이 있는지, 책임이 늘어나는지, 사주만으로는 알 수 없습니다.'
 },
 expression:{
  refs:['natal.hour.stem','natal.hour.hidden.乙'],stems:['甲','乙'],roles:['식신','상관'],direction:'same-element',
  label:'내가 원하는 것과 바꾸고 싶은 약속',
  text:'태어난 시간의 겉글자는 자신의 뜻을 꾸밈없이 표현하는 의미가 있고, 안쪽 글자는 이미 정해진 규칙에 대해 의견을 표현하는 의미가 있습니다. 두 글자는 같은 성질이며 서로 돕거나 제약하는 방향은 계산되지 않습니다. 친구들과 저녁 메뉴를 정할 때 먹고 싶은 음식을 말하는 일과 모임마다 같은 식당에 가는 약속을 바꾸자고 제안하는 일은 다릅니다. 첫 번째에는 개인의 선택만 알려도 충분하지만 두 번째에는 기존 약속을 지켜 온 이유와 다른 사람의 생각을 들어야 할 수 있습니다. 이미 정해 둔 약속이 있는지에 따라 상대에게 확인할 내용이 달라집니다.',
  interpretation:'시간의 식신 甲은 자연스러운 표현을, 시지 지장간 상관 乙은 기존 규칙에 대한 표현을 살피며 두 글자는 같은 오행이다.',
  condition:'자연스러운 표현과 기존 규칙에 대한 반응을 가상 상황에서 구분한다. 두 글자 사이의 생극 방향은 없다.',
  limit:'실제 말투, 표현 능력, 상대방 반응은 확인하지 않았다.',
  title:'내 의견을 말하는 것과 약속을 바꾸는 것',
  paragraphs:['이 사주에서는 태어난 시간을 통해 두 가지 의사 표현을 살펴봅니다. 하나는 원하는 것을 말하는 일이고, 다른 하나는 이미 정한 약속에 의견을 내는 일입니다. 둘 중 어느 쪽이 더 강한지는 알 수 없습니다.','친구들과 저녁을 먹을 때 원하는 메뉴를 말하는 것과 앞으로 모임 장소를 바꾸자고 하는 것은 다릅니다. 메뉴를 고를 때는 각자 먹고 싶은 것을 말하면 됩니다. 하지만 모임 장소를 바꾸자는 말은 모두가 정한 약속을 다시 정하자는 제안입니다. 그곳에서 만나기로 한 이유나 다른 사람의 의견도 중요해지지요.'],
  question:'지금 전하려는 말은 내 취향인가요, 아니면 다 같이 정한 약속을 바꾸자는 제안인가요?',
  readerLimit:'태어난 시간의 겉과 안쪽 글자는 같은 성질입니다. 한쪽은 자기 뜻을 표현하는 일, 다른 쪽은 기존 약속에 의견을 내는 일에 관한 뜻입니다. 서로 돕거나 제약하는 방향은 없으며 실제 말투나 상대의 반응은 알 수 없습니다.'
 }
};
function context(packet){
 const p=facts.build(input,2027);
 if(hash(p)!==reviewed.packet||!eq(p,packet)||!eq(facts.build(packet.calculationInput,2027),p))return null;
 const blueprint=guide.preflight(p);
 if(!verify(p,blueprint).pass)return null;
 const prompt={stage:'body',facts:p,requestedSections:['relationship'],analysisGuidance:{...guide.forRequest(['relationship'],p.person.mbti),editorialBlueprint:blueprint},rules:{sectionGoals}};
 const compiled=writer.compile(prompt),strict=writer.schema(prompt,wire.schemaFor(prompt,schema)).properties.chapters.properties.relationship;
 const tasks=compiled.task.chapters.relationship.topics,proofs={};
 for(const [id,s] of Object.entries(spec)){
  const t=tasks[id],th=t.sourceOwnedInterpretiveThesis,r=th?.sourceElementRelation;
  if(t.mode!=='use-primary'||!eq(r?.refs,s.refs)||!eq(r?.stems,s.stems)||r.elementalDirection!==s.direction||
     r.relativeStrength!=='not-assessed'||r.realizedEffect!==false||r.predictedIncomeOrBehavior!==false||
     !eq(th.sourceRoles.map(v=>v.ref),s.refs)||!eq(th.sourceRoles.map(v=>v.tenGod),s.roles)||
     !s.refs.every((ref,i)=>t.allowedSourceRefs.includes(ref)&&compiled.source[ref]?.stem===s.stems[i]&&compiled.source[ref]?.tenGod===s.roles[i]&&compiled.source[ref]?.observedBehavior===false))return null;
  proofs[id]={thesis:th,sourceFacts:s.refs.map(ref=>compiled.source[ref])};
 }
 const clash=tasks.conflict.sourceOwnedNatalDayClash;
 if(tasks.coordination.mode!=='state-limits'||tasks.conflict.mode!=='use-primary'||
    !eq(tasks.conflict.allowedSourceRefs,['facts.natalClashes'])||
    !eq(clash?.directPairs,[{between:['day','hour'],branches:'戌辰',natalDayBranch:'戌',otherPosition:'hour',otherBranch:'辰',otherReaderPosition:'태어난 시간'}])||
    clash.actualConflictObserved!==false||clash.actualRelationshipOutcomePredicted!==false||clash.priorityAssessed!==false)return null;
 proofs.conflict={thesis:clash,sourceFacts:[compiled.source['facts.natalClashes']]};
 if(hash(Object.values(proofs))!==reviewed.proofs)return null;
 return {p,prompt,strict,proofs};
}
function response(ctx){
 const props=ctx.strict.properties,fields=props.paragraphs.properties;
 const paragraphs={closeness:null,expression:null,conflict:null,coordination:null};
 for(const [id,s] of Object.entries(spec)){
  const f=fields[id].properties||fields[id].anyOf.find(v=>v.type==='object').properties;
  paragraphs[id]={label:s.label,text:s.text,basis:{refs:[...s.refs],interpretation:s.interpretation,condition:s.condition??f.basis.properties.condition.enum[0],limit:s.limit}};
 }
 const cf=fields.conflict.anyOf.find(v=>v.type==='object').properties;
 paragraphs.conflict={label:cf.label.enum[0],text:cf.text.enum[0],basis:{refs:['facts.natalClashes'],...Object.fromEntries(['interpretation','condition','limit'].map(k=>[k,cf.basis.properties[k].enum[0]]))}};
 return {chapters:{relationship:{title:props.title.enum[0],keyJudgment:props.keyJudgment.enum[0],mood:'reflective',paragraphs}}};
}
function reviewedResponse(packet){try{const c=context(packet);if(!c)return null;const raw=response(c);return hash(raw)===reviewed.raw?raw:null;}catch{return null;}}
function compose(packet,raw){
 try{
  const c=context(packet);if(!c)return null;
  const expected=response(c);
  if(raw===undefined)raw=expected;
  // Exact whole reviewed response, including the prose direction and hidden
  // interpretation (the normal decoder alone permits a directional reversal).
  if(hash(expected)!==reviewed.raw||!eq(raw,expected))return null;
  const decoded=decoder.decode(raw,c.prompt);
  const chapter=decoded.sections?.find(v=>v.id==='relationship');
  const expectedEvidence=Object.entries(expected.chapters.relationship.paragraphs).filter(([,v])=>v).map(([id,v])=>{
   const b=v.basis,source=c.proofs[id].sourceFacts;
   return id+': '+source.map((s,i)=>s.position?s.id+' ('+s.position+' '+s.stem+' '+s.tenGod+')':b.refs[i]).join('; ')+' / 해석: '+b.interpretation+' / 조건: '+b.condition+' / 한계: '+b.limit;
  });
  const included=Object.entries(expected.chapters.relationship.paragraphs).filter(([,v])=>v);
 if(!chapter||hash(chapter)!==reviewed.canonical||decoded.sections.length!==1||!eq(chapter.bodyTopics,included.map(([id])=>id))||!eq(chapter.body,included.map(([,v])=>v.text))||!eq(chapter.bodyLabels,included.map(([,v])=>v.label))||!eq(chapter.evidence,expectedEvidence)||chapter.title!==expected.chapters.relationship.title||chapter.keyJudgment!==expected.chapters.relationship.keyJudgment)return null;
  return {id:'relationship',kind:'v6-relationship-reviewed-authored-candidate',title:'가까운 사람과 함께 지내는 일',profileBinding:hash(c.p),
   canonicalSection:structuredClone(chapter),lockedConflict:{original:structuredClone(expected.chapters.relationship.paragraphs.conflict),proof:structuredClone(c.proofs.conflict),decodedEvidence:chapter.evidence[chapter.bodyTopics.indexOf('conflict')]},topics:Object.entries(spec).map(([id,s])=>({
   id,title:s.title,paragraphs:[...s.paragraphs],question:s.question,sourceType:'전통 사주 해석',readerLimit:s.readerLimit,
   original:structuredClone(raw.chapters.relationship.paragraphs[id]),proof:structuredClone(c.proofs[id]),
   bodySha256:createHash('sha256').update(raw.chapters.relationship.paragraphs[id].text).digest('hex'),decodedEvidence:chapter.evidence[chapter.bodyTopics.indexOf(id)],reviewedResponseSha256:hash(expected),completedNormalSection:false
  })),saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0};
 }catch{return null;}
}
module.exports={reviewedResponse,compose};
