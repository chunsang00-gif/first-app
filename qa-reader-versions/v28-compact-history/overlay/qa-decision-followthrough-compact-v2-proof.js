'use strict';
// An optional controlled-choice reflection; no user-authored model instructions or personal free text.
const isProxy=require('node:util').types.isProxy,eq=require('node:util').isDeepStrictEqual,C=require('node:crypto'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),G=require('./report-analysis-guidance'),V1=require('./qa-decision-followthrough-compact-proof');
const KIND='decision-followthrough-compact-reflection-v2';
const fields=['sameSeparateNonfinancialDecisionOptIn','purpose','method','criterionApplicability','goal','successCriterion'];
const refs=Object.freeze(fields.map(k=>'reader_context.followthrough.'+k));
const choices=Object.freeze({
 'play-one-song':Object.freeze({goal:'악기로 한 곡을 끝까지 연주해 보는 것',criteria:Object.freeze({
   'song-without-stop':Object.freeze({criterion:'연주 도중 멈추지 않고 한 곡을 끝까지 연주했는지',contrast:'완곡 여부와 음이 얼마나 정확했는지는 다른 기준입니다.',changed:'곡을 끝까지 연주하는 것이 아니라 음의 정확도를 높이는 쪽으로 목적이 달라졌다면, 기존 기준만으로 새 목표를 확인할 수는 없습니다.',observe:'연주를 비교할 기록이 있다면 곡을 끝까지 이어 갔는지만 먼저 살펴보세요.'}),
   'song-music-score':Object.freeze({criterion:'악보에 적힌 음을 모두 맞게 연주했는지',contrast:'악보의 음을 맞게 연주하는 것과 곡을 중간에 멈추지 않는 것은 다릅니다.',changed:'새 목적이 끊기지 않고 한 곡을 연주하는 것이라면 음을 모두 맞혔는지와는 별도의 기준이 필요할 수 있습니다.',observe:'같은 악보에서 틀린 음이 있었는지 확인하면 방법이 달라져도 같은 기준으로 돌아볼 수 있습니다.'})
 })}),
 'finish-personal-model':Object.freeze({goal:'취미로 만들던 개인 모형 하나를 완성하는 것',criteria:Object.freeze({
   'model-parts-assembled':Object.freeze({criterion:'처음 정한 부품을 모두 조립했는지',contrast:'부품 조립을 마쳤는지와 표면이 깔끔한지는 다른 문제입니다.',changed:'새 목적이 모형의 마감 상태를 개선하는 것이라면 부품을 모두 조립했는지만으로는 충분하지 않을 수 있습니다.',observe:'처음 정한 부품이 무엇이었는지 떠올릴 수 있다면, 실제로 조립한 부품과 대조해 보세요.'}),
   'model-finish-complete':Object.freeze({criterion:'정해 둔 표면 마감 작업을 모두 마쳤는지',contrast:'표면 마감을 마쳤는지와 내부 부품을 조립했는지는 구별할 수 있습니다.',changed:'새 목적이 내부 구조의 조립 정확도라면 표면 마감을 끝냈는지는 별도로 봐야 합니다.',observe:'처음 정한 마감 작업 목록에서 아직 하지 않은 작업이 있는지만 확인해 보세요.'})
 })}),
 'finish-personal-reading':Object.freeze({goal:'스스로 정한 책 한 권을 읽고 내용을 기록하는 것',criteria:Object.freeze({
   'book-last-page':Object.freeze({criterion:'정해 둔 책의 마지막 장까지 읽었는지',contrast:'마지막 장까지 읽는 것과 책의 내용을 설명할 수 있는 것은 다릅니다.',changed:'새 목적이 내용을 깊이 이해하는 것이라면 마지막 장까지 읽었는지만으로는 확인하기 어렵습니다.',observe:'처음 정한 책에서 어디까지 읽었는지 확인해 보세요.'}),
   'book-summary-written':Object.freeze({criterion:'책의 핵심 내용을 자기 말로 정리해 기록했는지',contrast:'핵심 내용을 정리하는 것과 마지막 장까지 읽는 것은 다른 기준입니다.',changed:'새 목적이 책을 처음부터 끝까지 완독하는 일이라면 내용 정리 여부만으로는 충분하지 않을 수 있습니다.',observe:'핵심 내용을 자기 말로 남긴 기록이 있는지 확인해 보세요.'})
 })})
});
function context(o){
 if(!o||isProxy(o)||Object.getPrototypeOf(o)!==Object.prototype||Reflect.ownKeys(o).length!==7)return null;
 const r={};for(const k of ['kind',...fields]){const d=Object.getOwnPropertyDescriptor(o,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))return null;r[k]=d.value;}
 if(r.kind!==KIND||typeof r.goal!=='string'||typeof r.successCriterion!=='string'||!Object.hasOwn(choices,r.goal)||!Object.hasOwn(choices[r.goal].criteria,r.successCriterion))return null;
 if(!V1.context({kind:V1.KIND,sameSeparateNonfinancialDecisionOptIn:r.sameSeparateNonfinancialDecisionOptIn,purpose:r.purpose,method:r.method,criterionApplicability:r.criterionApplicability}))return null;
 return r;
}
const hash=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function row(packet,raw){try{
 const c=context(raw);if(!c)return null;
 // Exact V1 chart/source admissibility. No replacement of a positive source-based followthrough.
 if(!V1.row(packet,{kind:V1.KIND,sameSeparateNonfinancialDecisionOptIn:c.sameSeparateNonfinancialDecisionOptIn,purpose:c.purpose,method:c.method,criterionApplicability:c.criterionApplicability}))return null;
 const goal=choices[c.goal],k=goal.criteria[c.successCriterion],still=c.criterionApplicability==='still-relevant';
 const state=c.purpose==='kept'?(c.method==='kept'?'처음 목적과 방법은 그대로라고 답하셨습니다.':'처음 목적은 그대로지만 방법은 달라졌다고 답하셨습니다.'):(c.method==='kept'?'처음 목적은 달라졌지만 방법은 그대로라고 답하셨습니다.':'처음 목적과 방법은 모두 달라졌다고 답하셨습니다.');
 const start='처음 이루려던 목표로 “'+goal.goal+'”을 선택하셨습니다. 당시에는 “'+k.criterion+'”를 기준으로 삼았다고 답하셨습니다. '+state+(still?' 그 기준은 지금도 의미가 있다고 보셨습니다.':' 그 기준은 다시 정해야 할 것 같다고 보셨습니다.');
 let next;
 if(c.purpose==='changed')next=k.changed+(still?' 새 목적이 무엇인지와 기존 기준이 새 목적에 맞는지를 구별해 보세요.':' 새 목적에 맞는 별도의 기준을 정하기 전에는 예전과 같은 기준으로 결과를 비교하지 않는 편이 좋겠습니다.');
 else if(!still)next=k.contrast+' '+(c.method==='changed'?'방법도 바뀌었다고 했으니, 기존 방법과 새 방법을 비교하기 전에 어떤 기준을 공통으로 쓸지 생각해 보세요.':'방법은 그대로라면, 처음 기준을 다시 정하고 싶은 이유와 새 기준에서 확인할 점을 따로 정해 보세요.');
 else if(c.method==='changed')next=k.observe+' '+k.contrast+' 방법을 바꿨기 때문에 실제로 좋아졌다는 뜻은 아닙니다.';
 else next=k.observe+' '+k.contrast+' 기준을 유지해도 결과를 확인하기 전까지 잘 됐는지는 알 수 없습니다.';
 return {topic:'decision.followthrough',label:'이전 결정 돌아보기',text:[start,next,'직접 고른 목표와 기준을 바탕으로 돌아본 내용입니다. 실제 성과나 사주와의 인과관계를 확인한 것은 아닙니다.'].join('\n\n'),basis:{kind:'reader-self-report-only',refs:refs.slice(),interpretation:'자기 보고한 최초 목표 및 관찰 가능한 기준과 현재 목적·방법의 변화, 기준의 현재 의미를 구별합니다.',condition:'선택한 목표와 기준은 당시의 자기 보고입니다. 실제 관찰값, 날짜, 달성 여부 또는 새 목적의 내용은 입력하지 않았습니다.',limit:'실제 성공·실패·행동·원인·효과나 더 나은 선택을 확정하지 않으며 사주·MBTI로 알아낸 성향이 아닙니다.'},provenance:{kind:'local-followthrough-compact-reflection-proof-v2',topic:'decision.followthrough',inputContext:c,packetBinding:hash({packet,context:c,kind:KIND}),reflectionComplete:true,historyComplete:false,ordinaryFollowthroughOmitted:true,sourceRefs:refs.slice(),natalSourceRefs:[],mbtiSourceRefs:[],selfReportsVerifiedByThirdParty:false,actualOutcomeCalculated:false,causalityAssessed:false,buyerQuestionReplacement:false,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,additionalPaidTopicCount:0,full35AdmittedTopicCount:0,saleApproved:false}};
}catch{return null}}
module.exports={KIND,choices,context,row};
