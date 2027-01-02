'use strict';
// Keyless synthetic diagnostic scopes. No asserted real event, agreement,
// actual participant, public authority or inferred answer.
const Old=require('./qa-third-work-intake-v4'),Family=require('./qa-normal-backup83-current-family'),F=require('./report-facts-node'),Third=require('./qa-third-current-family-v1'),eq=require('node:util').isDeepStrictEqual,h=Family.h;
const specs=Object.freeze({
 relationHandoff:Object.freeze({kind:'prospective-work65-relation-handoff-v5',scope:'same-planned-handoff',question:'같은 물품이나 자료를 건네는 계획에서 받는 사람과 전달 시점을 각각 정했는지 풀이에 사용해도 될까요?',choice:'confirm:relationHandoff:v1',keys:Object.freeze(['recipientDesignated','handoffTimeSpecified'])}),
 annualRelationPlan:Object.freeze({kind:'prospective-work65-annual-relation-plan-v5',scope:'same-2027-contemplated-activity',question:'2027년 입춘 이후 생각 중인 같은 활동에서 기존 두 사람과 추가 참여자의 계획 포함 여부를 별개로 답하고 풀이에 사용해도 될까요?',choice:'confirm:annualRelationPlan:v1',keys:Object.freeze(['originalPairIncludedInPlan','additionalParticipantInSamePlan'])}),
 annualRecordAction:Object.freeze({kind:'prospective-work65-annual-record-action-v5',scope:'same-record-two-separate-voluntary-purposes',question:'같은 모임 기록을 남기는 일과 공개용 요약을 만드는 일이 각각 본인이 원한 목적이고 조건을 무리 없이 검토하고 있는지에 관한 답을 풀이에 사용해도 될까요? 실제 공개 동의나 권한을 확인하는 질문이 아닙니다.',choice:'confirm:annualRecordAction:v1',keys:Object.freeze(['internalPurposeVoluntarilyChosen','publicSummaryPurposeVoluntarilyChosen','safetySelfReported','willingnessSelfReported','compatibility'])})
});
const keys=Object.freeze(Object.keys(specs)),exact=(o,k)=>Family.plain(o)&&Object.keys(o).length===k.length&&k.every(z=>Object.hasOwn(o,z)),idok=x=>typeof x==='string'&&/^[0-9a-f]{32}$/.test(x),declines=['unknown','decline','different-occurrence','not-applicable'];
function fit(p){return Third.valid(p)&&eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'})&&p.calculationInput.readerDecision==='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'}
function derive(k,g){try{
 const d=specs[k];if(!d||!exact(g,['occurrenceId','scopeChoice','answers'])||!idok(g.occurrenceId)||g.scopeChoice!==d.choice||!exact(g.answers,d.keys))return null;
 if(k==='annualRecordAction'){if(d.keys.slice(0,4).some(x=>g.answers[x]!=='yes')||!['not-checked','compatible-reported','shared-restriction-reported'].includes(g.answers.compatibility))return null;}
 else if(d.keys.some(x=>!['yes','no'].includes(g.answers[x])))return null;
 return Object.freeze({kind:d.kind,scope:d.scope,...Object.fromEntries(d.keys.map(x=>[x,g.answers[x]]))});
}catch{return null}}
function canonicalDerived(k,c){try{return !!specs[k]&&Family.plain(c)&&eq(derive(k,{occurrenceId:'aa'.repeat(16),scopeChoice:specs[k].choice,answers:Object.fromEntries(specs[k].keys.map(x=>[x,c[x]]))}),c)}catch{return false}}
function strip(groups){return Object.fromEntries(Object.entries(groups).filter(([k])=>!keys.includes(k)))}
function build(input,raw){try{
 if(!Family.plain(input)||!Family.plain(raw)||!exact(raw,['kind','groups','sharedCareer'])||raw.kind!=='qa-occurrence-intake-v12-all-six'||raw.sharedCareer!==null||!Family.plain(raw.groups))throw Error('WORK65_RELATION_BAD_SHAPE');
 const own=Object.entries(raw.groups).filter(([k])=>keys.includes(k));if(!own.length)return Old.build(input,raw);
 if(!fit(F.build(input,2027))||Object.keys(raw.groups).some(k=>k!=='workSchedule'&&!keys.includes(k)))throw Error('WORK65_RELATION_FAMILY');
 const ids=new Set();for(const g of Object.values(raw.groups)){if(!exact(g,['occurrenceId','scopeChoice','answers'])||!idok(g.occurrenceId)||ids.has(g.occurrenceId)||!Family.plain(g.answers))throw Error('WORK65_RELATION_OCCURRENCE');ids.add(g.occurrenceId);}
 const b=Old.build(input,{...raw,groups:strip(raw.groups)});if(!b.derivedContexts||b.automaticDefaultCount!==0)throw Error('WORK65_RELATION_BASE');
 const derived={...b.derivedContexts},bindings={...b.occurrenceBindings},unconfirmed=[...(b.unconfirmed??[])];
 for(const k of keys){if(!Object.hasOwn(raw.groups,k)){unconfirmed.push({key:k,reason:'no explicit occurrence answer'});continue;}const g=raw.groups[k],d=specs[k],v=derive(k,g);
  if(!v){if(declines.includes(g.scopeChoice)&&Object.keys(g.answers).length===0){unconfirmed.push({key:k,reason:'declined or unknown: no derived answer'});continue;}throw Error('WORK65_RELATION_BAD_EXPLICIT_ANSWER');}
  derived[k]=v;bindings[k]={key:k,occurrenceId:g.occurrenceId,scopeChoice:g.scopeChoice,scopeQuestionDigest:h(d.question),answersBinding:h(g.answers),typedContextBinding:h(v),explicitScopeAttestation:true,actualOccurrenceIndependentlyVerified:false};
 }
 return {...b,derivedContexts:derived,occurrenceBindings:bindings,unconfirmed,automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0};
}catch{return {status:'HOLD_INVALID_WORK65_RELATION_CONTEXT',derivedContexts:null,automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0}}}
module.exports=Object.freeze({...Old,specs,relationKeys:keys,deriveRelation:derive,canonicalRelationDerived:canonicalDerived,fit,stripRelation:strip,build});
