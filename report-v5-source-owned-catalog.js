'use strict';
// Editorial extraction of *isolated* existing source-owned provider enum
// locks. No model call, production writer change, delivery or sale approval.
const {isDeepStrictEqual:eq}=require('node:util');
const {createHash}=require('node:crypto');
const facts=require('./report-facts-node');
const guide=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const schema=require('./report-schema.json');
const {select}=require('./report-chapter-selection');
const {chapterGroups}=require('./report-paid-batch-plan');
const {sectionGoals}=require('./report-prompt');
const {verify}=require('./report-interpretation-invariants');
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const one=x=>Array.isArray(x?.enum)&&x.enum.length===1&&typeof x.enum[0]==='string'&&x.enum[0].length?x.enum[0]:null;
const mbti=require('./report-paid-mbti-information-judgment-reader');
const day=require('./report-paid-annual-day-context');
const annual=require('./report-paid-annual-reading');
const clash=require('./report-paid-natal-day-clash');
const decade=require('./report-paid-career-decade-reading');
const teamwork=require('./report-paid-career-teamwork-reader');
// Scoped handlers only. The normal compiler/schema independently verify
// proof consistency; additionally re-run the exact source-owned reader and
// compare every locked field, so an enum by itself cannot create a topic.
function typed(id,topic,t,p,source){
 let proof,refs,fixed,kind;
 if(id==='mbti_contradiction'&&['information','judgment'].includes(topic)&&t.sourceOwnedMbtiDimension){
  kind='sourceOwnedMbtiDimension';proof=t[kind];refs=proof.sourceRefs;
  if(!eq(proof,require('./report-paid-mbti-dimension').build(p.person.mbti,topic)))return null;
  const reader=mbti.build(p,t,source,topic);
  if(!reader||!eq(mbti.marker(reader),t.sourceOwnedMbtiAppliedReader??null))return null;
  fixed={...reader,condition:proof.computedCondition};
 }else if(id==='relationship'&&topic==='conflict'&&t.sourceOwnedNatalDayClash){
  kind='sourceOwnedNatalDayClash';proof=t[kind];refs=[proof.sourceRef];fixed=clash.canonicalReader(p,proof);
 }else if(id==='year_2027'&&topic==='impact'&&t.sourceOwnedAnnualDayContext?.mode==='secondary-table-only'){
  kind='sourceOwnedAnnualDayContext';proof=t[kind];refs=[proof.sourceRef];
  if(!eq(proof,day.build(p)))return null;
  fixed=day.canonicalReader(proof);
 }else if(['year_2027_money','year_2027_career'].includes(id)&&topic==='change'&&t.sourceOwnedAnnualReading){
  kind='sourceOwnedAnnualReading';proof=t[kind];refs=proof.sourceRefs;
  if(id==='year_2027_money'){
   if(!eq(proof,annual.verifiedMoneyReading(p)))return null;
   fixed=annual.canonicalMoneyReader(proof);
  }else{
   if(!eq(proof,annual.verifiedCareerReading(p)))return null;
   fixed=annual.canonicalCareerReader(proof);
  }
 }else if(id==='career'&&topic==='change'&&t.sourceOwnedDecadeCareer?.selectionPolicy==='kst-civil-sect1-full-ipchun-v1'){
  kind='sourceOwnedDecadeCareer';proof=t[kind];refs=proof.sourceRefs;
  if(!eq(proof,decade.candidate(p)))return null;
  const reader=decade.canonicalCareerReader(proof);if(!reader)return null;
  fixed={...reader,condition:proof.computedCondition};
 }else if(id==='career'&&topic==='teamwork'&&t.sourceOwnedTeamworkHandover){
  kind='sourceOwnedTeamworkHandover';proof=t[kind];refs=proof.sourceRefs;
  fixed=teamwork.build(p,t,source);if(!eq(proof,fixed))return null;
 }else if(id==='year_2027_relationship'&&topic==='change'&&t.sourceOwnedAnnualDecadeComparison&&t.sourceOwnedAnnualRelationship){
  kind='sourceOwnedAnnualDecadeComparison';proof=t[kind];refs=proof.sourceRefs;
  if(!eq(proof,require('./report-paid-annual-decade-day-context').candidate(p)))return null;
  fixed=annual.canonicalRelationshipReader(t.sourceOwnedAnnualRelationship,proof);
 }else return null;
 if(!fixed||!Array.isArray(refs)||!refs.length||new Set(refs).size!==refs.length||!refs.every(r=>typeof r==='string'&&Object.hasOwn(source,r)))return null;
 return {proofKind:kind,refs,fixed,proof};
}
function extract(packet){
 try{
  if(!packet||packet.status!=='ready'||packet.calculationInput?.birthCountry!=='KR'||packet.calculationInput.unknownBirthTime!==false||
   packet.calculationPolicy?.solarTermClock!=='Asia/Seoul'||packet.targetYear?.year!==2027||
   !/^[IE][NS][TF][JP]$/.test(packet.person?.mbti))return null;
  const p=facts.build(packet.calculationInput,2027);
  if(!eq(p,packet))return null;
  const blueprint=guide.preflight(p);if(!verify(p,blueprint).pass)return null;
  const selected=select(chapterGroups,blueprint,{mode:'adaptive-v1',readerQuestion:p.person.readerDecision,mbti:p.person.mbti});
  const ids=selected.plannedIds;
  if(!ids.length)return null;
  const prompt={stage:'body',facts:p,requestedSections:ids,analysisGuidance:{...guide.forRequest(ids,p.person.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,blueprint[id]]))},rules:{sectionGoals}};
  const compiled=writer.compile(prompt),strict=writer.schema(prompt,wire.schemaFor(prompt,schema)),out=[];
  for(const id of ids){
   const ch=compiled.task.chapters[id],fields=strict.properties.chapters.properties[id].properties.paragraphs.properties;
   for(const [topic,t] of Object.entries(ch.topics)){
    if(t.mode==='state-limits')continue;
    const field=fields[topic],q=field?.properties??field?.anyOf?.find(x=>x.type==='object')?.properties;
    if(!q)continue;
    const lock={label:one(q.label),text:one(q.text),interpretation:one(q.basis?.properties?.interpretation),condition:one(q.basis?.properties?.condition),limit:one(q.basis?.properties?.limit)};
    if(Object.values(lock).some(v=>v===null))continue;
    const item=typed(id,topic,t,p,compiled.source);if(!item)continue;
    if(Object.keys(lock).some(k=>lock[k]!==item.fixed[k]))throw Error('V5_LOCK_SOURCE_READER_DRIFT');
    const schemaRefs=q.basis.properties.refs.items.enum;
    if(!item.refs.every(r=>schemaRefs.includes(r)))throw Error('V5_LOCK_REF_DRIFT');
    out.push({chapterId:id,topicId:topic,...lock,sourceRefs:[...item.refs],proofKind:item.proofKind,bodySha256:hash(lock.text),sourceProofSha256:hash(item.proof),isolatedCanonicalTopic:true,completedNormalSection:false});
   }
  }
  return {kind:'v5-source-owned-isolated-catalog',profileBinding:hash(p),topics:out,selectedChapterIds:ids,omittedChapters:selected.omitted,saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0};
 }catch{return null;}
}
module.exports={extract};
