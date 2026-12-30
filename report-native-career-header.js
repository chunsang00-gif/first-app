'use strict';
// Source-owned mandatory native workstyle header; exact historical fallback.
const eq=require('node:util').isDeepStrictEqual,req=require;
const old=req('./report-paid-career-decade-reading'),domain=req('./report-native-domain-readers'),ledger=req('./report-source-ledger');
const marker='sourceOwnedNativeChapterHeader';
const copy=Object.freeze(Object.fromEntries(Object.entries({
 '정인|식신':{title:'배운 방법과 완성한 결과',keyJudgment:'설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.'},
 '정인|상관':{title:'새 방법을 제안하기 전에',keyJudgment:'기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.'},
 '편인|식신':{title:'낯선 방법을 익혀 결과로 확인하기',keyJudgment:'새 방법의 원리를 이해했다면 실제로 원하는 결과가 나왔는지도 살펴보세요.'},
 '편인|상관':{title:'기존 방법을 바꿔 볼 때',keyJudgment:'새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.'}
}).map(([k,v])=>[k,Object.freeze(v)])));
function build(prompt,chapter,source){
 if(!prompt||!('paidNativeWorkstyleReader' in prompt))return null;
 if(!domain.enabled(prompt,'career'))throw Error('NATIVE_CAREER_HEADER_SCOPE');
 if(!chapter||chapter.anchor!=='workstyle')return null;
 const oldHeader=old.canonicalCareerChapterHeader(prompt.facts,chapter);
 if(!oldHeader)return null;
 const task=chapter.topics?.workstyle,proof=domain.build(prompt.facts,task,source,'career');
 if(!proof||!eq(proof,task?.sourceOwnedNativeWorkstyleReader))throw Error('NATIVE_CAREER_HEADER_SOURCE');
 const relation=task.sourceOwnedInterpretiveThesis?.careerWorkstyleCondition;
 const roleKey=relation?.categories?.join('|'),variant=copy[roleKey];
 if(relation?.kind!=='verified-work-method-vs-output-condition-v1'||!eq(relation.sourceRefs,proof.sourceRefs)||!variant||
    relation.observedWorkPerformance!==false||relation.careerOutcomePredicted!==false||relation.traditionalPriorityAssessed!==false)
  throw Error('NATIVE_CAREER_HEADER_ROLE');
 const rows=req('./report-fact-bindings').build(prompt.facts);
 if(!proof.sourceRefs.every(ref=>eq(source[ref],rows.find(x=>x.id===ref))))throw Error('NATIVE_CAREER_HEADER_LEDGER');
 return {kind:'verified-native-career-anchor-header-v1',anchor:'workstyle',sourceRefs:[...proof.sourceRefs],roleKey,priorHeader:oldHeader,...variant,additionalPaidTopic:false,observedWorkOutcome:false,careerOutcomePredicted:false};
}
function effective(prompt,chapter,source){
 const fresh=build(prompt,chapter,source),sent=chapter?.[marker]??null;
 if(!eq(fresh,sent))throw Error('NATIVE_CAREER_HEADER_PROOF_DRIFT');
 return fresh?{title:fresh.title,keyJudgment:fresh.keyJudgment}:old.canonicalCareerChapterHeader(prompt?.facts,chapter);
}
function assertSection(prompt,compiled,sections){
 const chapter=compiled.task?.chapters?.career,fresh=build(prompt,chapter,compiled.source);
 if(!fresh)return;
 const header=effective(prompt,chapter,compiled.source),s=sections.find(row=>row.id==='career'),i=s?.bodyTopics?.indexOf(fresh.anchor)??-1,proof=chapter.topics.workstyle.sourceOwnedNativeWorkstyleReader;
 const basis='workstyle: '+proof.sourceRefs.map(ref=>{const r=compiled.source[ref];return ref+' ('+r.position+' '+r.stem+' '+r.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 if(i<0||s.bodyTopics.filter(t=>t===fresh.anchor).length!==1||s.title!==header.title||s.keyJudgment!==header.keyJudgment||
  s.body[i]!==proof.text||s.bodyLabels[i]!==proof.label||!eq(ledger.usedPaths(s,fresh.anchor),proof.sourceRefs)||!eq(s.evidence.filter(e=>e.startsWith('workstyle: ')),[basis]))throw Error('NATIVE_CAREER_HEADER_CHECKPOINT_DRIFT');
}
module.exports={marker,build,effective,assertSection,copy};
