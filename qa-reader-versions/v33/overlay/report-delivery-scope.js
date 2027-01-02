'use strict';
// Compare a completed paid draft with the exact calculated preflight scope.
// Count ONLY actual retained prose paragraphs: neither schema fields nor
// pre-purchase eligible candidates count as delivered content.
const outline=require('./report-outline');
const guidance=require('./report-analysis-guidance');
const quality=require('./report-quality-node');
const freeScope=require('./report-paid-free-recap-scope');
// Current ordinary coverage carries an internal plan marker. Never use a
// browser or historical report field to infer this reduced scope. Rebuild
// the exact permitted plan from the calculated packet; unmarked old receipts
// retain their original structural count contract.
function deliveryBlueprint(packet,coverage,report){
 const mo=require('./qa-annual-overview-month-additive-local'),ss=report?.sections;if(ss!==undefined&&(!Array.isArray(ss)||ss.some(s=>s?.id==='year_2027'&&['body','bodyLabels','evidence'].some(k=>Object.hasOwn(s,k)&&!Array.isArray(s[k])))))throw Error('ANNUAL_MONTH_INVALID_SHAPE');
 const neg18=require('./qa-anchor18-current-run').coverageProof(coverage,packet,report);if(neg18)return neg18;
 const negSec=report?.sections?.find(s=>s.id==='year_2027');if(negSec?.bodyTopics?.some(t=>['new_triad','root_contrast'].includes(t))&&require('./qa-anchor18-negative-source').graph(packet))throw Error('ANCHOR18_NEGATIVE_REQUIRES_PRIVATE_ADMISSION');
 const anchor=require('./qa-1983-mbti-annual-composite').coverageProof(coverage,packet,report);if(anchor)return anchor;
 const combined=require('./qa-money95-composite-run').coverageProof(coverage,packet,report);if(combined)return combined;
 if(Array.isArray(ss)&&ss.some(x=>x?.id==='mbti_contradiction'&&Array.isArray(x.body)&&x.body.some(t=>typeof t==='string'&&['안내문에 주소와 문 여는 시간만 나와 있다면','모임 공지를 종이로 나눠 줄까요, 화면으로 보낼까요?'].some(k=>t.startsWith(k)))))throw Error('PLAIN_MBTI_READER_REQUIRES_PRIVATE_ADMISSION');if(Array.isArray(ss)&&ss.some(mo.hasMarker))throw Error('ANNUAL_MONTH_REQUIRES_PRIVATE_ADMISSION');
 const earn=Array.isArray(report?.sections)?report.sections.find(s=>s?.id==='money'):null;if(earn&&(!Array.isArray(earn.bodyLabels)||!Array.isArray(earn.evidence)||!Array.isArray(earn.body)))throw Error('EARNING_ADDITIVE_INVALID_SHAPE');if((Array.isArray(earn?.bodyLabels)&&earn.bodyLabels.includes('기존 약속의 결과물과 별도 새 요청의 대가'))||(Array.isArray(earn?.evidence)&&require('./qa-money-earning-additive-local').ALL.every(ref=>require('./report-source-ledger').usedPaths(earn,'earning').includes(ref)))||(Array.isArray(earn?.body)&&earn.body.some(t=>typeof t==='string'&&t.startsWith('결과물을 만들어 건네고 대가를 받는 일에도,'))))throw Error('EARNING_ADDITIVE_REQUIRES_PRIVATE_ADMISSION');
 if(earn&&((Array.isArray(earn.bodyLabels)&&earn.bodyLabels.includes('함께 쓰기로 한 몫과 따로 쓸 수 있는 몫'))||(Array.isArray(earn.body)&&earn.body.some(t=>typeof t==='string'&&t.includes('밖에서 마련한 돈이나 물건을 이미 내 손에 갖고 있다고 해서 전부를 내 몫으로 쓸 수 있는 것은 아닙니다.')&&t.includes('같은 물건을 두 번 세게 됩니다.')))||(Array.isArray(earn.evidence)&&earn.evidence.some(e=>typeof e==='string'&&e.startsWith('risk: ')&&['natal.month.stem','natal.hour.hidden.癸'].every(ref=>e.split(' / 해석: ')[0].includes(ref))&&e.includes('실제 고객 상황은 입력받지 않았습니다.')))))throw Error('MONEY_SOURCE_ONLY_RISK_REQUIRES_PRIVATE_ADMISSION');
 const seasonal=report?.sections?.find(s=>s.id==='saju_core');if((Array.isArray(seasonal?.bodyLabels)&&seasonal.bodyLabels.includes('계절과 태어난 달의 기본 풀이'))||(Array.isArray(seasonal?.evidence)&&require('./report-source-ledger').usedPaths(seasonal,'strength').some(ref=>['facts.seasonalEvidence','facts.qiEvidence'].includes(ref)))||(Array.isArray(seasonal?.body)&&seasonal.body.some(t=>typeof t==='string'&&t.startsWith('태어난 계절만 보고 이 사주가 약하다고 말할 수는 없습니다.'))))throw Error('CORE_SEASONAL_REQUIRES_PRIVATE_ADMISSION');
 if(report?.sections?.some(s=>s?.id==='year_2027_money'&&(s.title==='2027년 금액과 수정 범위'||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('수정 작업을 맡았다는 말만으로 추가 대가가 정해진 것은 아닙니다.')&&t.includes('실제 수정 범위와 별도 지급 여부는 당사자가 합의한 내용을 확인할 문제입니다.')))||(Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('수정에 대응하는 금액과 정산 조건'))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('세 방향으로부터 실제 거래 조건을 추정하지 않습니다.'))))))throw Error('ANNUAL_MONEY_TRANSACTION_REQUIRES_PRIVATE_ADMISSION');
 if(report?.sections?.some(s=>(Array.isArray(s?.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('reader_context.followthrough.')))||(Array.isArray(s?.bodyLabels)&&s.bodyLabels.some(x=>['지난 결정의 목적과 방법','이전 결정 돌아보기'].includes(x)))||(Array.isArray(s?.body)&&s.body.some(x=>typeof x==='string'&&(x.includes('직접 고른 목표와 기준을 바탕으로 돌아본 내용입니다.')||x.includes('직접 고른 목표와 판단 기준으로 돌아본 내용입니다.'))))))throw Error('FOLLOWTHROUGH_REQUIRES_PRIVATE_ADMISSION');
 const approachSec=Array.isArray(report?.sections)?report.sections.find(x=>x?.id==='decision'):null;if(approachSec&&(['body','bodyLabels','evidence'].some(k=>Object.hasOwn(approachSec,k)&&(!Array.isArray(approachSec[k])||approachSec[k].some(x=>typeof x!=='string')))||(Array.isArray(approachSec.bodyLabels)&&approachSec.bodyLabels.includes('한 번 확인한 결과와 반복할 여건'))||(Array.isArray(approachSec.body)&&approachSec.body.some(t=>typeof t==='string'&&t.includes('두 경우는 실제로 확인한 답을 옮긴 것이 아니라 비교를 돕기 위한 가상 예시입니다.')))||(Array.isArray(approachSec.evidence)&&approachSec.evidence.some(t=>typeof t==='string'&&t.startsWith('approach: ')&&t.includes('실제 고객 답변이나 선택 결과는 입력받지 않았습니다.')))))throw Error('SOURCE_ONLY_APPROACH_REQUIRES_PRIVATE_ADMISSION');
 const currentMbtiSec=Array.isArray(report?.sections)?report.sections.find(s=>s?.id==='mbti_contradiction'):null;if(currentMbtiSec&&['body','bodyLabels','evidence'].some(k=>Object.hasOwn(currentMbtiSec,k)&&!Array.isArray(currentMbtiSec[k])))throw Error('CURRENT_MBTI_INVALID_SHAPE');if(Array.isArray(report?.sections)&&report.sections.some(s=>(Array.isArray(s?.bodyLabels)&&s.bodyLabels.some(t=>typeof t==='string'&&(t==='MBTI와 현실·계획 참고값은 어떻게 연결될까?'||/^P인데 참고값이 \d+인 이유$/.test(t)||/^현실·계획 참고값 \d+(?:의 계산 방식|이 나온 이유)$/.test(t))))||(Array.isArray(s?.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('privateDerived.currentPlanningReference')))||(Array.isArray(s?.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('지난 검사 결과나 실제 과거 화면을 가정한 설명이 아닙니다.')||/^앱의 ‘현실\/계획’(?:에 표시된 숫자는| 참고값 \d+은) 계획 능력을 재는 점수가 아닙니다\./.test(t))))))throw Error('CURRENT_MBTI_REQUIRES_PRIVATE_ADMISSION');
 const datedSec=report?.sections?.find(s=>s.id==='mbti_contradiction');if(datedSec?.bodyTopics?.includes('difference')&&(require('./report-source-ledger').usedPaths(datedSec,'difference').includes('facts.solarTermTiming')||datedSec.bodyLabels?.includes('지난 검사와 이번 입력에서 달라진 점')||datedSec.body?.some(t=>typeof t==='string'&&(t.includes('과거 실제 보고서의 표시값을 확인한 것이 아니라')||t.includes('두 숫자는 과거 보고서에서 본 값이 아니라')))))throw Error('MBTI_DATED_REQUIRES_PRIVATE_ADMISSION');
 const secondaryStress=require('./qa-secondary-stress-criterion-local').coverageProof(coverage,packet,report);if(secondaryStress)return secondaryStress;
 const opposite=require('./qa-annual-opposite-career-local').coverageProof(coverage,packet,report);if(opposite)return opposite;
 const overlapRisk=require('./qa-money-overlap-risk-local').coverageProof(coverage,packet,report);if(overlapRisk)return overlapRisk;
 const career=require('./qa-annual-career-peer-action-local').coverageProof(coverage,packet,report);if(career)return career;
 const integrated=require("./qa-integrated-shared-output-local").coverageProof(coverage,packet,report);if(integrated)return integrated;
 const decisionStage=require("./qa-decision-evidence-stage-local").coverageProof(coverage,packet,report);if(decisionStage)return decisionStage;
 const relation=require("./qa-annual-relation-action-local").coverageProof(coverage,packet,report);if(relation)return relation;
 const money=require("./qa-annual-money-action-local").coverageProof(coverage,packet,report);if(money)return money;
 const marked=require('./report-native-mbti-reflection-offline').coverageProof(coverage,packet,report);if(marked)return marked;
 // Ordinary adaptive stress is a buyer-question-owned chapter. Its natal
 // blueprint can be grounded even when the customer did not select that
 // question. A copied or relabeled development coverage is not authority.
 const sourceOnlyStressSec=Array.isArray(ss)?ss.find(s=>s?.id==='stress'):null,sourceOnlyHandoverSec=Array.isArray(ss)?ss.find(s=>s?.id==='year_2027_career'):null;
 if(sourceOnlyStressSec&&((Array.isArray(sourceOnlyStressSec.bodyLabels)&&sourceOnlyStressSec.bodyLabels.some(t=>['문서에 적힌 조건과 새 문구의 적용 범위','요청 반복과 조항 설명'].includes(t)))||(Array.isArray(sourceOnlyStressSec.body)&&sourceOnlyStressSec.body.some(t=>typeof t==='string'&&(t.includes('새 문구가 모든 신청에 적용되는지, 별도의 예외에 관한 것인지')||t.includes('새 요청을 되풀이하는 말과 기존 필수 서류 조항이 어느 신청에 적용되는지 알려 주는 설명'))))||(Array.isArray(sourceOnlyStressSec.evidence)&&sourceOnlyStressSec.evidence.some(e=>typeof e==='string'&&e.includes('실제 고객 상황이나 답은 입력받지 않았습니다.')&&e.includes('natal.year.stem')))))throw Error('SOURCE_ONLY_STRESS_REQUIRES_PRIVATE_ADMISSION');
 if(sourceOnlyHandoverSec&&((Array.isArray(sourceOnlyHandoverSec.body)&&sourceOnlyHandoverSec.body.some(t=>typeof t==='string'&&t.includes('원본 위치만 적었다고 전달하려는 내용까지 기록한 것은 아니고, 내 해석만 남겼다고 원본 위치가 알려진 것도 아닙니다.')))||(Array.isArray(sourceOnlyHandoverSec.evidence)&&sourceOnlyHandoverSec.evidence.some(e=>typeof e==='string'&&e.includes('실제 고객의 인수인계 계획이나 답은 입력받지 않았습니다.')&&e.includes('fortune.activeDecade')))))throw Error('SOURCE_ONLY_HANDOVER_REQUIRES_PRIVATE_ADMISSION');
 const actualStress=report?.sections?.find(x=>x?.id==='stress');
 const markedOnly=Array.isArray(actualStress?.body)&&actualStress.body.some(t=>typeof t==='string'&&(t.includes('두 문장이 접수할 수 있다고 밝힌 대상은 서로 다릅니다.')||t.includes('새 요청만 되풀이한 것인지를 구별할 수 있습니다.')))||
  Array.isArray(actualStress?.evidence)&&actualStress.evidence.some(t=>typeof t==='string'&&(t.includes('태어난 해 안쪽 甲 정관과 겉글자 乙 편관은 같은 목 성질')||t.includes('태어난 해 겉글자 乙 편관이 태어난 달 안쪽 丙 정인을 생하는 방향입니다.')));
 const currentAdaptive=coverage.nativeMbtiDifferenceOmission===true||report?.meta?.versions?.schema==='concise-v8'||markedOnly;
 if(currentAdaptive&&(actualStress||coverage.plannedIds?.includes('stress'))&&
    require('./report-chapter-selection').editorialOmission('stress',{mode:'adaptive-v1',readerQuestion:packet.person?.readerDecision})==='no-specific-buyer-stress-question')
  throw Error('SECONDARY_STRESS_REQUIRES_PRIVATE_ADMISSION');
 const actualAlt=report?.sections?.find(s=>s.id==='mbti_contradiction'),altBody=Array.isArray(actualAlt?.bodyTopics)&&actualAlt.bodyTopics.includes('difference')&&require('./qa-mbti-late-added-local').source(packet);if(altBody&&currentAdaptive)throw Error('ANCHOR_MBTI_REQUIRES_PRIVATE_ADMISSION');
 const privateDuration=report?.sections?.find(x=>x?.id==='integrated_judgment');
 const typedDurationBasis=Array.isArray(privateDuration?.evidence)&&privateDuration.evidence.some(e=>typeof e==='string'&&(e.includes('reader_context.private.integrated-money.')||e.includes('reader_context.private.integrated-duration.')||e.includes('입력한 P의 계획 선호는 실제 공동 활동의 전환 시간이 고정되었는지')));
 const typedDurationBody=Array.isArray(privateDuration?.body)&&privateDuration.body.some(t=>typeof t==='string'&&((t.includes('개인의 계획 선호가 그 공통 시간을 정해 준다는 뜻은 아니며')&&t.includes('현재 계획된 공동 일정은'))||(t.includes('입력하신 네 조건은 동시에 충족되지 않습니다.')&&t.includes('행사 시간을 모두 그대로 유지하기로'))));
 if(typedDurationBasis||typedDurationBody||(privateDuration&&(['body','bodyLabels','evidence'].some(k=>Object.hasOwn(privateDuration,k)&&(!Array.isArray(privateDuration[k])||privateDuration[k].some(x=>typeof x!=='string')))||privateDuration.title==='같은 돈으로 세운 두 가지 목표'||(Array.isArray(privateDuration.body)&&privateDuration.body.some(t=>t.includes('직접 입력한 금액만 단순 비교했습니다.')&&t.includes('실제 대출 조건, 상환 의무, 이자, 수수료')))||(Array.isArray(privateDuration.bodyLabels)&&privateDuration.bodyLabels.some(t=>['바꿀 수 없는 돈의 조건','남길 돈과 갚을 돈을 조정할 수 있는지','같은 자금으로 두 금액을 적용하면'].includes(t)))||(Array.isArray(privateDuration.body)&&privateDuration.body.some(t=>typeof t==='string'&&t.includes('이번 결정에서 사용할 수 있다고 입력한 돈은')&&t.includes('성격 유형과는 별개의 정보입니다.'))))))throw Error('INTEGRATED_DURATION_REQUIRES_PRIVATE_ADMISSION');
 const ws=Array.isArray(report?.sections)?report.sections.find(x=>x?.id==='career'):null;if(ws&&((Array.isArray(ws.bodyLabels)&&ws.bodyLabels.includes('기존 규격에 맞추기와 규격 변경 제안'))||(Array.isArray(ws.body)&&ws.body.some(t=>typeof t==='string'&&t.includes('덮개 폭이 50센티미터여야 한다고 정해졌는데')&&t.includes('기준을 바꾸자는 제안이 나왔다고 기존 규격 검사가 끝난 것은 아닙니다.')))||(Array.isArray(ws.evidence)&&ws.evidence.some(t=>typeof t==='string'&&t.startsWith('workstyle: ')&&['natal.hour.hidden.辛','natal.month.hidden.甲'].every(ref=>t.split(' / 해석: ')[0].includes(ref))))))throw Error('WORKSTYLE_ADDITIVE_REQUIRES_PRIVATE_ADMISSION');
 const r=report?.sections?.find(x=>x?.id==='relationship'),roleMarker=Array.isArray(r?.evidence)&&r.evidence.some(e=>typeof e==='string'&&e.startsWith('conflict: ')&&e.includes('natal.day.hidden.乙 (일지 乙 편관)')&&e.includes('natal.month.stem (월간 戊 겁재)'));if(roleMarker||(Array.isArray(r?.bodyLabels)&&r.bodyLabels.includes('원하는 출발 장소와 상대의 요청'))||(Array.isArray(r?.body)&&r.body.some(t=>typeof t==='string'&&(t.includes('여러 사람이 함께 차를 타고 이동하기로 했다고 가정해 봅시다.')&&t.includes('내가 원한 장소와 상대가 요청한 내용을 따로 구별하는 질문입니다.')||t.includes('함께 차를 타고 이동한다고 합시다.')&&t.includes('원하던 출발지와 안내받은 장소가 달랐다고 해서 실제 다툼이 있었다고 볼 수는 없습니다.')))))throw Error('RELATION_ROLE_REQUIRES_PRIVATE_ADMISSION');
 if(r&&(['bodyLabels','body','evidence'].some(k=>Object.hasOwn(r,k)&&(!Array.isArray(r[k])||r[k].some(x=>typeof x!=='string')))||r.bodyLabels?.includes('한 부탁에 대한 두 가지 표현')||r.body?.some(e=>e.includes('어느 한쪽을 말했다고 다른 쪽도 전달되었다는 뜻은 아닙니다.'))||r.evidence?.some(e=>e.startsWith('expression: ')&&e.includes('natal.hour.hidden.辛 (시지 辛 식신)')&&e.includes('natal.day.hidden.乙 (일지 乙 편관)'))))throw Error('SOURCE_EXPRESSION_REQUIRES_PRIVATE_ADMISSION');
 const ar=report?.sections?.find(s=>s.id==='year_2027_relationship');if(ar&&(ar.title==='2027년 관계에서 확인할 참여 계획'||ar.bodyLabels?.includes('기존 두 사람과 추가 참여 계획')||ar.evidence?.some(e=>e.includes('기존 year_2027.new_triad에서 설명한'))))throw Error('ANNUAL_RELATIONSHIP_GROUP_REQUIRES_PRIVATE_ADMISSION');
 const ca=report?.sections?.find(s=>s.id==='year_2027_career');if(ca&&(ca.bodyLabels?.includes('인수인계 기록과 원본 자료의 위치')||ca.evidence?.some(e=>e.startsWith('action: ')&&e.includes('fortune.activeDecade')&&e.includes('natal.hour.hidden.己'))))throw Error('ANNUAL_CAREER_HANDOVER_REQUIRES_PRIVATE_ADMISSION');
 const gr=Array.isArray(report?.sections)?report.sections.find(s=>s?.id==='career'):null;if(gr&&((Array.isArray(gr.bodyLabels)&&gr.bodyLabels.some(t=>['함께 만든 결과물과 내가 맡은 과정','공동 결과물과 개인별로 익힌 과정'].includes(t)))||(Array.isArray(gr.body)&&gr.body.some(t=>typeof t==='string'&&t.includes('둘이 제빵 실습에서 빵을 만들어 평가받는다고 가정해 봅시다.')&&t.includes('각 사람이 익힌 내용까지 확인되는 것은 아닙니다.')))||(Array.isArray(gr.evidence)&&gr.evidence.some(e=>typeof e==='string'&&e.startsWith('growth: ')&&e.includes('natal.month.hidden.甲')&&e.includes('natal.month.hidden.丙')))))throw Error('CAREER_GROWTH_ASSESSMENT_REQUIRES_PRIVATE_ADMISSION');
 const tw=Array.isArray(report?.sections)?report.sections.find(s=>s?.id==='career'):null;if(tw&&((Array.isArray(tw.bodyLabels)&&tw.bodyLabels.some(t=>['앞뒤 작업 순서와 마지막 연결','작업 순서와 마지막 결합'].includes(t)))||(Array.isArray(tw.body)&&tw.body.some(t=>typeof t==='string'&&t.includes('먼저 끝나야 하는 부분과 마지막에 합칠 부분은 별개의 조건입니다.')&&t.includes('가공과 조립을 나눠 맡는다고 가정해 봅시다.')))||(Array.isArray(tw.evidence)&&tw.evidence.some(e=>typeof e==='string'&&e.startsWith('teamwork: ')&&['natal.month.stem','natal.month.hidden.戊','natal.hour.hidden.己'].every(ref=>e.includes(ref))))))throw Error('CAREER_TEAMWORK_DEPENDENCY_REQUIRES_PRIVATE_ADMISSION');
 const original=guidance.preflight(packet);
 if(!('nativeMbtiDifferenceOmission' in Object(coverage)))return original;
 if(!Object.hasOwn(coverage,'nativeMbtiDifferenceOmission')||coverage.nativeMbtiDifferenceOmission!==true||
    !coverage.plannedIds.includes('mbti_contradiction'))throw Error('MBTI_DIFFERENCE_DELIVERY_SCOPE_MARKER_INVALID');
 const updated=require('./report-native-mbti-difference-omission').ordinaryPlan(packet,original);
 if(updated.mbti_contradiction?.topicTasks?.difference?.mode!=='state-limits'||updated.mbti_contradiction?.activeTopicKeys?.includes('difference'))
  throw Error('MBTI_DIFFERENCE_DELIVERY_SCOPE_PLAN_INVALID');
 return updated;
}
function inspect({report,packet,coverage}={}){
 const errors=[];
 if(!packet?.chart||!packet?.facts?.tenGods||
    !coverage||!Array.isArray(coverage.plannedIds)){
  return {status:'unavailable',errors:['verified-preflight-scope-required'],
   saleApproved:false,independentHumanReviewCompleted:false};
 }
 let blueprint;
 try{blueprint=deliveryBlueprint(packet,coverage,report)}catch(error){return {status:'inconsistent',errors:[error?.message==='SECONDARY_STRESS_REQUIRES_PRIVATE_ADMISSION'?'secondary-stress-delivery-scope-invalid':'mbti-difference-delivery-scope-invalid'],saleApproved:false,independentHumanReviewCompleted:false};}
 const expected=coverage.plannedIds.slice();
 const actual=Array.isArray(report?.sections)?report.sections:[];
 const actualIds=actual.map(s=>s?.id);
 if(JSON.stringify(expected)!==JSON.stringify(actualIds))
  errors.push('delivered-chapters-do-not-match-preflight-plan');
 if(actualIds.some(id=>!quality.IDS.includes(id))||
    JSON.stringify(actualIds)!==
    JSON.stringify(quality.IDS.filter(id=>actualIds.includes(id))))
  errors.push('delivered-chapter-id-or-order-invalid');
 const planSet=new Set(expected);
 let upperBound=0,deliveredTopics=0,freeBaselineUpperBound=0;
 let actualAlreadyFreeTopics=0;
 const byChapter=[];
 for(const id of quality.IDS){
  const topicIds=Object.keys(outline.topics[id]||{});
  const chapter=actual.find(s=>s?.id===id);
  const plan=blueprint[id];
  const included=planSet.has(id);
  const permitted=included?topicIds.filter(k=>plan?.topicTasks?.[k]?.mode!=='state-limits'):[];
  upperBound+=permitted.length;
  const upperValues=freeScope.classifyChapter(id,permitted);
  freeBaselineUpperBound+=upperValues.freeBaselineTopicCount;
  if(!included&&!chapter)continue;
  const observed=chapter?.bodyTopics;
  const retained=Array.isArray(observed)?observed:[];
  if(chapter){
   if(!Array.isArray(observed)||!observed.length||
      new Set(observed).size!==observed.length||
      JSON.stringify(topicIds.filter(t=>retained.includes(t)))!==JSON.stringify(retained))
    errors.push(id+':delivered-topic-id-or-order-invalid');
   for(const key of retained)if(!permitted.includes(key))
    errors.push(id+':unsupported-topic-delivered:'+key);
   if(!retained.includes(plan?.anchorTopic))
    errors.push(id+':calculated-anchor-omitted');
   if(!Array.isArray(chapter.body)||!Array.isArray(chapter.bodyLabels)||
      chapter.body.length!==retained.length||
      chapter.bodyLabels.length!==retained.length||
      chapter.body.some(t=>typeof t!=='string'||!t.trim())||
      chapter.bodyLabels.some(t=>typeof t!=='string'||!t.trim()))
    errors.push(id+':retained-paragraph-content-invalid');
   deliveredTopics+=retained.length;
   // Malformed duplicate topic IDs must be reported as 'inconsistent' by
   // the existing report gate, not throw from the accounting helper first.
   actualAlreadyFreeTopics+=retained.filter(key=>
    freeScope.isFreeBaseline(id,key)).length;
  }
  byChapter.push({
   id,planned:included,
   eligibleTopicUpperBound:permitted.length,
   freeBaselineTopicCount:upperValues.freeBaselineTopicCount,
   additionalTopicCandidateUpperBound:upperValues.additionalTopicCandidateUpperBound,
   actualDeliveredTopics:retained.length,
   actualAlreadyFreeTopics:retained.filter(key=>freeScope.isFreeBaseline(id,key)).length,
   actualAdditionalDeliveredTopics:retained.filter(key=>!freeScope.isFreeBaseline(id,key)).length,
   omittedOptionalTopicIds:permitted.filter(k=>!retained.includes(k))
  });
 }
 if(deliveredTopics>upperBound)errors.push('delivered-more-topics-than-evidence-allows');
 // Disclosure is display-only. Retain the historical accounting fields for
 // compatibility but never infer an independently valuable paid remainder.
 // Only actual retained, structurally valid topic IDs can be disclosed.
 let valueDisclosure=!errors.length?require('./report-value-disclosure').delivered({
  packet,blueprint,report,
  readingSample:require('./report-reading-sample').build(packet),
  publicDomains:require('./report-product-coverage').alreadyPublicDomainReadings(packet,{includeSourceRefs:true})
 }):null;
 const typed=!errors.length?require('./qa-money95-composite-run').typedCoverageProof(coverage,packet,report):null;
 const integratedTyped=!errors.length?require('./qa-money95-composite-run').integratedTypedCoverageProof(coverage,packet,report):null;
 const sourceApproach=!errors.length?require('./qa-money95-composite-run').sourceApproachCoverageProof(coverage,packet,report):null;
 if(sourceApproach&&valueDisclosure)valueDisclosure={...valueDisclosure,sourceOnlyApproachTopicIds:['decision.approach'],sourceOnlyApproachActualContextInferred:false,sourceOnlyApproachIndependentPaidValueApproved:false};
 const annualTyped=!errors.length?require('./qa-money95-composite-run').annualTypedCoverageProof(coverage,packet,report):null;
 const relationTyped=!errors.length?require('./qa-money95-composite-run').relationTypedCoverageProof(coverage,packet,report):null;
 if(typed&&valueDisclosure){valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v3-private-history',selfReportedOnlyTopicIds:[...valueDisclosure.selfReportedOnlyTopicIds,'decision.followthrough'],selfReportedOnlyTopicCount:valueDisclosure.selfReportedOnlyTopicCount+1,typedSelfReportOnlyTopicIds:['decision.followthrough'],typedSelfReportOnlyTopicCount:1};}
 if(annualTyped&&valueDisclosure&&annualTyped.typedContextRequired!==false){valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v4-private-history-annual-transaction',mixedTraditionalTypedTopicIds:['year_2027_money.change'],mixedTraditionalTypedTopicCount:1,mixedTraditionalTypedIndependentPaidValueApproved:false};}
 if(integratedTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:annualTyped?'report-value-disclosure-v5-private-history-annual-integrated':'report-value-disclosure-v4-private-history-integrated',selfReportedOnlyTopicIds:[...valueDisclosure.selfReportedOnlyTopicIds,'integrated_judgment.tradeoff'],selfReportedOnlyTopicCount:valueDisclosure.selfReportedOnlyTopicCount+1,typedSelfReportOnlyTopicIds:[...valueDisclosure.typedSelfReportOnlyTopicIds,'integrated_judgment.tradeoff'],typedSelfReportOnlyTopicCount:valueDisclosure.typedSelfReportOnlyTopicCount+1,typedJointContextTopicIds:['integrated_judgment.insight'],typedJointContextIndependentPaidValueApproved:false};
 if(integratedTyped?.kind==='run-owned-integrated-money-v3'&&valueDisclosure)valueDisclosure={...valueDisclosure,integratedMoneyFactualCalculationTopicIds:['integrated_judgment.insight','integrated_judgment.tradeoff'],integratedMoneyIndependentTraditionalProof:false,integratedMoneyIndependentPaidValueApproved:false};
 const arTyped=!errors.length?require('./qa-money95-composite-run').arTypedCoverageProof(coverage,packet,report):null;
 if(relationTyped?.typedContextRequired===false&&valueDisclosure)valueDisclosure={...valueDisclosure,mixedTraditionalTypedTopicIds:[...(valueDisclosure.mixedTraditionalTypedTopicIds||[])],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount||0,sourceOnlyConflictTopicIds:['relationship.conflict'],sourceOnlyConflictActualContextInferred:false,sourceOnlyConflictIndependentPaidValueApproved:false,oldBranchClashQuestionSatisfied:false};
 if(relationTyped&&relationTyped.typedContextRequired!==false&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v6-private-role-conflict-alternate',mixedTraditionalTypedTopicIds:[...(valueDisclosure.mixedTraditionalTypedTopicIds||[]),'relationship.conflict'],mixedTraditionalTypedTopicCount:(valueDisclosure.mixedTraditionalTypedTopicCount||0)+1,alternateRelationshipRoleTopicIds:['relationship.conflict'],oldBranchClashQuestionSatisfied:false,mixedTraditionalTypedIndependentPaidValueApproved:false};
 if(arTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v7-private-annual-relationship-alternate',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'year_2027_relationship.change'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,annualRelationshipGroupReusedFrom:'year_2027.new_triad',independentNewTraditionalProof:false,oldAnnualRelationshipDirectDayPairSatisfied:false,mixedTraditionalTypedIndependentPaidValueApproved:false};
 const caTyped=!errors.length?require('./qa-money95-composite-run').caTypedCoverageProof(coverage,packet,report):null;
 if(caTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v8-private-annual-career-handover',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'year_2027_career.action'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,mixedTraditionalTypedIndependentPaidValueApproved:false};
 const exTyped=!errors.length?require('./qa-money95-composite-run').exTypedCoverageProof(coverage,packet,report):null;
 if(exTyped&&exTyped.typedContextRequired!==false&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v9-private-relationship-expression',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'relationship.expression'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,mixedTraditionalTypedIndependentPaidValueApproved:false};
 const imTyped=!errors.length?require('./qa-money95-composite-run').imTypedCoverageProof(coverage,packet,report):null;
 if(exTyped?.typedContextRequired===false&&valueDisclosure)valueDisclosure={...valueDisclosure,sourceOnlyExpressionTopicIds:['relationship.expression'],sourceOnlyExpressionActualContextInferred:false,sourceOnlyExpressionIndependentPaidValueApproved:false};
 if(imTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v10-private-annual-impact-inventory',alternateAnnualImpactTopicIds:['year_2027.impact'],oldDirectImpactQuestionSourceSatisfied:false,annualImpactPriorLearningRoleContrastOwner:'year_2027_career.change',independentNewTraditionalProof:false,annualImpactIndependentPaidValueApproved:false};
 const grTyped=!errors.length?require('./qa-money95-composite-run').grTypedCoverageProof(coverage,packet,report):null;
 if(grTyped?.typedContextRequired===false&&valueDisclosure)valueDisclosure={...valueDisclosure,sourceOnlyGrowthTopicIds:['career.growth'],sourceOnlyGrowthActualContextInferred:false,sourceOnlyGrowthIndependentPaidValueApproved:false};
 if(grTyped&&grTyped.typedContextRequired!==false&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v11-private-career-growth-assessment',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'career.growth'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,mixedTraditionalTypedIndependentPaidValueApproved:false};
 const twTyped=!errors.length?require('./qa-money95-composite-run').twTypedCoverageProof(coverage,packet,report):null;
 if(twTyped?.typedContextRequired===false&&valueDisclosure)valueDisclosure={...valueDisclosure,sourceOnlyTeamworkTopicIds:['career.teamwork'],sourceOnlyTeamworkActualContextInferred:false,sourceOnlyTeamworkIndependentPaidValueApproved:false,oldLiteralStrengthAndConflictQuestionSatisfied:false};
 if(twTyped&&twTyped.typedContextRequired!==false&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v12-private-career-teamwork-dependency',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'career.teamwork'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,alternateCareerTeamworkTopicIds:['career.teamwork'],oldLiteralStrengthAndConflictQuestionSatisfied:false,mixedTraditionalTypedIndependentPaidValueApproved:false};
 const coTyped=!errors.length?require('./qa-money95-composite-run').coTypedCoverageProof(coverage,packet,report):null;
 if(coTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v13-private-relationship-coordination',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'relationship.coordination'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,mixedTraditionalTypedIndependentPaidValueApproved:false,alternateCoordinationTopicIds:['relationship.coordination'],oldIsolatedDayHarmonySatisfied:false};
 const datedTyped=!errors.length?require('./qa-money95-composite-run').datedTypedCoverageProof(coverage,packet,report):null;
 const contactTyped=!errors.length?require('./qa-money95-composite-run').contactTypedCoverageProof(coverage,packet,report):null;
 const supportTyped=!errors.length?require('./qa-money95-composite-run').supportTypedCoverageProof(coverage,packet,report):null;
 if(supportTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v14-private-annual-money-support',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'year_2027_money.action'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,mixedTraditionalTypedIndependentPaidValueApproved:false,oldAnnualMoneyActionLiteralSatisfied:false,annualMoneySupportIndependentNewTraditionalProof:false,annualMoneySupportProgramEligibilityVerified:false};
 if(contactTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v15-private-annual-contact-purpose',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'year_2027_relationship.action'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,mixedTraditionalTypedIndependentPaidValueApproved:false,oldAnnualRelationshipActionLiteralSatisfied:false,annualContactIndependentNewTraditionalProof:false,annualContactActualContactObserved:false};
 if(datedTyped&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v16-private-mbti-dated-comparison',mixedTraditionalTypedTopicIds:[...valueDisclosure.mixedTraditionalTypedTopicIds,'mbti_contradiction.difference'],mixedTraditionalTypedTopicCount:valueDisclosure.mixedTraditionalTypedTopicCount+1,mixedTraditionalTypedIndependentPaidValueApproved:false,oldLiteralMbtiMismatchSatisfied:false,mbtiDatedIndependentTraditionalProof:false,mbtiDatedPastActualDisplayVerified:false};
 const coreSeason=!errors.length?require('./qa-money95-composite-run').coreSeasonCoverageProof(coverage,packet,report):null;if(coreSeason&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v17-private-core-seasonal-additive',coreSeasonalAdditiveTopicIds:['saju_core.strength'],coreSeasonalExistingFreeRecapRetained:true,coreSeasonalIndependentPaidValueApproved:false};
 const earning=!errors.length?require('./qa-money95-composite-run').earningCoverageProof(coverage,packet,report):null;if(earning&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v18-private-money-earning-additive',moneyEarningAdditiveTopicIds:['money.earning'],moneyEarningExistingFreeRecapRetained:true,moneyEarningIndependentPaidValueApproved:false};
 const sourceRisk=!errors.length?require('./qa-money95-composite-run').sourceRiskCoverageProof(coverage,packet,report):null;
 const monthly=!errors.length?require('./qa-money95-composite-run').monthCoverageProof(coverage,packet,report):null;if(monthly&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v19-private-annual-month-additive',annualMonthAdditiveTopicIds:['year_2027.change'],annualMonthExistingFreeRecapRetained:true,annualMonthIndependentPaidValueApproved:false};if(sourceRisk&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v20-private-source-only-risk',sourceOnlyRiskTopicIds:['money.risk'],sourceOnlyRiskActualContextInferred:false,sourceOnlyRiskIndependentPaidValueApproved:false};
 const sourceStressHandover=!errors.length?require('./qa-money95-composite-run').sourceStressHandoverCoverageProof(coverage,packet,report):null;
 const currentMbti=!errors.length?require('./qa-money95-composite-run').currentMbtiCoverageProof(coverage,packet,report):null;if(currentMbti&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v21-private-current-mbti-reference',currentMbtiReferenceTopicIds:['mbti_contradiction.difference'],currentMbtiTypedHistoryUsed:false,oldLiteralMbtiMismatchSatisfied:false,currentMbtiIndependentTraditionalProof:false,currentMbtiIndependentPaidValueApproved:false};if(sourceStressHandover&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v22-private-source-only-stress-handover',sourceOnlyStressTopicIds:['stress.trigger','stress.response'],sourceOnlyHandoverTopicIds:['year_2027_career.action'],sourceOnlyStressHandoverActualContextInferred:false,sourceOnlyStressHandoverIndependentPaidValueApproved:false};
 const combinedSourceNatural=!errors.length?require('./qa-money95-composite-run').combinedSourceNaturalCoverageProof(coverage,packet,report):null;if(annualTyped?.typedContextRequired===false&&valueDisclosure)valueDisclosure={...valueDisclosure,sourceOnlyAnnualMoneyTopicIds:['year_2027_money.change'],sourceOnlyAnnualMoneyIndependentPaidValueApproved:false};if(combinedSourceNatural&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:'report-value-disclosure-v24-private-combined-source-natural',combinedBodyNaturalnessTopicIds:combinedSourceNatural.bodyNaturalnessTopicIds,combinedSourceFoldGrammarTopicIds:combinedSourceNatural.sourceFoldGrammarTopicIds,combinedNaturalnessIndependentPaidValueApproved:false};
 const workstyleAdded=!errors.length?require('./qa-money95-composite-run').workstyleCoverageProof(coverage,packet,report):null;if(workstyleAdded&&valueDisclosure)valueDisclosure={...valueDisclosure,workstyleAdditiveTopicIds:['career.workstyle'],workstyleExistingFreeRecapRetained:true,workstyleIndependentPaidValueApproved:false};
 if(typed?.reflectionComplete===true&&valueDisclosure)valueDisclosure={...valueDisclosure,kind:workstyleAdded?(require('./qa-money95-composite-run').plainReaderCoverageProof(coverage,packet,report)?'report-value-disclosure-v33-private-workstyle-plain-all-six':'report-value-disclosure-v32-private-workstyle-all-six'):(integratedTyped?.kind==='run-owned-integrated-money-v3'&&relationTyped?.typedContextRequired===false)?'report-value-disclosure-v31-private-all-six':integratedTyped?.kind==='run-owned-integrated-money-v3'?'report-value-disclosure-v30-private-all-five':'report-value-disclosure-v28-private-compact-followthrough',compactFollowthroughTopicIds:['decision.followthrough'],compactFollowthroughHistoryComplete:false,compactFollowthroughActualOutcomeInferred:false,compactFollowthroughIndependentPaidValueApproved:false};
 return {
  kind:'final-report-delivery-scope-v1',
  status:errors.length?'inconsistent':'verified-structural-counts',
  errors:[...new Set(errors)],
  plannedChapters:expected.length,
  actualDeliveredChapters:actual.length,
  evidenceEligibleTopicUpperBound:upperBound,
  freeBaselineTopicCount:freeBaselineUpperBound,
  additionalTopicCandidateUpperBound:upperBound-freeBaselineUpperBound,
  actualDeliveredTopics:deliveredTopics,
  actualAlreadyFreeTopics,
  actualAdditionalDeliveredTopics:deliveredTopics-actualAlreadyFreeTopics,
  omittedEligibleTopicCount:Math.max(0,upperBound-deliveredTopics),
  byChapter,...(valueDisclosure?{valueDisclosure}:{}),
  countsAreNotTraditionalExpertReview:true,
  actualReaderValueIndependentlyApproved:false,
  saleApproved:false,independentHumanReviewCompleted:false
 };
}
// Scope receipt for the browser, assembled from the verified server plan
// only after generation and technical QA. Not a model field, not a sale grant.
function clientContract({report,packet,coverage,qa}={}){
 if(qa?.pass!==true||qa.releaseGate?.technicalChecks!=='passed'||
    qa.releaseGate?.releaseVerdict!=='not-approved'||!coverage?.canGenerate)
  throw Error('DELIVERY_CONTRACT_REQUIRES_TECHNICAL_READY');
 const checked=inspect({report,packet,coverage});
 if(checked.status!=='verified-structural-counts'||
    !require('node:util').isDeepStrictEqual(checked,qa.releaseGate.deliveryScope))
  throw Error('DELIVERY_CONTRACT_SCOPE_MISMATCH');
 const blueprint=deliveryBlueprint(packet,coverage,report),plannedIds=coverage.plannedIds.slice();
 const chapters=plannedIds.map(id=>{
  const plan=blueprint[id],actual=report.sections.find(s=>s.id===id);
  const allowedTopicIds=Object.keys(outline.topics[id]).filter(key=>
   plan?.topicTasks?.[key]&&plan.topicTasks[key].mode!=='state-limits');
  if(!allowedTopicIds.includes(plan?.anchorTopic)||
     !actual.bodyTopics.every(key=>allowedTopicIds.includes(key))||
     !actual.bodyTopics.includes(plan.anchorTopic))
   throw Error('DELIVERY_CONTRACT_CHAPTER_SCOPE_MISMATCH');
  return {id,anchorTopic:plan.anchorTopic,allowedTopicIds,deliveredTopicIds:actual.bodyTopics.slice()};
 });
 if(chapters.reduce((n,ch)=>n+ch.allowedTopicIds.length,0)!==checked.evidenceEligibleTopicUpperBound)
  throw Error('DELIVERY_CONTRACT_ELIGIBLE_SCOPE_MISMATCH');
 const admission=require('./report-native-mbti-reflection-offline').admissionReceipt(coverage,packet,report);
 const career=!!require('./qa-annual-career-peer-action-local').coverageProof(coverage,packet,report);
 const opposite=!!require('./qa-annual-opposite-career-local').coverageProof(coverage,packet,report);
 const secondaryStress=!!require('./qa-secondary-stress-criterion-local').coverageProof(coverage,packet,report);
 const combined=!!require('./qa-money95-composite-run').coverageProof(coverage,packet,report),typed=require('./qa-money95-composite-run').typedCoverageProof(coverage,packet,report);
 const sourceApproach=require('./qa-money95-composite-run').sourceApproachCoverageProof(coverage,packet,report);
 const neg20=require('./qa-anchor18-current-run').impactCoverageProof(coverage,packet,report),neg19=require('./qa-anchor18-current-run').relationCoverageProof(coverage,packet,report),neg18=!!require('./qa-anchor18-current-run').coverageProof(coverage,packet,report),anchor=!!require('./qa-1983-mbti-annual-composite').coverageProof(coverage,packet,report),annualTyped=require('./qa-money95-composite-run').annualTypedCoverageProof(coverage,packet,report);
 const integratedTyped=require('./qa-money95-composite-run').integratedTypedCoverageProof(coverage,packet,report);
 const relationTyped=require('./qa-money95-composite-run').relationTypedCoverageProof(coverage,packet,report);
 const arTyped=require('./qa-money95-composite-run').arTypedCoverageProof(coverage,packet,report);
 const caTyped=require('./qa-money95-composite-run').caTypedCoverageProof(coverage,packet,report);
 const exTyped=require('./qa-money95-composite-run').exTypedCoverageProof(coverage,packet,report);
 const imTyped=require('./qa-money95-composite-run').imTypedCoverageProof(coverage,packet,report);
 const grTyped=require('./qa-money95-composite-run').grTypedCoverageProof(coverage,packet,report);
 const twTyped=require('./qa-money95-composite-run').twTypedCoverageProof(coverage,packet,report);
 const coTyped=require('./qa-money95-composite-run').coTypedCoverageProof(coverage,packet,report);
 const supportTyped=require('./qa-money95-composite-run').supportTypedCoverageProof(coverage,packet,report),contactTyped=require('./qa-money95-composite-run').contactTypedCoverageProof(coverage,packet,report),datedTyped=require('./qa-money95-composite-run').datedTypedCoverageProof(coverage,packet,report);
 const coreSeason=require('./qa-money95-composite-run').coreSeasonCoverageProof(coverage,packet,report);
 const earning=require('./qa-money95-composite-run').earningCoverageProof(coverage,packet,report);
 const combinedSourceNatural=require('./qa-money95-composite-run').combinedSourceNaturalCoverageProof(coverage,packet,report);
 const sourceStressHandover=require('./qa-money95-composite-run').sourceStressHandoverCoverageProof(coverage,packet,report);
 const sourceRisk=require('./qa-money95-composite-run').sourceRiskCoverageProof(coverage,packet,report),currentMbti=require('./qa-money95-composite-run').currentMbtiCoverageProof(coverage,packet,report);
 const monthly=require('./qa-money95-composite-run').monthCoverageProof(coverage,packet,report);
 const allFive=require('./qa-money95-composite-run').allFiveCoverageProof(coverage,packet,report);
 if(allFive&&!(sourceApproach&&twTyped?.typedContextRequired===false&&typed?.reflectionComplete===true&&typed.historyComplete===false&&integratedTyped?.kind==='run-owned-integrated-money-v3'))throw Error('V30_FOUR_LIVE_PROOFS_REQUIRED');
 const workstyleAdded=require('./qa-money95-composite-run').workstyleCoverageProof(coverage,packet,report);
 const allSix=require('./qa-money95-composite-run').allSixCoverageProof(coverage,packet,report);
 const plain=require('./qa-money95-composite-run').plainReaderCoverageProof(coverage,packet,report);if(plain&&!allSix)throw Error('PLAIN_READER_REQUIRES_ALL_SIX');
 if(allSix&&!(allFive&&relationTyped?.typedContextRequired===false&&relationTyped.actualSameRunOwnershipVerified===true))throw Error('V31_FIVE_LIVE_PROOFS_REQUIRED');
 if(workstyleAdded&&!allSix)throw Error('V32_ALL_SIX_CURRENT_OWNER_REQUIRED');
 return {kind:plain&&workstyleAdded?require('./qa-money95-composite-run').V33_COMBINED_CONTRACT:workstyleAdded?require('./qa-money95-composite-run').V32_WORKSTYLE_CONTRACT:plain?require('./qa-money95-composite-run').V32_PLAIN_CONTRACT:allSix?require('./qa-money95-composite-run').V31_ALL_CONTRACT:allFive?require('./qa-money95-composite-run').V30_ALL_CONTRACT:(typed?.reflectionComplete===true&&integratedTyped?.kind==='run-owned-integrated-money-v3')?require('./qa-money95-composite-run').V29_COMPACT_CONTRACT:typed?.reflectionComplete===true?require('./qa-money95-composite-run').V28_COMPACT_CONTRACT:(integratedTyped?.kind==='run-owned-integrated-money-v3')?require('./qa-money95-composite-run').V28_MONEY_RECEIPT:relationTyped?.typedContextRequired===false?require('./qa-money95-composite-run').V28_CONFLICT_RECEIPT:neg20?require('./qa-anchor18-current-run').KIND20:neg19?require('./qa-anchor18-current-run').KIND19:(sourceApproach&&twTyped?.typedContextRequired===false)?require('./qa-money95-composite-run').V29_RECEIPT:sourceApproach?require('./qa-money95-composite-run').V28_APPROACH_RECEIPT:(twTyped?.typedContextRequired===false&&grTyped?.typedContextRequired===false&&exTyped?.typedContextRequired===false&&annualTyped?.typedContextRequired===false)?require('./qa-money95-composite-run').V28_TEAMWORK_RECEIPT:(grTyped?.typedContextRequired===false&&exTyped?.typedContextRequired===false&&annualTyped?.typedContextRequired===false)?require('./qa-money95-composite-run').V27_RECEIPT:(exTyped?.typedContextRequired===false&&annualTyped?.typedContextRequired===false)?require('./qa-money95-composite-run').V26_RECEIPT:exTyped?.typedContextRequired===false?require('./qa-money95-composite-run').SOURCE_EXPRESSION_RECEIPT:combinedSourceNatural?(annualTyped?.typedContextRequired===false?require('./qa-money95-composite-run').SOURCE_MONEY_RECEIPT:require('./qa-money95-composite-run').COMBINED_SOURCE_NATURAL_RECEIPT):sourceStressHandover?require('./qa-money95-composite-run').SOURCE_STRESS_HANDOVER_RECEIPT:currentMbti?require('./qa-money95-composite-run').CURRENT_MBTI_RECEIPT:sourceRisk?require('./qa-money95-composite-run').SOURCE_RISK_RECEIPT:monthly?require('./qa-money95-composite-run').MONTH_RECEIPT:earning?require('./qa-money95-composite-run').EARN_RECEIPT:coreSeason?require('./qa-money95-composite-run').CORE_SEASON_RECEIPT:datedTyped?require('./qa-money95-composite-run').MB_DATE_RECEIPT:contactTyped?require('./qa-money95-composite-run').CONTACT_RECEIPT:supportTyped?require('./qa-money95-composite-run').SUP_RECEIPT:coTyped?require('./qa-money95-composite-run').CO_RECEIPT:twTyped?require('./qa-money95-composite-run').TW_RECEIPT:grTyped?require('./qa-money95-composite-run').GR_RECEIPT:neg18?require('./qa-anchor18-current-run').KIND:imTyped?require('./qa-money95-composite-run').IM_RECEIPT:exTyped?require('./qa-money95-composite-run').EX_RECEIPT:caTyped?require('./qa-money95-composite-run').CA_RECEIPT:arTyped?require('./qa-money95-composite-run').AR_RECEIPT:relationTyped?require('./qa-money95-composite-run').RELATION_RECEIPT:integratedTyped?(annualTyped?require('./qa-money95-composite-run').BOTH_RECEIPT:require('./qa-money95-composite-run').INTEGRATED_RECEIPT):annualTyped?require('./qa-money95-composite-run').ANNUAL_RECEIPT:typed?require('./qa-money95-composite-run').HISTORY_RECEIPT:anchor?'offline-anchor1983-mbti-annual-structural-v1':combined?'offline-combined-money95-structural-v1':secondaryStress?'offline-secondary-stress-criterion-structural-v1':require('./qa-money-overlap-risk-local').coverageProof(coverage,packet,report)?'offline-money-shared-allocation-risk-structural-v1':opposite?'offline-annual-opposite-career-structural-v1':require('./qa-decision-evidence-stage-local').coverageProof(coverage,packet,report)?'offline-decision-evidence-stage-structural-v1':require('./qa-integrated-shared-output-local').coverageProof(coverage,packet,report)?'offline-integrated-shared-output-structural-v1':career?'offline-annual-career-peer-exception-structural-v1':require('./qa-annual-relation-action-local').coverageProof(coverage,packet,report)?'offline-annual-relationship-conditions-structural-v1':require('./qa-annual-money-action-local').coverageProof(coverage,packet,report)?'offline-annual-money-shared-structural-v1':'verified-adaptive-delivery-v1',mode:'adaptive-v1',catalogVersion:outline.version,
  plannedIds,chapters,evidenceEligibleTopicUpperBound:checked.evidenceEligibleTopicUpperBound,
  actualChapterCount:checked.actualDeliveredChapters,actualTopicCount:checked.actualDeliveredTopics,
  valueDisclosure:checked.valueDisclosure,saleApproved:false,...(workstyleAdded?{workstyleAdditiveAdmission:workstyleAdded}:{}),...(plain?{plainReaderAdmission:plain}:{}),...((career||opposite||secondaryStress||combined||anchor||neg18)?{developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false}:{}),...(admission?{reflectionAdmission:admission}:{}),...(typed?(typed.reflectionComplete===true?{compactFollowthroughAdmission:typed}:{typedSelfReportAdmission:typed}):{}),...(sourceApproach?{sourceOnlyApproachAdmission:sourceApproach}:{}),...(annualTyped?(annualTyped.typedContextRequired===false?{sourceOnlyAnnualMoneyAdmission:annualTyped}:{annualMoneyTypedAdmission:annualTyped}):{}),...(integratedTyped?(integratedTyped.kind==='run-owned-integrated-money-v3'?{integratedMoneyAdmission:integratedTyped}:{integratedDurationAdmission:integratedTyped}):{}),...(relationTyped?(relationTyped.typedContextRequired===false?{sourceOnlyConflictAdmission:relationTyped}:{relationshipRoleAlternateAdmission:relationTyped}):{}),...(arTyped?{annualRelationshipGroupPlanAlternateAdmission:arTyped}:{}),...(caTyped?{annualCareerHandoverAdmission:caTyped}:{}),...(exTyped?(exTyped.typedContextRequired===false?{sourceOnlyExpressionAdmission:exTyped}:{relationshipExpressionAlternateAdmission:exTyped}):{}),...(imTyped?{annualImpactInventoryAdmission:imTyped}:{}),...(neg18?{verifiedNegativeAnnualAdmission:{sourceVersion:'verified-negative-annual-structure-v1',ordinaryLiteralPositiveSatisfied:false,topics:['year_2027.new_triad','year_2027.root_contrast'],typedContext:'none',existingDirectPairOwner:'year_2027_relationship.change',existingNatalClashOwner:'saju_core.strength',actualOutcomePredicted:false,independentPaidValueApproved:false,authenticatedPaidReceipt:false,saleApproved:false}}:{}) ,...(grTyped?(grTyped.typedContextRequired===false?{sourceOnlyGrowthAdmission:grTyped}:{careerGrowthAssessmentAdmission:grTyped}):{}) ,...(twTyped?(twTyped.typedContextRequired===false?{sourceOnlyTeamworkAdmission:twTyped}:{careerTeamworkDependencyAdmission:twTyped}):{}),...(coTyped?{relationshipCoordinationAlternateAdmission:coTyped}:{}),...(supportTyped?{annualMoneySupportAdmission:supportTyped}:{}),...(contactTyped?{annualRelationshipContactPurposeAdmission:contactTyped}:{}),...(datedTyped?{mbtiDatedComparisonAdmission:datedTyped}:{}),...(currentMbti?{mbtiCurrentReferenceAdmission:currentMbti}:{}),...(neg19?{anchorAnnualRelationshipThirdEdgeAdmission:neg19}:{}),...(neg20?{anchorAnnualImpactInventoryAdmission:neg20}:{}),...(coreSeason?{coreSeasonalAdditiveAdmission:coreSeason}:{}),...(earning?{moneyEarningAdditiveAdmission:earning}:{}),...(monthly?{annualMonthAdditiveAdmission:monthly}:{}),...(sourceRisk?{sourceOnlyRiskAdmission:sourceRisk}:{}),...(combinedSourceNatural?{combinedSourceNaturalReaderAdmission:combinedSourceNatural}:{}),...(sourceStressHandover?{sourceOnlyStressAdmission:sourceStressHandover.stress,sourceOnlyHandoverAdmission:sourceStressHandover.handover}:{})};
}
module.exports={inspect,clientContract};
