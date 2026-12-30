'use strict';
// Pure test-only source-bound relationship reader. No provider or real outcome claim.
const {isDeepStrictEqual:eq}=require('node:util');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance');
const B=require('./report-paid-interpretive-bridge'),old=require('./report-paid-day-closeness-reader');
const label='다른 물건을 구하는 일과 약속을 바꾸는 일';
const interpretation='가까운 사람과 이미 정한 약속이 있을 때 새 방법을 찾는 것과 상대의 동의를 얻는 것은 다른 일입니다. 전통 사주에서는 태어난 날의 세 안쪽 글자를 바깥에서 필요한 물건을 마련하는 일, 서로 지키기로 한 책임, 기존 방식을 바꾸자는 제안으로 읽습니다. 다른 방법을 제안하면 필요한 물건을 구하는 데 도움이 될 수 있고, 물건을 구하면 맡은 약속을 지키는 데 도움이 될 수 있습니다. 다만 새 제안이 이미 정한 약속과 부딪칠 수도 있다고 풀이합니다.';
const scene='예를 들어 두 사람이 함께 읽을 책을 빌리고 일요일까지 돌려주기로 했다고 해 봅시다. 한 사람이 다른 곳에서 같은 책을 구하자고 제안하면 책을 빌릴 방법이 하나 더 생깁니다. 새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.';
const limit='책 대여 이야기는 세 관계를 쉽게 떠올리기 위한 가상의 예입니다. 상대가 실제로 동의할지, 감정이나 관계에 어떤 변화가 있을지, 세 관계 중 어느 것이 더 강할지는 뜻하지 않습니다.';
function build(packet,topic,source){
 if(!packet?.calculationInput||packet.status!=='ready'||!topic||!source)throw Error('CLOSENESS_V2_PACKET_REQUIRED');
 const actual=F.build(packet.calculationInput,packet.targetYear?.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))throw Error('CLOSENESS_V2_CALCULATION_DRIFT');
 const plan=G.preflight(actual).relationship.topicTasks.closeness;
 if(!plan||topic.mode!==plan.mode||!eq(topic.allowedSourceRefs,plan.allowedSourceRefs)||!Array.isArray(topic.citableFacts))throw Error('CLOSENESS_V2_SCOPE_DRIFT');
 const all=require('./report-fact-bindings').build(actual),rows=plan.allowedSourceRefs.map(ref=>all.find(r=>r.id===ref)),citable=topic.citableFacts.filter(r=>r?.id?.startsWith('natal.'));
 if(rows.length!==citable.length||rows.some((r,i)=>!r||!eq(source[r.id],r)||!['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>r[k]===citable[i]?.[k])))throw Error('CLOSENESS_V2_LEDGER_DRIFT');
 const rebuilt=B.build({chapterId:'relationship',topicId:'closeness',topic:{...plan,citableFacts:rows},packet:actual});
 if(!eq(rebuilt,topic.sourceOwnedInterpretiveThesis??null))throw Error('CLOSENESS_V2_SELECTION_DRIFT');
 const triad=old.buildTriad(actual,topic,source);
 if(!eq(triad,topic.sourceOwnedClosenessTriad??null))throw Error('CLOSENESS_V2_LEGACY_TRIAD_DRIFT');
 if(!triad)return null;
 if(rebuilt?.exactStemBridge||rebuilt?.classicalMonthQuestion)return null;
 const refs=['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁'],categories=['편재','정관','상관'];
 const [a,b,c]=refs.map(ref=>rows.find(row=>row.id===ref));
 const directional=[B.exactElementRelation(c,a),B.exactElementRelation(a,b),B.exactElementRelation(c,b)];
 if(triad.kind!=='verified-day-closeness-triad-v1'||!eq(refs,triad.sourceRefs)||!eq(categories,triad.categories)||!eq(directional,triad.directions)||!eq(directional.map(d=>d.elementalDirection),['resource','resource','control-on-day'])||directional.some(d=>d.realizedEffect!==false||d.predictedIncomeOrBehavior!==false)||triad.additionalPaidTopic!==false||triad.independentPaidValueApproved!==false||triad.personalOutcomeObserved!==false)throw Error('CLOSENESS_V2_DIRECTION_DRIFT');
 return Object.freeze({kind:'verified-relationship-closeness-reader-v2',sourceRefs:Object.freeze([...refs]),title:triad.title,keyJudgment:triad.keyJudgment,label,text:[interpretation,scene,limit].join('\n\n'),interpretation,condition:triad.condition,limit,legacyTriadRetained:true,candidateOnly:true,additionalPaidTopic:false,independentPaidValueApproved:false,personalOutcomeObserved:false,saleApproved:false});
}
module.exports={build};
