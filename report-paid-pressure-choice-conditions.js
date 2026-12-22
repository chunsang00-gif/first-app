'use strict';
// Narrow editorial minimum for this exact buyer question. These tests
// identify option-owned practical conditions, not a verified personality
// trait, favorable decision, or human editorial/sale approval.
const QUESTION='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
const own=require('./report-paid-core-two-choice-passages').owned;
const suffix=s=>String(s||'').replace(/^.*?(?:경우|때|라면|한다면|하면|하려면|조건)(?:에)?(?:는|엔)?\s*/,'').trim();
const deadline=/(?:납기|기한|마감|날짜|일정|후속\s*작업|이어지는\s*작업)/;
const permission=/(?:승인|허가|권한|조정할\s*수|바꿀\s*수|협의|합의)/;
const responsibility=/(?:책임\s*(?:범위|에\s*포함)|맡은\s*(?:범위|책임|업무)|맡기로\s*한\s*(?:책임|업무|범위)|담당\s*(?:범위|업무)|권한\s*밖|역할\s*범위)/;
const boundary=/(?:대체|대신|다른\s*(?:사람|담당)|권한|승인|넘어|벗어|포함|거절할\s*수)/;
function inspect(text){
 if(guaranteedOutcome([text]))return ['pressure-choice-unsupported-outcome'];
 const passages=own(text,QUESTION);
 const first=(passages?.first||[]).filter(x=>/(?:마감|일정|기한|납기)/.test(x.anchor)&&
  /(?:조정|연기|미루|늘리|변경)/.test(x.anchor));
 const second=(passages?.second||[]).filter(x=>/(?:업무|요청)/.test(x.anchor)&&
  /(?:거절|반려|거부|돌려보내|맡지\s*않)/.test(x.anchor));
 // Check the consequence of each option's OWN sentence. A deadline word
 // in the conditional opener cannot itself establish a deadline criterion.
 const dateCriterion=s=>deadline.test(s)&&permission.test(s);
 const roleCriterion=s=>responsibility.test(s)&&boundary.test(s);
 // Merely reordering the SAME combined checklist is not two independent
 // criteria. Shared words (e.g. approval) are fine; both complete criterion
 // families in both option sentences are not a distinct application.
 const match=first.some(a=>dateCriterion(suffix(a.anchor))&&!roleCriterion(suffix(a.anchor))&&
  second.some(b=>a.i!==b.i&&roleCriterion(suffix(b.anchor))&&!dateCriterion(suffix(b.anchor))));
 if(!match)return ['pressure-two-choices-lack-owned-deadline-and-responsibility-conditions'];
 return require('./report-paid-core-two-choice-value').inspect(text,QUESTION);
}
// Asserted work-pressure outcomes or a preferred choice cannot be derived
// from the verified natal comparison. Detect only high-confidence forms in
// this pressure route, including promises without an explicit "반드시".
function guaranteedOutcome(fields){
 const topic=/(?:업무\s*압박|스트레스|업무\s*부담|갈등|직장\s*문제|업무\s*문제)/;
 const choice=/(?:(?:마감|일정|납기|기한)[^.!?。！？]{0,24}(?:조정|변경|연기)|(?:업무|요청)[^.!?。！？]{0,20}(?:거절|반려|거부))/;
 const outcome=/(?:사라집니다|없어집니다|해결됩니다|좋아집니다|줄어듭니다|해소됩니다|사라질\s*것입니다|없어질\s*것입니다|해결될\s*것입니다|줄어들\s*것입니다|승진할\s*수\s*있습니다|승진합니다|성과가\s*(?:좋아집니다|늘어납니다))/;
 const preference=/(?:더\s*(?:유리|낫|좋)(?:합니다|습니다|다)|(?:정답|최선)(?:입니다|이다))/;
 return fields.filter(x=>typeof x==='string').some(x=>x.split(/[.!?。！？\n]+/).some(s=>
   (topic.test(s)&&outcome.test(s))||
    (choice.test(s)&&(outcome.test(s)||preference.test(s)))));
}
function visibleBodyFields(sections){
 return (Array.isArray(sections)?sections:[]).flatMap(s=>[s?.title,s?.keyJudgment,
   ...(Array.isArray(s?.bodyLabels)?s.bodyLabels:[]),...(Array.isArray(s?.body)?s.body:[])]);
}
module.exports={QUESTION,inspect,guaranteedOutcome,visibleBodyFields};
