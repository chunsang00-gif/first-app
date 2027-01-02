'use strict';
// Current Work65 diagnostic only. Dated-history content is direct, separately
// consented reader input. No birth-chart/MBTI evidence, no historical artifact,
// no external verification, no causal prediction.
const eq=require('node:util').isDeepStrictEqual,C=require('node:crypto'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),G=require('./report-analysis-guidance'),Family=require('./qa-third-current-family-v1'),Plain=require('./qa-normal-backup83-current-family').plain,Reader=require('./report-reader-policy'),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const KEY='decisionHistory',CHOICE='confirm:decisionHistory:v5',KIND='prospective-work65-separate-dated-history-v5',SCOPE='separate-past-nonbuyer-same-original-decision-two-observations';
const fields=Object.freeze(['separateFromCurrentBuyer','sameOriginalDecision','criterionSetBeforeFirstObservation','activity','firstDate','firstPurpose','firstCriterion','firstCriterionStatus','laterDate','laterCondition','laterOriginalCriterionStatus','laterPurposeStatus','laterMethodStatus']);
const activities=Object.freeze({
 'garden-care':Object.freeze({label:'식물 돌봄',purposes:Object.freeze({'regular-care':'정해 둔 식물 돌봄 일정을 이어 가는 것','observe-season':'계절에 따른 식물의 변화를 기록하는 것'}),criteria:Object.freeze({'planned-care-record':'정한 날에 식물 돌봄 기록을 남겼는지','planned-observation':'정한 관찰일에 기록을 남겼는지'})}),
 'personal-journal':Object.freeze({label:'개인 일기 쓰기',purposes:Object.freeze({'record-daily-events':'그날 있었던 일을 남기는 것','organize-thoughts':'하루의 생각을 정리하는 것'}),criteria:Object.freeze({'planned-entry':'정한 날에 일기 한 편을 썼는지','planned-reflection-entry':'정한 항목의 기록을 마쳤는지'})}),
 'hobby-model-making':Object.freeze({label:'취미로 모형 만들기',purposes:Object.freeze({'finish-chosen-model':'정해 둔 모형을 완성하는 것','continue-hobby':'취미 활동을 꾸준히 이어 가는 것'}),criteria:Object.freeze({'planned-step':'정한 작업 단계를 끝냈는지','planned-session':'정한 취미 시간을 보냈는지'})})
});
const conditions=Object.freeze({'schedule-changed':'활동 일정이 달라졌다고 답하셨습니다.','place-changed':'활동 장소가 달라졌다고 답하셨습니다.','frequency-changed':'활동 횟수가 달라졌다고 답하셨습니다.','no-change':'기록한 활동 조건에는 변화가 없었다고 답하셨습니다.'});
const exact=(x,ks)=>Plain(x)&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
const known=v=>['met','unmet'].includes(v),maintained=v=>['kept','changed'].includes(v);
const date=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&s<'2027-01-01'&&Number.isFinite(+new Date(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
function context(group){try{
 if(!exact(group,['occurrenceId','scopeChoice','answers'])||group.scopeChoice!==CHOICE||typeof group.occurrenceId!=='string'||!/^[a-f0-9]{32}$/.test(group.occurrenceId)||!exact(group.answers,fields))return null;
 const a=group.answers;if(!fields.every(k=>typeof a[k]==='string')||!fields.slice(0,3).every(k=>a[k]==='yes')||!Object.hasOwn(activities,a.activity)||!date(a.firstDate)||!date(a.laterDate)||a.firstDate>=a.laterDate)return null;
 const v=activities[a.activity];if(!Object.hasOwn(v.purposes,a.firstPurpose)||!Object.hasOwn(v.criteria,a.firstCriterion)||!known(a.firstCriterionStatus)||!Object.hasOwn(conditions,a.laterCondition)||!known(a.laterOriginalCriterionStatus)||!maintained(a.laterPurposeStatus)||!maintained(a.laterMethodStatus))return null;
 return Object.freeze({kind:KIND,scope:SCOPE,...Object.fromEntries(fields.map(k=>[k,a[k]]))});
 }catch{return null}}
function validPacket(packet){try{
 if(!Family.valid(packet)||!eq(packet.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'})||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||require('./report-paid-reader-question-domain').chosenDomain(packet.person.readerDecision)!=='career')return false;
 const guidance=G.preflight(packet),q=guidance.decision.topicTasks.followthrough,om=require('./report-chapter-selection').select([['decision']],guidance,{mode:'adaptive-v1',readerQuestion:packet.person.readerDecision,mbti:packet.person.mbti});
 return q.mode==='use-primary'&&q.primaryEvidencePath==='facts.natalClashes'&&q.evidencePresent===true&&om.omitted?.some(x=>x.id==='decision'&&x.reason==='buyer-choice-already-owned-by-core-and-domain');
 }catch{return false}}
function derived(packet,c){try{
 if(!validPacket(packet)||!exact(c,['kind','scope',...fields])||!eq(context({occurrenceId:'11'.repeat(16),scopeChoice:CHOICE,answers:Object.fromEntries(fields.map(k=>[k,c[k]]))}),c)||c.firstDate<=packet.calculationInput.birthDate)return null;
 return c;
 }catch{return null}}
const koreanDate=s=>{const [y,m,d]=s.split('-').map(Number);return y+'년 '+m+'월 '+d+'일'};
const status={met:'충족했다고',unmet:'충족하지 못했다고'};
function statusSentence(p,m){if(p==='kept'&&m==='kept')return '처음 목적과 방법은 모두 그대로였다고 적으셨습니다.';if(p==='kept'&&m==='changed')return '목적은 그대로 두었지만 방법은 바꿨다고 적으셨습니다.';if(p==='changed'&&m==='kept')return '목적은 바뀌었지만 방법은 그대로였다고 적으셨습니다.';return '목적과 방법을 모두 바꿨다고 적으셨습니다.';}
function row(packet,c){try{
 if(!derived(packet,c))return null;const a=activities[c.activity],first='첫 기록은 '+koreanDate(c.firstDate)+'입니다. 돌아볼 활동은 ‘'+a.label+'’이라고 적으셨고, 처음 정한 목적은 ‘'+a.purposes[c.firstPurpose]+'’이었다고 답하셨습니다. 기록을 남기기 전에 정한 기준은 ‘'+a.criteria[c.firstCriterion]+'’였으며 이날 그 기준을 '+status[c.firstCriterionStatus]+' 적으셨습니다.';
 const later='두 번째 기록은 '+koreanDate(c.laterDate)+'입니다. '+conditions[c.laterCondition]+' 처음 기준을 다시 대조한 결과, 이번에는 '+status[c.laterOriginalCriterionStatus]+' 답하셨습니다. '+statusSentence(c.laterPurposeStatus,c.laterMethodStatus);
 const compare=c.firstCriterionStatus===c.laterOriginalCriterionStatus?'두 기록에서 처음 기준에 대한 답은 같습니다.':'두 기록 모두 처음 정한 기준과 비교했지만 답은 달랐습니다.';
 const end=c.laterPurposeStatus==='changed'?'바뀐 목적을 이루었는지는 입력하지 않으셨습니다.':'목적을 이어 갔다는 답과 기준을 충족했다는 답은 서로 다른 내용입니다.';
 const r={label:'지난 결정의 기준을 두 날짜에서 비교하면',text:[first,later,compare+' '+end+' 이 기록만으로는 그 이유까지 알 수 없습니다. 지금 고민 중인 일과 새 기술 선택이 아닌 별도의 지난 결정에 대해 답해 주신 내용을 정리했습니다.'].join('\n\n'),basis:{refs:[],interpretation:'현재 직접 입력한 별도 과거 결정의 최초 목적과 사전에 정한 원래 기준, 두 관찰일의 기준 답변, 후일의 조건과 목적·방법 상태를 서로 혼동하지 않고 정리합니다. 출생 계산·MBTI에서 얻은 정보가 아닙니다.',condition:'현재 직업·새 기술 선택 고민과 별개인 같은 과거 결정을 직접 확인하고, 첫 관찰 전에 이미 정한 기준을 두 날짜에 동일하게 적용했다고 입력했습니다. 모든 날짜와 상태가 명시되어야 합니다.',limit:'실제 기록의 진위를 외부에서 확인한 것이 아니며, 원인, 실제 행동이 달라진 이유, 새 목적의 달성, 방법의 적합성, 향후 선택 결과를 판정하지 않습니다.'}};
 if(Reader.errors([r.label,r.text]).length||/\p{Script=Han}/u.test(r.label+r.text))return null;
 return {raw:r,sourceProof:{kind:'work65-direct-history-proof-v5',packetBinding:h(packet),contextBinding:h(c),completeKnown:true,chronological:true,firstCriterionSetBeforeFirstObservationReported:true,sameOriginalCriterionCompared:true,separateFromBuyerConfirmed:true,sourceRefCount:0,natalRefs:[],mbtiRefs:[],actualHistoryVerified:false,actualOutcomeCalculated:false,causalityAssessed:false,actualBuyerSelectionPredicted:false,sourceReuseDisclosed:true,archiveAuthority:false,normalActivation:false,purchaseEnabled:false,independentPaidValueApproved:false,saleApproved:false},owners:[{topicId:'decision.approach',refs:['natal.year.hidden.戊','natal.hour.hidden.癸','natal.year.stem'],actualRunOwnershipVerified:false}]};
 }catch{return null}}
module.exports=Object.freeze({KEY,CHOICE,KIND,SCOPE,fields,context,derived,validPacket,row});
