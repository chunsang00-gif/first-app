'use strict';
// Existing summary, never a new paid topic. A buyer-specific choice can
// recap a verified earning interpretation only if that exact paragraph
// was actually delivered in the same report. Do not infer real finances.
const eq=require('node:util').isDeepStrictEqual;
const W=require('./report-generation-request'),G=require('./report-analysis-guidance'),D=require('./report-native-domain-readers'),L=require('./report-source-ledger');
const copy=Object.freeze({
 '상관/편재':'앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다.',
 '식신/정재':'앞선 수입 풀이에서는 결과물을 완성해도 다음 일을 계속하려면 반복되는 비용을 마련해야 한다는 관계를 살폈습니다. 실제로 그런 일을 하고 있다면 지금 남겨 둘 현금을 정할 때 다음 작업에 계속 들어갈 교통비나 소모품 비용도 따로 잡아 두는 편이 좋습니다.'
});
function build(q,base){
 if(!base||q?.stage!=='synthesis'||q.includeFinal!==true||q.includeCover!==true||!eq(q.requestedSections,[])||
  base.kind!=='source-owned-native-buyer-synthesis-v1'||base.question!==q.facts?.person?.readerDecision||base.saleApproved!==false||
  base.additionalPaidTopic!==false||base.independentPaidValueApproved!==false||base.observedCustomerChoice!==false||base.financialOutcomeVerified!==false||
  !require('./report-calculation-integrity').verify(q.facts).pass)return null;
 const packet=q.facts,plan=G.preflight(packet),p=W.compile({stage:'body',facts:packet,requestedSections:['money'],analysisGuidance:{editorialBlueprint:{money:plan.money}}}),task=p.task.chapters.money.topics.earning;
 const proof=D.build(packet,task,p.source,'money');if(!proof||proof.kind!=='verified-native-earning-reader-v1')return null;
 const roles=task.sourceOwnedInterpretiveThesis.sourceRoles.map(r=>r.tenGod).join('/'),intro=copy[roles];if(!intro)return null;
 const sections=require('./qa-decision-evidence-stage-local').earningSynthesisProjection(q)||q.completedReport?.sections;if(!Array.isArray(sections)||new Set(sections.map(s=>s?.id)).size!==sections.length)return null;
 const section=sections.find(s=>s.id==='money'),i=section?.bodyTopics?.indexOf('earning');if(i===undefined||i<0||section.bodyTopics.filter(t=>t==='earning').length!==1)return null;
 const e='earning: '+proof.sourceRefs.map(ref=>{const row=p.source[ref];if(!row)throw Error('NATIVE_EARNING_RECAP_SOURCE');return ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 if(!eq(section.evidence?.filter(v=>typeof v==='string'&&v.startsWith('earning: ')),[e])||section.body?.[i]!==proof.text||section.bodyLabels?.[i]!==proof.label||!eq(L.usedPaths(section,'earning'),proof.sourceRefs))return null;
 if(q.factBindings!==undefined&&(!Array.isArray(q.factBindings)||proof.sourceRefs.some(ref=>!eq(q.factBindings.filter(r=>r?.id===ref),[p.source[ref]]))))return null;
 return {kind:'verified-native-summary-earning-context-v1',earningSourceRefs:[...proof.sourceRefs],roles,intro,actualPlanObserved:false,independentPaidValueApproved:false,additionalPaidTopic:false,saleApproved:false};
}
function qualify(q,base){try{return build(q,base);}catch{return null;}}
module.exports={build,qualify};
