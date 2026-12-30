'use strict';
// Keyless editorial rehearsal only. A delivered, exact source-owned spending
// paragraph is required. Neither traditional symbolism nor generic comparison
// conditions decide a buyer's actual financial outcome.
const {isDeepStrictEqual:eq}=require('node:util');
const MARK='qaMoneySpendingSummaryPreview',VERSION='money-spending-summary-v2';
const save='적금을 유지하는 경우에는 실제 납입 일정에 맞춰 같은 비교 기간에 받을 세후 이자와, 만기 전에 해지해야 할 경우 실제 받을 금액을 확인하는 것이 기준입니다.';
const loan='대출을 상환하는 경우에는 실제 상환 일정에 맞춰 같은 비교 기간에 줄어드는 이자에서 중도상환 수수료 등 실제 비용을 뺀 금액을 살펴보는 것이 기준입니다.';
const compare='납입·상환 금액과 일정이 다르면 이자만으로 바로 비교할 수 없으므로, 두 선택에 실제로 들어가는 돈과 이후 남길 생활비·비상금도 함께 비교해야 합니다.';
const closingQuestion='비교에 필요한 실제 자료는 두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금입니다.';
function enabled(prompt){
 if(!prompt||!(MARK in Object(prompt)))return false;
 if(!Object.hasOwn(prompt,MARK)||prompt[MARK]!==VERSION||
    process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(?:RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL)(?:_|$)/.test(k))||
    prompt.stage!=='synthesis'||!Array.isArray(prompt.requestedSections)||prompt.requestedSections.length||
    prompt.includeFinal!==true||prompt.includeCover!==true||
    ['qaWorkstyleReaderPreview','qaMoneyEarningReaderPreview','qaCoreHourReaderPreview','qaMoneySpendingReaderPreview','qaPressureBuyerRoutePreview','qaNatalDepthPreview','qaAdditiveDepthPreview','qaOfflineEditorialResearchPreview'].some(k=>k in prompt)||
    ('paidCoreDepthV2' in prompt&&prompt.paidCoreDepthV2!==false)||
    !prompt.facts?.calculationInput||!require('./report-calculation-integrity').verify(prompt.facts).pass)
  throw Error('QA_MONEY_SPENDING_SUMMARY_SCOPE_UNVERIFIED');
 return true;
}
function build(prompt){
 if(!enabled(prompt))return null;
 const helper=require('./report-money-spending-reader-v2');
 const packet=prompt.facts,q=packet.person.readerDecision;
 if(![helper.Q1,helper.Q2].includes(q))throw Error('QA_SPENDING_SUMMARY_QUESTION_UNSUPPORTED');
 const completed=prompt.completedReport,s=completed?.sections;
 const related=require('./report-paid-reader-question-domain').locateDelivered(completed)?.related;
 if(completed?.meta?.readerDecision!==q||!eq(completed.meta.chart,packet.chart)||
    !eq(completed.meta.profileBalance,packet.profileBalance)||completed.meta.targetYear!==packet.targetYear.year||
    completed.meta.characterGender!==(packet.person.gender||'male')||completed.meta.mbti!==(packet.person.mbti||'모름')||
    completed.meta.name!==(packet.person.name||'')||!Array.isArray(s)||s.length<3||
    new Set(s.map(x=>x?.id)).size!==s.length||related?.chapterId!=='money'||related.topicId!=='spending')
  throw Error('QA_SPENDING_SUMMARY_PRIOR_NOT_DELIVERED');
 // Independently rebuild the canonical body task from the actual packet,
 // not an incoming proof object or the supplied prior prose.
 const G=require('./report-analysis-guidance');
 const plan=G.preflight(packet);
 const prior=require('./report-generation-request').compile({stage:'body',facts:packet,
  requestedSections:['money'],analysisGuidance:{editorialBlueprint:{money:plan.money}}});
 const topic=prior.task.chapters.money.topics.spending;
 const proof=helper.build(packet,topic,prior.source);
 if(!proof)throw Error('QA_SPENDING_SUMMARY_SOURCE_UNSUPPORTED');
 if(prompt.factBindings!==undefined&&(!Array.isArray(prompt.factBindings)||
    proof.sourceRefs.some(ref=>!eq(prompt.factBindings.filter(row=>row?.id===ref),[prior.source[ref]]))))
  throw Error('QA_SPENDING_SUMMARY_SOURCE_LEDGER_DRIFT');
 const money=s[related.chapterIndex],i=related.topicIndex;
 const expected='spending: '+proof.sourceRefs.map(ref=>{const row=prior.source[ref];return ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 if(!eq(money.body[i],proof.text)||money.bodyLabels?.[i]!==proof.label||
    !eq(money.evidence?.filter(e=>typeof e==='string'&&e.startsWith('spending: ')),[expected])||
    !eq(require('./report-source-ledger').usedPaths(money,'spending'),proof.sourceRefs))
  throw Error('QA_SPENDING_SUMMARY_PRIOR_DRIFT');
 return {kind:'verified-money-spending-summary-v2',question:q,sourceRefs:[...proof.sourceRefs],
  body:[(q===helper.Q1?save+' '+loan:loan+' '+save)+' '+compare],closingQuestion,
  candidateOnly:true,additionalPaidTopic:false,saleApproved:false};
}
module.exports={enabled,build,MARK,VERSION};
