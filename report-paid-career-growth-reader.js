'use strict';
// Narrow original natal pair for the existing growth topic. The buyer's
// current concern selects the example, never a new astrological fact.
// No learning performance, promotion, job change or premium value proved.
const eq=require('node:util').isDeepStrictEqual;
const QUESTION='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.';
const REFS=Object.freeze(['natal.hour.hidden.丁','natal.year.hidden.丙']);
const ROLES=Object.freeze([
 Object.freeze(['丁','정인','시지','지장간']),
 Object.freeze(['丙','편인','연지','지장간'])
]);
function matches(thesis){
 return thesis?.kind==='paid-source-owned-interpretive-thesis-v1'&&
  thesis.topic==='career.growth'&&
  eq(thesis.sourceRoles?.map(r=>r.ref),REFS)&&
  eq(thesis.sourceRoles.map(r=>[r.stem,r.tenGod,r.position,r.layer]),ROLES)&&
  thesis.sourceElementRelation?.elementalDirection==='same-element'&&
  thesis.sourceElementRelation.realizedEffect===false&&
  thesis.sourceElementRelation.predictedIncomeOrBehavior===false&&
  thesis.exactStemBridge===null&&thesis.claimedRealWorldOutcome===false&&
  thesis.traditionalPriorityAssessed===false;
}
function build(packet,topic,source){
 const input=packet?.calculationInput;
 // The same exact role pair and question may occur on another chart;
 // rederive it rather than keying customer prose to a single birth date.
 // Do not override self-reported job/skill details with this example.
 if(!input||input.readerDecision!==QUESTION||input.decisionContext!=null)return null;
 const actual=require('./report-facts-node').build(input,packet.targetYear?.year);
 if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||
    !eq(actual.facts.tenGods,packet.facts.tenGods)||
    actual.person.readerDecision!==packet.person?.readerDecision||actual.person.readerDecision!==QUESTION)
  throw Error('PAID_CAREER_GROWTH_CALCULATION_DRIFT');
 const blueprint=require('./report-analysis-guidance').preflight(actual);
 const plan=blueprint.career.topicTasks.growth;
 const rows=require('./report-fact-bindings').build(actual);
 const citable=plan.allowedSourceRefs.map(ref=>rows.find(r=>r.id===ref)).filter(Boolean);
 const bridge=require('./report-paid-interpretive-bridge');
 const rebuilt=bridge.build({chapterId:'career',topicId:'growth',
  topic:{...plan,citableFacts:citable},packet:actual});
 if(!matches(rebuilt)){if(matches(topic?.sourceOwnedInterpretiveThesis))throw Error('PAID_CAREER_GROWTH_SELECTION_DRIFT');return null;}
 const work=blueprint.career.topicTasks.workstyle;
 const freeWork=bridge.build({chapterId:'career',topicId:'workstyle',topic:{...work,citableFacts:work.allowedSourceRefs.map(ref=>rows.find(r=>r.id===ref)).filter(Boolean)},packet:actual});
 if(REFS.every(ref=>freeWork?.careerWorkstyleCondition?.sourceRefs?.includes(ref)))return null;
 if(!matches(topic?.sourceOwnedInterpretiveThesis)||
    !eq(rebuilt,topic.sourceOwnedInterpretiveThesis)||
    !REFS.every(ref=>topic.allowedSourceRefs?.includes(ref)&&topic.citableFacts?.some(r=>r.id===ref)))
  throw Error('PAID_CAREER_GROWTH_SELECTION_DRIFT');
 const checked=REFS.map(ref=>rows.find(r=>r.id===ref));
 if(checked.some(row=>!row||['stem','tenGod','position','layer','traditionalMeaning'].some(k=>
  source?.[row.id]?.[k]!==row[k]||topic.citableFacts.find(f=>f.id===row.id)?.[k]!==row[k]))||
  !eq(bridge.exactElementRelation(...checked),rebuilt.sourceElementRelation))
  throw Error('PAID_CAREER_GROWTH_SOURCE_DRIFT');
 const interpretation='태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다.';
 const condition='현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다.';
 const limit='실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다.';
 return Object.freeze({kind:'verified-growth-work-and-skill-conditional-reader-v1',
  sourceRefs:REFS,label:'기존 업무의 배움과 새 기술의 이해',
  text:interpretation+' '+condition+' '+limit,interpretation,condition,limit,
  additionalPaidTopic:false,independentPaidValueApproved:false,
  observedWorkOutcome:false,observedLearningOutcome:false});
}
// Preserve actual delivered buyer value on normal path and checkpoint
// replay. A nullable optional topic cannot silently erase the only assigned
// answer then be replaced by an unsupported cover/final statement.
function routeFor(packet,blueprint){
 if(packet?.person?.readerDecision!==QUESTION||!packet.calculationInput)return null;
 const g=require('./report-analysis-guidance');
 const prompt={stage:'body',facts:packet,requestedSections:['career'],analysisGuidance:{...g.forRequest(['career'],packet.person?.mbti),editorialBlueprint:blueprint||g.preflight(packet)}};
 const t=require('./report-generation-request').compile(prompt)?.task?.chapters?.career?.topics?.growth;
 return t?.buyerCurrentQuestion?.chapterId==='career'&&t.buyerCurrentQuestion.topicId==='growth'&&t.sourceOwnedCareerGrowth?t.sourceOwnedCareerGrowth:null;
}
function delivered(packet,sections,blueprint){
 const proof=routeFor(packet,blueprint);if(!proof)return null;
 const career=sections?.find(s=>s.id==='career'),i=career?.bodyTopics?.indexOf('growth')??-1;
 if(i<0||career.body?.[i]!==proof.text||career.bodyLabels?.[i]!==proof.label)return require('./report-native-career-growth-reader').delivered(packet,sections,blueprint);
 const refs=require('./report-source-ledger').usedPaths(career,'growth');
 return refs.length===proof.sourceRefs.length&&proof.sourceRefs.every(ref=>refs.includes(ref));
}
function guarantee(fields){
 return (fields||[]).filter(x=>typeof x==='string').some(s=>/(?:반드시|무조건|확실히|틀림없이)\s*[^.!?。！？]{0,26}(?:승진|합격|취업|성공|이직|자격증)|(?:승진|합격|취업|성과|자격 취득|학습 성과)[^.!?。！？]{0,18}보장(?:합니다|됩니다|[.!?。！？]|$)|(?:배우|배울|학습|기술|일을 유지)[^.!?。！？]{0,32}(?:취업|승진|합격)(?:합니다|하게 됩니다|됩니다)/.test(s));
}
module.exports={build,routeFor,delivered,guarantee};
