'use strict';
// Scratch-only keyless candidate. Port localRequire to regular relative require.
const eq=require('node:util').isDeepStrictEqual;
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),I=require('./report-paid-annual-integrated-scope'),T=require('./report-paid-annual-time-layer'),A=require('./report-paid-annual-reading'),B=require('./report-fact-bindings');
const themes=Object.freeze({
 비견:['내가 맡을 몫','자기 몫을 직접 맡는 일','여럿이 일을 나누는 상황이라면, 내 담당 부분이 어디까지인지와 다른 사람이 맡은 부분을 구별해 볼 수 있습니다.'],
 겁재:['함께 쓰는 자원과 몫','같은 자원이나 부담을 다른 사람과 나누는 일','공동으로 물건을 마련한다면 각자의 사용량과 분담 금액이 같은 기준인지 먼저 확인하는 질문입니다.'],
 식신:['만들어 내놓는 결과물','배운 것을 써서 결과물을 완성하는 일','어떤 물건을 만들기로 했다면 무엇을 완성해야 하는지, 완성품을 확인할 기준은 무엇인지 나누어 볼 수 있습니다.'],
 상관:['익숙한 방식을 다시 살피는 해','기존 방법에 대한 표현과 개선을 제안하는 일','가령 어떤 작업의 방법을 바꾸려 한다면 새 방식의 장점과 아직 확인하지 못한 문제를 나누어 따져 볼 수 있습니다.'],
 정재:['꾸준히 들어가는 돈의 관리','정해진 비용과 자원을 꾸준히 관리하는 일','매달 낼 비용이 정해져 있다면 계약된 금액과 실제 사용량이 일치하는지 살피는 질문입니다.'],
 편재:['필요한 자원을 구하는 방법','필요한 자원, 곧 돈이나 물건을 여러 곳에서 마련하는 일','가령 필요한 물건을 구한다면 값뿐 아니라 공급 가능한 수량과 납품 조건도 따로 비교하는 질문입니다.'],
 정관:['정해진 역할과 확인 책임','정해진 역할과 규칙에 맞춰 맡은 일을 확인하는 일','가령 이미 정해진 인계 절차가 있다면 누가 확인하고 누구에게 넘기는지가 분명한지 돌아볼 수 있습니다.'],
 편관:['뜻밖의 요청을 맡는 범위','예상하지 못한 요구나 책임에 대응하는 일','갑자기 추가 요청을 받는 상황이라면 이미 맡은 일과 새로 요청받은 작업의 범위를 따로 확인해 볼 수 있습니다.'],
 정인:['배운 내용과 도움의 활용','배움과 이미 제공되는 설명이나 도움을 살피는 일','어떤 내용을 배울 때는 받은 설명으로 무엇을 이해했는지, 추가 확인이 필요한 부분은 무엇인지 구별해 볼 수 있습니다.'],
 편인:['낯선 정보를 이해하는 방법','낯선 정보나 다른 관점에서 이해하는 일','익숙하지 않은 설명을 본다면 기존에 알던 내용과 새로 접한 내용이 어디서 달라지는지 확인하는 질문입니다.']
});
const START='2027-02-04 10:46:18',END='2028-02-04 16:31:13';
function build(packet,task,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!task||!source)throw Error('ANNUAL_CHANGE_V2_PACKET_REQUIRED');
 const actual=F.build(packet.calculationInput,2027);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','calculationPolicy','fortune','facts'].every(k=>eq(actual[k],packet[k])))throw Error('ANNUAL_CHANGE_V2_CALCULATION_DRIFT');
 const plan=G.preflight(actual),p=plan.year_2027.topicTasks.change;
 if(task.mode!==p.mode||task.sourcePath!==p.primaryEvidencePath||!eq(task.allowedSourceRefs,p.allowedSourceRefs??null)||!eq(task.requiredSourceKinds,p.requiredSourceKinds||[])||!eq(task.fallbackPaths,p.verifiedFallbackPaths))throw Error('ANNUAL_CHANGE_V2_PLAN_DRIFT');
 const scope=I.build(actual);
 if(!eq(scope,task.sourceOwnedAnnualIntegratedScope??null))throw Error('ANNUAL_CHANGE_V2_SCOPE_DRIFT');
 if(!scope||task.mode!=='use-primary')return null;
 if(scope.annualStem!=='丁'||scope.annualPillar!=='丁未'||scope.sourceRef!=='facts.annualTenGods'||!eq(source[scope.sourceRef],actual.facts.annualTenGods))throw Error('ANNUAL_CHANGE_V2_SOURCE_DRIFT');
 const ledger=Object.fromEntries(B.build(actual).map(x=>[x.id,x])),repeatRefs=Object.entries(ledger).filter(([k,v])=>k.startsWith('natal.')&&v.stem===scope.annualStem&&v.tenGod===scope.annualGod).map(([k])=>k);
 for(const ref of repeatRefs)if(!eq(source[ref],ledger[ref]))throw Error('ANNUAL_CHANGE_V2_REPEAT_LEDGER_DRIFT');
 const work=A.workComparisonInYear(plan),repeat=work?null:I.repeatedDayDemand(actual,source);
 // Existing normal whole-natal merge or local time-layer restoration owns this slot.
 // Reject forged merge metadata; omit even in standalone if actual plan has a merge.
 if(task.annualWorkInYearRef&&task.annualWorkInYearRef!==work||task.annualRepeatedDayDemandRef&&task.annualRepeatedDayDemandRef!==repeat)throw Error('ANNUAL_CHANGE_V2_MERGE_DRIFT');
 if(work||repeat||T.forTask(actual,task,source)||scope.exactBirthMonthPillarRepeated)return null;
 const values=themes[scope.annualGod];if(!values)throw Error('ANNUAL_CHANGE_V2_ROLE_DRIFT');
 const kst=actual.calculationPolicy?.solarTermClock==='Asia/Seoul'&&actual.fortune?.source?.selectionPolicy==='kst-civil-sect1-full-ipchun-v1';
 if(kst&&(actual.fortune.source.targetSeasonStartLocal!==START||actual.fortune.source.targetSeasonEndLocalExclusive!==END))throw Error('ANNUAL_CHANGE_V2_SEASON_DRIFT');
 const season=kst?'사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다.':'사주에서 2027년은 입춘부터 이듬해 입춘 직전까지를 뜻합니다.';
 const [label,meaning,scene]=values;
 const text=[ '2027년 풀이에서 살펴볼 주제는 '+meaning+'입니다. 전통 사주에서 이 해에 표시되는 분류를 이해하기 위한 질문입니다.',scene,season+' 이 분류만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.'].join('\n\n');
 return Object.freeze({kind:'verified-annual-change-reader-v2',sourceRefs:['facts.annualTenGods'],label,text,interpretation:'2027년의 전통 분류에서 '+meaning+'을 살핍니다.',condition:'2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다.',limit:'새로운 역할이나 사건이 생긴다는 예측이 아닙니다.',annualGod:scope.annualGod,exactNatalRepeatRefs:repeatRefs,scope,verifiedKstSeason:kst?{start:START,endExclusive:END}:null,candidateOnly:true,additionalPaidTopic:false,noEventPrediction:true,saleApproved:false});
}
module.exports={build,themes};
