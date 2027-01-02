'use strict';
// Narrow calculated traditional source adaptation. No actual stress, coping, outcome or health inferred.
const U=require('node:util'),eq=U.isDeepStrictEqual,F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),E=require('./report-paid-interpretive-bridge'),Family=require('./qa-normal-backup83-current-family');
const CTX='backup83-stress-response-request-and-revision-understanding-v5';
const REFS=Object.freeze(['natal.hour.hidden.戊','natal.month.stem']);
const ownerRefs=Object.freeze({'relationship.expression':['natal.hour.hidden.戊'],'career.workstyle':['natal.month.stem'],'stress.trigger':['natal.day.hidden.己','natal.month.hidden.戊']});
function source(p){try{
 if(!Family.valid(p)||!I.verify(p).pass||!eq(p,F.build(p.calculationInput,2027)))return null;
 const atoms=B.build(p),refs=REFS.map(id=>atoms.find(a=>a.id===id)),edge=E.exactElementRelation(...refs);
 const o=G.preflight(p).stress,req={stage:'body',facts:p,requestedSections:['stress'],analysisGuidance:{...G.forRequest(['stress'],p.person.mbti),editorialBlueprint:{stress:o}}},tasks=require('./report-generation-request').compile(req).task.chapters.stress.topics;
 const exposure=p.facts.stemConnections.exposure.find(x=>x.hiddenId===REFS[0]);
 if(!eq(refs.map(a=>[a.position,a.stem,a.tenGod,a.observedBehavior]),[['시지','戊','편관',false],['월간','庚','편인',false]])||!eq(edge.refs,REFS)||edge.elementalDirection!=='resource'||edge.realizedEffect!==false||edge.relativeStrength!=='not-assessed'||edge.predictedIncomeOrBehavior!==false)return null;
 if(!eq([exposure.position,exposure.layer,exposure.exactExposure,exposure.exactVisibleMatches],['hour','residual',false,[]]))return null;
 if(p.chart.month[0]!=='庚'||!eq(tasks.response.sourceOwnedStressReading.sourceRefs,['natal.month.stem'])||tasks.response.sourceOwnedStressReading.mode!=='single'||!eq(tasks.trigger.sourceOwnedStressReading.sourceRefs,['natal.day.hidden.己','natal.month.hidden.戊']))return null;
 if(require('./report-native-stress-reader').qualify(req)||require('./report-chapter-selection').editorialOmission('stress',{mode:'adaptive-v1',readerQuestion:p.person.readerDecision})!=='no-specific-buyer-stress-question')return null;
 const proof={kind:CTX,refs,edge,exposure,sourceRefs:REFS.slice(),originalResponseSource:['natal.month.stem'],ownerRefs,triggerPairDistinct:true,typedContextRequired:false,observedActualBehavior:false,actualStressAssessed:false,actualHealthDiagnosed:false,actualRecoveryAssessed:false,actualEffectAssessed:false,sourceReuseDisclosed:true,oldLiteralSatisfied:false,archiveAuthority:false};return {...proof,binding:Family.h({p,proof})};
 }catch{return null}}
function row(p,c){const proof=source(p);if(c!==CTX||!proof)return null;return {topic:'stress.response',label:'급한 수정 부탁과 확인할 내용',text:'오늘까지 안내문을 고쳐 달라는 부탁을 받았다고 가정해 보세요. 마감 시각을 들었다는 답과 어느 문장을 어떻게 바꾸라는 뜻인지 이해했다는 답은 다릅니다. 수정할 문장이 특정되지 않았다면 보내 준 안내문에서 어느 부분을 가리키는지 물을 수 있습니다. 기한에 답했다고 해서 수정해야 할 내용까지 알아낸 것은 아니기 때문입니다.\n\n태어난 시간 안쪽에서는 뜻밖의 요구에 대응하는 뜻, 태어난 달 겉에서는 낯선 내용을 이해하는 뜻을 살핍니다. 전통 계산에서 앞 글자가 뒤 글자를 뒷받침하는 방향입니다. 다만 이 배치가 있다는 이유로 실제 급한 부탁에 어떻게 답하시는지, 부담이 줄었는지를 알 수는 없습니다.',basis:{refs:REFS.slice(),interpretation:'출생시간 안쪽 여분 戊 편관에서 출생월 겉 庚 편인으로 토가 금을 생하는 방향입니다. 겉에 그대로 드러나지 않는 시간의 戊는 기존 기준 변경을 살핀 월의 戊와 다른 위치이며, 표현 풀이에서 이미 다룬 시간 戊 및 직업 풀이의 월 庚를 새 독립 원소로 계산하지 않습니다. 강약, 격국, 실제 생조 효과를 확정하지 않습니다.',condition:'가상의 같은 급한 안내문 수정 요청에서 마감 시각을 확인하는 답과 변경 대상 문장이 무엇인지 확인하는 답은 별개의 정보라는 질문을 다룹니다. 일반 기준의 적용 범위나 감정 표현·직업 성과 평가와 구별합니다.',limit:'실제 요청, 행동, 부담, 건강, 회복, 이해력, 요청 감소 또는 결과를 확인하거나 예측하지 않습니다.'},proof};}
module.exports=Object.freeze({CTX,REFS,ownerRefs,source,row});
