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
// New contextual route: use the actual delivered required growth row and
// canonical exact decade row, not the provider's guessed user situation.
function contextRoute(packet){
 const d=packet?.person?.decisionContext,question=packet?.person?.readerDecision;
 if(!d||!packet?.calculationInput||!R('report-buyer-work-skill-scope').supportsDecision(question)||!R('report-calculation-integrity').verify(packet).pass)return null;
 const context=R('report-buyer-decision-context').readerTask(d);
 if(!context||R('report-buyer-decision-context-application').preflight(context,question).length)return null;
 const plan=G.preflight(packet),body={stage:'body',facts:packet,requestedSections:['career'],paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(['career'],packet.person?.mbti),editorialBlueprint:{career:plan.career}}};
 const h=R('report-native-career-growth-reader');if(!h.qualify(body))return null;
 const native=W.compile({...body,[h.FLAG]:true}),proof=native.task.chapters.career.topics.growth[h.KEY];
 if(!proof||proof.requiredBuyerRoute!==true||proof.observedWorkOutcome!==false||proof.observedLearningOutcome!==false||R('report-buyer-decision-context-application').inspect({text:proof.text},context,question).length)return null;
 return {context,native,proof};
}
function contextualBuild(q){
 const p=q.facts,question=p?.person?.readerDecision,r=contextRoute(p);
 if(!r||!eq(F.build(p.calculationInput,2027),p))return null;
 const m=q.completedReport?.meta,sections=q.completedReport?.sections;
 if(!m||!eq(m.chart,p.chart)||!eq(m.profileBalance,p.profileBalance)||m.readerDecision!==question||m.mbti!==(p.person.mbti||'모름')||m.characterGender!==(p.person.gender||'male')||m.name!==(p.person.name||'')||m.targetYear!==2027||!Array.isArray(sections)||sections.length<3||new Set(sections.map(s=>s.id)).size!==sections.length||!exactDelivered(q,'career','growth',r.proof,r.native.source))return null;
 const related=R('report-paid-reader-question-domain').locateDelivered(q.completedReport)?.related;
 if(related?.chapterId!=='career'||related.topicId!=='growth')return null;
 const career=sections.find(s=>s.id==='career'),idx=career?.bodyTopics?.indexOf('change')??-1,decadeReader=R('report-paid-career-decade-reading');
 let decade=null,temporal='',sourceRefs=[...r.proof.sourceRefs];
 if(idx>=0){
  const d=decadeReader.candidate(p),t=r.native.task.chapters.career.topics.change?.sourceOwnedDecadeCareer,fixed=d&&decadeReader.canonicalCareerReader(d),ref=d?.sourceRefs?.[1],row=R('report-fact-bindings').build(p).find(x=>x.id===ref);
  if(!d||!eq(d,t)||!fixed||!row||d.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'||d.predictedJobChange!==false||d.chosenUsefulGod!==false||d.relativeStrengthAssessed!==false||d.realizedEffect!==false||!eq(r.native.source[ref],row)||!eq(r.native.source['fortune.activeDecade'],p.fortune.activeDecade)||career.bodyTopics.filter(x=>x==='change').length!==1||career.body[idx]!==fixed.text||career.bodyLabels[idx]!==fixed.label||!eq(L.usedPaths(career,'change'),d.sourceRefs)||!eq(career.evidence.filter(x=>x.startsWith('change: ')),['change: fortune.activeDecade; '+ref+' ('+row.position+' '+row.stem+' '+row.tenGod+') / 해석: '+fixed.interpretation+' / 조건: '+d.computedCondition+' / 한계: '+fixed.limit]))return null;
  if(d.decadeSubtype==='편관'&&d.natalSubtype==='정관')temporal='이 10년 풀이에서는 예상치 못한 부탁을 받았을 때 어디까지 책임질지가 별도의 주제입니다. 기술을 배웠다고 새로운 역할까지 맡게 되는 것은 아닙니다.';
  else if(d.decadeSubtype==='정관'&&d.natalSubtype==='편관')temporal='이 10년 풀이에서는 정해진 담당 업무와 승인 기준을 살핍니다. 새 기술을 익혔다고 기존의 승인 절차가 저절로 달라지는 것은 아닙니다.';
  if(temporal){decade=d;if(!sourceRefs.includes(ref))sourceRefs.push(ref);}
 }
 const c=r.context,order=R('report-buyer-work-skill-scope').orderFor(question);
 const current='기존 일을 유지한다면 직접 적으신 ‘'+c.currentWork+'’에서 필요한 설명을 받을 수 있는지 살펴보세요.';
 const skill='새로운 기술을 배울 경우 직접 적으신 ‘'+c.targetSkill+'’을 지도자의 감독 아래 안전하게 연습할 수 있는 여건이 마련돼 있는지 알아보세요.';
 const limit='실제로 맡는 일의 범위와 필요한 지도·지원·시간을 아직 모르므로 어느 쪽이 더 나은지 정할 수 없습니다.';
 const text=[...(order==='work-first'?[current,skill]:[skill,current]),...(temporal?[temporal]:[]),limit].join(' ');
 if(R('report-buyer-decision-context-application').inspect({text},c,question).length||!R('report-paid-reader-question-domain').addressesDeliveredQuestion(question,'career',text))return null;
 const kst=R('report-kst-synthesis-headlines').canonicalHeadlines(q);
 return {kind:'source-owned-native-work-stress-synthesis-v1',question,domain:'career',contextualWorkSummary:true,sourceRefs,...(decade?{contextualDecadeProof:decade}:{}),...(kst?{kstHeadlines:kst}:{}),
  coverHeadline:kst?.coverHeadline??'지금 일과 새 기술을 살펴볼 조건',coverDescription:'직접 적으신 현재 일과 배우려는 기술에 필요한 배움의 여건을 구별했습니다. 실제 선택은 업무와 안전한 실습 조건에 따라 달라질 수 있습니다.',
  finalHeadline:kst?.finalHeadline??'지금 일과 새 기술의 배움 조건',body:[text],closingQuestion:'직접 적으신 업무의 실제 범위와 배우려는 기술의 안전한 실습 여건, 필요한 지원과 시간을 알아야 구체적으로 비교할 수 있습니다.',
  strengths:['필요한 설명을 받을 수 있는지와 실제 학습 여건을 따로 확인할 수 있습니다.'],watchouts:['기술을 익혔다는 것만으로 새로운 업무나 책임을 맡게 되었다고 볼 수는 없습니다.'],routines:[],afterClosingText:'',additionalPaidTopic:false,independentPaidValueApproved:false,observedCustomerChoice:false,actualWorkOutcomeVerified:false,actualHealthStateVerified:false,saleApproved:false};
}
// New no-context skill-first synthesis requires the actual current generic
// source-owned growth row. Historical reverse reports are not rewritten.
function reverseGenericBuild(q){
 const p=q.facts,helper=R('report-native-career-growth-reader');
 if(!helper.reverseGenericQuestion(p)||!p.calculationInput||!R('report-calculation-integrity').verify(p).pass||!eq(F.build(p.calculationInput,2027),p))return null;
 const question=p.person.readerDecision,m=q.completedReport?.meta,sections=q.completedReport?.sections;
 if(!m||!eq(m.chart,p.chart)||!eq(m.profileBalance,p.profileBalance)||m.readerDecision!==question||m.mbti!==(p.person.mbti||'모름')||m.characterGender!==(p.person.gender||'male')||m.name!==(p.person.name||'')||m.targetYear!==2027||!Array.isArray(sections)||sections.length<3||new Set(sections.map(s=>s.id)).size!==sections.length)return null;
 const plan=G.preflight(p),req={stage:'body',facts:p,requestedSections:['career'],paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(['career'],p.person.mbti),editorialBlueprint:{career:plan.career}}};
 if(!helper.qualify(req))return null;
 const native=W.compile({...req,[helper.FLAG]:true}),task=native.task.chapters.career.topics.growth,proof=task[helper.KEY];
 if(task.sourceOwnedCareerGrowth||!proof||proof.requiredBuyerRoute!==true||proof.observedWorkOutcome!==false||proof.observedLearningOutcome!==false||!exactDelivered(q,'career','growth',proof,native.source))return null;
 const related=R('report-paid-reader-question-domain').locateDelivered(q.completedReport)?.related;
 if(related?.chapterId!=='career'||related.topicId!=='growth')return null;
 const text='새로운 기술을 배울 경우에는 지도받을 수 있는 안전한 환경에서 직접 연습할 시간이 있는지 알아보세요. 처음 보는 과제의 방법을 설명하고 지도자에게 확인받을 기회도 필요합니다. 기존 일을 유지한다면 받은 설명과 실제 작업 기록을 함께 보며 더 익힐 업무 절차가 있는지 확인해 보세요.';
 const questionHelper=R('report-paid-reader-question-domain');
 if(!questionHelper.addressesDeliveredQuestion(question,'career',text))return null;
 const kst=R('report-kst-synthesis-headlines').canonicalHeadlines(q);
 return {kind:'source-owned-native-work-stress-synthesis-v1',question,domain:'career',reverseGenericWorkSummary:true,sourceRefs:[...proof.sourceRefs],...(kst?{kstHeadlines:kst}:{}),
 coverHeadline:kst?.coverHeadline??'새 기술과 기존 일을 비교할 조건',coverDescription:'새 기술을 배울 때와 기존 일을 유지할 때의 배움 조건을 구별했습니다. 실제 선택은 업무와 학습 환경에 따라 달라질 수 있습니다.',
 finalHeadline:kst?.finalHeadline??'새 기술과 기존 일의 배움 조건',body:[text],
 closingQuestion:'실제로 배우려는 기술과 현재 맡은 업무, 지도받을 여건과 필요한 시간을 알아야 어느 쪽이 더 나은지 비교할 수 있습니다.',
 strengths:['필요한 설명을 받을 수 있는지와 실제 학습 여건을 따로 확인할 수 있습니다.'],watchouts:['기술을 익혔다는 것만으로 새로운 업무나 책임을 맡게 되었다고 볼 수는 없습니다.'],routines:[],afterClosingText:'',
 additionalPaidTopic:false,independentPaidValueApproved:false,observedCustomerChoice:false,actualWorkOutcomeVerified:false,actualHealthStateVerified:false,saleApproved:false};
}
function build(q){
 if(!q||q.stage!=='synthesis'||q.includeFinal!==true||q.includeCover!==true||!eq(q.requestedSections,[])||
  ![Object.prototype,null].includes(Object.getPrototypeOf(q))||Reflect.ownKeys(q).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))||q.paidCoreDepthV2===true||
  ['paidNativeBuyerSpending','paidNativeMbtiDimensions'].some(k=>k in q))return null;
 const p=q.facts,question=p?.person?.readerDecision,work=question===WORK;
 if(p?.calculationInput?.decisionContext!=null)return contextualBuild(q);
 if(R('report-native-career-growth-reader').reverseGenericQuestion(p))return reverseGenericBuild(q);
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

module.exports={build,contextRoute};
