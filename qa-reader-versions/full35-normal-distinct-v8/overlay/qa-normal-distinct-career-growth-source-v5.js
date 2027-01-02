'use strict';
// Pure source family only; current-run owners are required by normal runner.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),RP=require('./report-reader-policy'),Family=require('./qa-normal-backup83-current-family'),h=Family.h;
const CTX='backup83-growth-transfer-understanding-v1',REFS=Object.freeze(['natal.month.stem','natal.month.hidden.庚']);
function source(p){try{
 if(!Family.valid(p)||!I.verify(p).pass||!eq(F.build(p.calculationInput,2027),p))return null;
 const bs=B.build(p),rows=REFS.map(k=>bs.find(x=>x.id===k)),cmd=p.facts.structuralEvidence.monthCommand,ex=p.facts.stemConnections.exposure.find(x=>x.hiddenId===REFS[1]),task=G.preflight(p).career.topicTasks.growth;
 if(!eq(rows.map(x=>[x.position,x.layer,x.stem,x.tenGod,x.observedBehavior]),[['월간','천간','庚','편인',false],['월지','지장간','庚','편인',false]])||cmd.branch!=='申'||cmd.mainHiddenStem!=='庚'||cmd.mainHiddenStemTenGod!=='편인'||ex.position!=='month'||ex.layer!=='main'||ex.exactExposure!==true||!eq(ex.exactVisibleMatches.map(x=>[x.id,x.samePillar]),[[REFS[0],true]])||!eq(ex.sameElementDifferentStemVisibleIds,[])||task.mode!=='use-primary'||!eq(task.allowedSourceRefs,REFS))return null;
 return {kind:CTX,refs:REFS.slice(),rows,cmd,ex,packetBinding:h(p),sameRoleCount:1,actualLearningAssessed:false,priorPublicRecapReused:true,newIndependentTraditionalMechanism:false,saleApproved:false};
 }catch{return null}}
function row(p,c){if(c!==CTX)return null;const s=source(p);if(!s)return null;
 const r={label:'설명 없이 달라진 예를 풀어 보는 일',text:'교육 중에 안내자가 알려 준 순서대로 한 번 따라 하는 상황과, 조금 다른 예를 혼자 풀어 보고 생각한 이유를 설명하는 상황은 다릅니다. 예를 들어 엑셀 교육에서 같은 표로 실습을 마쳤다면, 열의 위치가 바뀐 새 표에서 어떤 항목을 기준으로 계산했는지 설명해 볼 수 있습니다. 정답만 맞는지가 아니라 주어진 설명에서 무엇을 이해했는지 확인하려는 예입니다.\n\n태어난 달의 겉과 안쪽에는 새로운 내용을 자기 방식으로 이해하고 배우는 같은 뜻이 있습니다. 앞에서 살핀 풀이와 같은 글자이므로 별개의 학습 능력 두 가지로 보지는 않습니다. 앞의 일 방식 풀이가 원리를 이해했는지와 결과물이 맞는지를 구별했다면, 여기서는 새 예에서 스스로 설명해 볼 수 있는지 살피는 질문입니다. 실제 배움의 정도나 평가 결과는 확인하지 않았습니다.',basis:{refs:REFS.slice(),interpretation:'태어난 달의 겉 庚 편인과 달의 중심 안쪽 庚 편인은 동일 글자·동일 전통 분류입니다. 서로 다른 능력 또는 두 개의 기전이 아닙니다. 사주 기본 풀이와 업무 방식의 원리 이해 뜻을 그대로 재사용하여 가상의 개인 학습 확인 질문으로 범위를 좁힙니다.',condition:'같은 자료 그대로 따라 하는 실습과 달라진 자료의 계산 근거를 자기 말로 설명하는 일을 구별하는 가상의 교육 상황입니다. 실제 교육 여부나 자료·평가 조건을 알려 받은 것은 아닙니다.',limit:'실제 학습 능력, 독립 작업 능력, 자격, 평가 결과나 성장·성과를 판단하지 않습니다. 같은 분류의 두 위치를 효과 두 개로 세지 않습니다.'},proof:s};
 A.deepEqual(RP.errors([r.label,r.text]),[]); return r}
module.exports=Object.freeze({CTX,REFS,source,row});
