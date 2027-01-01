'use strict';
// Exact normal known-MBTI source-owned header. No inferred trait, no
// new topic and no change to historical/isolated/grouped writer headers.
const eq=require('node:util').isDeepStrictEqual;
const comparison=require('./report-native-mbti-comparison'),dimensions=require('./report-paid-mbti-information-judgment-reader'),omission=require('./report-native-mbti-difference-omission'),copy=require('./report-native-mbti-reader-copy'),ledger=require('./report-source-ledger');
const marker='sourceOwnedNativeMbtiHeader';
const REFS=['person.mbti','natal.month.stem'];
function build(prompt,chapter,source){
 if(require('./qa-mbti-dated-comparison-local').marker(prompt))return null;
 if(!prompt||!Object.hasOwn(prompt,'paidNativeMbtiDifferenceOmission')||!Object.hasOwn(prompt,'paidNativeMbtiComparisonReader'))return null;
 if(!omission.enabled(prompt)||!dimensions.nativeScope(prompt)||!comparison.enabled(prompt))throw Error('NATIVE_MBTI_HEADER_SCOPE');
 if(!chapter||chapter.anchor!=='agreement')return null;
 const task=chapter.topics?.agreement,oldHeader=dimensions.header(chapter.topics);
 if(!oldHeader)return null;
 const proof=comparison.build(prompt.facts,task,source);
 if(!proof||!eq(proof,task.sourceOwnedNativeMbtiComparisonReader)||proof.kind!=='verified-native-mbti-comparison-reader-v1'||!eq(proof.sourceRefs,REFS)||
  proof.additionalPaidTopic!==false||proof.actualBehaviorObserved!==false||proof.sajuAgreementVerified!==false||
  proof.inputType!==prompt.facts.person.mbti||proof.monthStem!==prompt.facts.chart.month[0]||
  !eq(chapter.topics?.difference?.citableFacts,[])||chapter.topics.difference.mode!=='state-limits'||chapter.topics.difference.mbtiFocus!==null)
  throw Error('NATIVE_MBTI_HEADER_PROOF');
 const expectedCopy=copy.comparisonFor(proof.inputType,proof.monthRole);
 if(!expectedCopy||!Object.entries(expectedCopy).every(([k,v])=>proof[k]===v))throw Error('NATIVE_MBTI_HEADER_COPY');
 const header=copy.headerFor(proof.inputType,proof.monthRole);
 if(!header)throw Error('NATIVE_MBTI_HEADER_ROLE');
 return Object.freeze({kind:'verified-native-mbti-anchor-header-v1',anchor:'agreement',sourceRefs:Object.freeze([...REFS]),inputType:proof.inputType,monthStem:proof.monthStem,monthRole:proof.monthRole,priorHeader:Object.freeze({...oldHeader}),...header,additionalPaidTopic:false,observedBehavior:false,sajuAgreementVerified:false});
}
function effective(prompt,chapter,source){
 const dated=require('./qa-mbti-dated-comparison-local').canonicalRow(prompt,source);if(dated){if(!eq(dated,chapter?.topics?.difference?.sourceOwnedQaMbtiDatedComparison))throw Error('QA_MBTI_DATED_HEADER_DRIFT');return {title:dated.header.title,keyJudgment:dated.header.keyJudgment}}
 if(prompt&&'paidNativeMbtiReflectionOffline' in prompt){
  const proof=require('./report-native-mbti-reflection-offline').build(prompt);
  if(!eq(proof,chapter?.topics?.difference?.sourceOwnedNativeMbtiReflectionOffline))throw Error('OFFLINE_REFLECTION_HEADER_DRIFT');
  return proof.header;
 }
 const fresh=build(prompt,chapter,source),present=chapter&&marker in chapter;
 if(present&&!Object.hasOwn(chapter,marker)||!eq(fresh,chapter?.[marker]??null))throw Error('NATIVE_MBTI_HEADER_PROOF_DRIFT');
 return fresh?{title:fresh.title,keyJudgment:fresh.keyJudgment}:dimensions.header(chapter?.topics);
}
function assertSection(prompt,compiled,sections){
 const chapter=compiled.task?.chapters?.mbti_contradiction,fresh=build(prompt,chapter,compiled.source);
 if(!fresh)return;
 const h=effective(prompt,chapter,compiled.source),s=sections.find(x=>x.id==='mbti_contradiction'),i=s?.bodyTopics?.indexOf('agreement')??-1,proof=chapter.topics.agreement.sourceOwnedNativeMbtiComparisonReader;
 const expected='agreement: person.mbti; natal.month.stem (월간 '+proof.monthStem+' '+proof.monthRole+') / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 if(i<0||s.bodyTopics.filter(x=>x==='agreement').length!==1||s.bodyTopics.includes('difference')||
  s.title!==h.title||s.keyJudgment!==h.keyJudgment||s.body[i]!==proof.text||s.bodyLabels[i]!==proof.label||
  !eq(ledger.usedPaths(s,'agreement'),proof.sourceRefs)||!eq(s.evidence.filter(x=>x.startsWith('agreement: ')),[expected]))
   throw Error('NATIVE_MBTI_HEADER_CHECKPOINT_DRIFT');
}
module.exports={marker,build,effective,assertSection};
