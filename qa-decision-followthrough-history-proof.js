'use strict';
// Offline local candidate only: factual history explicitly entered by a reader.
// Never represented as natal/MBTI proof, never passed to ordinary delivery.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,crypto=require('node:crypto');
const F=require('./report-facts-node'),I=require('./report-calculation-integrity'),G=require('./report-analysis-guidance');
const KIND='decision-followthrough-past-review-v1',FLAG=Symbol('private-followthrough-history'),records=new WeakMap();
const refs=Object.freeze(['reader_context.followthrough.activity','reader_context.followthrough.sameOriginalDecision','reader_context.followthrough.criterionSetBeforeFirstObservation','reader_context.followthrough.first.date','reader_context.followthrough.first.purpose','reader_context.followthrough.first.criterion','reader_context.followthrough.first.criterionStatus','reader_context.followthrough.later.date','reader_context.followthrough.later.condition','reader_context.followthrough.later.originalCriterionStatus','reader_context.followthrough.later.purposeStatus','reader_context.followthrough.later.methodStatus']);
const activities=Object.freeze({
 'garden-care':Object.freeze({label:'식물을 돌보는 일',purposes:Object.freeze({'regular-care':'정해 둔 식물 돌봄 일정을 이어 가는 것','observe-season':'계절에 따른 식물의 모습을 기록하는 것'}),criteria:Object.freeze({'planned-care-record':'정한 날의 돌봄 기록을 남겼는지','planned-observation':'정해 둔 관찰일에 기록을 남겼는지'})}),
 'personal-journal':Object.freeze({label:'개인 일기 쓰기',purposes:Object.freeze({'record-daily-events':'그날 있었던 일을 남기는 것','organize-thoughts':'하루의 생각을 정리하는 것'}),criteria:Object.freeze({'planned-entry':'정해 둔 날에 일기 한 편을 썼는지','planned-reflection-entry':'정해 둔 항목의 기록을 마쳤는지'})}),
 'hobby-model-making':Object.freeze({label:'개인 모형 만들기',purposes:Object.freeze({'finish-chosen-model':'정해 둔 개인 모형을 완성하는 것','continue-hobby':'취미 활동을 꾸준히 이어 가는 것'}),criteria:Object.freeze({'planned-step':'정해 둔 작업 단계를 마쳤는지','planned-session':'정한 취미 시간을 보냈는지'})})
});
const conditions=Object.freeze({'schedule-changed':'활동 일정이 달라졌다고 적으셨습니다.','place-changed':'활동 장소가 달라졌다고 적으셨습니다.','frequency-changed':'활동 횟수가 달라졌다고 적으셨습니다.','no-change':'기록한 조건에는 변화가 없었다고 적으셨습니다.','unknown':'조건이 달라졌는지는 아직 모른다고 적으셨습니다.'});
const criterionWords=Object.freeze({met:'충족했다고',unmet:'충족하지 못했다고',unknown:'충족했는지는 모른다고'});
const statuses=new Set(['kept','changed','unknown']);
const scope=new Set(Object.keys(activities));
const before='2027-01-01';
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function plain(o,keys){if(!o||Object.getPrototypeOf(o)!==Object.prototype||Reflect.ownKeys(o).length!==keys.length)return false;return keys.every(k=>{const d=Object.getOwnPropertyDescriptor(o,k);return d?.enumerable&&Object.hasOwn(d,'value')})}
function date(s){if(typeof s!=='string'||!/^20\d\d-\d\d-\d\d$/.test(s)||s>=before)return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s}
function context(raw){
 if(!plain(raw,['kind','optIn','sameOriginalDecision','criterionSetBeforeFirstObservation','activity','first','later'])||raw.kind!==KIND||raw.optIn!==true||raw.sameOriginalDecision!==true||raw.criterionSetBeforeFirstObservation!==true||!scope.has(raw.activity))return null;
 const a=activities[raw.activity],f=raw.first,l=raw.later;
 if(!plain(f,['date','purpose','criterion','criterionStatus'])||!plain(l,['date','condition','originalCriterionStatus','purposeStatus','methodStatus'])||
  !date(f.date)||!date(l.date)||f.date>=l.date||![f.purpose,f.criterion,f.criterionStatus,l.originalCriterionStatus,l.condition,l.purposeStatus,l.methodStatus].every(x=>typeof x==='string')||!Object.hasOwn(a.purposes,f.purpose)||!Object.hasOwn(a.criteria,f.criterion)||
  !Object.hasOwn(criterionWords,f.criterionStatus)||!Object.hasOwn(criterionWords,l.originalCriterionStatus)||!Object.hasOwn(conditions,l.condition)||!statuses.has(l.purposeStatus)||!statuses.has(l.methodStatus))return null;
 return {kind:KIND,optIn:true,sameOriginalDecision:true,criterionSetBeforeFirstObservation:true,activity:raw.activity,first:{date:f.date,purpose:f.purpose,criterion:f.criterion,criterionStatus:f.criterionStatus},later:{date:l.date,condition:l.condition,originalCriterionStatus:l.originalCriterionStatus,purposeStatus:l.purposeStatus,methodStatus:l.methodStatus}};
}
function proof(packet,raw){try{
 const c=context(raw);if(!c||packet?.status!=='ready'||packet.calculationInput?.calendar!=='solar'||c.first.date<=packet.calculationInput.birthDate||packet.targetYear?.year!==2027||!eq(packet,F.build(packet.calculationInput,2027))||!I.verify(packet).pass)return null;
 // This specific buyer must still be handled by money.spending. No choice
 // about the nonfinancial activity is inferred from this chart or buyer input.
 if(require('./report-paid-reader-question-domain').chosenDomain(packet.person.readerDecision)!=='money')return null;
 const plan=G.preflight(packet).decision.topicTasks.followthrough;
 if(plan.mode!=='state-limits'||plan.evidencePresent!==false||(plan.allowedSourceRefs||[]).length)return null;
 const historyComplete=c.first.criterionStatus!=='unknown'&&c.later.condition!=='unknown'&&c.later.originalCriterionStatus!=='unknown'&&c.later.purposeStatus!=='unknown'&&c.later.methodStatus!=='unknown';
 return {kind:'local-followthrough-self-report-proof-v1',topic:'decision.followthrough',inputContext:c,packetBinding:hash({packet,context:c,kind:KIND}),historyComplete,
  ordinaryFollowthroughOmitted:true,sourceRefs:refs.slice(),natalSourceRefs:[],mbtiSourceRefs:[],selfReportsVerifiedByThirdParty:false,actualOutcomeCalculated:false,causalityAssessed:false,buyerQuestionReplacement:false,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,additionalPaidTopicCount:0,full35AdmittedTopicCount:0,saleApproved:false};
 }catch{return null}}
function koreanDate(s){let [y,m,d]=s.split('-').map(Number);return y+'년 '+m+'월 '+d+'일';}
function statusesSentence(l){const p=l.purposeStatus,m=l.methodStatus;
 if(p==='kept'&&m==='changed')return '목적은 그대로 두고 방법만 바꿨다고 적으셨습니다.';
 if(p==='changed'&&m==='kept')return '목적은 달라졌지만 방법은 그대로였다고 적으셨습니다.';
 if(p==='kept'&&m==='kept')return '목적과 방법을 모두 그대로 유지했다고 적으셨습니다.';
 if(p==='changed'&&m==='changed')return '목적과 방법을 모두 바꿨다고 적으셨습니다.';
 const words={kept:'그대로였다고',changed:'바꿨다고',unknown:'달라졌는지 모른다고'};
 return '목적에 대해서는 '+words[p]+' 적었고, 방법에 대해서는 '+words[m]+' 적으셨습니다.';
}
function row(packet,raw){const q=proof(packet,raw);if(!q)return null;
 const c=q.inputContext,a=activities[c.activity],f=c.first,l=c.later;
 const first=koreanDate(f.date)+'의 기록입니다. '+a.label+'에서 처음 정한 목적은 “'+a.purposes[f.purpose]+'”이라고 적으셨습니다. 당시 기준은 “'+a.criteria[f.criterion]+'”였으며, 그 기준을 '+criterionWords[f.criterionStatus]+' 답하셨습니다.';
 const next=koreanDate(l.date)+'의 기록입니다. '+conditions[l.condition]+' 그 기준은 두 번째 기록에서 '+criterionWords[l.originalCriterionStatus]+' 답하셨습니다. '+statusesSentence(l);
 const explanation=l.purposeStatus==='changed'?'처음과 목적이 달라졌다는 입력입니다. 나중에 세운 목적도 이루었는지는 이 기록으로 알 수 없습니다.':l.purposeStatus==='unknown'||l.methodStatus==='unknown'?'아직 모른다고 표시한 부분이 있어 목적이나 방법이 실제로 달라졌는지를 더 추정하지 않습니다.':'같은 기준에 대한 두 시점의 답변과 목적·방법이 유지됐는지에 대한 답변은 서로 별개의 기록입니다.';
 return {topic:'decision.followthrough',label:'지난 결정의 목적과 방법',text:[first,next,explanation+' 이 내용은 직접 입력한 지난 경험을 정리한 것이며 사주나 성격 유형으로 알아낸 사실, 실제 원인 판정 또는 앞으로의 선택 권고가 아닙니다.'].join('\n\n'),basis:{kind:'reader-self-report-only',refs:q.sourceRefs.slice(),interpretation:'두 시점의 직접 입력에서 최초 목적과 기준, 이후 조건 변화, 최초 기준에 대한 두 번째 응답, 목적 유지 여부 및 방법 유지 여부를 독립적으로 보존합니다.',condition:'별도의 같은 비금전 결정에 관한 과거 두 기록이며 최초 관찰 전에 기준을 미리 정했다고 입력했습니다. 미충족과 모름은 구별되며 기준 충족과 목적 달성 또는 방법 적합성 사이 인과관계를 계산하지 않습니다.',limit:'사용자 입력을 독립적으로 확인하지 않았습니다. 출생 계산, 성격 유형, 실제 행동의 원인·성과나 어떤 선택이 더 나은지 판단하지 않습니다.'},provenance:q};
}
function offline(){A.equal(process.env.NODE_ENV,'test');A(!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'FOLLOWTHROUGH_LOCAL_OFFLINE_ONLY')}
function decodeLocal(prompt,raw){offline();const entry=records.get(prompt);A(entry&&entry.open&&prompt[FLAG]===entry.token&&Object.isFrozen(prompt),'FOLLOWTHROUGH_PRIVATE_LOCAL_PROMPT_REQUIRED');const fresh=row(entry.packet,entry.context);A(eq(fresh,entry.expected)&&eq(raw,fresh),'FOLLOWTHROUGH_LOCAL_ROW_DRIFT');entry.open=false;return structuredClone(fresh);}
function experiment(packet,c,mutate){offline();const expected=row(packet,c);A(expected,'FOLLOWTHROUGH_LOCAL_SOURCE_REQUIRED');const token=Symbol(),prompt=Object.freeze({kind:'offline-history-check',[FLAG]:token});const record={token,packet:structuredClone(packet),context:context(c),expected:structuredClone(expected),open:true};records.set(prompt,record);try{const raw=structuredClone(expected);if(mutate)mutate(raw);const out=decodeLocal(prompt,raw);return {kind:'local-followthrough-self-report-candidate-v1',row:out,localStrictDecode:true,sameRunOwnershipClaimed:false,verifiedDelivery:false,full35AdmittedTopicCount:0,additionalPaidTopicCount:0,provider:0,merchant:0,saleApproved:false}}finally{record.open=false;records.delete(prompt);}}
module.exports={KIND,context,proof,row,experiment,decodeLocal};
