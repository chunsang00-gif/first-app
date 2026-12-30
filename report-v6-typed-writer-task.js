'use strict';
// Offline author-task union. Canonical source-owned locks are evidence, not new
// reader prose, normal completed sections, or authorization to sell.
const {isDeepStrictEqual:eq}=require('node:util');
const {createHash}=require('node:crypto');
const domain=require('./report-v6-domain-writer-task');
const locked=require('./report-v5-source-owned-catalog');
const mbti=require('./report-v6-mbti-authored');
const dimensions=require('./report-paid-mbti-dimension');
const version='v6-native-korean-typed-writer-v1';
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const key=t=>t.chapter+'.'+t.topic;
const flags={priorityAssessed:false,strengthAssessed:false,observedBehavior:false,realizedOutcome:false};
const proofKinds=new Set(['sourceOwnedMbtiDimension','sourceOwnedNatalDayClash','sourceOwnedAnnualDayContext','sourceOwnedAnnualReading','sourceOwnedDecadeCareer','sourceOwnedTeamworkHandover','sourceOwnedAnnualDecadeComparison']);
const mbtiMeaning={I:'혼자 생각을 정리하는 편안함',E:'대화하며 생각을 정리하는 편안함',S:'확인한 사실과 경험을 먼저 살피는 선호',N:'가능한 연결과 의미를 먼저 살피는 선호',T:'일관된 기준을 먼저 살피는 선호',F:'가치와 사람에게 미칠 영향을 먼저 살피는 선호',J:'계획을 정리하고 결정을 마무리하는 선호',P:'선택지와 조정할 여지를 남기는 선호'};
function mbtiNotes(p){
 if(!p||!Object.hasOwn(mbtiMeaning,p.selectedCode))return null;
 return {sources:[{position:'직접 선택한 성격 유형',meaning:'선택한 유형: '+p.inputType+' / '+p.selectedCode+'의 선호: '+mbtiMeaning[p.selectedCode]}],
 relationship:'본인이 선택한 유형의 일반적인 선호 설명이며 사주 계산에서 확인한 성향이 아닙니다.',...flags};
}
function lockedNotes(p,x){
 if(x.proofKind==='sourceOwnedMbtiDimension')return mbtiNotes(dimensions.build(p.person.mbti,x.topicId));
 const position={sourceOwnedNatalDayClash:'태어난 날과 시간',sourceOwnedAnnualDayContext:'태어난 날과 2027년',sourceOwnedAnnualReading:'태어난 때와 2027년',sourceOwnedDecadeCareer:'태어난 때와 2027년을 포함하는 기간',sourceOwnedTeamworkHandover:'태어난 해',sourceOwnedAnnualDecadeComparison:'태어난 날과 2027년 및 더 긴 기간'}[x.proofKind];
 if(!position)return null;
 // The exact interpretation field has already been compared against the
 // independent canonical proof and enum lock by extract. Do not copy text,
 // example, condition, or label into reader-visible notes.
 let meaning=x.interpretation;
 if(x.proofKind==='sourceOwnedAnnualDayContext'){
  const proof=require('./report-paid-annual-day-context').build(p);
  if(hash(proof)!==x.sourceProofSha256)return null;
  const animals=Object.fromEntries([...'子丑寅卯辰巳午未申酉戌亥'].map((b,i)=>[b,['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'][i]]));
  const positions={year:'해',month:'달',hour:'시간'};
  const repeats=Object.keys(positions).filter(pos=>{
   const rows=proof.otherDayRelations.filter(r=>r.origin==='natal'&&r.positions.length===2&&r.positions.includes('day')&&r.positions.includes(pos)&&r.branches[r.positions.indexOf('day')]===proof.dayBranch&&r.branches[r.positions.indexOf(pos)]===proof.yearBranch);
   return rows.length===proof.secondary.length&&proof.secondary.every(type=>rows.filter(r=>r.type===type).length===1);
  });
  meaning='태어난 날은 '+animals[proof.dayBranch]+', 2027년은 '+animals[proof.yearBranch]+' 글자입니다. 직접 맞서거나 짝을 이룬 배치는 아니며 관계표에 나타난 부수 분류 '+proof.secondary.length+'가지만 확인했습니다.'+(repeats.length?' 태어난 '+repeats.map(x=>positions[x]).join('·')+'에도 같은 분류가 이미 있습니다.':'');
 }
 if(x.proofKind==='sourceOwnedDecadeCareer'){
  const proof=require('./report-paid-career-decade-reading').candidate(p);
  if(hash(proof)!==x.sourceProofSha256)return null;
  meaning=proof.decadeStartLocal.slice(0,16)+'부터 '+proof.decadeEndLocalExclusive.slice(0,16)+' 직전까지의 기간과 태어난 때를 비교합니다. '+x.interpretation;
 }
 const safe=s=>typeof s==='string'&&!/[\p{Script=Han}]/u.test(s)&&!/(?:natal\.|fortune\.|facts\.|person\.mbti|\b(?:day|hour|month|year)\b)/.test(s);
 if(!safe(meaning)||!safe(x.limit))return null;
 return {sources:[{position,meaning}],relationship:x.limit,...flags};
}
function build(packet){
 try{
  const base=domain.build(packet);if(!base)return null;
  const p=packet;
  const tasks=[...base.tasks],overlapProvenance=[];
  const known=/^[IE][NS][TF][JP]$/.test(p.person?.mbti??'');
  if(known){
   const c=locked.extract(p),m=mbti.build(p);
   if(!c||!m||c.profileBinding!==base.profileBinding||!eq(c.selectedChapterIds,base.normalSelection.plannedIds))return null;
   for(const x of c.topics){
    if(!proofKinds.has(x.proofKind)||x.isolatedCanonicalTopic!==true||x.completedNormalSection!==false||hash(x.text)!==x.bodySha256||!Array.isArray(x.sourceRefs)||!x.sourceRefs.length)return null;
    const taskKey=x.chapterId+'.'+x.topicId,prior=tasks.find(t=>key(t)===taskKey);
    const provenance={proofKind:x.proofKind,sourceRefs:[...x.sourceRefs],bodySha256:x.bodySha256,sourceProofSha256:x.sourceProofSha256};
    if(prior){overlapProvenance.push({chapter:prior.chapter,topic:prior.topic,pairTaskBinding:prior.taskBinding,...provenance});continue;}
    const sourceNotes=lockedNotes(p,x);if(!sourceNotes)return null;
    const task={version,chapter:x.chapterId,topic:x.topicId,profileBinding:base.profileBinding,
     ...provenance,proofBinding:hash(provenance),sourceNotes,manuscriptSupport:'canonical-isolated-source-only',
     completedNormalSection:false,additionalPaidTopicCount:0};
    tasks.push({...task,taskBinding:hash(task)});
   }
   for(const t of m.tasks){
    if(t.profileBinding!==base.profileBinding||tasks.some(x=>key(x)===key(t))||!eq(t.proof.sourceRefs,['person.mbti']))return null;
    const sourceNotes=mbtiNotes(t.proof);if(!sourceNotes)return null;
    const task={version,chapter:t.chapter,topic:t.topic,profileBinding:base.profileBinding,
      proofKind:'sourceOwnedMbtiDimension',sourceRefs:['person.mbti'],bodySha256:null,
      sourceProofSha256:hash(t.proof),proofBinding:t.taskBinding,sourceNotes,
      manuscriptSupport:'self-reported-dimension-only',completedNormalSection:false,additionalPaidTopicCount:0};
    tasks.push({...task,taskBinding:hash(task)});
   }
  }
  const ids=new Set(tasks.map(key));
  if(ids.size!==tasks.length)return null;
  return {...base,version,tasks,omitted:base.omitted.filter(x=>!ids.has(key(x))),overlapProvenance,
   scope:'selected-pair-and-typed-source-only'};
 }catch{return null;}
}
function instructionFor(task){
 if(task?.version!=='v6-native-korean-typed-writer-v1')return domain.instructionFor(task);
 if(!task.sourceNotes||typeof task.taskBinding!=='string')return null;
 return '읽는 사람이 쉽게 이해할 한국어 원고를 작성해 주세요. 자료의 실제 행동과 능력, 결과를 확인한 것은 아닙니다. 사주 계산과 직접 선택한 성격 유형을 혼동하지 말고, 한계를 지키며 근거가 다른 사람에게 동일한 해석을 붙이지 마세요. 제목, 단락, 확인 질문, 한계를 작성하고 독립 검수를 기다립니다.\n풀이 근거: '+JSON.stringify(task.sourceNotes);
}
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
function candidateFor(task,authored){
 if(task?.version!==version)return domain.candidateFor(task,authored);
 if(!instructionFor(task)||!authored||typeof authored!=='object'||Array.isArray(authored)||!eq(Object.keys(authored).sort(),['paragraphs','question','readerLimit','title'])||!nonempty(authored.title)||!Array.isArray(authored.paragraphs)||!authored.paragraphs.length||!authored.paragraphs.every(nonempty)||!nonempty(authored.question)||!nonempty(authored.readerLimit))return null;
 const c={kind:'v6-writer-draft-candidate',version,task:structuredClone(task),authored:structuredClone(authored),
  editorialStatus:'awaiting-independent-semantic-language-review',completedNormalSection:false,saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0};
 return {...c,candidateBinding:hash(c)};
}
function validateCandidate(packet,candidate){
 try{
  const b=build(packet);if(!b||!candidate)return null;
  const task=b.tasks.find(x=>x.taskBinding===candidate.task?.taskBinding);
  if(!task||!eq(task,candidate.task))return null;
  const expected=candidateFor(task,candidate.authored);
  return eq(expected,candidate)?expected:null;
 }catch{return null;}
}
module.exports={build,instructionFor,candidateFor,validateCandidate};
