'use strict';
// Exact delivered source-owned interpretation, not a new paid topic or observed result.
const eq=require('node:util').isDeepStrictEqual,R=x=>require('./'+x);
const F=R('report-facts-node'),G=R('report-analysis-guidance'),W=R('report-generation-request'),L=R('report-source-ledger');
const WORK='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',STRESS='스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.',STRESS_REV='스트레스가 쌓여 계속할지 잠시 휴식을 취할지 고민입니다.';
const rowEvidence=(topic,proof,source)=>topic+': '+proof.sourceRefs.map(ref=>{const r=source[ref];if(!r)throw Error('NATIVE_WORK_STRESS_SOURCE');return ref+' ('+r.position+' '+r.stem+' '+r.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
function exactDelivered(q,id,topic,proof,source){
 const s=q.completedReport.sections.find(s=>s.id===id),i=s?.bodyTopics?.indexOf(topic)??-1;
 if(i<0||s.bodyTopics.filter(x=>x===topic).length!==1||s.body[i]!==proof.text||s.bodyLabels[i]!==proof.label||!eq(L.usedPaths(s,topic),proof.sourceRefs)||!eq(s.evidence.filter(e=>e.startsWith(topic+': ')),[rowEvidence(topic,proof,source)]))return false;
 const ledger=R('report-fact-bindings').build(q.facts);
 return proof.sourceRefs.every(ref=>eq(source[ref],ledger.find(r=>r.id===ref))&&(q.factBindings===undefined||Array.isArray(q.factBindings)&&eq(q.factBindings.filter(r=>r.id===ref),[source[ref]])));
}
function build(q){
 if(!q||q.stage!=='synthesis'||q.includeFinal!==true||q.includeCover!==true||!eq(q.requestedSections,[])||
  ![Object.prototype,null].includes(Object.getPrototypeOf(q))||Reflect.ownKeys(q).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))||q.paidCoreDepthV2===true||
  ['paidNativeBuyerSpending','paidNativeMbtiDimensions'].some(k=>k in q))return null;
 const p=q.facts,question=p?.person?.readerDecision,work=question===WORK;
 if(!work&&![STRESS,STRESS_REV].includes(question))return null;
 if(!p.calculationInput||!R('report-calculation-integrity').verify(p).pass||!eq(F.build(p.calculationInput,2027),p)||p.calculationInput.decisionContext!=null)return null;
 const m=q.completedReport?.meta,sections=q.completedReport?.sections;
 if(!m||!eq(m.chart,p.chart)||!eq(m.profileBalance,p.profileBalance)||m.readerDecision!==question||m.mbti!==(p.person.mbti||'모름')||m.characterGender!==(p.person.gender||'male')||m.name!==(p.person.name||'')||m.targetYear!==p.targetYear.year||!Array.isArray(sections)||sections.length<3||new Set(sections.map(s=>s.id)).size!==sections.length)return null;
 const id=work?'career':'stress',plan=G.preflight(p),body={stage:'body',facts:p,requestedSections:[id],analysisGuidance:{...G.forRequest([id],p.person.mbti),editorialBlueprint:{[id]:plan[id]}}};
 let c=W.compile(body),tasks=c.task.chapters[id].topics;
 let proofs=work?{growth:tasks.growth.sourceOwnedCareerGrowth}:{trigger:tasks.trigger.sourceOwnedStressConditionalReader,response:tasks.response.sourceOwnedStressConditionalReader};
 let currentNativeStressHeader=false,currentNativeGrowth=false;
 // Accept the complete exact old or complete exact native delivered pair,
 // never a mixture. Legacy exact summary behavior is preserved.
 if(work){
  const helper=R('report-native-career-growth-reader'),req={...body,paidCompactDomainContext:true};
  if(helper.qualify(req)){
   const native=W.compile({...req,[helper.FLAG]:true}),nt=native.task.chapters.career.topics,np={growth:nt.growth[helper.KEY]};
   if(np.growth&&exactDelivered(q,id,'growth',np.growth,native.source)){c=native;tasks=nt;proofs=np;currentNativeGrowth=true;}
  }
 }
 if(!work&&R('report-native-stress-reader').qualify(body)){
  const native=W.compile({...body,paidNativeStressReader:true}),nt=native.task.chapters.stress.topics,np={trigger:nt.trigger.sourceOwnedNativeStressReader,response:nt.response.sourceOwnedNativeStressReader};
  if(Object.entries(np).every(([t,x])=>x&&exactDelivered(q,id,t,x,native.source))){
   const h=R('report-native-stress-reader').effectiveHeader({...body,paidNativeStressReader:true},native.task.chapters.stress,native.source),delivered=sections.find(s=>s.id==='stress'),legacy=R('report-paid-stress-reader').header(nt);
   if(delivered?.title===h.title&&delivered?.keyJudgment===h.keyJudgment)currentNativeStressHeader=true;
   else if(delivered?.title!==legacy?.title||delivered?.keyJudgment!==legacy?.keyJudgment)return null;
   c=native;tasks=nt;proofs=np;
  }
 }
 if(Object.entries(proofs).some(([t,x])=>!x||!exactDelivered(q,id,t,x,c.source)))return null;
 if(!work&&!currentNativeStressHeader){
  const h=R('report-paid-stress-reader').header(tasks),delivered=sections.find(s=>s.id==='stress');
  if(delivered?.title!==h?.title||delivered?.keyJudgment!==h?.keyJudgment)return null;
 }
 const related=R('report-paid-reader-question-domain').locateDelivered(q.completedReport)?.related;
 if(related?.chapterId!==id||related?.topicId!==(work?'growth':'response'))return null;
 if(work){if(!R('report-paid-career-growth-reader').delivered(p,sections,plan)||!eq(proofs.growth.sourceRefs,['natal.hour.hidden.丁','natal.year.hidden.丙'])||proofs.growth.observedLearningOutcome!==false||proofs.growth.observedWorkOutcome!==false)return null;}
 else{if(!R('report-stress-rest-continue-scope').delivered(p,sections,plan)||!eq(proofs.trigger.sourceRefs,['natal.year.stem','natal.hour.hidden.丁'])||!eq(proofs.response.sourceRefs,['natal.year.hidden.戊','natal.hour.hidden.己'])||Object.values(proofs).some(x=>x.observedStress!==false||x.diagnosedHealth!==false||x.predictedRecovery!==false))return null;}
 const kst=R('report-kst-synthesis-headlines').canonicalHeadlines(q);
 const current='기존 일을 유지할 경우에는 받은 설명과 실제 작업 기록을 함께 보세요. 같은 실수가 반복된다면 어디에서 막혔는지 찾는 데 도움이 됩니다.';
 const learn='새로운 기술을 배울 경우에는 시범을 따라 하는 것만으로 끝내지 마세요. 처음 보는 연습 문제도 왜 그렇게 푸는지 설명해 보고, 가르치는 사람에게 이해가 맞는지 확인받을 기회가 있는지 알아보세요.';
 const rest='잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요. 무리해서 결론을 내리기보다 나중에 다시 확인할 수 있는지도 생각해 보세요.';
 const keep='계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요. 받은 답을 원래 설명과 비교해도 이해되지 않는다면 그 부분을 남겨 두세요.';
 const intro='이번 풀이에서는 처음 맡은 책임과 뒤늦게 더해진 요구를 구별했습니다. 부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요. 무엇을 해야 할지 잘 몰라 부담스럽다면 아래 두 가지를 생각해 볼 수 있습니다.';
 const limit=work?'이 풀이만으로 어느 선택이 나을지는 알 수 없습니다. 지금 일을 하면서 새 기술을 배우는 방법도 있습니다.':'실제 건강 상태나 스트레스 원인을 알 수 없으므로 이 풀이만으로 쉬어야 할지 계속해야 할지 정할 수는 없습니다.';
 const workFirst='이 사주에서는 설명을 듣고 배우는 일과 낯선 내용을 스스로 이해하는 일을 구별합니다. 어느 쪽이 더 강하다고 판단하지는 않습니다. 기존 일을 유지할 경우 받은 설명과 실제 작업 기록을 대조해 더 익힐 업무 절차를 찾을 수 있습니다. 새로운 기술을 배울 경우에는 처음 보는 예제를 직접 연습하고, 이해한 내용이 맞는지 물어볼 기회가 있는지 알아보세요.';
 const stressFirst='이번 풀이에서는 처음부터 맡기로 한 일과 새로 들어온 부탁을 구별합니다. 또 혼자 이해하는 일과 다른 사람의 설명을 듣는 일도 별개입니다.';
 const restFirst='잠시 휴식을 취할 경우 나중에 확인할 내용을 적어 두고 결론을 미룰 수 있습니다.';
 const keepFirst='계속할 경우 지금 필요한 설명을 물어볼 수 있는지 확인해 보세요.';
 const text=work?(currentNativeGrowth?workFirst:current+' '+learn+' '+limit):currentNativeStressHeader?stressFirst+' '+(question===STRESS?restFirst+' '+keepFirst:keepFirst+' '+restFirst):intro+' '+(question===STRESS?rest+' '+keep:keep+' '+rest)+' '+limit;
 return {kind:'source-owned-native-work-stress-synthesis-v1',question,domain:id,sourceRefs:Object.values(proofs).flatMap(x=>x.sourceRefs),...(kst?{kstHeadlines:kst}:{}),
 coverHeadline:kst?.coverHeadline??(work?'지금 일과 새 기술을 살펴볼 조건':'휴식과 계속하기를 살펴볼 조건'),coverDescription:work?'지금 하는 일과 새 기술을 배우는 방법을 구별해 읽은 사주 풀이입니다. 실제 직무와 학습 조건에 따라 선택은 달라질 수 있습니다.':'처음 맡은 일과 새로 더해진 요구, 이해하기 어려운 내용을 구별해 읽은 사주 풀이입니다. 실제 스트레스 정도와 원인은 따로 살펴야 합니다.',
 finalHeadline:kst?.finalHeadline??(work?'지금 일과 새 기술의 배움 조건':'부담이 어디에서 늘었는지 살펴볼 때'),body:[text],
 closingQuestion:work?(currentNativeGrowth?'실제로 하는 일과 배우려는 기술, 배울 여건을 아직 모르므로 어느 선택이 더 나을지 이 풀이만으로 정할 수는 없습니다.':'실제로 어떤 업무를 하고 있고 어떤 기술을 새로 배우려는지, 배울 시간과 도움을 받을 수 있는지를 확인하면 두 선택을 더 구체적으로 비교할 수 있습니다.'):currentNativeStressHeader?'실제 스트레스의 원인과 건강 상태를 알지 못하므로 이 사주만으로 어느 쪽을 선택해야 할지 정할 수는 없습니다.':'부담이 늘어난 때의 상황과 지금 맡아야 할 일을 구별해 보면 어느 선택을 검토할지에 필요한 실제 조건을 더 알 수 있습니다.',
 strengths:work?['받은 설명과 실제 작업 결과를 대조하면 배울 부분을 구체적으로 찾는 데 도움이 됩니다.']:['처음부터 맡기로 한 일과 새 부탁을 나누어 보면 무엇부터 확인할지 분명해질 수 있습니다.'],
 watchouts:work?['시범을 따라 할 수 있다고 처음 접하는 예제까지 이해했다고 볼 수는 없습니다.']:['부담의 원인을 알지 못한 채 새로 들어온 모든 요구까지 맡기로 했다고 가정하지 않는 편이 좋습니다.'],
 additionalPaidTopic:false,independentPaidValueApproved:false,observedCustomerChoice:false,actualWorkOutcomeVerified:false,actualHealthStateVerified:false,saleApproved:false};
}

module.exports={build};
