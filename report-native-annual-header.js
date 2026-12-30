'use strict';
// Exact source-owned annual chapter headers for NEW native ordinary requests.
// Never replace the old canonical body proof, label, scene, basis, optional
// annual table/group header, or unmarked historical request.
const eq=require('node:util').isDeepStrictEqual;
const general=require('./report-native-annual-reader'),domain=require('./report-native-annual-domain-reader'),old=require('./report-paid-annual-reading');
const MARK='sourceOwnedNativeAnnualHeader',GEN='year_2027',MONEY='year_2027_money',CAREER='year_2027_career';
const generalCopy=Object.freeze({
 식신:{title:'2027년 준비한 일을 마치는 조건',keyJudgment:'준비한 일을 실제 결과로 마치는 방법을 살펴봅니다.'},
 편관:{title:'2027년 뜻밖의 부탁을 맡는 조건',keyJudgment:'이미 맡은 일과 갑자기 추가된 부탁을 따로 생각해 봅니다.'}
});
const domainCopy=Object.freeze({
 [MONEY]:Object.freeze({
  '정재|편재':'매달 나갈 돈을 남기는 문제와 필요한 돈을 밖에서 마련하는 문제는 별개입니다.',
  '편재|정재':'필요한 돈을 마련했다고 매달 드는 비용까지 감당할 수 있는 것은 아닙니다.',
  '식신|상관':'완성할 결과를 정했더라도 기존 방법을 바꿀 수 있는지는 따로 살펴야 합니다.',
  '상관|식신':'방법을 바꿔 보자는 제안만으로 실제 결과물을 완성한 것은 아닙니다.'
 }),
 [CAREER]:Object.freeze({
  '정인|편인':'설명을 충분히 들었다고 낯선 자료의 의미까지 스스로 이해한 것은 아닙니다.',
  '편인|정인':'낯선 자료를 혼자 읽는 일과 필요한 도움을 어디서 받을지 살피는 일은 별개입니다.',
  '정관|편관':'평소 맡은 일과 갑자기 들어온 부탁은 처리할 때 살필 내용이 다릅니다.',
  '편관|정관':'뜻밖의 요청을 처리하는 일과 이미 맡은 업무의 절차를 지키는 일은 별개입니다.'
 })
});
function priorHeader(chapter,id){
 const topics=chapter?.topics;
 const fixed=id===GEN?require('./report-paid-annual-day-context').canonicalHeader(topics):
  id===MONEY?old.canonicalMoneyReader(topics?.change?.sourceOwnedAnnualReading):
  id===CAREER?old.canonicalCareerReader(topics?.change?.sourceOwnedAnnualReading):null;
 return fixed?{title:fixed.title,keyJudgment:fixed.keyJudgment}:null;
}
function build(prompt,chapter,source,id){
 if(![GEN,MONEY,CAREER].includes(id)||!prompt?.requestedSections?.includes(id))return null;
 const isGeneral=id===GEN,flag=isGeneral?'paidNativeAnnualChangeReader':'paidNativeAnnualDomainReader';
 if(!(flag in prompt))return null;
 const helper=isGeneral?general:domain;
 if(!helper.enabled(prompt))throw Error('NATIVE_ANNUAL_HEADER_SCOPE_UNVERIFIED');
 if(!chapter||chapter.anchor!=='change')return null;
 const task=chapter.topics?.change,oldHeader=priorHeader(chapter,id);
 const key=isGeneral?'sourceOwnedNativeAnnualChangeReader':'sourceOwnedNativeAnnualDomainReader';
 const proof=helper.build(prompt.facts,task,source,id);
 if(!proof||!eq(proof,task?.[key]))throw Error('NATIVE_ANNUAL_HEADER_SOURCE_DRIFT');
 let roleKey,header;
 if(isGeneral){
  // Keep the exact optional general annual impact, triad and root header.
  // The reviewed general variants have no direct day-table meaning, no
  // optional group/root anchor and no competing canonical header.
  if(oldHeader||chapter.topics.impact?.sourceOwnedAnnualDayContext?.mode!=='no-direct-day-table'||
     chapter.topics.new_triad?.sourceOwnedAnnualTriad||chapter.topics.root_contrast?.sourceOwnedAnnualRootContrast)return null;
  if(proof.kind!=='verified-native-annual-change-reader-v1'||!eq(proof.sourceRefs,['facts.annualTenGods']))throw Error('NATIVE_ANNUAL_HEADER_GENERAL_PROOF_DRIFT');
  roleKey=proof.annualGod;header=generalCopy[roleKey];if(!header)return null;
  const priorProof=require('./report-annual-change-reader-v2').build(prompt.facts,task,source);
  if(require('./report-native-annual-overview-context').copyFor(priorProof)){
   header={title:roleKey==='식신'?'2027년에 다시 나온 주제: 일의 마무리':'2027년에 다시 나온 주제: 뜻밖의 부탁',
    keyJudgment:'태어난 때의 풀이에도 같은 의미가 나옵니다.'};
  }
 }else{
  if(proof.kind!=='verified-native-annual-domain-reader-v1'||proof.chapter!==id||!oldHeader||!eq(oldHeader,{title:proof.title,keyJudgment:proof.keyJudgment}))
   throw Error('NATIVE_ANNUAL_HEADER_PRIOR_DOMAIN_DRIFT');
  const reading=task.sourceOwnedAnnualReading;
  roleKey=reading.natalSource.tenGod+'|'+reading.annualSource.tenGod;
  const keyJudgment=domainCopy[id][roleKey];if(!keyJudgment)throw Error('NATIVE_ANNUAL_HEADER_ROLE_DRIFT');
  header={title:oldHeader.title,keyJudgment};
 }
 return Object.freeze({kind:'verified-native-annual-header-v1',chapter:id,anchor:'change',roleKey,
  sourceRefs:Object.freeze([...proof.sourceRefs]),priorHeader:oldHeader,title:header.title,keyJudgment:header.keyJudgment,
  additionalPaidTopic:false,actualOutcomeObserved:false,predictedOutcome:false});
}
function effective(prompt,chapter,source,id){
 const fresh=build(prompt,chapter,source,id),sent=chapter?.[MARK]??null;
 if(!eq(fresh,sent))throw Error('NATIVE_ANNUAL_HEADER_PROOF_DRIFT');
 return fresh?{title:fresh.title,keyJudgment:fresh.keyJudgment}:priorHeader(chapter,id);
}
function assertSection(prompt,compiled,sections,id){
 const chapter=compiled.task?.chapters?.[id],fresh=build(prompt,chapter,compiled.source,id);
 const header=effective(prompt,chapter,compiled.source,id);if(!fresh)return;
 const section=sections.find(row=>row.id===id);
 if(!section||!section.bodyTopics?.includes(fresh.anchor)||section.title!==header.title||section.keyJudgment!==header.keyJudgment)
  throw Error('NATIVE_ANNUAL_HEADER_CHECKPOINT_DRIFT:'+id);
}
module.exports={build,effective,priorHeader,assertSection};
