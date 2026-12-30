'use strict';
// Pure test-only reader candidate; no provider, payment, persistence or real outcome claim.
// Exact two-choice savings/loan question only; no financial recommendation or actual outcome.
const {isDeepStrictEqual:eq}=require('node:util');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance');
const bridge=require('./report-paid-interpretive-bridge'),domain=require('./report-paid-reader-question-domain');
const Q1='적금을 유지할지 대출을 상환할지 고민입니다.',Q2='대출을 상환할지 적금을 유지할지 고민입니다.';
const label='적금과 대출, 정기 부담과 남길 돈';
const save='적금을 유지하는 경우에는 매달 약정 금액을 넣고도 생활비와 비상금이 남는지, 적금 밖에서 따로 마련할 돈은 없는지 살펴보는 것이 기준입니다.';
const loan='대출을 상환하는 경우에는 갚고 나서 매달 부담할 상환액이 어떻게 달라지는지, 상환에 쓸 돈을 마련한 뒤에도 생활에 필요한 현금이 남는지 살펴보는 것이 기준입니다.';
const interpretation='꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다.';
const condition='적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다.';
const limit='실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다.';
const meaning=Object.freeze({year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'});
function position(r){
 const [,p,layer]=r.ref.split('.');
 if(!meaning[p]||!['stem','hidden'].includes(layer))throw Error('SPENDING_V2_POSITION_DRIFT');
 return meaning[p]+'의 '+(layer==='stem'?'윗글자':'아랫글자 속 한 글자');
}
function sameRow(a,b){return !!a&&!!b&&['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>a[k]===b[k]);}
function build(packet,topic,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!topic||!source)throw Error('SPENDING_V2_PACKET_REQUIRED');
 const actual=F.build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))
  throw Error('SPENDING_V2_CALCULATION_DRIFT');
 const q=actual.person.readerDecision;
 if(![Q1,Q2].includes(q))return null;
 const money=G.preflight(actual).money,plan=money.topicTasks.spending;
 if(!plan||topic.mode!==plan.mode||!eq(topic.allowedSourceRefs,plan.allowedSourceRefs)||!Array.isArray(topic.citableFacts))throw Error('SPENDING_V2_SCOPE_DRIFT');
 if(plan.mode==='state-limits')return null;
 const all=require('./report-fact-bindings').build(actual);
 const rows=plan.allowedSourceRefs.map(ref=>all.find(r=>r.id===ref));
 const citable=topic.citableFacts.filter(r=>r?.id?.startsWith('natal.'));
 if(rows.length!==citable.length||rows.some((r,i)=>!r||!sameRow(citable[i],r)||!eq(source[r.id],r)))throw Error('SPENDING_V2_LEDGER_DRIFT');
 const rebuilt=bridge.build({chapterId:'money',topicId:'spending',topic:{...plan,citableFacts:rows},packet:actual});
 if(!eq(rebuilt,topic.sourceOwnedInterpretiveThesis??null))throw Error('SPENDING_V2_SELECTION_DRIFT');
 if(!rebuilt||rebuilt.exactStemBridge)return null;
 const roles=rebuilt.sourceRoles;
 if(roles?.length!==2||roles[0].tenGod!=='정재'||roles[1].tenGod!=='편재'||rebuilt.sourceElementRelation?.elementalDirection!=='same-element')return null;
 const selected=roles.map(r=>rows.find(row=>row.id===r.ref)),refs=selected.map(r=>r.id);
 const relation=bridge.exactElementRelation(...selected),contrast=rebuilt.sourceDecisionContrast;
 if(rebuilt.kind!=='paid-source-owned-interpretive-thesis-v1'||rebuilt.topic!=='money.spending'||rebuilt.claimedRealWorldOutcome!==false||rebuilt.traditionalPriorityAssessed!==false||
    !eq(relation,rebuilt.sourceElementRelation)||!eq(refs,relation.refs)||new Set(refs).size!==2||relation.relativeStrength!=='not-assessed'||relation.realizedEffect!==false||relation.predictedIncomeOrBehavior!==false||
    contrast?.kind!=='chart-owned-two-source-decision-contrast-v1'||contrast.firstSourceRef!==refs[0]||contrast.secondSourceRef!==refs[1]||contrast.direction!=='same-element'||contrast.directionalOwner!=='neither'||contrast.observedCustomerChoice!==false||contrast.realizedInfluence!==false||contrast.traditionalPriorityChosen!==false)
  throw Error('SPENDING_V2_DIRECTION_DRIFT');
 const scoped=domain.route(q,{money:{anchor:money.anchorTopic,topics:{earning:money.topicTasks.earning,spending:{...plan,citableFacts:rows,sourceOwnedInterpretiveThesis:rebuilt}}}});
 if(!scoped||!eq(scoped,topic.buyerCurrentQuestion)||!eq(scoped.sourceRefs,refs)||scoped.verifiedRoleMode!=='two-verified-traditional-roles')throw Error('SPENDING_V2_BUYER_SCOPE_DRIFT');
 const first=position(roles[0]),second=position(roles[1]);
 const opening='돈을 꾸준히 관리하는 계획과 필요한 때 따로 마련할 돈을 구분하는 풀이입니다. 전통 사주에서 '+first+'는 꾸준한 자원 관리를, '+(first===second?'같은 곳의 또 다른 글자':second)+'는 외부에서 자원을 마련하는 일을 뜻합니다. 두 글자는 같은 계열로 분류되지만 어느 한쪽이 다른 쪽을 돕거나 누르는 관계는 아닙니다.';
 const text=[opening,q===Q1?save+' '+loan:loan+' '+save,'두 전통적 관점은 적금과 대출 중 한쪽을 골라 주는 기준이 아니라, 어느 선택에서든 정기적으로 들어갈 돈과 따로 마련할 돈을 구별해 보는 기준입니다.'].join('\n\n');
 return Object.freeze({kind:'verified-money-spending-reader-v2',sourceRefs:Object.freeze(refs),label,text,interpretation,condition,limit,question:q,
  candidateOnly:true,additionalPaidTopic:false,independentPaidValueApproved:false,observedCustomerChoice:false,financialOutcomeVerified:false,traditionalPriorityAssessed:false,saleApproved:false});
}
module.exports={build,Q1,Q2};
