'use strict';
// Offline editorial route proof only. The customer checkout and provider
// boundary continue to reject this unreviewed buyer-question route.
const QUESTION='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
function enabled(prompt){
 if(prompt?.qaPressureBuyerRoutePreview!==true)return false;
 const fail=()=>{throw Error('QA_PRESSURE_BUYER_ROUTE_SCOPE_UNVERIFIED');};
 if(process.env.NODE_ENV!=='test'||process.env.RENDER==='true'||
    prompt.paidWholeNatalContext!==true||prompt.separateReaderQuestionFromCore!==true||
    prompt.stage!=='body'||JSON.stringify(prompt.requestedSections)!=='["saju_core"]'||
    prompt.paidCoreDepthV2===true||prompt.qaNatalDepthPreview===true||
    prompt.qaAdditiveDepthPreview===true||prompt.qaOfflineEditorialResearchPreview===true)fail();
 const packet=prompt.facts;
 if(packet?.person?.readerDecision!==QUESTION||
    packet.calculationInput?.readerDecision!==QUESTION||packet.person?.decisionContext||
    !require('./report-calculation-integrity').verify(packet).pass)fail();
 // This calls ordinary compile without the preview flag, so it also checks
 // the real product scope, free-pair overlap and existing precharge refusal.
 if(require('./report-paid-core-precharge-value').inspect(packet.calculationInput).reason!==
    'buyer-pressure-comparison-route-unavailable')fail();
 const source=Object.fromEntries(require('./report-fact-bindings').build(packet).map(r=>[r.id,r]));
 const hour=require('./report-paid-core-hour-extension').build(packet,source);
 const pair=require('./report-paid-core-hour-pair-meaning').build(packet,source,hour);
 if(hour?.readerDomain!=='pressure'||hour.wholeNatalCategoryDistinct!==true||
    hour.twoBuyerChoicesParsed!==true||JSON.stringify(pair?.sourceRefs)!==
    '["natal.hour.stem","natal.hour.hidden.乙"]'||
    pair.hourVisibleRole!=='겁재'||pair.hourHiddenRole!=='정관'||
    pair.elementDirection!=='control-on-day')fail();
 return true;
}
// In this preview, each explicitly named choice must own a distinct
// condition in its opening sentence. A following disclaimer cannot turn
// copied conditional outcomes into two independent reader judgments.
function inspectConditions(text){
 const passages=require('./report-paid-core-two-choice-passages').owned(text,QUESTION);
 const suffix=s=>String(s||'').replace(/^.*?(?:경우|때|라면|한다면|하면|하려면|조건)(?:에)?(?:는|엔)?\s*/,'')
  .normalize('NFKC').replace(/[^가-힣a-z0-9]/gi,'');
 const first=(passages?.first||[]).map(x=>suffix(x.anchor));
 const second=(passages?.second||[]).map(x=>suffix(x.anchor));
 if(!first.some(a=>a.length>=18&&second.some(b=>b.length>=18&&a!==b)))
  return ['pressure-two-choices-lack-distinct-conditions'];
 return require('./report-paid-pressure-choice-conditions').inspect(text);
}
module.exports={enabled,inspectConditions};
