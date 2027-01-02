'use strict';
// Source-bound summary projection, not another paid topic or authority.
// The parent assembly verifies the actual current-run ledger before calling.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,isProxy=require('node:util').types.isProxy,C=require('node:crypto'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function plain(x,seen=new WeakSet(),depth=0){if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;if(x===undefined||typeof x!=='object'||depth>35||isProxy(x)||seen.has(x))return false;const proto=Object.getPrototypeOf(x);if(proto!==Object.prototype&&proto!==Array.prototype)return false;seen.add(x);for(const k of Reflect.ownKeys(x)){if(typeof k!=='string')return false;const d=Object.getOwnPropertyDescriptor(x,k);if(!d||!Object.hasOwn(d,'value')||k!=='length'&&!d.enumerable||!plain(d.value,seen,depth+1))return false}seen.delete(x);return true}
const specs={
 'career.workstyle':[['natal.month.hidden.丙','정인'],['natal.hour.hidden.辛','식신']],
 'career.growth':[['natal.month.hidden.甲','정관'],['natal.month.hidden.丙','정인']],
 'relationship.closeness':[['natal.day.hidden.乙','편관']],
 'relationship.expression':[['natal.hour.hidden.辛','식신'],['natal.day.hidden.乙','편관']]
};
function source(packet,rows,verifyWorkstyleProjection){try{
 if(!plain(packet)||!plain(rows)||!Array.isArray(rows)||rows.length!==35||!I.verify(packet).pass||!eq(F.build(packet.calculationInput,2027),packet))return null;
 const type=packet.person.mbti;if(!/^[EI][SN][TF][JP]$/.test(type)||packet.calculationInput.mbti!==type)return null;
 const all=new Map(rows.map(r=>[r.topicId,r]));if(all.size!==35)return null;
 function cp(id){const r=all.get(id);if(!r||r.actualCurrentRunOwnerVerified!==true||r.meta?.actualCurrentRunOwnerVerified!==true||r.row?.topicId!==id||!r.row?.text||!r.row?.label)return null;const {checkpointDigest,...body}=r;if(checkpointDigest!==h(body))return null;return r}
 const atoms=new Map(B.build(packet).map(x=>[x.id,x]));
 for(const [id,refs] of Object.entries(specs)){const r=cp(id);if(!r)return null;
   const expected=refs.map(([ref,role])=>{const a=atoms.get(ref);A(a&&a.tenGod===role&&a.observedBehavior===false);return{ref,digest:h(a)}});
   if(id==='career.workstyle'){
    const oldRefs=refs.map(x=>x[0]),receipt=r.meta.workstyleAdditiveReceipt,extra=atoms.get('natal.month.hidden.甲');
    if(typeof verifyWorkstyleProjection!=='function'||verifyWorkstyleProjection(r,oldRefs)!==true||!receipt||receipt.oldFreeRecapBodyExact!==true||receipt.oldBasisRetained!==true||receipt.baseOnlyStillTrue!==true||receipt.independentPaidValueApproved!==false||!eq(receipt.oldNativeRefs,oldRefs)||!extra||extra.tenGod!=='정관'||extra.observedBehavior!==false||!eq(r.row.basis.refs,[...oldRefs,extra.id])||!eq(r.meta.sourceEvidence,[...expected,{ref:extra.id,digest:h(extra)}]))return null;
   }else if(!eq(r.row.basis.refs,refs.map(x=>x[0]))||!eq(r.meta.sourceEvidence,expected))return null;
 }
 for(const [id,owners]of [['career.growth',['saju_core.strength','career.workstyle']],['relationship.expression',['career.workstyle','relationship.closeness']]]){const r=cp(id);if(!eq(r.meta.ownerObligations.map(x=>x.topicId),owners))return null;for(const o of r.meta.ownerObligations){const prior=cp(o.topicId);if(!prior||o.acceptedCheckpointDigest!==prior.checkpointDigest||o.bodyDigest!==h(prior.row.text)||o.evidenceDigest!==h(prior.row.basis)||o.actualCurrentRunOwnerVerified!==true)return null;}}
 const plan=cp('mbti_contradiction.planning');if(!plan||plan.meta.actualNativePreflightPassed!==true||!eq(plan.row.basis.refs,['person.mbti'])||!eq(plan.meta.sourceEvidence,[{ref:'person.mbti',digest:h(type)}]))return null;
 const insight=cp('integrated_judgment.insight'),trade=cp('integrated_judgment.tradeoff');if(!insight||!trade||trade.meta.ownerObligations.length!==1||trade.meta.ownerObligations[0].acceptedCheckpointDigest!==insight.checkpointDigest||trade.meta.ownerObligations[0].bodyDigest!==h(insight.row.text)||trade.meta.ownerObligations[0].evidenceDigest!==h(insight.row.basis))return null;
 if(!insight.meta.ownerObligations.some(o=>o.topicId==='mbti_contradiction.planning'&&o.actualCurrentRunOwnerVerified===true&&o.acceptedCheckpointDigest===plan.checkpointDigest&&o.bodyDigest===h(plan.row.text)&&o.evidenceDigest===h(plan.row.basis)))return null;
 const t=trade.meta.arithmetic;const e=Object.fromEntries(trade.meta.typedEvidence.map(x=>{A(x.observedActualBehavior===false);return[x.path,x.value]}));const pre='reader_context.full35.integratedMoney.';
 if(e[pre+'scope']!=='confirmed-same-fund-same-decision-nonoverlap'||!['retain','repay','both','neither'].includes(t.fixedChoice)||!eq([e[pre+'availableWon'],e[pre+'retainWon'],e[pre+'repayWon'],e[pre+'fixedChoice']],[t.available,t.retain,t.repay,t.fixedChoice])||t.insightCheckpointDigest!==insight.checkpointDigest)return null;
 if(![t.available,t.retain,t.repay].every(x=>typeof x==='string'&&/^\d+$/.test(x)))return null;
 const avail=BigInt(t.available),reta=BigInt(t.retain),repay=BigInt(t.repay),gap=avail-reta-repay;
 if(t.difference!==gap.toString()||t.total!==(reta+repay).toString())return null;
 return {type,gap,available:avail,retain:reta,repay,checkpointDigests:[...Object.keys(specs),'mbti_contradiction.planning','integrated_judgment.insight','integrated_judgment.tradeoff'].map(id=>({id,digest:cp(id).checkpointDigest})),sourceOwnershipComparisonOnly:true,actualReportAuthority:false};
 }catch{return null}}
const won=x=>x%10000n===0n?(x/10000n).toLocaleString('en-US')+'만원':x.toLocaleString('en-US')+'원';
function project(packet,rows,verifyWorkstyleProjection){const s=source(packet,rows,verifyWorkstyleProjection);if(!s)return null;
 const money=s.gap<0n?'남겨 둘 돈과 갚으려는 돈을 합치면 입력한 자금에서 '+won(-s.gap)+'이 모자랍니다.':s.gap===0n?'남겨 둘 돈과 갚으려는 돈을 합치면 입력한 자금과 같습니다.':'남겨 둘 돈과 갚으려는 돈을 합치고 '+won(s.gap)+'이 남습니다.';
 const p=s.type[3]==='P';
 const style=p?'입력하신 유형은 새 정보에 맞춰 계획을 조정할 여지를 선호합니다. 바꿀 수 있는 일과 먼저 결정해야 할 시점을 나누어 살펴볼 수 있습니다.':'입력하신 유형은 계획을 미리 정리하는 쪽을 선호합니다. 정해 둔 일정과 새 정보가 들어오면 바꿔야 할 부분을 나누어 살펴볼 수 있습니다.';
 return {cover:{headline:'적금과 대출, 그리고 일과 관계의 풀이',description:'지금 고민하시는 돈 문제부터 일에서 무엇을 익혔는지, 가까운 사람에게 어떻게 답할지 살펴봅니다. 출생 정보에 따른 전통 풀이와 직접 알려주신 내용은 구별해서 정리했습니다.',keywords:['금전 계획','일을 배우는 방식','가까운 관계','2027년'],highlights:[{sectionId:'integrated_judgment',title:'남길 돈과 갚을 돈',description:money},{sectionId:'career',title:'방법을 배운 일과 직접 해낸 일',description:'같이 만든 결과물과 내가 익힌 과정을 구별해 일하는 방식을 살펴봅니다.'},{sectionId:'relationship',title:'고마운 마음과 도움의 범위',description:'제안에 고마워하는 마음과 지금 도울 수 있는 일은 따로 전할 수 있습니다.'}]},body: '일에서는 배운 방법과 직접 확인한 결과를 따로 살펴보세요. 가까운 사람을 도울 때도 같이 해 줄 일과 상대가 직접 결정할 일을 나누어 생각해 볼 수 있습니다. '+style,
 strengths:['새 일을 배울 때 방법부터 익히고, 자신이 해 본 과정을 따로 보여 줄 수 있도록 하면 공동 작업에서 무엇을 배웠는지 확인하기 좋습니다.','부탁을 받았을 때 고마운 마음과 지금 도움을 주기 어려운 부분을 함께 말하는 방법을 살펴볼 수 있습니다.'],
 watchouts:['함께 만든 결과가 괜찮아도 각 사람이 어떤 과정을 익혔는지까지 확인된 것은 아닙니다.','가까운 사람을 돕는다고 해서 그 사람이 직접 해야 할 선택까지 맡을 필요는 없습니다.'],
 sourceOwnershipComparisonOnly:true,actualReportAuthority:false,checkpointDigests:s.checkpointDigests};}
module.exports=Object.freeze({project});
