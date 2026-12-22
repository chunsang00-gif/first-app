'use strict';
// Shared server/browser eligibility for the OPTIONAL self-reported current
// work + target skill fields. Those two details are meaningful only when
// the customer's OWN question is whether to keep their work or learn a
// skill. They are never Saju evidence, and never authorize a sale.
(function(root){
 // Keep client-side optional-context visibility aligned with the REAL
 // paid two-choice reader parser, including commas and '아니면'.
 const TWO_OPTIONS=/(.{2,70}?)([가-힣]지)(?:\s*(?:[,，;；/]|\s+)(?:\s*(?:아니면|혹은|또는))?\s*)(.{2,70}?)([가-힣]지)(?=요?(?:\s|[,.!?。！？]|$))/;
 const WORK=/(?:일|업무|직장|직무|회사|현직|재직|고용)/;
 const KEEP=/(?:유지할지|계속할지|이어갈지|다닐지|남을지|버틸지)/;
 const LEARNING=/(?:기술|자격|교육|훈련|실습|연습|학습|공부|배우|익히|수업|지게차|엑셀)/;
 const LEARN_ACTION=/(?:배울지|익힐지|학습할지|공부할지|취득할지|실습할지|연습할지|훈련할지|수강할지)/;
 // A parsed pair is not the entire question if the remainder has not
 // been accounted for. Preserve arbitrary unparsed questions, but never
 // silently discard a third alternative or unreviewed trailing material.
 const EXTRA='buyer-question-more-than-two-options-unavailable';
 const TAIL='buyer-question-two-option-tail-unreviewed';
 const NEUTRAL=/^(?:고민(?:입니다|합니다| 중입니다|되네요|됩니다|이고요|하는 중입니다|하고 있습니다)|생각(?:입니다|합니다| 중입니다)|궁금(?:합니다|해요)|잘 모르겠습니다|(?:둘 중 |두 가지 중 )?(?:무엇이|어떤 게|어느 쪽이) (?:나을지|좋을지|맞을지)(?: (?:궁금합니다|고민입니다|잘 모르겠습니다))?|어떻게 해야 할지(?: (?:궁금합니다|고민입니다|잘 모르겠습니다))?)?[.!?。！？]*$/;
 function parsePair(question){
  if(typeof question!=='string'||!question.trim()||question.length>140)return {kind:'unparsed'};
  const match=question.match(TWO_OPTIONS);
  if(!match){
   // Some explicit multi-option questions do not use the -할지 pair
   // grammar at all. Only detect clear repeated choice/list signals;
   // arbitrary single concerns retain their previous review path.
   const connectors=question.match(/(?:[가-힣]거나|(?:^|\s)(?:아니면|혹은|또는))(?=\s|[,，;；]|$)/g)||[];
   const asks=question.match(/[가-힣]까(?:요)?(?=\s|[?？!,，;；.]|$)/g)||[];
   const listed=(question.match(/[,，;；]/g)||[]).length>=2&&
     /(?:것|선택지)[,，;；]/.test(question)&&/(?:중(?:에서)?\s*(?:고민|선택|어떤|무엇))/.test(question);
   if(connectors.length>=2||asks.length>=3||listed)
    return {kind:'additional-option',reason:EXTRA};
   return {kind:'unparsed'};
  }
  // A third decision may be hidden in either lazy-captured option stem,
  // not just after the pair. Recognize explicit alternatives/connectors;
  // do not equate an ordinary contextual phrase or a noun with a choice.
  const embedded=/(?:^|\s|[,，;；/])(?:아니면|혹은|또는)(?=\s|$)|[가-힣](?:거나|지와|지랑|지하고|까(?:요)?)(?=\s|[,，;；/!?。！？]|$)/;
  if([match[1],match[3]].some(stem=>embedded.test(stem)))
   return {kind:'additional-option',reason:EXTRA};
  if(question.slice(0,match.index).trim())
   return {kind:'unreviewed-tail',reason:TAIL};
  let tail=question.slice(match.index+match[0].length);
  // The polite ending belongs to the second option, not a third one.
  if(/^요(?=\s|[,.!?。！？]|$)/.test(tail))tail=tail.slice(1);
  tail=tail.trim().replace(/^[,，;；/]+\s*/,'');
  if(NEUTRAL.test(tail)){
   return {kind:'two',first:match[1]+match[2],second:match[3]+match[4],
    firstStem:match[1],firstEnding:match[2],secondStem:match[3],secondEnding:match[4]};
  }
  const explicit=/(?:^|\s|[,，;；/])(?:아니면|혹은|또는)(?=\s|$)|[가-힣](?:할지|할까|할까요|울지|울까|울까요|을지|을까|을까요|갈지|갈까|갈까요|살지|살까|살까요)(?:요)?(?=\s|[,.!?。！？]|$)/.test(tail);
  return {kind:explicit?'additional-option':'unreviewed-tail',reason:explicit?EXTRA:TAIL};
 }
 function unavailableReason(question){return parsePair(question).reason||null;}
 function orderFor(question){
  const parsed=parsePair(question);
  if(parsed.kind!=='two')return null;
  const {first,second}=parsed;
  const keep=text=>WORK.test(text)&&KEEP.test(text);
  const learn=text=>LEARNING.test(text)&&LEARN_ACTION.test(text);
  if(keep(first)&&learn(second))return 'work-first';
  if(learn(first)&&keep(second))return 'skill-first';
  return null;
 }
 function supportsDecision(question){return orderFor(question)!==null;}
 function bindForm(document){
  const question=document?.getElementById?.('readerDecision');
  const wrap=document?.getElementById?.('workSkillContext');
  const fields=['currentWork','targetSkill'].map(id=>document?.getElementById?.(id));
  if(!question||!wrap||fields.some(x=>!x))return false;
  const sync=()=>{
   const enabled=supportsDecision(question.value);
   wrap.hidden=!enabled;
   wrap.classList?.toggle('hidden',!enabled);
   for(const field of fields){
    field.disabled=!enabled;
    // Never leave irrelevant self-report attached to a different concern.
    // No data is submitted for a hidden section, even on legacy form paths.
    if(!enabled)field.value='';
   }
  };
  question.addEventListener('input',sync);
  sync();
  return true;
 }
 const api=Object.freeze({parsePair,unavailableReason,orderFor,supportsDecision,bindForm,EXTRA,TAIL});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root?.document){
  root.REPORT_BUYER_WORK_SKILL_SCOPE=api;
  if(root.document.readyState==='loading')
   root.document.addEventListener('DOMContentLoaded',()=>bindForm(root.document));
  else bindForm(root.document);
 }
})(typeof window!=='undefined'?window:null);
