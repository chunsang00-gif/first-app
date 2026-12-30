'use strict';
// Ordinary, exact two-row stress reader. Keeps source and
// legacy canonical proof; never diagnoses or promises relief.
const eq=require('node:util').isDeepStrictEqual,req=require;
const old=req('./report-paid-stress-reader'),scopeRule=req('./report-stress-rest-continue-scope'),F=req('./report-facts-node');
const FLAG='paidNativeStressReader',KEY='sourceOwnedNativeStressReader';
function scope(p){
 return p?.stage==='body'&&(Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&(eq(p.requestedSections,['stress'])||eq(p.requestedSections,['mbti_contradiction','stress']))&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))&&
 !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^paidNative/.test(k)&&k!==FLAG)&&
 !!p.facts?.calculationInput&&!!scopeRule.options(p.facts?.person?.readerDecision)&&req('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_STRESS_SCOPE');
 return true;
}
function build(p,topic,task,source){
 if(!scope(p)||!['trigger','response'].includes(topic)||!task||!source)return null;
 const a=old.build(p,topic,task,source);if(!eq(a,task.sourceOwnedStressConditionalReader??null))throw Error('NATIVE_STRESS_PRIOR_PROOF');
 if(!a)return null;
 const actual=F.build(p.facts.calculationInput,p.facts.targetYear.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],p.facts[k])))throw Error('NATIVE_STRESS_CALCULATION');
 const expected=topic==='trigger'?['정관','편관']:['정인','편인'];
 const relation=task.sourceOwnedInterpretiveThesis?.sourceElementRelation;
 if(a.kind!=='verified-stress-conditional-reader-v1'||!eq(task.sourceOwnedStressReading.roleTypes,expected)||relation?.elementalDirection!=='same-element'||relation.realizedEffect!==false||relation.predictedIncomeOrBehavior!==false||
  !eq(a.sourceRefs,task.sourceOwnedStressReading.sourceRefs)||a.condition!==task.sourceOwnedStressReading.computedCondition||
  a.observedStress!==false||a.diagnosedHealth!==false||a.predictedRecovery!==false||a.additionalPaidTopic!==false||a.independentPaidValueApproved!==false)
  throw Error('NATIVE_STRESS_SOURCE_DRIFT');
 let groups;
 if(topic==='trigger'){
  groups=[
   '이미 하기로 한 일과 뒤늦게 받은 부탁은 별개입니다. 전통 사주에서는 정해진 역할을 지키는 뜻과 뜻밖의 요청에 대응하는 뜻을 같은 계열로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.',
   '예를 들어 가족과 저녁에 만나기로 했는데 지인이 같은 시간에 새 부탁을 했다고 해 볼까요. 가족과의 약속을 지키기로 했다는 사실이 지인의 부탁까지 들어주기로 했다는 뜻은 아닙니다. 새 부탁에 얼마나 시간이 드는지와 처음 약속한 일정을 따로 생각해 볼 수 있습니다. 만약 새 부탁을 맡기로 했다면 원래 약속은 어떻게 지킬지 다시 의논해야 할 수도 있습니다.',
   '이 사례는 가정이며 실제로 어떤 일을 맡았거나 어떤 감정을 느꼈는지는 알 수 없습니다.'
  ];
 }else{
  const rest='잠시 휴식을 취할 경우에는 이해하지 못한 부분을 적어 두고, 나중에 다시 살펴볼 수 있도록 결론을 미루는 방법이 있습니다.';
  const keep='계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고, 받은 답을 원래 설명과 비교해 무엇이 달라졌는지 살펴볼 수 있습니다.';
  const order=scopeRule.options(p.facts.person.readerDecision);
  groups=[
   '처음 보는 내용을 이해하는 일과 필요한 설명을 다른 사람에게 듣는 일은 다릅니다. 전통 사주에서는 두 가지 뜻을 같은 계열의 다른 방식으로 읽으며, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.',
   '가령 낯선 안내문을 받았는데 잘 이해되지 않는 부분이 하나 남았다고 해 볼까요. '+(order.first[0]==='휴식'?rest+' '+keep:keep+' '+rest),
   '실제 스트레스의 정도나 건강 상태는 이 풀이로 알 수 없습니다. 쉬는 것과 계속하는 것 중 어느 쪽이 나은지도 정해 주는 내용은 아닙니다.'
  ];
 }
 const text=groups.join('\n\n');
 if(topic==='response'&&!scopeRule.distinct(text,p.facts.person.readerDecision))throw Error('NATIVE_STRESS_CHOICE_DISTINCT');
 if(scopeRule.guarantee([text]))throw Error('NATIVE_STRESS_GUARANTEE');
 return Object.freeze({...a,kind:'verified-native-stress-reader-v1',text});
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const c=req('./report-generation-request').compile(p),tasks=c.task?.chapters?.stress?.topics;
 return ['trigger','response'].every(topic=>tasks?.[topic]?.sourceOwnedStressConditionalReader&&build(p,topic,tasks[topic],c.source));
}
const NEW_HEADER=Object.freeze({"title":"이미 맡은 일과 뒤늦은 부탁","keyJudgment":"이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다."});
function effectiveHeader(p,chapter,source){
 const prior=old.header(chapter?.topics);
 if(!enabled(p))return prior;
 if(!eq(prior,{"title":"기존 약속과 새 요청을 구별하는 기준","keyJudgment":"이미 맡은 책임과 새로 생긴 요구는 따로 살필 조건입니다."})||!['trigger','response'].every(topic=>{
  const t=chapter?.topics?.[topic],proof=build(p,topic,t,source);
  return !!proof&&eq(proof,t?.[KEY]);
 }))throw Error('NATIVE_STRESS_HEADER_PROOF_DRIFT');
 return NEW_HEADER;
}
function assertRows(p,compiled,sections){
 if(!enabled(p))return;
 const s=sections.find(row=>row.id==='stress'),chapter=compiled.task.chapters.stress,tasks=chapter.topics,header=effectiveHeader(p,chapter,compiled.source);
 if(s?.title!==header.title||s?.keyJudgment!==header.keyJudgment)throw Error('NATIVE_STRESS_HEADER_DRIFT');
 for(const topic of ['trigger','response']){
  const proof=build(p,topic,tasks[topic],compiled.source),i=s?.bodyTopics?.indexOf(topic)??-1;
  if(!proof||!eq(proof,tasks[topic][KEY])||i<0||s.bodyTopics.filter(t=>t===topic).length!==1||s.body[i]!==proof.text||s.bodyLabels[i]!==proof.label||!eq(req('./report-source-ledger').usedPaths(s,topic),proof.sourceRefs))throw Error('NATIVE_STRESS_ROW_DRIFT');
  const ev=topic+': '+proof.sourceRefs.map(ref=>{const row=compiled.source[ref];return ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
  if(!eq(s.evidence.filter(e=>e.startsWith(topic+': ')),[ev]))throw Error('NATIVE_STRESS_BASIS_DRIFT');
 }
}
module.exports={FLAG,KEY,enabled,build,qualify,assertRows,effectiveHeader};
