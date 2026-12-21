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
function inspect(report,packet){
 const empty=()=>({errors:[],warnings:[],humanReviewRequired:true,
  semanticApproval:'not-assessed',applicable:false});
 const question=packet?.person?.readerDecision;
 if(typeof question!=='string'||!question.trim()||!report?.sections)return empty();
 const normalized=question.trim();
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
   if(source.get(inner)==='정관'&&question==='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.')
    return {...summary,headline:'기한을 늘려서 해결되는 일인가',body:[
     '출생시간의 풀이에서는 각자 맡은 책임이 일을 나눌 수 있는 범위를 정합니다. 다음 주로 미루면 검토를 끝내고 직접 승인할 수 있는 일이라면, 필요한 날짜를 제시할 근거가 있습니다.',
     '반대로 최종 승인 권한이 다른 사람에게 있다면 며칠을 더 받아도 그 결재까지 맡을 수는 없습니다. 맡을 수 있는 작업과 돌려보낼 요청을 구체적으로 나누십시오.'],
     closingQuestion:'시간이 모자란 일과 권한이 모자란 일은 답이 다릅니다.',strengths:[],watchouts:[],routines:[]};
  }
 }
 if(typeof question!=='string'||report?.meta?.readerDecision!==question||
    !/(?:기존|현재)\s*일을?\s*(?:유지|이어|계속)/.test(question)||
    !/(?:새로운|새)\s*기술을?\s*배(?:우|울)/.test(question))
  return summary;
 const work=report.sections.find(s=>s.id==='career'&&s.bodyTopics?.includes('workstyle'));
 const core=report.sections.find(s=>s.id==='saju_core'&&s.bodyTopics?.includes('strength'));
 if(!work||!core)return summary;
 const usedPaths=require('./report-source-ledger').usedPaths;
 const source=new Map(require('./report-fact-bindings').build(packet).map(row=>[row.id,row.tenGod]));
 const study=usedPaths(core,'strength');
 if(source.get('natal.month.stem')!=='정인'||!study.includes('natal.month.stem')||
    !study.some(ref=>ref.startsWith('natal.month.hidden.')&&source.get(ref)==='정재'))
  return summary;
 const workRoles=new Set(usedPaths(work,'workstyle').map(ref=>source.get(ref)));
 const visible=workRoles.has('정인'), independent=workRoles.has('편인');
 if(visible===independent||!workRoles.has('상관'))return summary;
 const current=visible?
  '기존 일을 이어간다면 바꾼 절차가 기존 지침이 막던 실수를 여전히 막는지 봅니다.':
  '기존 일을 이어간다면 바꾼 방식의 결과를 이전 결과와 비교하십시오. 시간이 줄어도 실수가 늘었다면 개선이라고 부르긴 이릅니다.';
 const learning='새 기술을 배운다면 첫 달 수강료만 보지 마십시오. 도움을 받아 시작해서 혼자 해낼 때까지 드는 비용이 기준입니다.';
 return {...summary,
  headline:'기존 일을 이어갈 때와 새 기술을 배울 때',
  body:[current+' '+learning,'본문에서 읽은 전통적 뜻을 두 선택에 대입한 풀이이며 실제 성과는 알 수 없습니다.'],
  closingQuestion:'둘 다 가능하다면, 실패해도 되돌릴 수 있는 쪽부터 시험해 보는 게 낫습니다.',
  strengths:[],watchouts:[],routines:[]
 };
}
module.exports={inspect,composeWorkAndLearningSummary};
