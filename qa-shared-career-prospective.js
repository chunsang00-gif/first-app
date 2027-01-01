'use strict';
// Prospective intake compression ONLY. One explicit same-work choice replaces
// six scope/opt-in confirmations, not six independent observations.
const F=require('./report-facts-node'),I=require('./report-calculation-integrity'),GR=require('./qa-career-growth-assessment-local'),TW=require('./qa-career-teamwork-dependency-local'),CA=require('./qa-annual-career-handover-local'),eq=require('util').isDeepStrictEqual,C=require('crypto');
const exact=(x,ks)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===ks.length&&ks.every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value')});
const scopeQuestion='2027년에 실제로 계획 중인 한 작업에 동료와의 분업, 배운 내용에 대한 평가, 다음 담당자에게 인수인계를 하는 과정이 모두 포함되어 있나요? 세 과정이 같은 작업이라는 전제로 아래 질문에 답하고, 세 항목 풀이에 답을 함께 사용하는 데 동의하시나요?';
const choices=[{id:'yes-all-same-plan-consent',label:'네. 실제로 계획 중인 같은 작업에 세 과정이 모두 있고, 답을 세 풀이에 사용하는 데 동의합니다.'},{id:'different-plans',label:'각각 다른 작업입니다.'},{id:'not-all-applicable',label:'셋 중 해당하지 않는 과정이 있습니다.'},{id:'unknown',label:'모르겠습니다.'},{id:'decline',label:'이 질문에 답하지 않겠습니다.'}];
const questions=[
 {id:'otherPartMustFinishBeforeMineStarts',label:'동료가 맡은 작업이 끝나야 내가 시작할 계획인가요?',topic:'career.teamwork'},
 {id:'separatePartsMustMergeAtEnd',label:'각자 만든 부분을 마지막에 합칠 계획인가요?',topic:'career.teamwork'},
 {id:'jointArtifactSubmittedTogether',label:'교육 평가에서 함께 만든 결과물을 공동으로 제출할 계획인가요?',topic:'career.growth'},
 {id:'individualProcessRecordedSeparately',label:'내가 직접 맡은 과정을 따로 기록해 보여 줄 계획인가요?',topic:'career.growth'},
 {id:'nextWorkerCanAccessPlannedRecord',label:'다음 담당자도 볼 수 있는 기록에 이해한 내용을 남길 계획인가요?',topic:'year_2027_career.action'},
 {id:'originalMaterialLocationSeparateFromOwnNote',label:'원본 자료의 위치를 내가 이해한 내용과 구별해 적어 둘 계획인가요?',topic:'year_2027_career.action'}
];
for(const d of [...choices,...questions])Object.freeze(d);Object.freeze(choices);Object.freeze(questions);
const hash=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),ids=questions.map(x=>x.id);
function build(packet,response){const blocked=reason=>({status:'HOLD',reason,normalActivation:false,admittedTopicCount:0,automaticDefaultCount:0,derivedContext:null});
 if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)))return blocked('offline QA only');
 try{
 if(!exact(response,['scopeChoice','answers'])||response.scopeChoice!=='yes-all-same-plan-consent')return blocked('same-real-plan and explicit shared consent not confirmed');
 if(!exact(response.answers,ids)||!ids.every(k=>['yes','no'].includes(response.answers[k])))return blocked('six separately known answers required; no unknown/missing default');
 if(packet?.status!=='ready'||packet?.targetYear?.year!==2027||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027)))return blocked('unverified chart');
 const a=response.answers;
 const ctx={
 careerTeamworkDependency:{kind:TW.KIND,optIn:true,samePlannedWork:true,otherPartMustFinishBeforeMineStarts:a.otherPartMustFinishBeforeMineStarts,separatePartsMustMergeAtEnd:a.separatePartsMustMergeAtEnd},
 careerGrowthAssessment:{kind:GR.KIND,optIn:true,samePlannedTrainingAssessment:true,jointArtifactSubmittedTogether:a.jointArtifactSubmittedTogether,individualProcessRecordedSeparately:a.individualProcessRecordedSeparately},
 careerHandover:{kind:CA.KIND,optIn:true,samePlannedHandover:true,nextWorkerCanAccessPlannedRecord:a.nextWorkerCanAccessPlannedRecord,originalMaterialLocationSeparateFromOwnNote:a.originalMaterialLocationSeparateFromOwnNote}
 };
 const t=TW.runRow(packet,ctx.careerTeamworkDependency),g=GR.contextRow(packet,ctx.careerGrowthAssessment),h=CA.runRow(packet,ctx.careerHandover);if(!t||!g||!h)return blocked('source-specific private context invalid or omitted');
 const rows=[['career.teamwork',t],['career.growth',g],['year_2027_career.action',h]].map(([topic,row])=>({topic,sourceRefs:row.sourceRefs.slice(),label:row.label,text:row.text,binding:hash({packet:hash(packet),response,topic,refs:row.sourceRefs})}));
 if(new Set(rows.map(x=>JSON.stringify(x.sourceRefs.slice().sort()))).size!==3)return blocked('identical source grouping');return {status:'HOLD',reason:'private prospective grouping shape accepted; live normal 35, shared consent UI and reader approval unproven',sharedScopeExplicit:true,candidateContexts:ctx,rows,sourceFactsNotInferred:true,originalAttestations:6,newAttestations:1,originalFieldCount:12,newFieldCount:7,savedFields:5,automaticDefaultCount:0,actualPlanIndependentlyVerified:false,normalActivation:false,admittedTopicCount:0,saleApproved:false}
 }catch{return blocked('private registry validation error')}
}
module.exports=Object.freeze({scopeQuestion,choices,questions,build});
