'use strict';
const eq=require('node:util').isDeepStrictEqual,R=x=>require('./'+x);
const FLAG='paidNativeCareerGrowthReader',KEY='sourceOwnedNativeCareerGrowthReader';
const Q='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.';
const TEXT=[
 '가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.',
 '기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.',
 '새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.',
 '이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다.'
].join('\n\n');
const NEW_TEXT=[
 '전통 사주에서는 설명이나 도움을 받아 배우는 일과 낯선 자료를 스스로 이해하는 일을 구별합니다. 어느 쪽이 더 강하다고 보지는 않습니다.',
 '기존 일을 유지한다면 지금 하는 일 가운데 설명을 들으면 해결할 수 있는 부분과, 혼자 판단하기 어려운 부분을 나눠 보세요. 모르는 것을 누구에게 물어볼 수 있는지, 받은 설명을 다음 작업에 적용할 수 있는지도 살펴볼 수 있습니다.',
 '새로운 기술을 배운다면 시범을 따라 해 보는 것뿐 아니라 처음 보는 연습 과제를 혼자 해 볼 기회가 있는지 알아보세요. 이해한 내용이 맞는지 경험이 있는 사람에게 확인받을 수 있는지도 살펴볼 필요가 있습니다.',
 '이런 배움의 조건은 비교할 수 있지만, 실제로 얼마나 잘 배울지나 어느 직업이 더 나을지는 사주만으로 알 수 없습니다.'
].join('\n\n');
function acceptedQuestion(q){
 const h=R('report-buyer-work-skill-scope'),p=h.parsePair(q);
 return p.kind==='two'&&h.supportsDecision(q)&&eq([p.first,p.second].sort(),['기존 일을 유지할지','새로운 기술을 배울지'].sort());
}
const REVERSE_SKILL='새로운 기술을 배운다면 시범을 보고 지도받을 수 있는 안전한 환경에서 직접 연습할 기회가 있는지 알아보세요. 처음 보는 과제의 방법을 스스로 설명하고 지도자에게 확인받을 수 있는지도 살펴보세요.';
function reverseGenericQuestion(packet){
 const q=packet?.person?.readerDecision;
 return packet?.calculationInput?.decisionContext==null&&acceptedQuestion(q)&&R('report-buyer-work-skill-scope').orderFor(q)==='skill-first';
}
function additionalProof(actual,t,source){
 const q=actual.calculationInput.readerDecision;
 if(!acceptedQuestion(q))return null;
 const p=R('report-analysis-guidance').preflight(actual).career,plan=p.topicTasks.growth,rows=R('report-fact-bindings').build(actual),bridge=R('report-paid-interpretive-bridge');
 const rebuilt=bridge.build({chapterId:'career',topicId:'growth',topic:{...plan,citableFacts:plan.allowedSourceRefs.map(ref=>rows.find(r=>r.id===ref)).filter(Boolean)},packet:actual});
 const roles=rebuilt?.sourceRoles;
 // Semantic expansion is verified only under the civil Korean clock.
 // Preserve the prior exact source contracts (not profile whitelists)
 // on the legacy clock; introduce no new legacy-clock eligibility.
 const kst=actual.calculationInput?.birthCountry==='KR'&&
   actual.calculationPolicy?.solarTermClock==='Asia/Seoul'&&
   actual.calculationPolicy?.birthplaceUsedForCalculation===true;
 const previousExact=Array.isArray(roles)&&[
  ['natal.month.hidden.丙','natal.day.hidden.丁'],
  ['natal.year.hidden.辛','natal.day.hidden.庚']
 ].some(refs=>eq(refs,roles.map(r=>r.ref)));
 if(!kst&&!previousExact)return null;
 if(!Array.isArray(roles)||roles.length!==2||!eq(roles.map(r=>r.tenGod),['정인','편인'])||
    new Set(roles.map(r=>r.ref)).size!==2||!roles.every(r=>/^natal\.(year|month|day|hour)\.(?:stem|hidden\.[甲乙丙丁戊己庚辛壬癸])$/.test(r.ref))||
    rebuilt.sourceElementRelation?.elementalDirection!=='same-element'||rebuilt.exactStemBridge!==null||
    rebuilt.classicalMonthQuestion!==null||rebuilt.traditionalPriorityAssessed!==false||rebuilt.claimedRealWorldOutcome!==false)return null;
 const refs=roles.map(r=>r.ref),roleRows=refs.map(ref=>rows.find(r=>r.id===ref)),route=t.buyerCurrentQuestion;
 if(!eq(rebuilt,t.sourceOwnedInterpretiveThesis)||!eq(roleRows.map(r=>r.tenGod),['정인','편인'])||rebuilt.sourceElementRelation?.elementalDirection!=='same-element'||rebuilt.sourceElementRelation.relativeStrength!=='not-assessed'||rebuilt.sourceElementRelation.realizedEffect!==false||rebuilt.sourceElementRelation.predictedIncomeOrBehavior!==false||rebuilt.classicalMonthQuestion!==null||rebuilt.exactStemBridge!==null||rebuilt.traditionalPriorityAssessed!==false||rebuilt.claimedRealWorldOutcome!==false||!eq(bridge.exactElementRelation(...roleRows),rebuilt.sourceElementRelation)||!roleRows.every(r=>eq(r,source[r.id])&&t.allowedSourceRefs.includes(r.id)&&t.citableFacts.some(x=>x.id===r.id&&['stem','tenGod','position','layer','traditionalMeaning'].every(k=>x[k]===r[k])))||route?.kind!=='buyer-current-question-grounded-domain-v1'||route.question!==q||route.chapterId!=='career'||route.topicId!=='growth'||!eq(route.sourceRefs,refs)||route.verifiedRoleMode!=='two-verified-traditional-roles'||route.customerInputAsNatalProof!==false||route.observedCustomerOutcome!==false||route.extraPaidTopic!==false||route.roleOrPriorityInferred!==false)throw Error('NATIVE_ADDITIONAL_GROWTH_SOURCE_DRIFT');
 const work=p.topicTasks.workstyle,prior=bridge.build({chapterId:'career',topicId:'workstyle',topic:{...work,citableFacts:work.allowedSourceRefs.map(ref=>rows.find(r=>r.id===ref)).filter(Boolean)},packet:actual});
 if(refs.every(ref=>prior?.careerWorkstyleCondition?.sourceRefs?.includes(ref)))return null;
 const month=R('report-chart-contrast').build(actual)?.monthTenGodContext;
 if(!previousExact&&refs.every(ref=>[month?.monthStem?.sourceId,month?.monthMainHidden?.sourceId].includes(ref)))return null;
 if(!previousExact&&R('report-product-coverage').alreadyPublicDomainReadings(actual,{includeSourceRefs:true}).some(reading=>refs.every(ref=>reading.sourceRefs.includes(ref))))return null;
 const reverse=reverseGenericQuestion(actual);
 let text=NEW_TEXT;
 if(reverse){const [first,work,,last]=NEW_TEXT.split('\n\n');text=[first,REVERSE_SKILL,work,last].join('\n\n');}
 const context=R('report-buyer-decision-context').readerTask(actual.person.decisionContext);
 if(context){
  // Quoted user labels only, never inferred work status or natal evidence.
  // Keep the existing parser/lexical gate and narrow plain-label scope.
  if(R('report-buyer-decision-context-application').preflight(context,q).length||![context.currentWork,context.targetSkill].every(v=>/^[가-힣A-Za-z0-9][가-힣A-Za-z0-9 ]{1,79}$/.test(v)))return null;
  const [first,,,last]=NEW_TEXT.split('\n\n');
  text=[first,
   '기존 일을 유지한다면 직접 적으신 ‘'+context.currentWork+'’에서 설명을 들으면 해결할 수 있는 부분과 혼자 판단하기 어려운 부분을 나눠 확인해 보세요. 모르는 것을 누구에게 물어볼 수 있고 받은 설명을 다음 작업에 적용할 수 있는지도 살펴볼 수 있습니다.',
   '새로운 기술을 배울 경우 직접 적으신 ‘'+context.targetSkill+'’의 시범을 보고 지도받을 수 있는 안전한 환경에서 직접 연습할 기회가 있는지 살펴보세요. 처음 보는 과제의 방법을 스스로 설명하고 지도자에게 확인받을 수 있는지도 알아보세요.',last].join('\n\n');
  if(R('report-buyer-decision-context-application').inspect({text},context,q).length)return null;
 }
 return Object.freeze({kind:'verified-native-career-growth-reader-v1',sourceRefs:Object.freeze(refs),label:'설명을 받아 배우기와 스스로 이해하기',text,interpretation:'도움이나 설명을 받아 익히는 뜻과 낯선 내용을 스스로 이해하는 뜻을 같은 계열의 서로 다른 학습 질문으로 구별합니다. 어느 쪽도 다른 쪽을 돕거나 제약한다고 판단하지 않습니다.',condition:(reverse?'새로운 기술을 배울 경우 지도받는 안전한 환경에서 시범과 연습 기회를 살피고 이해 여부를 지도자에게 확인받을 수 있는지 살핍니다. 기존 일을 유지할 경우 필요한 설명을 구할 수 있는지와 받은 설명을 다음 작업에 적용할 수 있는지 살핍니다.':'기존 일을 유지할 경우 필요한 설명을 구할 수 있는지와 받은 설명을 다음 작업에 적용할 수 있는지 살핍니다. 새로운 기술을 배울 경우 시범 학습과 처음 보는 연습을 스스로 해 본 뒤 이해 여부를 확인받을 수 있는지 살핍니다.'),limit:'실제 업무와 배우려는 기술, 학습 성과나 직업의 유불리를 확인하지 않았습니다.',additionalPaidTopic:false,independentPaidValueApproved:false,observedWorkOutcome:false,observedLearningOutcome:false,requiredBuyerRoute:true});
}
function scope(p){return p?.stage==='body'&&[Object.prototype,null].includes(Object.getPrototypeOf(p))&&
 (eq(p.requestedSections,['career'])||eq(p.requestedSections,['money','career']))&&acceptedQuestion(p.facts?.person?.readerDecision)&&
 Object.hasOwn(p,'paidCompactDomainContext')&&p.paidCompactDomainContext===true&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&(/^qa.*Preview$/.test(k)||/^paidNative/.test(k)&&![FLAG,'paidNativeEarningReader','paidNativeWorkstyleReader','paidNativeNonbuyerMoneyReader'].includes(k)))&&
 !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&!!p.facts?.calculationInput&&R('report-calculation-integrity').verify(p.facts).pass;}
function enabled(p){if(!p||!(FLAG in p))return false;if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_CAREER_GROWTH_SCOPE');return true;}
function build(p,t,source){
 if(!scope(p)||!t||!source)return null;
 const actual=R('report-facts-node').build(p.facts.calculationInput,p.facts.targetYear.year);
 if(!eq(actual,p.facts))throw Error('NATIVE_CAREER_GROWTH_CALCULATION');
 const old=R('report-paid-career-growth-reader').build(actual,t,source);
 if(!eq(old,t.sourceOwnedCareerGrowth??null))throw Error('NATIVE_CAREER_GROWTH_PRIOR_PROOF');
 if(!old)return additionalProof(actual,t,source);
 const rows=R('report-fact-bindings').build(actual);
 if(!old.sourceRefs.every(ref=>eq(source[ref],rows.find(r=>r.id===ref)))||
 t.buyerCurrentQuestion?.chapterId!=='career'||t.buyerCurrentQuestion.topicId!=='growth')throw Error('NATIVE_CAREER_GROWTH_SOURCE');
 return Object.freeze({...old,kind:'verified-native-career-growth-reader-v1',text:TEXT});
}
function qualify(p){if(!p||FLAG in p||!scope(p))return false;const c=R('report-generation-request').compile(p);return !!build(p,c.task.chapters.career?.topics?.growth,c.source);}
function exactSection(s,proof,source){
 const i=s?.bodyTopics?.indexOf('growth')??-1;
 if(i<0||s.bodyTopics.filter(t=>t==='growth').length!==1||s.body[i]!==proof.text||s.bodyLabels[i]!==proof.label||!eq(R('report-source-ledger').usedPaths(s,'growth'),proof.sourceRefs))return false;
 const ev='growth: '+proof.sourceRefs.map(ref=>{const r=source[ref];return ref+' ('+r.position+' '+r.stem+' '+r.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 return eq(s.evidence.filter(e=>e.startsWith('growth: ')),[ev]);
}
function assertRows(p,c,sections){if(!enabled(p))return;
 const t=c.task.chapters.career?.topics?.growth,proof=build(p,t,c.source);
 const section=sections.find(s=>s.id==='career');
 if(!section?.bodyTopics?.includes('growth'))throw Error('PAID_CAREER_GROWTH_RESPONSE_REQUIRED');
 if(!proof||!eq(proof,t[KEY])||!exactSection(section,proof,c.source))throw Error('NATIVE_CAREER_GROWTH_ROW_DRIFT');
}
function delivered(packet,sections,blueprint){
 const ids=['career'],g=R('report-analysis-guidance'),p={stage:'body',facts:packet,requestedSections:ids,paidCompactDomainContext:true,analysisGuidance:{...g.forRequest(ids,packet.person?.mbti),editorialBlueprint:{career:(blueprint||g.preflight(packet)).career}}};
 if(!scope(p)||!qualify(p))return false;
 const c=R('report-generation-request').compile({...p,[FLAG]:true}),t=c.task.chapters.career.topics.growth;
 return exactSection(sections.find(s=>s.id==='career'),t[KEY],c.source);
}
module.exports={FLAG,KEY,TEXT,reverseGenericQuestion,enabled,build,qualify,assertRows,delivered};
