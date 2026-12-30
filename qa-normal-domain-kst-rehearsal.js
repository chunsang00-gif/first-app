'use strict';
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract'),decoder=require('./report-response-decoder');
const original=require('./qa-authored-money-full-rehearsal'),{compile,response}=require('./qa-normal-spending-summary-rehearsal'),{Q1,Q2}=require('./report-money-spending-reader-v2');
const domain=require('./report-native-domain-readers'),summary=require('./report-paid-native-buyer-synthesis');
async function run(reverse=false,kst=false,baseline=false,resume=[]){
 assert.equal(process.env.NODE_ENV,'test');
 assert(!Object.keys(process.env).some(k=>/^(?:RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL)(?:_|$)/.test(k)));
 const input={...original.INPUT,...(kst?{birthCountry:'KR',birthCity:'서울'}:{}),readerDecision:reverse?Q2:Q1};
 const requests=[],checkpoints=[];
 const oldFetch=global.fetch,oldDomain=domain.qualify,oldSummary=summary.qualify;
 let network=0;global.fetch=()=>{network++;throw Error('UNEXPECTED_NETWORK')};
 // Isolate precisely the prior ordinary writer, not public flags or transport.
 if(baseline&&!kst)domain.qualify=()=>false;
 if(baseline&&kst)summary.qualify=()=>false;
 try{
  const result=await generate(input,async actual=>{
   assert.deepEqual(Reflect.ownKeys(actual).filter(k=>typeof k==='string'&&/^qa.*Preview$/.test(k)),[]);
   const q=structuredClone(actual),{p,s}=compile(q),raw=response(p,s);
   for(const [id,spec] of Object.entries(domain.specs)){
    const proof=p.task?.chapters?.[id]?.topics?.[spec.topic]?.[spec.key];
    if(proof){const v=raw.chapters[id].paragraphs[spec.topic];assert(v);v.basis.refs=[...proof.sourceRefs];}
   }
   const decoded=decoder.decode(raw,q);
   requests.push({q,p,s,raw,decoded:structuredClone(decoded)});
   return decoded;
  },()=>{},b=>checkpoints.push(structuredClone(b)),resume,{paidWholeNatalContext:true,enforceBuyerRoute:true});
  return {result,requests,checkpoints,input,network};
 }finally{domain.qualify=oldDomain;summary.qualify=oldSummary;global.fetch=oldFetch;}
}
// Separate exact old-vs-current career header proof for the !KST domain
// comparison only. The native candidate is derived from captured ordinary
// requests; no product behavior or old provider input is altered.
function careerHeaderDelta(old,now){
 const batch=x=>x.requests.find(r=>r.q.requestedSections.includes('career')),before=batch(old),after=batch(now);
 const chapter=x=>x.p.task.chapters.career;
 assert(before&&after);assert.equal(chapter(before).sourceOwnedNativeChapterHeader,undefined);
 const prior=require('./report-paid-career-decade-reading').canonicalCareerChapterHeader(before.q.facts,chapter(before));
 const h=require('./report-native-career-header'),current=h.build(after.q,chapter(after),after.p.source);
 assert(current);assert.deepEqual(current,chapter(after).sourceOwnedNativeChapterHeader);assert.deepEqual(current.priorHeader,prior);
 assert.equal(current.roleKey,'정인|상관');assert.deepEqual(current.sourceRefs,['natal.hour.hidden.癸','natal.year.hidden.丁']);
 assert.equal(current.additionalPaidTopic,false);assert.equal(current.observedWorkOutcome,false);assert.equal(current.careerOutcomePredicted,false);
 const oldLiteral={title:'기존 지침과 새 작업 방법',keyJudgment:'가령 새 작업을 검토한다면, ‘기존 지침이나 조언을 어떤 근거로 배워 적용하는지’와 ‘기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지’는 구별해서 살펴볼 질문입니다.'};
 const newLiteral={title:'새 방법을 제안하기 전에',keyJudgment:'기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.'};
 assert.deepEqual(prior,oldLiteral);assert.deepEqual(h.effective(after.q,chapter(after),after.p.source),newLiteral);
 for(const [run,request,literal] of [[old,before,oldLiteral],[now,after,newLiteral]]){
  const section=run.result.report.sections.find(x=>x.id==='career'),cp=run.checkpoints.flatMap(x=>x.sections).find(x=>x.id==='career');
  const schema=request.s.properties.chapters.properties.career.properties;
  for(const k of ['title','keyJudgment']){
   assert.equal(section[k],literal[k]);assert.equal(cp[k],literal[k]);assert.equal(request.raw.chapters.career[k],literal[k]);assert.deepEqual(schema[k].enum,[literal[k]]);
  }
 }
 h.assertSection(after.q,after.p,now.result.report.sections);
 return {prior:oldLiteral,current:newLiteral};
}
// Independent literal witness for the exact newly condensed Q1/Q2 reader
// summary. The old earning proof/intro remains archived; only the visible
// body and closing text change when current source-owned rows qualify.
function assertCurrentMoneySummary(run,reverse){
 const synth=run.requests.find(x=>x.q.stage==='synthesis'),proof=synth.p.task.sourceOwnedBuyerSynthesis,report=run.result.report;
 assert.equal(synth.q.paidNativeBuyerSynthesis,true);assert.deepEqual(summary.build(synth.q),proof);
 const earning=proof.earningRecap;
 assert.deepEqual(earning.earningSourceRefs,['natal.year.hidden.丁','natal.year.hidden.戊']);assert.equal(earning.roles,'상관/편재');
 assert.equal(earning.intro,'앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다.');
 assert.equal(earning.actualPlanObserved,false);assert.equal(earning.additionalPaidTopic,false);assert.equal(earning.saleApproved,false);
 assert.deepEqual(require('./report-source-ledger').usedPaths(report.sections.find(s=>s.id==='money'),'earning'),earning.earningSourceRefs);
 const lead='새 거래를 준비하고 계신다면, 첫 거래에 필요한 자금과 재료비를 따로 고려할 필요가 있습니다.',save='적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요.',loan='대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요.',compare='내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다.';
 const body=[lead+' '+(reverse?loan+' '+save:save+' '+loan)+' '+compare],closingQuestion='실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.';
 assert.deepEqual(proof.body,body);assert.equal(proof.closingQuestion,closingQuestion);
 assert.deepEqual(synth.raw.finalJudgment.body,body);assert.equal(synth.raw.finalJudgment.closingQuestion,closingQuestion);
 assert.deepEqual(synth.s.properties.finalJudgment.properties.body.enum,[body]);assert.deepEqual(synth.s.properties.finalJudgment.properties.closingQuestion.enum,[closingQuestion]);
 assert.deepEqual(report.finalJudgment.body,body);assert.equal(report.finalJudgment.closingQuestion,closingQuestion);
 return {body,closingQuestion};
}
module.exports={run,careerHeaderDelta,assertCurrentMoneySummary};
