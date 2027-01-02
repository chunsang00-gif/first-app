/* Browser report quality and verified delivery scope; not sale approval. */
const REPORT_VALIDATOR=(()=>{
const IDS=['saju_core','mbti_contradiction','decision','money','career','relationship','stress','integrated_judgment','year_2027','year_2027_money','year_2027_career','year_2027_relationship'];
const TOPICS={saju_core:['temperament','strength'],mbti_contradiction:['agreement','difference','information','judgment','energy','planning'],
 decision:['approach','followthrough'],money:['earning','spending','risk'],career:['workstyle','teamwork','growth','change'],
 relationship:['closeness','expression','conflict','coordination'],stress:['trigger','response'],integrated_judgment:['insight','tradeoff'],
 year_2027:['change','impact','new_triad','root_contrast'],year_2027_money:['change','action'],
 year_2027_career:['change','action'],year_2027_relationship:['change','action']};
const FIXED={'concise-v1':[3,3,3,3,4,4,3,3,3,2,2,2],'concise-v2':[3,2,2,3,4,3,2,2,2,2,2,2],
 'concise-v3':[2,2,2,3,4,3,2,2,2,2,2,2],'concise-v4':[2,4,2,3,4,3,2,2,2,2,2,2]};
const ADAPTIVE_LEGACY=['concise-v5','concise-v6','concise-v7','concise-v8'];
const KIND='verified-adaptive-delivery-v1';
const personal=new Set(['decision','money','career','relationship','stress']);
const banned=['두 경우는 완전히 다릅니다','이 점이 중요합니다','기억할 필요가 있습니다','수익의 질','실제로 남는 돈','맹점'];
const vague=['현실적인 선택','흐름이 강하다','가능성이 있습니다','구조가 좋다','결과로 만든다'];
const generic=['신중한 편입니다','책임감이 강합니다','대화를 많이 해야','안정적으로 관리','좋은 기회가 올','타고난 운명','운이 열립니다','대박 운','귀인의 도움','기운을 받아'];
const object=x=>Boolean(x&&typeof x==='object'&&!Array.isArray(x));
const own=(x,k)=>object(x)&&Object.hasOwn(x,k);
const string=x=>typeof x==='string'&&x.trim().length>0;
const strings=x=>Array.isArray(x)&&x.length>0&&x.every(string);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const unique=x=>Array.isArray(x)&&new Set(x).size===x.length;
const subset=(ordered,master)=>strings(ordered)&&unique(ordered)&&same(ordered,master.filter(id=>ordered.includes(id)));
const norm=s=>typeof s==='string'?s.replace(/\s+/g,' ').trim():'';
// The optional sidecar contains only catalog IDs and nonexclusive counts.
 // It is not a proof of paid novelty; absence on older saved reports is valid.
 const disclosureGroups={
  knownPublicSourceOverlap:['saju_core.strength','year_2027.change','money.earning','career.workstyle'],
  selfReportedOnly:['mbti_contradiction.information','mbti_contradiction.judgment','mbti_contradiction.energy','mbti_contradiction.planning'],
  frameworkComparison:['mbti_contradiction.agreement','mbti_contradiction.difference'],
  annualRoleAlreadyNatal:['year_2027.change','year_2027_money.change','year_2027_career.change'],
  annualPairAlreadyNatal:['year_2027.impact','year_2027_relationship.change']
 };
 function validateValueDisclosure(value,scope,topicIds){
  const v2=value?.kind==='report-value-disclosure-v2'&&scope==='delivered';
  if(!object(value)||(!v2&&value.kind!=='report-value-disclosure-v1')||value.scope!==scope||
     !unique(topicIds)||value.topicCount!==topicIds.length||
     value.independentPaidValueApproved!==false)return false;
  const allowed=['kind','scope','topicCount','independentPaidValueApproved'];
  for(const [prefix,eligible] of Object.entries(disclosureGroups)){
   const idKey=prefix+'TopicIds',countKey=prefix+'TopicCount',ids=value[idKey];
   allowed.push(idKey,countKey);
   if(!unique(ids)||value[countKey]!==ids.length||
      !ids.every(id=>topicIds.includes(id)&&eligible.includes(id)))return false;
  }
  if(v2){
   const ids=value.sameNatalPairAlreadyDeliveredTopicIds,map=value.sameNatalPairPriorTopics;
   allowed.push('sameNatalPairAlreadyDeliveredTopicIds','sameNatalPairAlreadyDeliveredTopicCount','sameNatalPairPriorTopics');
   if(!unique(ids)||ids.length!==value.sameNatalPairAlreadyDeliveredTopicCount||
      !object(map)||Object.keys(map).length!==ids.length||!ids.every(id=>
       ['year_2027_money.change','year_2027_career.change'].includes(id)&&topicIds.includes(id)&&
       value.annualRoleAlreadyNatalTopicIds.includes(id)&&own(map,id)&&strings(map[id])&&unique(map[id])&&
       map[id].every(prior=>!prior.startsWith('year_2027.')&&!prior.startsWith('year_2027_')&&
        topicIds.includes(prior)&&topicIds.indexOf(prior)<topicIds.indexOf(id))))return false;
  }
  return Object.keys(value).length===allowed.length&&Object.keys(value).every(key=>allowed.includes(key));
 }
function validReflectionAdmission(r,contract){
 // Dev structural proof only. Missing proof helper or old unverifiable
 // marked receipt must fail closed, not be treated as a paid receipt.
 return typeof window.REPORT_MBTI_REFLECTION_RECEIPT_PROOF?.check==='function'&&window.REPORT_MBTI_REFLECTION_RECEIPT_PROOF.check(r,contract);
}
function validate(r){
 const errors=[],warnings=[],structural=[];
 const issue=x=>{errors.push(x);structural.push(x);};
 const finish=scopeVerification=>({pass:errors.length===0,structuralPass:structural.length===0,
  errors:[...new Set(errors)],warnings,scopeVerification,customerSaleApproved:false});
 if(!object(r)||!Array.isArray(r.sections)||!r.sections.length){issue('sections missing');return finish('unverified');}
 const version=r.meta?.versions?.schema,contract=r.meta?.deliveryContract;
 const declared=own(r.meta,'deliveryContract')||own(r.meta?.versions,'deliveryContract');
 if((declared||version==='concise-v8')&&Array.isArray(r.sections)){
  const row=Array.isArray(contract?.chapters)?contract.chapters.find(x=>x?.id==='year_2027_career'):null;
  if(r.sections.some(s=>s?.id==='year_2027_career'&&Array.isArray(s.bodyTopics)&&s.bodyTopics.includes('action'))||[row?.allowedTopicIds,row?.deliveredTopicIds].some(v=>Array.isArray(v)&&v.includes('action')))issue('offline annual career action not supported by ordinary verified delivery');
 }
 if((declared||version==='concise-v8')&&Array.isArray(r.sections)&&r.sections.some(s=>s?.id==='integrated_judgment'&&Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('insight: ')&&['natal.month.hidden.壬','natal.year.hidden.丁','natal.day.hidden.丙','person.mbti'].every(ref=>e.split(' / 해석: ')[0].includes(ref)))))issue('offline integrated source synthesis not supported by ordinary verified delivery');
 // The new development-only comparison cannot become ordinary delivery
 // simply by relabeling the receipt or dropping a citation. The exact
 // distinctive reader manuscript and basis are independent signals, not
 // authentication. Ordinary historical decision rows remain supported.
 const offlineDecisionStage=s=>s?.id==='decision'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('한 번 확인한 결과와 반복할 여건'))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('두 경우는 실제로 확인한 답을 옮긴 것이 아니라 비교를 돕기 위한 가상 예시입니다.')))||(Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('approach: ')&&t.includes('실제 고객 답변이나 선택 결과는 입력받지 않았습니다.')))||
  (Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&/이 보고서의 직업과 금전 풀이에서는 태어난 (해|달|날|시간)의 같은 안쪽 글자가 쓰였습니다\./.test(t)&&t.includes('두 방식에서 확인된 사실이 서로 다르므로 이 상태만으로 같은 정도로 검증됐다거나 어느 쪽이 앞선다고 볼 수는 없습니다.')))||
  (Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&/같은 (연지|월지|일지|시지) 안쪽 [甲乙丙丁戊己庚辛壬癸] 식신을 기존 직업과 금전 풀이가 함께 인용합니다\./.test(e)&&e.includes('같은 정기 결과물과 같은 알려진 기준을 전제로 한 가상의 두 방식에서')))||
  ((declared||version==='concise-v8')&&Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('approach: ')&&['natal.month.hidden.壬','natal.year.hidden.丁','natal.year.hidden.戊'].every(ref=>e.split(' / 해석: ')[0].includes(ref)))));
 if(r.sections.some(offlineDecisionStage))issue('offline decision evidence stage not supported by ordinary verified delivery');
 // Specific development-only alternative money risk manuscript/basis, independent
 // of untrusted citation order or receipt. Ordinary storage-risk still supported.
 const overlapRisk=s=>s?.id==='money'&&((Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('태어난 달의 겉글자는 여러 사람이 나눠 사용하는 몫을, 태어난 시간의 안쪽 글자는 밖에서 마련하는 자원을 뜻합니다.')&&t.includes('물품을 이미 마련했다는 사실과 그중 내가 따로 사용할 수 있는 몫은 서로 다른 사실입니다.')))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('월간 戊 겁재가 시지 안쪽 癸 편재를 극하는 전통 오행 방향을 확인했습니다.')&&e.includes('같은 물품을 두 몫에 넣었는지는 직접 입력한 상태입니다.'))));
 if(r.sections.some(overlapRisk))issue('offline money shared allocation risk not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='stress'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.some(t=>['문서에 적힌 조건과 새 문구의 적용 범위','요청 반복과 조항 설명'].includes(t)))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('새 문구가 모든 신청에 적용되는지, 별도의 예외에 관한 것인지')||t.includes('새 요청을 되풀이하는 말과 기존 필수 서류 조항이 어느 신청에 적용되는지 알려 주는 설명'))))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('실제 고객 상황이나 답은 입력받지 않았습니다.')&&e.includes('natal.year.stem'))))))issue('offline source-only stress not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027_career'&&((Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('원본 위치만 적었다고 전달하려는 내용까지 기록한 것은 아니고, 내 해석만 남겼다고 원본 위치가 알려진 것도 아닙니다.')))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('실제 고객의 인수인계 계획이나 답은 입력받지 않았습니다.')&&e.includes('fortune.activeDecade'))))))issue('offline source-only handover not supported by ordinary verified delivery');

 if(r.sections.some(s=>s?.id==='money'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('함께 쓰기로 한 몫과 따로 쓸 수 있는 몫'))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('밖에서 마련한 돈이나 물건을 이미 내 손에 갖고 있다고 해서 전부를 내 몫으로 쓸 수 있는 것은 아닙니다.')&&t.includes('같은 물건을 두 번 세게 됩니다.')))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('risk: ')&&['natal.month.stem','natal.hour.hidden.癸'].every(ref=>e.split(' / 해석: ')[0].includes(ref))&&e.includes('실제 고객 상황은 입력받지 않았습니다.'))))))issue('offline money source-only risk not supported by ordinary verified delivery');
 if((declared||version==='concise-v8')&&Array.isArray(r.sections)&&r.sections.some(s=>s?.id==='year_2027_relationship'&&Array.isArray(s.bodyTopics)&&s.bodyTopics.includes('action')))issue('offline annual relationship action not supported by ordinary verified delivery');
 if((declared||version==='concise-v8')&&Array.isArray(r.sections)&&r.sections.some(s=>s?.id==='year_2027_money'&&Array.isArray(s.bodyTopics)&&s.bodyTopics.includes('action')))issue('offline annual money action not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027_money'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('신청 전에 쓴 비용과 본인 부담금'))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('action:')&&e.includes('annual.hidden.己')&&e.includes('natal.hour.hidden.癸')&&e.includes('fortune.activeDecade')))||(Array.isArray(s.body)&&s.body.some(e=>typeof e==='string'&&e.includes('본인이 따로 내야 할 금액이 적혀 있지 않다고 해서 본인 부담금이 없다는 뜻은 아닙니다.'))))))issue('offline annual money support not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027_money'&&(s.title==='2027년 금액과 수정 범위'||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('수정 작업을 맡았다는 말만으로 추가 대가가 정해진 것은 아닙니다.')&&t.includes('실제 수정 범위와 별도 지급 여부는 당사자가 합의한 내용을 확인할 문제입니다.')))||(Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('수정에 대응하는 금액과 정산 조건'))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('세 방향으로부터 실제 거래 조건을 추정하지 않습니다.'))))))issue('offline annual money transaction not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027'&&((r.meta?.chart?.year==='癸亥'&&r.meta?.chart?.month==='庚申'&&r.meta?.chart?.day==='壬午'&&r.meta?.chart?.hour==='壬寅'&&Array.isArray(s.bodyTopics)&&s.bodyTopics.some(t=>['new_triad','root_contrast'].includes(t)))||(Array.isArray(s.bodyLabels)&&s.bodyLabels.some(t=>['두 후보에서 빠진 한 자리','출생 때의 배치와 올해의 배치'].includes(t)))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('두 후보에서 빠진')||t.includes('올해 들어 처음 완성되는 세 자리 배치는 확인되지 않습니다')||t.includes('두 위치 중 어느 한쪽에 올해 새로 마주 보는 관계가 생긴 것은 아닙니다'))))||(Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.includes('출생 卯 부재'))))))issue('offline verified negative annual structure not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.some(l=>['올해 새 종류와 반복되는 종류','올해의 새 풀이와 기존 풀이'].includes(l)))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('impact:')&&e.includes('annual.hidden.')))||(Array.isArray(s.body)&&s.body.some(e=>typeof e==='string'&&(e.includes('2027년에 새로 보이는 세부 풀이의 종류는 한 가지입니다. 기존 방식과 다른 의견을 표현하는 뜻입니다.')||e.includes('앞의 새 분류는 올해 두 위치에 나타나도 하나로 세었습니다.')||e.includes('올해 네 자리의 글자를 종류별로 나누면 새로운 분류 하나와 기존 분류 두 가지입니다.')))))))issue('offline annual impact inventory not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027_relationship'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('안부를 전하는 말과 답을 부탁하는 말'))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('action:')&&e.includes('annual.hidden.己')&&e.includes('natal.hour.hidden.辛')))||(Array.isArray(s.body)&&s.body.some(e=>typeof e==='string'&&e.includes('답을 부탁하는 말을 넣기로 했는지와 상대가 그 부탁을 받아들였는지는 다른 문제입니다.'))))))issue('offline annual relationship contact purpose not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027_relationship'&&(s.title==='2027년 관계에서 확인할 참여 계획'||(Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('기존 두 사람과 추가 참여 계획'))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('기존 세 글자 배열을 독립 새 계산 근거로 세지 않습니다.'))))))issue('offline annual relationship group plan not supported by ordinary verified delivery');
 const oppositeCareer=s=>s?.id==='year_2027_career'&&(
 (Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('반복해 살펴볼 자료를 계속 이용할 수 있는 조건과 이해하는 일을 구별합니다.')&&t.includes('처음 내용을 읽었다는 것만으로 다음에 필요한 부분을 다시 확인할 수 있는 것은 아닙니다.')))||
 (Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('2027년 丁 정재가 출생월 겉글자 庚 편인을 극하는 방향입니다.')&&e.includes('자료 재열람 조건은 직접 입력한 확인 상태')))||
 ((declared||version==='concise-v8')&&Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('change: ')&&['annual.stem','natal.month.stem'].every(ref=>e.split(' / 해석: ')[0].includes(ref))&&e.includes('丁 정재')&&e.includes('庚 편인'))));
 if(r.sections.some(oppositeCareer))issue('offline annual opposite career change not supported by ordinary verified delivery');
 const secondaryStress=s=>s?.id==='stress'&&(
 (Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&(((t.includes('필수 서류가 갖춰진 신청만 접수하라는 규정')&&t.includes('새 요청이 기존 조항과 어긋나는지'))||(t.includes('두 문장이 접수할 수 있다고 밝힌 대상은 서로 다릅니다.')&&t.includes('새로 받은 문장에 적용 대상을 따로 적었는지에 따라 두 문장이 정말 어긋나는지')))||(t.includes('해당 조항의 적용 범위를')&&t.includes('새 요청만 되풀이한 것인지를 구별할 수 있습니다.')))))||
 (Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&(e.includes('태어난 해 안쪽 甲 정관과 겉글자 乙 편관은 같은 목 성질')||e.includes('태어난 해 겉글자 乙 편관이 태어난 달 안쪽 丙 정인을 생하는 방향입니다.'))))||
 ((declared||version==='concise-v8')&&Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('response: ')&&['natal.year.stem','natal.month.hidden.丙'].every(ref=>e.split(' / 해석: ')[0].includes(ref))&&e.includes('乙 편관')&&e.includes('丙 정인'))));
 const altMbti=s=>s?.id==='mbti_contradiction'&&(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('태어난 달의 안쪽에는 뜻밖의 요구에 대응하는 뜻'))||Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('difference: ')&&t.includes('natal.month.hidden.戊 (월지 戊 편관)')&&t.includes('natal.month.stem (월간 庚 편인)'))||((declared||version==='concise-v8')&&r.meta?.chart?.month==='庚申'&&Array.isArray(s.bodyTopics)&&s.bodyTopics.includes('difference')&&Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('difference: ')&&t.includes('natal.month.hidden.戊'))));
 if(r.sections.some(altMbti))issue('offline anchor MBTI not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='mbti_contradiction'&&Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&['안내문에 주소와 문 여는 시간만 나와 있다면','모임 공지를 종이로 나눠 줄까요, 화면으로 보낼까요?'].some(k=>t.startsWith(k)))))issue('offline plain MBTI reader not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='career'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('기존 규격에 맞추기와 규격 변경 제안'))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('덮개 폭이 50센티미터여야 한다고 정해졌는데')&&t.includes('기준을 바꾸자는 제안이 나왔다고 기존 규격 검사가 끝난 것은 아닙니다.')))||(Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('workstyle: ')&&['natal.hour.hidden.辛','natal.month.hidden.甲'].every(ref=>t.split(' / 해석: ')[0].includes(ref)))))))issue('offline workstyle additive not supported by ordinary verified delivery');
 const roleConflict=s=>s?.id==='relationship'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('원하는 출발 장소와 상대의 요청'))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('여러 사람이 함께 차를 타고 이동하기로 했다고 가정해 봅시다.')&&t.includes('내가 원한 장소와 상대가 요청한 내용을 따로 구별하는 질문입니다.')||t.includes('함께 차를 타고 이동한다고 합시다.')&&t.includes('원하던 출발지와 안내받은 장소가 달랐다고 해서 실제 다툼이 있었다고 볼 수는 없습니다.'))))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('태어난 날의 아래 글자와 태어난 다른 시기의 아래 글자 사이에는 전통 관계표에서 서로 마주 보는 관계가 없습니다.')&&t.includes('모두 같은 장소로 참석해 달라는 요청을 실제로 받은 것은 별개입니다.')))||(Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('conflict: ')&&t.includes('natal.day.hidden.乙 (일지 乙 편관)')&&t.includes('natal.month.stem (월간 戊 겁재)'))));
 const alternateExpression=s=>s?.id==='relationship'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('한 부탁에 대한 두 가지 표현'))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('고맙다는 뜻을 말이나 글로 전했는지와, 갑작스러운 부탁이 불편하다는 뜻을 전했는지는 별개의 확인입니다.')||t.includes('어느 한쪽을 말했다고 다른 쪽도 전달되었다는 뜻은 아닙니다.'))))||(Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('expression: ')&&t.includes('natal.hour.hidden.辛 (시지 辛 식신)')&&t.includes('natal.day.hidden.乙 (일지 乙 편관)'))));
 if(r.sections.some(alternateExpression))issue('offline relationship expression alternate not supported by ordinary verified delivery');
 const alternateCoordination=s=>s?.id==='relationship'&&((Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('모임 참석자끼리 공유하기로 두 분이 합의했는지')&&t.includes('모임 밖의 사람에게도 공유하기로 따로 합의했는지는 별개입니다.')))||(Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('coordination: ')&&t.includes('facts.natalBranchRelations')&&t.includes('연지 亥와 월지 寅')))||(r.meta?.chart?.year==='乙亥'&&r.meta?.chart?.month==='戊寅'&&r.meta?.chart?.day==='己卯'&&s.bodyTopics?.includes('coordination')&&s.evidence?.some(t=>typeof t==='string'&&t.startsWith('coordination: ')&&t.includes('facts.natalBranchRelations'))));
 if(r.sections.some(alternateCoordination))issue('offline relationship coordination alternate not supported by ordinary verified delivery');
 const datedMbti=s=>s?.id==='mbti_contradiction'&&((Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('현실/계획')&&(t.includes('과거 실제 보고서의 표시값을 확인한 것이 아니라 이번 앱 규칙으로 비교한 값')||t.includes('두 숫자는 과거 보고서에서 본 값이 아니라 두 입력을 현재 앱에 넣어 새로 산출한 비교 표시'))))||(Array.isArray(s.evidence)&&s.evidence.some(t=>typeof t==='string'&&t.startsWith('difference: ')&&t.includes('facts.solarTermTiming')&&t.includes('person.mbti'))));
 if(r.sections.some(s=>s?.id==='mbti_contradiction'&&['body','bodyLabels','evidence'].some(k=>Object.hasOwn(s,k)&&!Array.isArray(s[k]))))issue('offline current MBTI invalid shape');
 if(r.sections.some(s=>(Array.isArray(s?.bodyLabels)&&s.bodyLabels.some(t=>typeof t==='string'&&(t==='MBTI와 현실·계획 참고값은 어떻게 연결될까?'||/^P인데 참고값이 \d+인 이유$/.test(t)||/^현실·계획 참고값 \d+(?:의 계산 방식|이 나온 이유)$/.test(t))))||(Array.isArray(s?.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('privateDerived.currentPlanningReference')))||(Array.isArray(s?.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('지난 검사 결과나 실제 과거 화면을 가정한 설명이 아닙니다.')||/^앱의 ‘현실\/계획’(?:에 표시된 숫자는| 참고값 \d+은) 계획 능력을 재는 점수가 아닙니다\./.test(t))))))issue('offline current MBTI reference not supported by ordinary delivery');
 if(r.sections.some(datedMbti))issue('offline MBTI dated comparison not supported by ordinary verified delivery');
 if(r.sections.some(roleConflict))issue('offline relationship role comparison not supported by ordinary verified delivery');
 const growth=s=>s?.id==='career'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('공동 결과물과 개인별로 익힌 과정'))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('둘이 제빵 실습에서 빵을 만들어 평가받는다고 가정해 봅시다.')&&t.includes('각 사람이 익힌 내용까지 확인되는 것은 아닙니다.')))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('공동으로 만든 결과물을 함께 제출할 계획인지')&&t.includes('내가 직접 맡은 과정을 따로 기록해')))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('growth: ')&&['natal.month.hidden.甲','natal.month.hidden.丙'].every(ref=>e.includes(ref)))));if(r.sections.some(growth))issue('offline career assessment not supported by ordinary verified delivery');
 const tw=s=>s?.id==='career'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('작업 순서와 마지막 결합'))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('먼저 끝나야 하는 부분과 마지막에 합칠 부분은 별개의 조건입니다.')&&t.includes('가공과 조립을 나눠 맡는다고 가정해 봅시다.')))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('상대가 맡은 작업이 끝나야 내가 시작할 수 있는지')&&t.includes('각자 만든 부분을 마지막에 합치는 일이')))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('teamwork: ')&&['natal.month.stem','natal.month.hidden.戊','natal.hour.hidden.己'].every(ref=>e.includes(ref)))));if(r.sections.some(tw))issue('offline career teamwork dependency not supported by ordinary verified delivery');
 const handover=s=>s?.id==='year_2027_career'&&((Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('인수인계 기록을 준비한다고 해 봅시다')&&t.includes('원본 자료의 위치를 그 해석과 구별해')))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('action: ')&&['fortune.activeDecade','annual.stem','natal.hour.hidden.己'].every(ref=>e.includes(ref)))));if(r.sections.some(handover))issue('offline career handover not supported by ordinary verified delivery');
 if(r.sections.some(secondaryStress))issue('offline secondary stress criterion not supported by ordinary verified delivery');
 if(r.sections.some(s=>(Array.isArray(s?.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('reader_context.followthrough.')))||(Array.isArray(s?.bodyLabels)&&s.bodyLabels.some(x=>['지난 결정의 목적과 방법','이전 결정 돌아보기'].includes(x)))||(Array.isArray(s?.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('직접 입력한 지난 경험을 정리한 것이며 사주나 성격 유형으로 알아낸 사실')||t.includes('직접 고른 목표와 기준을 바탕으로 돌아본 내용입니다.')||t.includes('직접 고른 목표와 판단 기준으로 돌아본 내용입니다.'))))))issue('offline followthrough history not supported by ordinary verified delivery');
 const privateDuration=s=>{
  if(s?.id!=='integrated_judgment')return false;
  const basis=Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&(e.includes('reader_context.private.integrated-money.')||e.includes('reader_context.private.integrated-duration.')||e.includes('입력한 P의 계획 선호는 실제 공동 활동의 전환 시간이 고정되었는지')));
  const body=Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&((t.includes('개인의 계획 선호가 그 공통 시간을 정해 준다는 뜻은 아니며')&&t.includes('현재 계획된 공동 일정은'))||(t.includes('입력하신 네 조건은 동시에 충족되지 않습니다.')&&t.includes('행사 시간을 모두 그대로 유지하기로'))));
  return basis||body||['body','bodyLabels','evidence'].some(k=>Object.hasOwn(s,k)&&(!Array.isArray(s[k])||s[k].some(x=>typeof x!=='string')))||s.title==='같은 돈으로 세운 두 가지 목표'||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('직접 입력한 금액만 단순 비교했습니다.')&&t.includes('실제 대출 조건, 상환 의무, 이자, 수수료')))||(Array.isArray(s.bodyLabels)&&s.bodyLabels.some(t=>['바꿀 수 없는 돈의 조건','남길 돈과 갚을 돈을 조정할 수 있는지','같은 자금으로 두 금액을 적용하면'].includes(t)))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.includes('이번 결정에서 사용할 수 있다고 입력한 돈은')&&t.includes('성격 유형과는 별개의 정보입니다.')));
 };
 if(r.sections.some(privateDuration))issue('offline integrated duration observation not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='year_2027'&&['body','bodyLabels','evidence'].some(k=>Object.hasOwn(s,k)&&!Array.isArray(s[k]))))issue('offline annual month additive invalid shape');
 if(r.sections.some(s=>((Array.isArray(s?.bodyLabels)&&s.bodyLabels.includes('낯선 정보와 월별 표현의 차이'))||(Array.isArray(s?.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.includes('privateDerived.monthlyRoleContrast')))||(Array.isArray(s?.body)&&s.body.some(t=>typeof t==='string'&&(t.includes('2027년 전체 풀이에서는 낯선 내용을 이해하는 뜻을 살폈습니다. 10~12월에는 표현과 결과물을 다루는 두 세부 분류가 차례로 나타납니다.')||t.includes('2027년 전체에서는 새로운 내용을 이해하는 뜻을 살피지만, 10~12월의 두 절기 기간에는')))))))issue('offline annual month additive not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='money'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('기존 약속의 결과물과 별도 새 요청의 대가'))||(Array.isArray(s.evidence)&&['natal.hour.hidden.辛','natal.year.hidden.壬','natal.hour.hidden.癸'].every(ref=>s.evidence.some(e=>typeof e==='string'&&e.startsWith('earning: ')&&e.split(' / 해석: ')[0].includes(ref))))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.startsWith('결과물을 만들어 건네고 대가를 받는 일에도,'))))))issue('offline money earning additive not supported by ordinary verified delivery');
 if(r.sections.some(s=>s?.id==='saju_core'&&((Array.isArray(s.bodyLabels)&&s.bodyLabels.includes('계절과 태어난 달의 기본 풀이'))||(Array.isArray(s.evidence)&&s.evidence.some(e=>typeof e==='string'&&e.startsWith('strength: ')&&(e.includes('facts.seasonalEvidence')||e.includes('facts.qiEvidence'))))||(Array.isArray(s.body)&&s.body.some(t=>typeof t==='string'&&t.startsWith('태어난 계절만 보고 이 사주가 약하다고 말할 수는 없습니다.'))))))issue('offline core seasonal additive not supported by ordinary verified delivery');
 const adaptiveLegacy=!declared&&ADAPTIVE_LEGACY.includes(version);
 let scope=declared?'invalid-delivery-contract':adaptiveLegacy?'legacy-scope-unverified':'legacy-fixed-layout';
 const ids=r.sections.map(s=>s?.id);
 const checkAdaptiveIds=xs=>subset(xs,IDS)&&xs.includes('saju_core')&&xs.includes('year_2027')&&
  xs.filter(id=>personal.has(id)).length>=2;
 let contractRows=[];
 if(declared){
  if(!object(contract)||contract.kind!==KIND||contract.mode!=='adaptive-v1'||
     version!=='concise-v8'||contract.catalogVersion!==version||
     r.meta?.versions?.deliveryContract!==KIND||contract.saleApproved!==false||
     !checkAdaptiveIds(contract.plannedIds)||!same(ids,contract.plannedIds)||
     !Array.isArray(contract.chapters)||!same(contract.chapters.map(x=>x?.id),contract.plannedIds))
   issue('verified delivery contract missing or inconsistent chapter plan');
  else{
   contractRows=contract.chapters;
   let eligible=0,actual=0;
   for(const row of contractRows){
    const catalog=TOPICS[row.id];
    if(!object(row)||!catalog||!subset(row.allowedTopicIds,catalog)||
       !subset(row.deliveredTopicIds,row.allowedTopicIds)||
       !row.allowedTopicIds.includes(row.anchorTopic)||!row.deliveredTopicIds.includes(row.anchorTopic)||
       (row.id==='saju_core'&&row.anchorTopic!=='strength')){
     issue('invalid allowed, delivered or required topic scope: '+String(row?.id));continue;
    }
    eligible+=row.allowedTopicIds.length;actual+=row.deliveredTopicIds.length;
   }
   if(contract.actualChapterCount!==ids.length||contract.actualTopicCount!==actual||
      contract.evidenceEligibleTopicUpperBound!==eligible)issue('verified delivery contract count mismatch');
   if((own(contract,'reflectionAdmission')||own(r.meta?.versions,'reflectionAdmission'))&&!validReflectionAdmission(r,contract))issue('marked reflection admission malformed');
   if(own(contract,'valueDisclosure')&&!validateValueDisclosure(contract.valueDisclosure,'delivered',
      contractRows.flatMap(row=>Array.isArray(row?.deliveredTopicIds)?row.deliveredTopicIds.map(topic=>row.id+'.'+topic):[])))
    issue('verified delivery value disclosure malformed');
  }
 }else if(adaptiveLegacy){
  if(!checkAdaptiveIds(ids))issue('legacy adaptive chapter id/order/minimum mismatch');
  warnings.push('historical report: exact server delivery scope not verified');
 }else if(!same(ids,IDS))issue('legacy fixed chapter id/order/count mismatch');
 const prose=[],judgments=[];
 for(const [i,s] of r.sections.entries()){
  if(!object(s)){issue('section '+(i+1)+' invalid');continue;}
  if(!string(s.title)||!string(s.keyJudgment))issue(String(s.id)+': missing title or key judgment');
  if(!strings(s.body))issue(String(s.id)+': empty or malformed body');
  if(!strings(s.evidence))issue(String(s.id)+': missing or empty evidence');
  if(declared||adaptiveLegacy||FIXED[version]){
   if(!strings(s.bodyTopics)||!unique(s.bodyTopics)||!strings(s.bodyLabels)||
      !Array.isArray(s.body)||s.body.length!==s.bodyTopics.length||s.body.length!==s.bodyLabels.length)
    issue(String(s.id)+': concise topics incomplete');
   if(declared&&(!contractRows[i]||contractRows[i].id!==s.id||
      !same(s.bodyTopics,contractRows[i].deliveredTopicIds)))
    issue(String(s.id)+': actual topics do not match verified contract');
   if(adaptiveLegacy&&version==='concise-v8'&&(!TOPICS[s.id]||!subset(s.bodyTopics,TOPICS[s.id])))
    issue(String(s.id)+': legacy current-catalog topics invalid');
   if(FIXED[version]&&s.body?.length!==FIXED[version][i])issue(String(s.id)+': historic fixed topic count mismatch');
  }
  if(Array.isArray(s.body)){
   const body=s.body.filter(string).join(' ');
   if(body.length<120)warnings.push(String(s.id)+': analysis may be too thin');
   prose.push(body);
  }
  if(Array.isArray(s.bodyLabels))prose.push(...s.bodyLabels.filter(string));
  if(string(s.title))prose.push(s.title);
  if(string(s.keyJudgment)){prose.push(s.keyJudgment);judgments.push([s.id,norm(s.keyJudgment)]);}
 }
 const f=r.finalJudgment;
 if(!object(f)||!strings(f.body)||!string(f.closingQuestion))issue('final conclusion/body missing or malformed');
 else{
  prose.push(...f.body,f.closingQuestion);
  if(/[?？]|(?:까요|습니까|무엇인가|어떠한가)\s*[.!。]?\s*$/.test(norm(f.closingQuestion)))errors.push('final conclusion must not ask a question');
 }
 if(object(f)){
  if((f.afterClosingText||'')!=='')errors.push('text after final conclusion is forbidden');
  if(declared&&(!string(f.headline)||!Array.isArray(f.strengths)||!f.strengths.every(string)||
     !Array.isArray(f.watchouts)||!f.watchouts.every(string)||!Array.isArray(f.routines)||
     !f.routines.every(x=>object(x)&&string(x.trigger)&&string(x.action)&&string(x.reason))))
   issue('final summary fields malformed');
  for(const key of ['headline','strengths','watchouts']){
   if(string(f[key]))prose.push(f[key]);else if(Array.isArray(f[key]))prose.push(...f[key].filter(string));
  }
 }
 const c=r.cover;
 if(declared&&(!object(c)||!string(c.headline)||!string(c.description)||!strings(c.keywords)||c.keywords.length<3||
    !Array.isArray(c.highlights)||c.highlights.length<3||!unique(c.highlights.map(h=>h?.sectionId))||
    !c.highlights.every(h=>object(h)&&ids.includes(h.sectionId)&&string(h.title)&&string(h.description))))
  issue('cover fields malformed');
 if(object(c)){
  for(const key of ['headline','description'])if(string(c[key]))prose.push(c[key]);
  if(Array.isArray(c.highlights))for(const h of c.highlights)if(object(h))prose.push(...[h.title,h.description].filter(string));
 }
 const all=norm(prose.join(' '));
 if(/[\u3400-\u4dbf\u4e00-\u9fff]/.test(all))errors.push('report prose must use plain Korean; Hanja is reserved for the Saju reference table');
 banned.forEach(x=>{if(all.includes(x))errors.push('banned tail/filler: '+x)});
 vague.forEach(x=>{if(all.includes(x))warnings.push('vague phrase review: '+x)});
 generic.forEach(x=>{if(all.includes(x))warnings.push('generic advice review: '+x)});
 for(let i=0;i<judgments.length;i++)for(let j=i+1;j<judgments.length;j++){
  const a=new Set(judgments[i][1].split(' ').filter(x=>x.length>2)),b=new Set(judgments[j][1].split(' ').filter(x=>x.length>2));
  if([...a].filter(x=>b.has(x)).length/Math.max(1,Math.min(a.size,b.size))>.72)
   warnings.push('possible repeated judgment: '+judgments[i][0]+' / '+judgments[j][0]);
 }
 if(declared&&!structural.length)scope='verified-delivery-contract';
 return finish(scope);
}
return {IDS,TOPICS,validate,validateValueDisclosure};})();window.REPORT_VALIDATOR=REPORT_VALIDATOR;
