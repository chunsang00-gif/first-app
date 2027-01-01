'use strict';
// Private development-only self-reflection. This is not longitudinal behavioural evidence.
const isProxy=require('node:util').types.isProxy,eq=require('node:util').isDeepStrictEqual,C=require('node:crypto'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),G=require('./report-analysis-guidance');
const KIND='decision-followthrough-compact-reflection-v1';
const fields=['sameSeparateNonfinancialDecisionOptIn','purpose','method','criterionApplicability'];
const refs=Object.freeze(fields.map(k=>'reader_context.followthrough.'+k));
const statuses=new Set(['kept','changed']),criterion=new Set(['still-relevant','needs-redefinition']);
function context(o){
 if(!o||isProxy(o)||Object.getPrototypeOf(o)!==Object.prototype||Reflect.ownKeys(o).length!==5)return null;
 const keys=['kind',...fields],r={};
 for(const k of keys){const d=Object.getOwnPropertyDescriptor(o,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))return null;r[k]=d.value;}
 if(r.kind!==KIND||r.sameSeparateNonfinancialDecisionOptIn!==true||!statuses.has(r.purpose)||!statuses.has(r.method)||!criterion.has(r.criterionApplicability))return null;
 return r;
}
const hash=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function row(packet,raw){
 try{const c=context(raw);if(!c||packet?.status!=='ready'||packet.calculationInput?.calendar!=='solar'||packet.targetYear?.year!==2027||!eq(packet,F.build(packet.calculationInput,2027))||!I.verify(packet).pass)return null;
 if(require('./report-paid-reader-question-domain').chosenDomain(packet.person.readerDecision)!=='money')return null;
 const f=G.preflight(packet).decision.topicTasks.followthrough;
 if(f.mode!=='state-limits'||f.evidencePresent!==false||(f.allowedSourceRefs||[]).length)return null;
 const first=c.purpose==='kept'?(c.method==='kept'?'처음 목적과 방법을 모두 그대로 유지하고 있다고 답하셨습니다.':'처음 목적은 그대로지만, 방법은 바뀌었다고 답하셨습니다.'):(c.method==='kept'?'처음 목적은 달라졌지만, 방법은 그대로 유지하고 있다고 답하셨습니다.':'처음 목적과 방법이 모두 달라졌다고 답하셨습니다.');
 const still=c.criterionApplicability==='still-relevant';
 const second=still?'처음에 중요하게 봤던 기준도 지금 여전히 의미가 있다고 답하셨습니다.':'처음에 중요하게 봤던 기준은 지금 다시 정할 필요가 있다고 답하셨습니다.';
 let insight;
 if(c.purpose==='changed'&&still)insight='목적이 달라졌다면, 여전히 중요하다고 생각하는 그 기준이 새 목적에도 맞는지는 별개의 문제입니다. 지금 하려는 일을 잘 해냈다고 느끼려면 무엇이 달라져야 하는지부터 생각해 보세요.';
 else if(c.purpose==='changed'&&!still)insight='목적도, 판단 기준도 달라졌다는 응답입니다. 전과 같은 기준으로 지금의 상황을 평가하기는 어려우니 새 목적에 맞는 기준을 따로 적어 보세요.';
 else if(c.method==='changed'&&still)insight='방법은 바뀌어도 목적과 기준은 그대로라는 응답입니다. 새 방법이 더 나은지 살펴보려면 같은 기준에서 무엇이 달라졌는지 확인하는 편이 좋겠습니다.';
 else if(c.method==='changed'&&!still)insight='방법을 바꾸는 것과 그 방법을 평가하는 기준을 바꾸는 일이 겹쳤습니다. 둘을 한꺼번에 비교하면 무엇 때문에 판단이 달라진 것인지 알기 어렵습니다.';
 else if(still)insight='목적과 방법, 기준을 유지하고 있다는 응답만으로 계획이 실제로 잘 진행되었다고 볼 수는 없습니다. 처음 중요하게 생각한 기준에 대해 지금 확인할 수 있는 사실이 무엇인지 떠올려 보세요.';
 else insight='목적과 방법은 그대로지만, 평가 기준은 다시 정하고 싶다는 응답입니다. 계획을 실행하는 방법과, 잘하고 있는지 확인하는 기준을 따로 생각해 볼 만합니다.';
 return {topic:'decision.followthrough',label:'이전 결정 돌아보기',text:[first+' '+second,insight,'직접 답한 내용을 바탕으로 한 점검입니다. 실제 결과나 사주와의 인과관계까지 확인한 것은 아닙니다.'].join('\n\n'),basis:{kind:'reader-self-report-only',refs:refs.slice(),interpretation:'동일한 별도 비금전 결정에 관한 현재 성찰에서 목적·방법의 변화 및 최초 기준에 대한 현재 평가를 구분합니다.',condition:'이전과 현재의 날짜, 활동, 기준 내용과 실제 성과는 입력하지 않았습니다. 응답은 독립적으로 확인된 관찰 기록이 아닙니다.',limit:'사주 또는 MBTI에서 알아낸 성향이 아니며, 실제 성공·실패·인과·행동이나 더 나은 선택을 판정하지 않습니다.'},provenance:{kind:'local-followthrough-compact-reflection-proof-v1',topic:'decision.followthrough',inputContext:c,packetBinding:hash({packet,context:c,kind:KIND}),reflectionComplete:true,historyComplete:false,ordinaryFollowthroughOmitted:true,sourceRefs:refs.slice(),natalSourceRefs:[],mbtiSourceRefs:[],selfReportsVerifiedByThirdParty:false,actualOutcomeCalculated:false,causalityAssessed:false,buyerQuestionReplacement:false,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,additionalPaidTopicCount:0,full35AdmittedTopicCount:0,saleApproved:false}};
 }catch{return null;}
}
module.exports={KIND,context,row};
