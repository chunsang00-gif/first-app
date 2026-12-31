'use strict';
// REGRESSION: previous paid batches are retained as topicConclusions, not
// as body. The next provider batch uses body. All checks must see both
// BEFORE any additional model call, including resuming cached batches.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const contract=require('./report-server-contract');
const section=(id,topic,text,prior=false)=>({
 id,title:'독립 가상 장 '+id,
 keyJudgment:'이 장의 핵심 판단은 서로 다른 계산 조건을 검토합니다.',
 bodyTopics:[topic],
 ...(prior?{topicConclusions:[text]}:{body:[text]}),
 evidence:[],bodyLabels:['검토할 질문']
});
const sameSentence='어떤 일을 맡을지 선택하는 경우에는 검토해야 할 자료를 한 장에 정리한 뒤 그 자료를 확인할 사람과 최종 결정할 시점을 구분해서 기록합니다';
const previous=section('decision','process',
 '처음 확인한 조건은 다음과 같습니다. '+sameSentence+'. 이미 적어 둔 다른 결과는 여기에 포함하지 않습니다.',true);
const next=section('career','workstyle',
 '새로운 분야에서 점검하는 다른 기준이 있습니다. '+sameSentence+'. 이어서 별개의 설명도 덧붙입니다.');
const result=contract.earlySubstantiveDuplicateErrors([previous,next]);
assert(result.some(x=>x.includes('reused substantive sentence across chapters')),
 'stored prior topicConclusions and newly generated body share an exact substantive sentence');
// One paid chapter may contain multiple distinct billable topic paragraphs.
 // Repeating an actual long interpretation between two topics is no better
 // than copying it into another chapter, even when source refs differ.
const twoTopicCopy={
 id:'saju_core',bodyTopics:['temperament','strength'],
 body:[previous.topicConclusions[0],next.body[0]]
};
assert(contract.earlySubstantiveDuplicateErrors([twoTopicCopy])
 .some(x=>x.includes('reused substantive sentence across topics:')),
 'two topic slots in the SAME paid chapter must not resell a copied long sentence');
const twoTopicDistinct={
 ...twoTopicCopy,
 body:[previous.topicConclusions[0],
 '출생월의 두 기호가 질문하는 내용을 따로 비교합니다. 서로 다른 전통 분류가 실제 삶을 증명한다고 해석하지 않습니다.']
};
assert.deepEqual(contract.earlySubstantiveDuplicateErrors([twoTopicDistinct]),[],
 'two different interpretations in one paid chapter may share ordinary vocabulary');
const whollyDifferent=section('career','workstyle',
 '새로운 기술을 연습할 경우에는 하루에 끝낼 수 있는 실습을 하나 고릅니다. 완료된 연습 기록과 안전 점검 내역을 따로 확인합니다.');
assert.deepEqual(contract.earlySubstantiveDuplicateErrors([previous,whollyDifferent]),[],
 'different applications to different customer questions may reuse ordinary vocabulary');
const nearOriginal='지출 항목을 나누고 기간마다 같은 금액을 기록하여 실제 변경 가능한 계획이 있는지 확인합니다. 재료 준비와 예상 작업시간을 비교해 우선순위를 정합니다.';
const nearParaphrase='지출 항목을 나누고 기간마다 같은 금액을 기록하여 실제 변경 가능한 계획이 있는지 확인해야 합니다. 재료 준비와 예상 작업시간을 비교해 우선순위를 정합니다.';
const nearPair=[
 section('money','risk',nearOriginal,true),
 section('career','workstyle',nearParaphrase)
];
assert.deepEqual(contract.earlySubstantiveDuplicateErrors(nearPair),[],
 'broad lexical similarity must not trigger a premature billable-stage rejection');
const close=contract.preSynthesisDuplicateErrors(nearPair);
assert(close.some(x=>x.includes('high lexical topic overlap')),
 'prior stored prose and close paraphrase must be rejected before paid synthesis');
const code=fs.readFileSync(path.join(__dirname,'report-server-contract.js'),'utf8');
// The fresh path now names the exact ordinary checkpoint so that the
// isolated marked mock may validate it before the callback. Verify the
// actual guard invocation/order, not the old inline object spelling.
const restored=code.indexOf('const restored=[]');
const resumeCheck=code.indexOf('if(earlySubstantiveDuplicateErrors([...priorSections,...verified.sections]).length)',restored);
const resumeReject=code.indexOf("throw Error('QA resume repeated substantive paid content')",resumeCheck);
const resumeAccepted=code.indexOf('restored.push(verified)',resumeReject);
const readerGuard=code.indexOf('const assertBatchReaderQuality=(result,ids)=>',resumeAccepted);
const freshCheck=code.indexOf('const substantiveDuplicates=earlySubstantiveDuplicateErrors([...priorSections,...result.sections])',readerGuard);
const freshReject=code.indexOf("throw Error('AI report service returned a copied substantive sentence')",freshCheck);
const mapper=code.indexOf('const drafts=[...restored,...await mapLimited(groups.slice(restored.length),async ids=>',freshReject);
const model=code.indexOf('const modelResult=await callModel(bodyRequest)',mapper);
const freshGuardCall=code.indexOf('assertBatchReaderQuality(result,ids);',model);
const retained=code.indexOf('priorSections.push(...result.sections.map(',freshGuardCall);
const checkpoint=code.indexOf('const checkpoint={ids:ids.slice(),sections:result.sections,completedSections:priorSections.length,...(batchNativeHold?{nativeReaderAdaptation:batchNativeHold}:{})};',retained);
const markedAccept=code.indexOf('if(offlineState)offlineReflection.accept(offlineState,checkpoint);',checkpoint);
const spending=code.indexOf('await onValidatedBatch(checkpoint);',markedAccept);
const progress=code.indexOf("onProgress({stage:'body',completed:done+=ids.length,total:plannedIds.length});return result;",spending);
assert([restored,resumeCheck,resumeReject,resumeAccepted,readerGuard,freshCheck,freshReject,mapper,model,freshGuardCall,retained,checkpoint,markedAccept,spending,progress]
 .every((pos,i,all)=>pos>=0&&(i===0||pos>all[i-1])),
 'the strict check must reject resumed and fresh duplicate content BEFORE accepting checkpoint, announcing progress or purchasing subsequent batches');
assert.equal(typeof contract.generate,'function');
console.log('PASS paid report novelty timing: repeated substantive sentences fail across chapters and within one chapter, including resume; close paraphrases checked pre-synthesis, provider calls=0');
