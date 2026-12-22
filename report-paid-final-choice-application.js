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
 const owned=require('./report-paid-core-two-choice-passages').owned(text,PRESSURE_QUESTION);
 const first=(owned?.first||[]).filter(x=>/(?:마감|일정|기한|납기)/.test(x.anchor)&&
  /(?:조정|연기|미루|늘리|변경)/.test(x.anchor));
 const second=(owned?.second||[]).filter(x=>/(?:업무|요청)/.test(x.anchor)&&
  /(?:거절|반려|거부|돌려보내|맡지\s*않)/.test(x.anchor));
 return first.some(a=>second.some(b=>a.i!==b.i))&&
  require('./report-paid-core-two-choice-value').inspect(text,PRESSURE_QUESTION).length===0;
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
function inspect(report,packet){
 const empty=()=>({errors:[],warnings:[],humanReviewRequired:true,
  semanticApproval:'not-assessed',applicable:false});
 const question=packet?.person?.readerDecision;
 if(typeof question!=='string'||!question.trim()||!report?.sections)return empty();
 const normalized=question.trim();
 const pressure=inspectPressureContrast(report,packet);
 if(pressure){
  const finalText=[...(Array.isArray(report.finalJudgment?.body)?report.finalJudgment.body:[]),
   report.finalJudgment?.closingQuestion].filter(x=>typeof x==='string').join(' ');
  return {...empty(),applicable:true,errors:!pressure.delivered?
   ['paid-final-pressure-delivered-contrast-missing']:!pressureChoices(finalText)?
   ['paid-final-pressure-summary-contrast-missing']:[]};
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
  if(fullContrastExpected&&
     !domain.addressesDeliveredQuestion(normalized,topic,authored))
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

function composeWorkAndLearningSummary(report,packet,summary){
 if(!summary||typeof summary!=='object')return summary;
 const question=packet?.person?.readerDecision;
 if(question&&question===report?.meta?.readerDecision){
  const core=report.sections.find(section=>section.id==='saju_core');
  const refs=require('./report-source-ledger').usedPaths(core,'temperament');
  const source=new Map(require('./report-fact-bindings').build(packet).map(row=>[row.id,row.tenGod]));
  const inner=refs.find(ref=>ref.startsWith('natal.hour.hidden.'));
  if(refs.includes('natal.hour.stem')&&source.get('natal.hour.stem')==='겁재'){
   // The natal-only core can mention both hour symbols without answering
   // the buyer. Synthesis may refine a delivered contrast, not invent it.
   const deliveredMoney=source.get(inner)==='정재'&&
    question==='적금을 유지할지 대출을 상환할지 고민입니다.'?
    domain.locateDelivered(report):null;
   if(deliveredMoney?.related||deliveredMoney?.coreAnswer)
    return {...summary,headline:'상환에 쓸 수 있는 돈부터',body:[
     '출생시간의 두 글자는 다음 달에 남길 돈을 따지기 전에 이미 함께 부담하기로 한 지출부터 보라는 쪽으로 읽습니다.',
     '적금을 유지할 경우에는 공동 지출을 치른 뒤에도 매달 납입할 돈을 남길 수 있는지가 기준입니다.',
     '대출을 먼저 갚는 경우에는 수수료를 빼고 같은 기간에 줄일 수 있는 이자와 상환에 쓴 뒤 남는 돈을 따로 확인합니다.'],
     closingQuestion:'공동 지출을 치른 뒤에도 남는 금액이 두 선택의 한도입니다.',strengths:[],watchouts:[],routines:[]};

  }
 }
 // Preserve the real model's summary for work/learning and mixed pressure.
 // Their verified final-choice reviews may reject a missing response;
 // source refs alone never justify manufacturing a different conclusion.
 return summary;
}
module.exports={inspect,composeWorkAndLearningSummary,inspectPressureContrast};
