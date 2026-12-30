'use strict';
// Pure test-only source-owned teamwork reader. No provider or real outcome claim.
const {isDeepStrictEqual:eq}=require('node:util');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance');
const B=require('./report-paid-interpretive-bridge'),old=require('./report-paid-career-teamwork-reader');
const names={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'};
const where=r=>{const [,p,l]=r.ref.split('.');if(!names[p]||!['stem','hidden'].includes(l))throw Error('TEAMWORK_V2_POSITION_DRIFT');return names[p]+'의 '+(l==='stem'?'윗글자':'아랫글자 속 한 글자');};
const role={'비견':'각자 맡을 몫','겁재':'공동으로 쓰는 자원의 배분','정관':'미리 정해 놓은 규칙과 책임','편관':'예상하지 못한 요구에 대응할 책임'};
const variants={
 '비견/정관':{
 label:'작업 배분과 마지막 확인 책임',
 opening:'동료끼리 담당 작업을 바꿀 수 있어도 최종 확인 책임까지 자동으로 넘어가지는 않습니다.',
 direction:'미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다.',
 scene:'동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.'},
 '겁재/정관':{
 label:'공동 장비 배분과 안전 책임',
 opening:'함께 쓰는 장비의 순서를 바꾸려면 그 장비의 사용 기준도 지켜야 합니다.',
 direction:'함께 정해 둔 사용 기준과 책임이 공용 자원을 어떻게 나눌 수 있는지 정하는 관계로 읽습니다.',
 scene:'예를 들어 작업자가 한 대의 장비를 번갈아 쓴다고 가정해 보겠습니다. 먼저 쓰기로 한 사람과 순서를 바꿀 수 있더라도 장비 점검이나 사용 시간에 관한 약속까지 없어진 것은 아닙니다. 장비를 배분하는 일과 사용 전 점검 책임을 맡는 일은 별개입니다.'},
 '비견/편관':{
 label:'추가 요청과 기존 작업 분담',
 opening:'예정에 없던 요청을 맡게 되면 기존 작업 가운데 누가 무엇을 끝낼 수 있는지부터 다시 정해야 할 수 있습니다.',
 direction:'예상하지 못한 요구에 대응해야 할 범위가 각자가 맡을 수 있는 몫을 달라지게 하는 관계로 읽습니다.',
 scene:'두 사람이 작업을 나누어 맡은 중 갑자기 추가 검사를 요청받았다고 가정해 봅시다. 한 사람이 검사를 하겠다고 해도 그 사람이 맡았던 기존 작업을 누가 언제까지 처리할지는 별도로 정해야 합니다. 새 요청을 맡을 책임과 남은 작업의 분담을 함께 확인하는 상황입니다.'},
 '겁재/편관':{
 label:'갑작스러운 요청과 함께 쓰는 장비',
 opening:'갑자기 추가 작업이 생기면 한정된 장비를 누가 쓸지 다시 정해야 할 수 있습니다.',
 direction:'갑작스러운 요구를 처리해야 할 범위가 함께 쓰는 자원을 어떻게 배분할 수 있는지 정하는 관계로 읽습니다.',
 scene:'두 사람이 같은 장비를 쓰는 중 한쪽에서 추가 검사를 해야 한다는 요청이 들어왔다고 가정해 보겠습니다. 검사에 필요한 시간만큼 장비를 쓰는 순서를 조정하더라도 다른 작업의 완료 시간을 그대로 지킬 수 있는지는 다시 따져야 합니다. 새 요청의 처리 조건과 실제 장비 배분은 따로 살펴야 합니다.'}
};
function sameRow(a,b){return !!a&&!!b&&['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>a[k]===b[k]);}
function build(packet,topic,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!topic||!source)throw Error('TEAMWORK_V2_PACKET_REQUIRED');
 const actual=F.build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))throw Error('TEAMWORK_V2_CALCULATION_DRIFT');
 const plan=G.preflight(actual).career.topicTasks.teamwork;
 if(!plan||topic.mode!==plan.mode||!eq(topic.allowedSourceRefs,plan.allowedSourceRefs)||!Array.isArray(topic.citableFacts))throw Error('TEAMWORK_V2_SCOPE_DRIFT');
 if(plan.mode==='state-limits')return null;
 const all=require('./report-fact-bindings').build(actual),rows=plan.allowedSourceRefs.map(ref=>all.find(r=>r.id===ref)),citable=topic.citableFacts.filter(r=>r?.id?.startsWith('natal.'));
 if(rows.length!==citable.length||rows.some((r,i)=>!r||!sameRow(citable[i],r)||!eq(source[r.id],r)))throw Error('TEAMWORK_V2_LEDGER_DRIFT');
 const rebuilt=B.build({chapterId:'career',topicId:'teamwork',topic:{...plan,citableFacts:rows},packet:actual});
 if(!eq(rebuilt,topic.sourceOwnedInterpretiveThesis??null))throw Error('TEAMWORK_V2_SELECTION_DRIFT');
 const handover=old.build(actual,topic,source);
 if(!eq(handover,topic.sourceOwnedTeamworkHandover??null))throw Error('TEAMWORK_V2_LEGACY_HANDOVER_DRIFT');
 if(!rebuilt||rebuilt.exactStemBridge||rebuilt.classicalMonthQuestion)return null;
 const roles=rebuilt.sourceRoles,variant=variants[roles?.map(x=>x.tenGod).join('/')];
 if(!variant||rebuilt.sourceElementRelation?.elementalDirection!=='day-controls')return null;
 const selected=roles.map(r=>rows.find(x=>x.id===r.ref)),refs=selected.map(x=>x.id),rel=B.exactElementRelation(...selected),dc=rebuilt.sourceDecisionContrast;
 if(rebuilt.kind!=='paid-source-owned-interpretive-thesis-v1'||rebuilt.topic!=='career.teamwork'||rebuilt.claimedRealWorldOutcome!==false||rebuilt.traditionalPriorityAssessed!==false||!eq(rel,rebuilt.sourceElementRelation)||!eq(refs,rel.refs)||new Set(refs).size!==2||rel.relativeStrength!=='not-assessed'||rel.realizedEffect!==false||rel.predictedIncomeOrBehavior!==false||dc?.kind!=='chart-owned-two-source-decision-contrast-v1'||dc.firstSourceRef!==refs[0]||dc.secondSourceRef!==refs[1]||dc.direction!=='day-controls'||dc.directionalOwner!=='second'||dc.observedCustomerChoice!==false||dc.realizedInfluence!==false||dc.traditionalPriorityChosen!==false)throw Error('TEAMWORK_V2_DIRECTION_DRIFT');
 const first=where(roles[0]),second=where(roles[1]);
 const interpretation='전통 사주에서 '+first+'는 '+role[roles[0].tenGod]+'을, '+(first===second?'같은 곳의 또 다른 글자는':second+'는')+' '+role[roles[1].tenGod]+'을 뜻합니다. '+variant.direction;
 const limit='이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다.';
 return Object.freeze({kind:'verified-career-teamwork-reader-v2',sourceRefs:Object.freeze(refs),label:variant.label,text:[variant.opening+' '+interpretation,variant.scene,limit].join('\n\n'),interpretation,condition:variant.scene,limit,legacyHandoverRetained:Boolean(handover),candidateOnly:true,additionalPaidTopic:false,independentPaidValueApproved:false,observedWorkOutcome:false,saleApproved:false});
}
module.exports={build};
