'use strict';
// Source-bound self-report-only writing tasks. No chart interpretation,
// claim of paid value, provider invocation or normal report path change.
const {isDeepStrictEqual:eq}=require('node:util');
const {createHash}=require('node:crypto');
const facts=require('./report-facts-node'),guide=require('./report-analysis-guidance');
const writer=require('./report-generation-request'),wire=require('./report-wire');
const decoder=require('./report-response-decoder'),schema=require('./report-schema.json');
const {sectionGoals}=require('./report-prompt'),{verify}=require('./report-interpretation-invariants');
const {select}=require('./report-chapter-selection'),{chapterGroups}=require('./report-paid-batch-plan');
const dimensions=require('./report-paid-mbti-dimension');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const fields=(s,id)=>s.properties.paragraphs.properties[id].properties??s.properties.paragraphs.properties[id].anyOf?.find(v=>v.type==='object')?.properties;
const chapter='mbti_contradiction', ids=['energy','planning'];
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const version='v6-self-reported-mbti-writer-v1';
// Frozen exact candidate archive, awaiting independent editorial review.
// Any source or raw fixture drift requires a fresh candidate and review.
const frozen={packet:'365470e1c5436fe9fd135a225c1d233fc4b50bbe79e06dcf6bd678fe73a3ae2e',tasks:'9ebd5fd10a8ccaed98b1c03757346d42862dce85f6a24bbb405b673b878a8cf1',response:'aec7703b864c5bde202bf0b28ca54fd8f801358090bb99ea65eae4de744ef9eb'};

function context(packet){
 if(packet?.status!=='ready'||packet.calculationInput?.birthCountry!=='KR'||packet.calculationInput.unknownBirthTime!==false||packet.calculationPolicy?.solarTermClock!=='Asia/Seoul'||packet.targetYear?.year!==2027)return null;
 const p=facts.build(packet.calculationInput,2027);if(!eq(p,packet)||!/^[IE][SN][TF][JP]$/.test(p.person.mbti))return null;
 const blueprint=guide.preflight(p);
 if(!verify(p,blueprint).pass||!select(chapterGroups,blueprint,{mode:'adaptive-v1',readerQuestion:p.person.readerDecision,mbti:p.person.mbti}).plannedIds.includes(chapter))return null;
 const prompt={stage:'body',facts:p,requestedSections:[chapter],analysisGuidance:{...guide.forRequest([chapter],p.person.mbti),editorialBlueprint:blueprint},rules:{sectionGoals}};
 const compiled=writer.compile(prompt),strict=writer.schema(prompt,wire.schemaFor(prompt,schema)).properties.chapters.properties[chapter];
 const normal=compiled.task.chapters[chapter].topics,tasks=[];
 const source=compiled.source['person.mbti'];
 if(source?.type!==p.person.mbti)return null;
 for(const id of ids){
  const t=normal[id],f=fields(strict,id),proof=dimensions.build(p.person.mbti,id);
  if(!proof||t.mode!=='use-primary'||!eq(t.sourceOwnedMbtiDimension,proof)||t.sourceOwnedMbtiAppliedReader||
    !eq(proof.sourceRefs,['person.mbti'])||!eq(t.allowedSourceRefs,proof.sourceRefs)||
    !eq(f.basis.properties.refs.items.enum,proof.sourceRefs)||!eq(f.basis.properties.condition.enum,[proof.computedCondition])||
    ['actualBehaviorObserved','relativeAbilityVerified','sajuAgreementVerified','customerApproved'].some(k=>proof[k]!==false)||
    !source.preferences.some(pref=>pref.code===proof.selectedCode)||f.text.enum||f.label.enum||
    !strict.properties.paragraphs.properties[id].anyOf?.some(v=>v.type==='null'))return null;
  const task={version,chapter,topic:id,profileBinding:hash(p),proof,source,normalMode:t.mode,normalAllowedRefs:t.allowedSourceRefs,normalSchemaAllowedRefs:f.basis.properties.refs.items.enum,optional:true,sourceType:'직접 입력한 성격 유형',completedNormalSection:false,additionalPaidTopicCount:0};
  tasks.push({...task,taskBinding:hash(task)});
 }
 return {p,prompt,strict,tasks};
}
function build(packet){try{const c=context(packet);return c?{version,tasks:c.tasks,saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0}:null;}catch{return null;}}
const draft={
 energy:{title:'말하기 전에 생각을 정리하는 시간',paragraphs:['선택하신 ISFP에서 첫 글자 I는 혼자 생각을 정리하는 쪽을 더 편하게 여긴다는 뜻입니다.','갑자기 회의에서 의견을 물었을 때 바로 답하기보다 안건을 미리 받아 두면 생각할 시간이 생기겠지요. 반대로 여러 사람의 말을 듣고 나서야 쟁점이 분명해지는 상황도 있습니다. 중요한 이야기를 앞두고 어느 쪽이 더 편한지 살펴보세요.'],question:'중요한 이야기를 나누기 전에 미리 생각할 시간이 있으면 편한가요, 대화를 주고받으며 생각이 더 잘 정리되나요?',readerLimit:'말수가 적다거나 사람을 만나기 싫어한다는 뜻은 아닙니다. 실제 행동이나 대인 능력을 확인한 결과도 아닙니다.'},
 planning:{title:'계획을 세울 때 어디까지 정해 둘까',paragraphs:['ISFP의 마지막 글자는 상황에 따라 계획을 바꿀 여지를 남겨 두는 선호를 가리킵니다.','친구들과 여행 날짜를 정하는데 한 사람의 휴가 일정이 아직 나오지 않았다고 해 보죠. 숙소를 무턱대고 예약하기보다 언제까지 예약을 미룰 수 있는지 확인하고, 취소 가능한 숙소만 먼저 골라 두는 방법도 있습니다. 선택지를 남기되 다른 사람에게 결정이 필요한 시점은 알려 주는 것입니다.'],question:'아직 필요한 정보가 다 모이지 않았을 때 어떤 결정은 먼저 내리고 어떤 결정은 보류할지 구분해 보셨나요?',readerLimit:'이 선호만으로 약속을 잘 지키는지, 일을 미루는지, 실제 실행 성과가 어떤지는 알 수 없습니다.'}
};
function sampleContext(packet){const c=context(packet);return c&&eq(c.p,facts.build(input,2027))&&hash(c.p)===frozen.packet&&hash(build(packet))===frozen.tasks?c:null;}
function response(c){
 const props=c.strict.properties, paragraphs={agreement:null,difference:null,information:null,judgment:null,energy:null,planning:null};
 // Required comparison provision is transport scaffolding only: excluded
 // from supplemental native-reader candidates. No agreement asserted.
 paragraphs.agreement={label:'서로 다른 두 자료',text:'새로운 선택을 앞두고 ISFP라는 입력은 직접 확인한 사실과 사람에게 미치는 영향을 살피는 선호를 설명합니다. 태어난 달의 글자는 전통적으로 경쟁과 몫을 나누는 조건을 살핍니다. 같은 뜻인지, 실제로 어떻게 행동하는지는 이 자료로 판정하지 않습니다.',basis:{refs:['person.mbti','natal.month.stem'],interpretation:'입력한 유형의 선호와 전통적으로 읽는 경쟁과 나눔은 다른 자료의 뜻입니다.',condition:'새 일을 선택하는 가상 상황입니다.',limit:'실제로 어떻게 행동하는지, 두 풀이가 일치하는지 확인하지 않았습니다.'}};
 for(const id of ['information','judgment']){
  const f=fields(c.strict,id);
  paragraphs[id]={label:f.label.enum[0],text:f.text.enum[0],basis:{refs:['person.mbti'],...Object.fromEntries(['interpretation','condition','limit'].map(k=>[k,f.basis.properties[k].enum[0]]))}};
 }
 for(const t of c.tasks){
  const d=draft[t.topic];
  paragraphs[t.topic]={label:d.title,text:[...d.paragraphs,d.readerLimit].join(' '),basis:{refs:['person.mbti'],interpretation:t.proof.interpretedPreference,condition:t.proof.computedCondition,limit:t.proof.limit}};
 }
 return {chapters:{[chapter]:{title:props.title.enum[0],keyJudgment:props.keyJudgment.enum[0],mood:'reflective',paragraphs}}};
}
function sampleResponse(packet){try{const c=sampleContext(packet);const raw=c?response(c):null;return raw&&hash(raw)===frozen.response?raw:null;}catch{return null;}}
function compose(packet,raw){
 try{
  const c=sampleContext(packet);if(!c)return null;const expected=response(c);if(raw===undefined)raw=expected;
  if(hash(expected)!==frozen.response||!eq(raw,expected))return null;
  const decoded=decoder.decode(raw,c.prompt),section=decoded.sections?.find(s=>s.id===chapter);
  const p=expected.chapters[chapter].paragraphs;
  const included=Object.entries(p).filter(([,v])=>v);
  if(!section||decoded.sections.length!==1||!eq(section.bodyTopics,included.map(([id])=>id))||!eq(section.body,included.map(([,v])=>v.text))||!eq(section.bodyLabels,included.map(([,v])=>v.label)))return null;
  for(const t of c.tasks){const b=p[t.topic].basis,e=t.topic+': person.mbti / 해석: '+b.interpretation+' / 조건: '+b.condition+' / 한계: '+b.limit;if(section.evidence[section.bodyTopics.indexOf(t.topic)]!==e)return null;}
  return {id:chapter,kind:'v6-mbti-self-report-authored-candidate',profileBinding:hash(c.p),canonicalSection:structuredClone(section),lockedExisting:Object.fromEntries(['information','judgment'].map(id=>[id,{original:structuredClone(p[id]),proof:dimensions.build(c.p.person.mbti,id),decodedEvidence:section.evidence[section.bodyTopics.indexOf(id)]}])),topics:c.tasks.map(t=>({id:t.topic,...structuredClone(draft[t.topic]),sourceType:'직접 입력한 성격 유형',proof:t.proof,taskBinding:t.taskBinding,original:structuredClone(p[t.topic]),decodedEvidence:section.evidence[section.bodyTopics.indexOf(t.topic)],completedNormalSection:false})),editorialStatus:'independent-native-review-pass-with-limits',saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0};
 }catch{return null;}
}
module.exports={build,sampleResponse,compose};
