'use strict';
// Ordinary source-owned reader for already supported non-buyer money rows.
// The user's work/stress choice is never treated as a financial request.
const eq=require('node:util').isDeepStrictEqual,R=x=>require('./'+x);
const FLAG='paidNativeNonbuyerMoneyReader';
const KEY=Object.freeze({spending:'sourceOwnedNativeNonbuyerSpendingReader',risk:'sourceOwnedNativeStorageRiskReader'});
const QUESTIONS=new Set(['기존 일을 유지할지 새로운 기술을 배울지 고민입니다.','스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.','스트레스가 쌓여 계속할지 잠시 휴식을 취할지 고민입니다.']);
const copies=Object.freeze({
 'natal.month.hidden.癸|natal.year.stem':Object.freeze({label:'매달 남길 돈과 처음 필요한 돈',stems:['癸','壬'],scene:'예를 들어 작업 공간을 빌려 쓰기로 했다면 매달 내는 이용료와 처음에 장비를 빌리는 비용은 따로 생각해야 합니다. 장비를 마련해도 다음 달 이용료를 낼 돈은 남겨 둬야 합니다. 반대로 이용료를 마련했다고 필요한 장비까지 준비된 것은 아닙니다.'}),
 'natal.year.hidden.甲|natal.day.hidden.乙':Object.freeze({label:'구입할 돈과 계속 드는 비용',stems:['甲','乙'],scene:'예를 들어 냉장고를 들여놓으려면 구입할 돈이 필요하지만, 이후에는 매달 전기료도 듭니다. 구입할 수 있다고 유지비까지 감당할 수 있는 것은 아닙니다. 반대로 유지비를 낼 여유가 있어도 구입할 돈을 어디서 마련할지는 별개의 문제입니다.'})
});
function scope(p){
 return p?.stage==='body'&&[Object.prototype,null].includes(Object.getPrototypeOf(p))&&
 (eq(p.requestedSections,['money'])||eq(p.requestedSections,['money','career']))&&QUESTIONS.has(p.facts?.person?.readerDecision)&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&(/^qa.*Preview$/.test(k)||/^paidNative/.test(k)&&![FLAG,'paidNativeEarningReader','paidNativeWorkstyleReader','paidNativeCareerGrowthReader'].includes(k)))&&
 !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&!!p.facts?.calculationInput&&R('report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_NONBUYER_MONEY_SCOPE');
 return true;
}
function build(p,topic,t,source){
 if(!scope(p)||!Object.hasOwn(KEY,topic)||!t||!source)return null;
 const packet=p.facts,actual=R('report-facts-node').build(packet.calculationInput,packet.targetYear.year);
 if(!eq(actual,packet))throw Error('NATIVE_NONBUYER_MONEY_CALCULATION');
 if(Object.hasOwn(t,'buyerCurrentQuestion')||t.sourceOwnedBuyerSpendingReader)return null;
 if(topic==='risk'){
  const old=R('report-paid-money-storage-reader').build(actual,t,source);
  if(!eq(old,t.sourceOwnedStorageWealthReader??null))throw Error('NATIVE_STORAGE_RISK_PRIOR_PROOF');
  if(!old)return null;
  const text=[
   '이 사주 풀이에는 매달 돈을 꾸준히 관리하는 뜻이 나옵니다. 다만 매달 남겨 둔 돈이 있는 것과 새 수입이 들어오는 것은 별개의 문제입니다.',
   '계산을 조금 더 설명하면, 이 뜻에 해당하는 글자는 태어난 달 안에 있지만 그중 중심 글자는 아닙니다. 해·달·시간을 나타내는 사주표 윗줄에도 같은 글자가 나오지 않습니다. 달을 나타내는 용과 시간을 나타내는 개는 전통 사주표에서 서로 맞서는 조합입니다. 옛 사주 풀이에서도 이 조합만으로 새 수입이 들어온다고 판단하지 않습니다.',
   '이 풀이만으로 돈을 얻거나 잃을지, 금전 위험이 크거나 작을지를 판단할 수는 없습니다.'
  ].join('\n\n');
  if(R('report-paid-money-storage-reader').guarantee([text]))throw Error('NATIVE_STORAGE_RISK_GUARANTEE');
  return Object.freeze({...old,kind:'verified-native-storage-risk-reader-v1',text});
 }
 const plan=R('report-analysis-guidance').preflight(actual).money.topicTasks.spending;
 if(t.mode!==plan.mode||!eq(t.allowedSourceRefs,plan.allowedSourceRefs))throw Error('NATIVE_NONBUYER_SPENDING_TASK_DRIFT');
 if(plan.mode!=='use-primary')return null;
 const ledger=R('report-fact-bindings').build(actual),rows=plan.allowedSourceRefs.map(ref=>ledger.find(r=>r.id===ref));
 const cited=t.citableFacts?.filter(r=>r?.id?.startsWith('natal.'));
 if(!Array.isArray(cited)||cited.length!==rows.length||rows.some((r,i)=>!r||!eq(source[r.id],r)||!['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>r[k]===cited[i]?.[k])))throw Error('NATIVE_NONBUYER_SPENDING_LEDGER_DRIFT');
 const bridge=R('report-paid-interpretive-bridge'),proof=bridge.build({chapterId:'money',topicId:'spending',topic:{...plan,citableFacts:rows},packet:actual});
 if(!eq(proof,t.sourceOwnedInterpretiveThesis??null))throw Error('NATIVE_NONBUYER_SPENDING_THESIS_DRIFT');
 if(!proof||proof.kind!=='paid-source-owned-interpretive-thesis-v1'||proof.topic!=='money.spending'||proof.exactStemBridge!==null||!eq(proof.sourceRoles?.map(r=>r.tenGod),['정재','편재'])||proof.sourceElementRelation?.elementalDirection!=='same-element')return null;
 const refs=proof.sourceRoles.map(r=>r.ref),copy=copies[refs.join('|')];
 if(!copy||!eq(proof.sourceRoles.map(r=>r.stem),copy.stems))return null;
 const selected=refs.map(ref=>rows.find(r=>r.id===ref)),relation=bridge.exactElementRelation(...selected),contrast=proof.sourceDecisionContrast;
 if(!eq(relation,proof.sourceElementRelation)||!eq(refs,relation.refs)||new Set(refs).size!==2||relation.relativeStrength!=='not-assessed'||relation.realizedEffect!==false||relation.predictedIncomeOrBehavior!==false||
  proof.claimedRealWorldOutcome!==false||proof.traditionalPriorityAssessed!==false||contrast?.kind!=='chart-owned-two-source-decision-contrast-v1'||contrast.firstSourceRef!==refs[0]||contrast.secondSourceRef!==refs[1]||
  contrast.direction!=='same-element'||contrast.directionalOwner!=='neither'||contrast.observedCustomerChoice!==false||contrast.realizedInfluence!==false||contrast.traditionalPriorityChosen!==false)throw Error('NATIVE_NONBUYER_SPENDING_DIRECTION_DRIFT');
 const text=[
  '돈을 꾸준히 관리하는 일과 필요할 때 밖에서 자원을 마련하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 계열의 서로 다른 방식으로 읽습니다. 어느 한쪽이 다른 쪽보다 낫다는 뜻은 아닙니다.',
  copy.scene,
  '이 사례는 전통 풀이를 설명하기 위한 가정입니다. 실제 자산이나 지출 내역을 알 수 없으므로 수입이나 손실을 예측하지 않습니다.'
 ].join('\n\n');
 return Object.freeze({kind:'verified-native-nonbuyer-spending-reader-v1',sourceRefs:refs,label:copy.label,text,
  interpretation:refs[0]=== 'natal.month.hidden.癸'?'태어난 달의 정재와 태어난 해의 편재는 각각 꾸준한 자원 관리와 외부 자원 활용을 살피는 뜻입니다.':'태어난 해의 정재와 태어난 날의 편재는 각각 꾸준한 자원 관리와 외부 자원 활용을 살피는 뜻입니다.',
  condition:'두 글자는 같은 성질로 분류되며 어느 쪽도 다른 쪽에 영향을 주는 방향으로 계산되지 않았습니다. 한꺼번에 마련할 돈과 반복해서 드는 돈은 각각 살펴야 합니다.',
  limit:'실제 자산, 지출 습관이나 소득을 확인하지 않았으며 어느 쪽이 더 강한지도 판단하지 않습니다.',
  additionalPaidTopic:false,independentPaidValueApproved:false,actualFinanceObserved:false,saleApproved:false});
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const c=R('report-generation-request').compile(p);
 return !!build(p,'spending',c.task.chapters.money?.topics?.spending,c.source);
}
function assertRows(p,compiled,sections){
 if(!enabled(p))return;
 const s=sections.find(r=>r.id==='money'),tasks=compiled.task.chapters.money.topics;
 for(const topic of Object.keys(KEY)){
  const proof=build(p,topic,tasks[topic],compiled.source),i=s?.bodyTopics?.indexOf(topic)??-1;
  if(!eq(proof,tasks[topic]?.[KEY[topic]]??null))throw Error('NATIVE_NONBUYER_MONEY_PROOF_DRIFT');
  if(!proof)continue;
  if(i<0){if(s?.evidence?.some(e=>e.startsWith(topic+': '))||R('report-source-ledger').usedPaths(s,topic).length)throw Error('NATIVE_NONBUYER_MONEY_OMITTED_EVIDENCE');continue;} // preserve existing optional topic omission.
  if(s.bodyTopics.filter(t=>t===topic).length!==1||s.body[i]!==proof.text||s.bodyLabels[i]!==proof.label||!eq(R('report-source-ledger').usedPaths(s,topic),proof.sourceRefs))throw Error('NATIVE_NONBUYER_MONEY_ROW_DRIFT');
  const ev=topic+': '+proof.sourceRefs.map(ref=>{const row=compiled.source[ref];return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
  if(!eq(s.evidence.filter(e=>e.startsWith(topic+': ')),[ev]))throw Error('NATIVE_NONBUYER_MONEY_BASIS_DRIFT');
 }
}
module.exports={FLAG,KEY,enabled,build,qualify,assertRows};
