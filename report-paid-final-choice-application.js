'use strict';
// High-confidence checks on whether the buyer's voluntary concern was
// actually addressed AFTER the existing paid synthesis call. This does not
// claim semantic validity, select a life outcome, rewrite content, grant
// traditional-method approval or generate additional text.
const domain=require('./report-paid-reader-question-domain');
const {GROUPS}=require('./report-paid-reader-question-application');
const CONDITIONAL=/(?:때|경우|라면|다면|하면|하려면|우선|전에는|이후에|반면|비교|구별|차이|조건|기준|여부|따라|대신)/;
const DISCLAIMER=/(?:참고용|보장하지|알 수 없|단정할 수 없|확정할 수 없|확인할 수 없|예측할 수 없)/;
function inspectWorkAndLearningCriteria(report,question){
 if(!/(?:기존|현재)\s*일을?\s*(?:유지|이어|계속)/.test(question)||
    !/(?:새로운|새)\s*기술을?\s*배우|(?:새로운|새)\s*기술을?\s*배울/.test(question)||
    !report.sections.some(s=>s?.id==='career'&&s.bodyTopics?.includes('workstyle')))
  return [];
 const final=report.finalJudgment||{};
 const fields=[...(Array.isArray(final.body)?final.body:[]),final.closingQuestion];
 const misassigned=/(?:기존|현재)\s*일을?\s*(?:유지할지|계속할지|이어갈지)는?\s*(?:바로\s*)?(?:새로운|새)\s*기술을?\s*배우는\s*데[^.!?。！？\n]{0,30}(?:비용|수강료)[^.!?。！？\n]{0,40}(?:기준|조건)(?:입니다|이다)/;
 return fields.some(s=>typeof s==='string'&&misassigned.test(s))?
  ['paid-final-existing-work-criterion-substituted-with-training-cost']:[];
}
// The mixed work-pressure dilemma has a verified HOUR source path, but
// the normal single-domain router cannot claim it. Recheck the actual
// paid paragraph; a citation or a question alone is not a delivered answer.
const PRESSURE_QUESTION='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
function pressureChoices(text){
 return require('./report-paid-pressure-choice-conditions').inspect(text).length===0;
}
function inspectPressureContrast(report,packet){
 if(packet?.person?.readerDecision!==PRESSURE_QUESTION||
    !require('./report-calculation-integrity').verify(packet).pass)return null;
 const source=Object.fromEntries(require('./report-fact-bindings').build(packet).map(row=>[row.id,row]));
 const proof=require('./report-paid-core-hour-extension').build(packet,source);
 if(proof?.kind!=='buyer-choice-hour-symbolic-extension-v1'||proof.readerDomain!=='pressure'||
    proof.twoBuyerChoicesParsed!==true||proof.wholeNatalCategoryDistinct!==true||
    proof.hourVisibleRole!=='겁재'||proof.hourHiddenRole!=='정관'||
    proof.sourceRefs.length!==2||!proof.sourceRefs.includes('natal.hour.stem')||
    !proof.sourceRefs.includes('natal.hour.hidden.乙'))return null;
 const result={applicable:true,delivered:false};
 if(report?.meta?.readerDecision!==PRESSURE_QUESTION||!Array.isArray(report.sections)||
    new Set(report.sections.map(s=>s?.id)).size!==report.sections.length)return result;
 const pressurePolicy=require('./report-paid-pressure-choice-conditions');
 if(pressurePolicy.guaranteedOutcome(pressurePolicy.visibleBodyFields(report.sections)))return {...result,outcomeRejected:true};
 const core=report.sections.find(s=>s?.id==='saju_core');
 if(!Array.isArray(core?.bodyTopics)||!Array.isArray(core.body)||
    core.bodyTopics.length!==core.body.length||
    new Set(core.bodyTopics).size!==core.bodyTopics.length)return result;
 const refs=require('./report-source-ledger').usedPaths(core,'temperament');
 const text=core.body[core.bodyTopics.indexOf('temperament')];
 if(refs.length!==2||!proof.sourceRefs.every(ref=>refs.includes(ref))||
    typeof text!=='string'||!/(?:태어난\s*시간|출생\s*시간|출생시간)/.test(text))return result;
 const meaning=require('./report-paid-core-hour-pair-meaning').build(packet,source,proof);
 if(!meaning||require('./report-paid-core-hour-pair-reader-gate').inspectParagraph(text,meaning).length||
    require('./report-paid-core-hour-choice-meaning').inspectParagraph(text,PRESSURE_QUESTION,proof).length||
    !pressureChoices(text))return result;
 return {...result,delivered:true};
}
function inspectChoice(report,packet){
 const empty=()=>({errors:[],warnings:[],humanReviewRequired:true,
  semanticApproval:'not-assessed',applicable:false});
 const question=packet?.person?.readerDecision;
 if(typeof question!=='string'||!question.trim()||!report?.sections)return empty();
 const normalized=question.trim();
 const pressure=inspectPressureContrast(report,packet);
 if(pressure){
  const final=report.finalJudgment||{};
  // Closing text may not repair a one-sided or boilerplate final body.
  const body=(Array.isArray(final.body)?final.body:[]).filter(x=>typeof x==='string').join('\n');
  const fields=[final.headline,...(Array.isArray(final.body)?final.body:[]),
   ...(Array.isArray(final.strengths)?final.strengths:[]),...(Array.isArray(final.watchouts)?final.watchouts:[]),
   ...(Array.isArray(final.routines)?final.routines.flatMap(r=>[r?.trigger,r?.action,r?.reason]):[]),
   final.closingQuestion,final.afterClosingText,
   report.cover?.headline,report.cover?.description,
   ...(Array.isArray(report.cover?.keywords)?report.cover.keywords:[]),
   ...(Array.isArray(report.cover?.highlights)?report.cover.highlights.flatMap(h=>[h?.title,h?.description]):[])];
  const errors=pressure.outcomeRejected?[]:!pressure.delivered?['paid-final-pressure-delivered-contrast-missing']:
   !pressureChoices(body)?['paid-final-pressure-summary-contrast-missing']:[];
  const pressurePolicy=require('./report-paid-pressure-choice-conditions');
  if(pressurePolicy.guaranteedOutcome([...fields,...pressurePolicy.visibleBodyFields(report.sections)]))
   errors.push('paid-final-pressure-guaranteed-outcome');
  return {...empty(),applicable:true,errors};
 }
 const stress=require('./report-stress-rest-continue-scope');
 if(stress.options(normalized)){
  const final=report.finalJudgment||{};
  const body=(Array.isArray(final.body)?final.body:[]).filter(x=>typeof x==='string').join('\n');
  const errors=[];
  if(!stress.delivered(packet,report.sections))errors.push('paid-final-stress-delivered-contrast-missing');
  if(!stress.distinct(body,normalized))errors.push('paid-final-delivered-two-choice-contrast-not-explained');
  const fields=[final.headline,body,final.closingQuestion,final.afterClosingText,report.cover?.headline,report.cover?.description,
   ...(Array.isArray(final.strengths)?final.strengths:[]),...(Array.isArray(final.watchouts)?final.watchouts:[]),
   ...(Array.isArray(final.routines)?final.routines.flatMap(r=>[r?.trigger,r?.action,r?.reason]):[]),
   ...(Array.isArray(report.cover?.keywords)?report.cover.keywords:[]),...(Array.isArray(report.cover?.highlights)?report.cover.highlights.flatMap(h=>[h?.title,h?.description]):[])];
  if(stress.guarantee(fields))errors.push('paid-final-stress-guaranteed-outcome');
  return {...empty(),errors,applicable:true};
 }
 const growth=require('./report-paid-career-growth-reader');
 const growthDelivered=growth.delivered(packet,report.sections);
 if(growthDelivered!==null){
  const final=report.finalJudgment||{},body=(Array.isArray(final.body)?final.body:[]).filter(x=>typeof x==='string').join('\n');
  const errors=inspectWorkAndLearningCriteria(report,normalized);
  if(!growthDelivered)errors.push('paid-final-career-growth-delivered-contrast-missing');
  if(!domain.addressesDeliveredQuestion(normalized,'career',body)||require('./report-paid-core-two-choice-value').inspect(body,normalized).length)
   errors.push('paid-final-delivered-two-choice-contrast-not-explained');
  const fields=[final.headline,body,final.closingQuestion,final.afterClosingText,report.cover?.headline,report.cover?.description,
   ...(Array.isArray(final.strengths)?final.strengths:[]),...(Array.isArray(final.watchouts)?final.watchouts:[]),
   ...(Array.isArray(final.routines)?final.routines.flatMap(r=>[r?.trigger,r?.action,r?.reason]):[]),
   ...(Array.isArray(report.cover?.keywords)?report.cover.keywords:[]),...(Array.isArray(report.cover?.highlights)?report.cover.highlights.flatMap(h=>[h?.title,h?.description]):[])];
  if(growth.guarantee(fields))errors.push('paid-final-career-growth-guaranteed-outcome');
  return {...empty(),errors,applicable:true};
 }
 const misplaced=inspectWorkAndLearningCriteria(report,normalized);
 const decision=report.sections.find(s=>s?.id==='decision');
 const hasDecision=Array.isArray(decision?.body)&&
  decision.body.some(x=>typeof x==='string'&&x.trim());
 const topic=domain.chosenDomain(normalized);
 const matched=(GROUPS[topic]||[]).filter(x=>x.q.test(normalized));
 const delivered=report?.meta?.readerDecision===normalized?
  domain.locateDelivered(report):null;
 // In adaptive reports, the real paid answer can be the additional
 // birth-hour paragraph instead of a separate decision chapter.
 // Only extend the strict final check when distinct alternatives actually
 // appeared in the delivered text; do not require invented paid content.
 const fullContrastExpected=Boolean((delivered?.related||delivered?.coreAnswer)&&matched.length>=2);
 if(!hasDecision&&!fullContrastExpected)
  return misplaced.length?{...empty(),errors:misplaced,applicable:true}:empty();
 if(!matched.length)return empty();
 const body=Array.isArray(report.finalJudgment?.body)?
  report.finalJudgment.body.filter(x=>typeof x==='string').join(' '):'';
 const closing=typeof report.finalJudgment?.closingQuestion==='string'?
  report.finalJudgment.closingQuestion:'';
 const finalText=[body,closing].join(' ').trim();
 if(!finalText)return empty(); // missing final body is checked by report quality
 const authored=finalText.replace(normalized,'').trim();
 const present=matched.filter(x=>x.p.test(authored));
 const errors=[...misplaced],warnings=[];
 if(authored.length<48)
  errors.push('paid-final-buyer-question-echo-without-independent-conclusion');
 else if(present.length===0)
  errors.push('paid-final-buyer-question-not-applied-to-delivered-summary');
 else {
  const exactSavingsLoan=topic==='money'&&[
   '적금을 유지할지 대출을 상환할지 고민입니다.',
   '대출을 상환할지 적금을 유지할지 고민입니다.'
  ].includes(normalized);
  if(fullContrastExpected&&
     (!domain.addressesDeliveredQuestion(normalized,topic,authored)||
      (exactSavingsLoan&&require('./report-paid-core-two-choice-value')
       .inspect(body.replace(normalized,'').trim(),normalized).length)))
   errors.push('paid-final-delivered-two-choice-contrast-not-explained');
  else if(matched.length>=2&&present.length<2)
   warnings.push('paid-final-buyer-choice-both-aspects-need-human-review');
  if(!CONDITIONAL.test(authored))
   warnings.push('paid-final-buyer-choice-condition-needs-human-review');
 }
 if(errors.length===0&&DISCLAIMER.test(authored)&&authored.length<115)
  warnings.push('paid-final-buyer-choice-possible-disclaimer-instead-of-answer');
 return {errors,warnings,humanReviewRequired:true,
  semanticApproval:'not-assessed',applicable:true};
}

function inspect(report,packet){
 const result=inspectChoice(report,packet);
 if(!packet?.calculationInput)return result;
 const storage=require('./report-paid-money-storage-reader'),expression=require('./report-paid-relationship-expression-reader'),mbti=require('./report-paid-mbti-information-judgment-reader');
 const proof=require('./report-paid-money-clash-reading').candidate(packet);
 const final=report?.finalJudgment||{},cover=report?.cover||{};
 const fields=[final.headline,final.closingQuestion,final.afterClosingText,cover.headline,cover.description,
  ...(Array.isArray(final.body)?final.body:[]),...(Array.isArray(final.strengths)?final.strengths:[]),...(Array.isArray(final.watchouts)?final.watchouts:[]),
  ...(Array.isArray(final.routines)?final.routines.flatMap(r=>[r?.trigger,r?.action,r?.reason]):[]),
  ...(Array.isArray(cover.keywords)?cover.keywords:[]),...(Array.isArray(cover.highlights)?cover.highlights.flatMap(h=>[h?.title,h?.description]):[])];
 const errors=[...result.errors];
 if(storage.matches(proof)&&storage.guarantee(fields))errors.push('paid-final-storage-wealth-guaranteed-outcome');
 if(mbti.unsupportedOutcome(fields,packet.person?.mbti))errors.push('paid-final-mbti-unsupported-ability-or-preference-claim');
 // Only recompile the expression source when a suspicious final claim
 // exists. Other legitimate relationships keep their original gates.
 if(expression.guarantee(fields)&&expression.routeFor(packet))errors.push('paid-final-expression-guaranteed-relationship-outcome');
 return errors.length!==result.errors.length?{...result,applicable:true,errors}:result;
}
function composeWorkAndLearningSummary(report,packet,summary){
 // Preserve the authored final judgement, including both choices, balance
 // and routines. Even verified natal and delivered citations do not authorize
 // inventing a different conclusion. The existing inspect gate rejects missing,
 // generic or one-sided answers instead of silently repairing them.
 return summary;
}
module.exports={inspect,composeWorkAndLearningSummary,inspectPressureContrast};
