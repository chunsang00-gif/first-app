'use strict';
// Ordinary new-report source-owned synthesis. Never a rewrite of a stored
// report or evidence of actual returns/customer behavior. Exact delivered
// native savings/loan body is prerequisite; unsupported scope stays unchanged.
const {isDeepStrictEqual:eq}=require('node:util');
const MARK='paidNativeBuyerSynthesis';
const helper=require('./report-money-spending-reader-v2');
const native=require('./report-native-buyer-spending');
const save='적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요.';
const loan='대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다.';
const compare='납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다.';
function fail(code){throw Error('PAID_NATIVE_BUYER_SYNTHESIS_'+code);}
function validateScope(prompt){
 if(!prompt||Object.getPrototypeOf(prompt)!==Object.prototype&&Object.getPrototypeOf(prompt)!==null||
    prompt.stage!=='synthesis'||!Array.isArray(prompt.requestedSections)||prompt.requestedSections.length||
    prompt.includeCover!==true||prompt.includeFinal!==true||
    ['paidNativeBuyerSpending','paidNativeMbtiDimensions'].some(k=>k in prompt)||
    Reflect.ownKeys(prompt).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))||
    ('paidCoreDepthV2' in prompt&&prompt.paidCoreDepthV2!==false))fail('SCOPE_MISMATCH');
}
function scope(prompt){
 if(!prompt||!(MARK in Object(prompt)))return false;
 if(!Object.hasOwn(prompt,MARK)||prompt[MARK]!==true)fail('SCOPE_MISMATCH');
 validateScope(prompt);
 return true;
}
function canonical(prompt){
 validateScope(prompt);
 const packet=prompt.facts,question=packet?.person?.readerDecision;
 if(![helper.Q1,helper.Q2].includes(question))return require('./report-native-work-stress-synthesis').build(prompt);
 if(!packet?.calculationInput||!require('./report-calculation-integrity').verify(packet).pass)fail('PACKET');
 // Reuse existing verified KST headings, not a new interpretation.
 const kstHeadlines=require('./report-kst-synthesis-headlines').canonicalHeadlines(prompt);
 const completed=prompt.completedReport,meta=completed?.meta,s=completed?.sections;
 if(!meta||!eq(meta.chart,packet.chart)||!eq(meta.profileBalance,packet.profileBalance)||
    meta.readerDecision!==question||meta.mbti!==(packet.person.mbti||'모름')||
    meta.characterGender!==(packet.person.gender||'male')||meta.name!==(packet.person.name||'')||
    meta.targetYear!==packet.targetYear.year||!Array.isArray(s)||s.length<3||
    new Set(s.map(x=>x?.id)).size!==s.length)fail('META');
 // Recompile canonical existing body task from original calculation facts,
 // not an incoming proof or any customer's archived text.
 const plan=require('./report-analysis-guidance').preflight(packet);
 const prior=require('./report-generation-request').compile({stage:'body',facts:packet,
  requestedSections:['money'],analysisGuidance:{editorialBlueprint:{money:plan.money}}});
 const topic=prior?.task?.chapters?.money?.topics?.spending;
 if(!topic)return null;
 let proof=native.build(packet,topic,prior.source);
 if(!proof)return null;
 if(proof.kind!=='verified-native-buyer-spending-v1'||proof.question!==question||proof.observedCustomerChoice!==false||proof.financialOutcomeVerified!==false||
    proof.traditionalPriorityAssessed!==false||proof.independentPaidValueApproved!==false)fail('PROOF');
 if(prompt.factBindings!==undefined&&(!Array.isArray(prompt.factBindings)||
    proof.sourceRefs.some(ref=>!eq(prompt.factBindings.filter(row=>row?.id===ref),[prior.source[ref]]))))fail('LEDGER');
 const related=require('./report-paid-reader-question-domain').locateDelivered(completed)?.related;
 if(related?.chapterId!=='money'||related.topicId!=='spending')fail('ROUTE');
 const money=s[related.chapterIndex],i=related.topicIndex,currentSpending=money?.body?.[i]===proof.text;
 if(!currentSpending){const historical=native.buildPrior(packet,topic,prior.source);if(historical?.text===money?.body?.[i]&&eq({...historical,text:proof.text},proof))proof=historical;}
 if(money?.id!=='money'||money.bodyTopics[i]!=='spending'||money.bodyTopics.filter(t=>t==='spending').length!==1||
    money.body[i]!==proof.text||money.bodyLabels?.[i]!==proof.label)fail('EXACT_ROW');
 if(!eq(require('./report-source-ledger').usedPaths(money,'spending'),proof.sourceRefs))fail('REFS');
 const evidence='spending: '+proof.sourceRefs.map(ref=>{const row=prior.source[ref];if(!row)fail('LEDGER');
  return ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 if(!eq(money.evidence?.filter(e=>typeof e==='string'&&e.startsWith('spending: ')),[evidence]))fail('BASIS');
 const candidate={kind:'source-owned-native-buyer-synthesis-v1',question,sourceRefs:[...proof.sourceRefs],
   ...(kstHeadlines?{kstHeadlines}:{}),
  coverHeadline:kstHeadlines?.coverHeadline??(question===helper.Q1?'적금을 유지할까, 대출을 먼저 갚을까':'대출을 먼저 갚을까, 적금을 유지할까'),
  coverDescription:'직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.',
  finalHeadline:kstHeadlines?.finalHeadline??'이자 차이와 생활비를 함께 봐야 합니다',
  body:[(question===helper.Q1?save+' '+loan:loan+' '+save)+' '+compare],
  closingQuestion:'두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.',
  additionalPaidTopic:false,independentPaidValueApproved:false,observedCustomerChoice:false,financialOutcomeVerified:false,saleApproved:false};
 const recap=require('./report-native-buyer-recap').qualify(prompt,candidate);
 const earningRecap=require('./report-native-buyer-earning-recap').qualify(prompt,candidate);
 // Current source-owned spending and exact already-delivered earning proof
 // allow a shorter recap. Historical native body keeps its exact old summary.
 const leads={
  '식신/정재':'결과물을 만들어 대가를 받는 일을 하고 계신다면, 다음 작업에 들 교통비나 소모품 비용도 남겨 둘 돈에 포함해 생각할 수 있습니다.',
  '상관/편재':'새 거래를 준비하고 계신다면, 첫 거래에 필요한 자금과 재료비를 따로 고려할 필요가 있습니다.'
 };
 const lead=currentSpending&&earningRecap?leads[earningRecap.roles]:null;
 const shortSave='적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요.';
 const shortLoan='대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요.';
 const shortCompare='내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다.';
 return {...candidate,...(recap?{recap}:{}),...(earningRecap?{earningRecap,body:[lead?lead+' '+(question===helper.Q1?shortSave+' '+shortLoan:shortLoan+' '+shortSave)+' '+shortCompare:earningRecap.intro+' '+candidate.body[0]]}:{}) ,
  ...(lead?{closingQuestion:'실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.'}:{})};
}
function qualify(prompt){
 if(prompt&&MARK in Object(prompt))return false;
 try{return Boolean(canonical(prompt));}catch{return false;}
}
function build(prompt){
 if(!scope(prompt))return null;
 const result=canonical(prompt);
 if(prompt.facts?.person?.decisionContext&&require('./report-buyer-work-skill-scope').supportsDecision(prompt.facts.person.readerDecision)&&!result)fail('CONTEXTUAL_PROOF_MISSING');
 return result;
}
function bindSchema(schema,candidate){
 const c=schema.properties?.cover?.properties,f=schema.properties?.finalJudgment?.properties;
 if(!c?.headline||!c.description||!f?.headline||!f.body||!f.closingQuestion)fail('SCHEMA_MISSING');
 if(candidate.kstHeadlines){
  if(!eq(c.headline.enum,[candidate.kstHeadlines.coverHeadline])||
     !eq(f.headline.enum,[candidate.kstHeadlines.finalHeadline])||
     candidate.coverHeadline!==candidate.kstHeadlines.coverHeadline||
     candidate.finalHeadline!==candidate.kstHeadlines.finalHeadline)fail('KST_HEADLINE_DRIFT');
 }else{
  c.headline.enum=[candidate.coverHeadline];f.headline.enum=[candidate.finalHeadline];
 }
 c.description.enum=[candidate.coverDescription];f.body.enum=[candidate.body];
 f.closingQuestion.enum=[candidate.closingQuestion];
 const recap=candidate.recap??(candidate.kind==='source-owned-native-work-stress-synthesis-v1'?candidate:null);
 if(recap){
  if(!f.strengths||!f.watchouts)fail('RECAP_SCHEMA_MISSING');
  f.strengths.enum=[recap.strengths];f.watchouts.enum=[recap.watchouts];
 }
 if((candidate.contextualWorkSummary===true||candidate.reverseGenericWorkSummary===true)){
  if(!f.routines||!f.afterClosingText)fail('CONTEXTUAL_SCHEMA_MISSING');
  f.routines.enum=[candidate.routines];f.afterClosingText.enum=[candidate.afterClosingText];
 }
}
function schemaMatches(schema,candidate){
 const c=schema.properties?.cover?.properties,f=schema.properties?.finalJudgment?.properties;
 const recap=candidate.recap??(candidate.kind==='source-owned-native-work-stress-synthesis-v1'?candidate:null);
 return eq(c?.headline?.enum,[candidate.coverHeadline])&&eq(c?.description?.enum,[candidate.coverDescription])&&
  eq(f?.headline?.enum,[candidate.finalHeadline])&&eq(f?.body?.enum,[candidate.body])&&eq(f?.closingQuestion?.enum,[candidate.closingQuestion])&&
  (recap?(eq(f?.strengths?.enum,[recap.strengths])&&eq(f?.watchouts?.enum,[recap.watchouts])):
   f?.strengths?.enum===undefined&&f?.watchouts?.enum===undefined)&&
  ((candidate.contextualWorkSummary!==true&&candidate.reverseGenericWorkSummary!==true)||(eq(f?.routines?.enum,[candidate.routines])&&eq(f?.afterClosingText?.enum,[candidate.afterClosingText])));
}
function assertResponse(value,candidate){
 if(value?.cover?.headline!==candidate.coverHeadline||value?.cover?.description!==candidate.coverDescription||
    value?.finalJudgment?.headline!==candidate.finalHeadline||!eq(value?.finalJudgment?.body,candidate.body)||
    value?.finalJudgment?.closingQuestion!==candidate.closingQuestion)fail('RESPONSE_DRIFT');
 const recap=candidate.recap??(candidate.kind==='source-owned-native-work-stress-synthesis-v1'?candidate:null);
 if(recap&&(!eq(value?.finalJudgment?.strengths,recap.strengths)||!eq(value?.finalJudgment?.watchouts,recap.watchouts)))fail('RECAP_RESPONSE_DRIFT');
 if((candidate.contextualWorkSummary===true||candidate.reverseGenericWorkSummary===true)&&(!eq(value?.finalJudgment?.routines,candidate.routines)||value?.finalJudgment?.afterClosingText!==candidate.afterClosingText))fail('CONTEXTUAL_RESPONSE_DRIFT');
}
module.exports={MARK,qualify,build,scope,bindSchema,schemaMatches,assertResponse};
