/* Buyer-controlled, offline-readable premium report export. No model calls. */
(function(root){
'use strict';
const esc=value=>String(value==null?'':value).replace(/[&<>"']/g,c=>
 ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const array=value=>Array.isArray(value)?value:[];
// Keep the full validated report, but distinguish a free birth-month recap
// from an independently sourced paid explanation in the offline export.
const freeMonthRecap=(section,i)=>section?.id==='saju_core'&&
 Array.isArray(section.bodyTopics)&&section.bodyTopics[i]==='strength';
// Presentation only: the exact, previously verified source-owned reader
// pair. Other charts, changed text, or unverified/mixed evidence never match.
// This does not rewrite the stored report or its raw evidence.
const corePairBodies=[
 '태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 태어난 시간의 겉글자는 함께 쓸 돈을 나누는 뜻이고, 태어난 시간의 안쪽 글자는 매달 정해진 비용을 감당하는 뜻입니다. 가령 둘이 나눠 내던 비용을 이번 달에 혼자 맡는다면, 수입이 같아도 다음 달까지 묶어 둘 수 있는 돈은 줄어듭니다. 공동 부담에서 내 몫이 얼마인지 알아야 매달 남길 금액도 정할 수 있다는 풀이입니다.',
 '태어난 달의 겉글자는 자기 몫을 직접 맡는 뜻이고, 안쪽 글자는 여러 곳에서 돈과 재료를 마련하는 뜻입니다. 이 사주에서는 맡은 일의 범위가 쓸 수 있는 자원을 제한한다고 풉니다. 공동 구매를 맡았다면 계좌에 모인 돈 전부를 내 뜻대로 쓸 수는 없습니다. 다른 사람이 용도를 정해 보낸 돈을 빼야 내가 움직일 수 있는 금액이 나옵니다.'
];
const corePairEvidencePrefixes=[
 'temperament: natal.hour.stem (시간 乙 겁재); natal.hour.hidden.己 (시지 己 정재) / 해석:',
 'strength: natal.month.stem (월간 甲 비견); natal.month.hidden.戊 (월지 戊 편재) / 해석:'
];
// Full deterministic basis matches too: a correct citation prefix on changed
// interpretation/condition/limit is not sufficient to rewrite the reader text.
const hourCondition='가령 '+corePairBodies[0].split(' 가령 ')[1];
const monthCondition='공동 구매를 '+corePairBodies[1].split(' 공동 구매를 ')[1];
const corePairEvidence=[
 corePairEvidencePrefixes[0]+' '+corePairBodies[0].split(' 가령 ')[0]+' / 조건: '+hourCondition+' / 한계: 출생시간의 두 글자를 대조한 전통 풀이의 범위이며 실제 행동이나 결과는 확인되지 않습니다.',
 corePairEvidencePrefixes[1]+'  '+corePairBodies[1].split(' 공동 구매를 ')[0]+' / 조건: '+monthCondition+' / 한계: 두 글자의 전통적 관계를 풀이한 예이며 실제 행동과 결과는 확인되지 않습니다.'
];
const coreMoney94View={title:'같이 내는 돈, 내 뜻대로 쓸 수 있는 돈',
  keyJudgment:'돈이 얼마나 있는지도 중요하지만, 그중 내가 책임질 몫과 마음대로 쓸 수 있는 몫은 따로 살펴볼 필요가 있습니다.',
  bodyLabels:['같이 부담하던 돈이 달라질 때','맡은 돈과 내가 쓸 수 있는 돈은 다릅니다'],
  body:[
   ['수입은 그대로인데 생활비가 버거워질 때가 있습니다. 사주에서 태어난 시간에 해당하는 부분을 보면 함께 나누어 부담하는 일과 꾸준히 나가는 비용이 맞물려 있습니다.',
    '예를 들어 가족과 반씩 부담하던 생활비를 어느 달부터 혼자 내게 되었다고 해 볼까요. 월급도, 전체 생활비도 달라지지 않았지만 다른 지출까지 그대로라면, 내가 쓸 수 있는 돈은 줄어들겠지요. 여기서 중요한 것은 비용이 많고 적음만이 아니라 그중 얼마를 내가 책임지게 되느냐입니다.',
    '누구의 몫인지 이야기를 나누고 정할 수 있다면 앞으로의 지출도 한결 가늠하기 수월합니다. 반대로 서로 당연하다고 생각하는 부담이 다르면, 생각했던 것보다 내게 남는 돈이 적을 수도 있습니다.'].join('\n\n'),
   ['태어난 달 쪽은 조금 다른 이야기입니다. 맡은 일과 그 일을 위해 마련한 돈·물건이 서로 연결돼 있습니다. 돈이나 물건을 관리하게 되는 경우, 맡은 역할에 따라 어디까지 결정할 수 있는지도 달라진다고 보는 것입니다.',
    '가령 여러 사람이 공동으로 무언가를 사기로 하고 필요한 돈을 한 사람에게 맡겼다고 해 봅시다. 계좌에는 돈이 충분해 보여도 그중 대부분이 정해진 물건값이라면, 다른 용도로 쓸 수 있는 돈은 그보다 적습니다. 돈을 맡았다는 것과 그 돈을 자유롭게 사용할 수 있다는 것은 별개이지요.',
    '자원과 결정 권한을 잘 구분할 수 있다면 필요한 일을 맡더라도 무리한 계획을 세우지 않는 데 도움이 됩니다. 주의할 점은 맡아서 관리하는 돈을 모두 자신의 여유 자금으로 생각하지 않는 것입니다.',
    '두 상황은 이해를 돕기 위해 가정한 사례입니다. 실제로 공동 지출을 하고 있거나 남의 돈을 관리하고 있다는 뜻은 아닙니다. 사주만으로 개인의 재산이나 금전적 성과를 알 수는 없습니다.'].join('\n\n')
  ]};
// Each reviewed topic is bound to its complete original label, body and
// evidence, not just its two citations. A chapter may be projected only when
// all of its topics match the same reviewed set, in their original order.
const reviewedCoreSets=[
 {view:coreMoney94View,topics:[
  {id:'temperament',label:'공동 지출 뒤에 남는 돈',body:corePairBodies[0],evidence:corePairEvidence[0]},
  {id:'strength',label:'내가 맡을 몫과 쓸 수 있는 돈',body:corePairBodies[1],evidence:corePairEvidence[1]}
 ]},
 {view:{
  title:'갑작스러운 일을 맡게 된다면',
  keyJudgment:'갑작스러운 책임을 맡는 일과 그 일을 감당할 자원을 마련하는 일이 어떻게 연결되는지 살펴봅니다.',
  bodyLabels:['맡을 일에 필요한 자원','새로운 자료를 이해하는 일과 꾸준히 드는 비용'],
  body:[
   ['예상치 못한 일을 맡게 된다면, 필요한 돈이나 물품을 마련할 수 있는지가 중요합니다. 태어난 시간을 풀이할 때에는 이런 자원이 뜻밖의 요구나 책임을 뒷받침하는 관계로 읽습니다.',
    '예를 들어 급히 물건을 옮겨 달라는 부탁을 받았다고 해 봅시다. 차나 장비를 빌릴 수 있는지에 따라 어디까지 맡을 수 있을지 달라집니다. 실제로 그런 일이 생긴다는 예측은 아닙니다.'].join('\n\n'),
   ['태어난 달에서는 처음 접하는 자료를 자기 방식으로 이해하는 일과 꾸준히 드는 비용을 관리하는 일을 따로 살핍니다.',
    '내용을 이해하는 것과 비용을 감당하는 것은 별개의 문제라는 전통 풀이입니다. 실제 비용이나 결과를 예측하는 이야기는 아닙니다.'].join('\n\n')
  ]},topics:[
  {id:'temperament',label:'갑작스러운 책임의 조건',
   body:'태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 태어난 시간의 안쪽 글자는 필요한 돈이나 물품을 마련하는 뜻입니다. 겉글자는 갑자기 생긴 요구와 책임을 살피는 뜻입니다. 갑작스러운 요구를 맡을 때 쓸 돈이나 물품을 마련할 길이 있는지가 책임을 감당하는 조건입니다.',
   evidence:'temperament: natal.hour.stem (시간 己 편관); natal.hour.hidden.丁 (시지 丁 편재) / 해석: 태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 태어난 시간의 안쪽 글자는 필요한 돈이나 물품을 마련하는 뜻입니다. 겉글자는 갑자기 생긴 요구와 책임을 살피는 뜻입니다. / 조건: 갑작스러운 요구를 맡을 때 쓸 돈이나 물품을 마련할 길이 있는지가 책임을 감당하는 조건입니다. / 한계: 출생시간의 두 글자를 대조한 전통 풀이의 범위이며 실제 행동이나 결과는 확인되지 않습니다.'},
  {id:'strength',label:'낯선 자료와 반복 비용',
   body:'태어난 달의 겉글자는 낯선 자료를 자기 방식으로 이해하는 뜻이며 안쪽 글자는 반복되는 비용을 꾸준히 관리하는 뜻입니다. 낯선 자료의 뜻을 알아보는 일과 반복 비용을 계산하는 질문은 구별합니다.',
   evidence:'strength: natal.month.stem (월간 辛 편인); natal.month.hidden.丙 (월지 丙 정재) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.'}
 ]}
];
// Exact ENTP reader revision: requires the complete reviewed section and
// the corresponding chart, target year and entered type. Never replace
// another retained author's body or evidence by resemblance.
const reviewedEntpCore={
 "chart": {
  "year": "甲戌",
  "month": "乙亥",
  "day": "乙巳",
  "hour": "癸未"
 },
 "targetYear": 2027,
 "mbti": "ENTP",
 "section": {
  "id": "saju_core",
  "title": "자기 몫과 공동 자원",
  "keyJudgment": "태어난 달에서는 자기 몫을, 태어난 해에서는 공동 자원을 살피는 뜻이 확인됩니다.",
  "evidence": [
   "temperament: natal.hour.stem (시간 癸 편인); natal.hour.hidden.己 (시지 己 편재) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
   "strength: natal.month.stem (월간 乙 비견); natal.month.hidden.壬 (월지 壬 정인) / 해석: 태어난 달의 겉글자는 각자 맡을 자기 몫을 정하는 질문이고, 중심 안쪽 글자는 설명이나 도움을 받아 배우는 질문입니다. 전통 계산에서는 안쪽 글자의 뜻이 겉글자의 뜻을 뒷받침하는 방향입니다. / 조건: 태어난 달에 계산된 두 글자의 뜻만 비교하는 복습입니다. / 한계: 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다."
  ],
  "mood": "reflective",
  "bodyTopics": [
   "temperament",
   "strength"
  ],
  "bodyLabels": [
   "쓸 자원과 낯선 자료",
   "태어난 달의 두 글자 복습"
  ],
  "body": [
   "태어난 시간의 안쪽 글자가 겉글자를 제약합니다. 안쪽 글자는 밖에서 필요한 자원을 확보하는 뜻이고 겉글자는 낯선 자료를 자기 방식으로 이해하는 질문입니다. 가령 오래된 사진을 여러 방식으로 보관하려면 읽을 수 있는 파일이나 장비를 실제로 구할 길이 있어야 그 방식의 차이를 이해할 수 있습니다. 두 출처의 전통 질문이지 실제 보관 경험은 아닙니다.",
   "태어난 달의 겉글자는 각자 맡을 자기 몫을 정하는 질문이고, 중심 안쪽 글자는 설명이나 도움을 받아 배우는 질문입니다. 전통 계산에서는 안쪽 글자의 뜻이 겉글자의 뜻을 뒷받침하는 방향입니다. 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다."
  ]
 },
 "view": {
  "title": "방법을 아는 것과 해 볼 수 있는 것",
  "keyJudgment": "필요한 자료나 도구가 없으면 낯선 내용을 이해하는 데 써 볼 수 있는 방법도 제한됩니다. 태어난 시간에 따른 사주 풀이에서는 이 점에 주목합니다.",
  "bodyLabels": [
   "오래된 사진을 파일로 정리하려면",
   "맡은 일에 도움이 되는 배움"
  ],
  "body": [
   "생각해 낸 방법이 많다고 모두 해 볼 수 있는 것은 아닙니다. 태어난 시간에 따른 전통 사주 풀이에서는 필요한 자료나 도구를 구할 수 있는 범위에 따라 낯선 내용을 이해하는 방법도 제한된다고 봅니다.\n\n예를 들어 필름으로만 남은 오래된 사진을 파일로 정리하고 싶다고 가정해 봅시다. 필름을 읽을 수 있는 스캐너가 없다면 스캐너를 빌리거나 사진을 파일로 바꿔 주는 곳을 찾아야 합니다. 정리 방법을 여러 가지 알아도 장비를 구하지 못하면 그중 일부는 써 볼 수 없습니다. 반대로 사진을 파일로 옮겼다고 찍은 날짜와 장소까지 저절로 알게 되는 것은 아닙니다.\n\n이럴 때 자료를 이해하려다 막혔다면 무엇이 문제였는지 나눠 생각해 볼 수 있습니다. 방법을 몰랐던 건지, 써 볼 자료나 도구가 없었던 건지 말이죠. 사진 이야기는 가정한 사례이며 실제로 사진을 보관한 경험이나 자료를 이해하는 능력을 알아낸 것은 아닙니다.",
   "혼자 맡은 일이라고 해서 모든 것을 혼자 알아내야 하는 것은 아닙니다. 태어난 달의 전통 사주 풀이에서는 필요한 설명을 듣고 배운 것이 각자 맡은 일을 하는 데 힘을 보탠다고 봅니다. 실제로 도움을 받았는지, 어떤 성과를 냈는지는 이 풀이로 알 수 없습니다."
  ]
 }
};
// Two more exact ordinary whole-report reader projections. Keep the
// original calculator/writer, archived evidence, and report scope untouched.
// Match the complete reviewed section, chart, year, type and buyer question;
// all unsupported or modified inputs fall back to their stored copy.
const reviewedWorkStressCore=[
 {
  "chart": {
   "year": "壬寅",
   "month": "甲辰",
   "day": "戊子",
   "hour": "壬戌"
  },
  "targetYear": 2027,
  "mbti": "ISFP",
  "readerDecision": "기존 일을 유지할지 새로운 기술을 배울지 고민입니다.",
  "section": {
   "id": "saju_core",
   "title": "요구와 책임과 자원 활용",
   "keyJudgment": "태어난 달에서는 요구와 책임을, 태어난 해에서는 자원 활용을 살피는 뜻이 확인됩니다.",
   "evidence": [
    "temperament: natal.hour.stem (시간 壬 편재); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
    "strength: natal.month.stem (월간 甲 편관); natal.month.hidden.戊 (월지 戊 비견) / 해석: 태어난 달의 겉글자는 갑작스러운 요구에 대응하는 책임 범위를 정하는 질문이고, 중심 안쪽 글자는 각자 맡을 자기 몫을 정하는 질문입니다. 전통 계산에서는 겉글자의 뜻이 안쪽 글자의 뜻을 제약하는 방향입니다. / 조건: 태어난 달에 계산된 두 글자의 뜻만 비교하는 복습입니다. / 한계: 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다."
   ],
   "mood": "reflective",
   "bodyTopics": [
    "temperament",
    "strength"
   ],
   "bodyLabels": [
    "다른 아이디어와 필요한 재료",
    "태어난 달의 두 글자 복습"
   ],
   "body": [
    "태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 안쪽 글자는 기존에 없던 다른 방법을 제안하는 뜻이고 겉글자는 외부에서 필요한 자원을 확보하는 뜻입니다. 가령 빗물이 들어오는 창문에 새로운 덮개를 제안했다면 실제로 사용할 수 있는 재료를 어디서 마련할지 별도의 문제로 남습니다. 두 글자의 전통적 관계에 해당하는 가상의 경우입니다.",
    "태어난 달의 겉글자는 갑작스러운 요구에 대응하는 책임 범위를 정하는 질문이고, 중심 안쪽 글자는 각자 맡을 자기 몫을 정하는 질문입니다. 전통 계산에서는 겉글자의 뜻이 안쪽 글자의 뜻을 제약하는 방향입니다. 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다."
   ]
  },
  "view": {
   "title": "새 방법을 시도할 때 필요한 준비",
   "keyJudgment": "태어난 달의 풀이는 뜻밖의 요구를 맡는 일, 태어난 해의 풀이는 필요한 자원을 구하는 일에 초점을 둡니다.",
   "bodyLabels": [
    "새 아이디어에 필요한 준비물",
    "뜻밖의 요구와 각자가 맡을 일"
   ],
   "body": [
    "전통 사주에서 태어난 시간을 풀이할 때는 기존 방법을 바꾸자는 제안이 필요한 물건이나 재료를 마련하는 데 도움을 주는 관계로 읽습니다.\n\n예를 들어 빗물이 들어오는 창문에 덮개를 달자는 아이디어를 냈다고 해 볼까요. 어떤 모양의 덮개를 달지 구체적으로 생각해 보면 필요한 재료의 크기와 종류도 보입니다. 무엇이 필요한지 알면 어디서 재료를 구할지 알아보기 쉬워집니다. 다만 필요한 재료를 모두 구할 수 있어도 그 덮개가 실제로 빗물을 막을지는 따로 살펴야 합니다.\n\n이 사례는 전통 풀이를 설명하기 위한 가정입니다. 실제로 그러한 작업을 했거나 필요한 물건을 마련했다는 뜻은 아닙니다.",
    "태어난 달의 풀이에는 뜻밖의 요구에 대응하는 일과 각자 맡을 일을 정하는 뜻이 함께 나옵니다. 갑작스러운 요구를 얼마나 맡아야 하느냐에 따라 각자가 담당할 수 있는 일에도 제한이 생기는 관계로 풉니다. 실제 요청이나 업무 성과를 예측한 것은 아닙니다."
   ]
  }
 },
 {
  "chart": {
   "year": "丙寅",
   "month": "丙申",
   "day": "辛卯",
   "hour": "乙未"
  },
  "targetYear": 2027,
  "mbti": "ISFP",
  "readerDecision": "스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.",
  "section": {
   "id": "saju_core",
   "title": "해와 달에 겹치는 규칙과 역할",
   "keyJudgment": "태어난 해와 달에서 규칙과 역할의 뜻이 함께 확인됩니다.",
   "evidence": [
    "temperament: natal.hour.stem (시간 乙 편재); natal.hour.hidden.丁 (시지 丁 편관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
    "strength: natal.month.stem (월간 丙 정관); natal.month.hidden.庚 (월지 庚 겁재); facts.natalBranchRelations / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다."
   ],
   "mood": "reflective",
   "bodyTopics": [
    "temperament",
    "strength"
   ],
   "bodyLabels": [
    "외부 자원과 갑자기 생긴 부탁",
    "맡은 일과 나눠 쓸 몫"
   ],
   "body": [
    "태어난 시간의 겉글자가 안쪽 글자를 뒷받침합니다. 태어난 시간의 겉글자는 밖에서 필요한 자원을 확보하는 뜻이고 태어난 시간의 안쪽 글자는 갑작스러운 요구에 대응하는 질문입니다. 가령 갑작스러운 요구로 오늘 안에 물품을 전달하는 부탁이 추가되었을 때 운반에 필요한 도구를 빌릴 길이 있는지에 따라 무엇을 맡을 수 있을지 묻는 상황입니다. 실제로 부탁을 받았다는 뜻은 아닙니다.",
    "태어난 해와 달의 아랫글자는 서로 맞서는 관계입니다. 태어난 달의 겉글자는 정해진 역할과 규칙을 맡는 뜻이고 안쪽 글자는 공동 자원을 배분하는 뜻입니다. 같은 자원을 쓰더라도 맡기로 한 일과 함께 사용할 몫은 서로 구별해 읽습니다."
   ]
  },
  "view": {
   "title": "정해진 일과 갑작스러운 부탁",
   "keyJudgment": "태어난 해와 달에는 정해진 역할과 규칙을 지키는 뜻이 공통으로 나옵니다.",
   "bodyLabels": [
    "갑자기 부탁받은 일에 필요한 준비",
    "정해진 역할과 함께 쓸 몫"
   ],
   "body": [
    "갑자기 부탁을 받았을 때 어디까지 맡을 수 있을지는 필요한 물품을 마련할 수 있느냐에 따라서도 달라집니다. 태어난 시간의 전통 사주 풀이에서는 밖에서 필요한 자원을 구하는 일이 예상 밖의 요구에 대응하는 일을 돕는 관계로 읽습니다.\n\n예를 들어 친구가 오늘 안에 짐을 옮겨 달라고 부탁했다고 가정해 볼까요. 차나 옮기는 데 필요한 도구를 빌릴 수 있다면 어떤 짐을 맡을 수 있을지 생각하기가 수월합니다. 하지만 필요한 도구를 구하지 못하면 맡을 일을 줄이거나 다른 방법을 찾아야 할 수 있습니다. 도구를 마련했다는 이유만으로 오늘 모든 짐을 옮길 수 있는 것은 아닙니다.\n\n이 이야기는 두 출생시간 글자의 의미를 보여 주기 위한 가정입니다. 실제 부탁이나 압박을 받았다는 뜻은 아닙니다.",
    "태어난 해를 나타내는 동물은 호랑이, 태어난 달을 나타내는 동물은 원숭이입니다. 전통 관계표에서 두 표시는 서로 마주 보는 조합으로 분류됩니다. 이 배치만으로 실제 갈등이 생기거나 어느 한쪽이 더 강하다고 보지는 않습니다.\n\n태어난 달의 풀이에서는 정해진 역할에 따라 함께 쓰는 자원을 어떻게 나눌 수 있는지에도 제한이 생기는 관계로 읽습니다. 맡기로 한 일과 같이 쓸 몫은 별개라는 뜻입니다."
   ]
  }
 }
];
function coreReaderProjection(section,report){
 const exactChart=report?.meta?.chart;
 const exactFields=['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'];
 const exactCandidate=section&&exactChart&&typeof exactChart==='object'&&!Array.isArray(exactChart)&&Object.keys(exactChart).length===4&&reviewedWorkStressCore.find(x=>report.meta.targetYear===x.targetYear&&report.meta.mbti===x.mbti&&report.meta.readerDecision===x.readerDecision&&['year','month','day','hour'].every(k=>Object.hasOwn(exactChart,k)&&exactChart[k]===x.chart[k])&&exactFields.every(k=>JSON.stringify(section[k])===JSON.stringify(x.section[k])));
 if(exactCandidate)return {...section,...exactCandidate.view,body:[...exactCandidate.view.body],bodyLabels:[...exactCandidate.view.bodyLabels]};
 const r=reviewedEntpCore,chart=report?.meta?.chart;
 const sameChart=chart&&typeof chart==='object'&&!Array.isArray(chart)&&Object.keys(chart).length===4&&['year','month','day','hour'].every(k=>Object.hasOwn(chart,k)&&chart[k]===r.chart[k]);
 const entpFields=['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'];
 const entpMatch=section&&sameChart&&report.meta.targetYear===r.targetYear&&report.meta.mbti===r.mbti&&entpFields.every(k=>JSON.stringify(section[k])===JSON.stringify(r.section[k]));
 if(entpMatch)return {...section,...r.view,body:[...r.view.body],bodyLabels:[...r.view.bodyLabels]};
 if(section?.id!=='saju_core')return section;
 const fields=['bodyTopics','bodyLabels','body','evidence'];
 const match=reviewedCoreSets.find(set=>fields.every(field=>
  Array.isArray(section[field])&&section[field].length===set.topics.length)&&
  set.topics.every((topic,i)=>section.bodyTopics[i]===topic.id&&
   section.bodyLabels[i]===topic.label&&section.body[i]===topic.body&&section.evidence[i]===topic.evidence));
 // Return fresh reader arrays: the stored report and the reviewed registry
 // are not changed by consumer code.
 return match?{...section,...match.view,body:[...match.view.body],bodyLabels:[...match.view.bodyLabels]}:section;
}
// Bounded verified annual display rows. Each entry is generated from the
// complete normal decoder result; no browser-side chart inference or partial
// content match. Only the matching impact paragraph is projected.
const reviewedAnnualDayRows=[
 {
  "chart": {
   "year": "甲戌",
   "month": "甲戌",
   "day": "甲戌",
   "hour": "乙丑"
  },
  "title": "2027년 풀이의 의미와 한계",
  "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
  "topics": [
   "change",
   "impact"
  ],
  "label": "태어난 날과 2027년의 글자",
  "body": "태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 두 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 시간의 글자 사이에도 별도의 관계가 표시됩니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "evidence": "impact: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날과 2027년의 두 글자에서 계산된 두 가지 부수 관계를 다른 관계 종류와 구별합니다. / 조건: 2027년 未와 출생일 戌의 직접 관계표에서 형·파 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다. / 한계: 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "view": {
   "label": "태어난 날과 2027년의 글자 조합",
   "text": "전통 사주에서 태어난 날을 표시하는 동물은 개이고, 2027년을 표시하는 동물은 양입니다. 이 두 글자의 조합은 관계표의 세부 분류 두 가지에 해당합니다. 다만 글자가 마주 서는 조합이나 짝을 이루는 조합에는 해당하지 않습니다. 이 숫자는 실제로 생길 일의 횟수가 아닙니다.\n\n출생 당시의 시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.\n\n이 표만으로는 어느 조합의 영향이 더 큰지, 실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다."
  }
 },
 {
  "chart": {
   "year": "丙子",
   "month": "癸巳",
   "day": "壬戌",
   "hour": "甲辰"
  },
  "title": "2027년 풀이의 의미와 한계",
  "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
  "topics": [
   "change",
   "impact"
  ],
  "label": "태어난 날과 2027년의 글자",
  "body": "태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 두 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 시간의 글자 사이에도 별도의 관계가 표시됩니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "evidence": "impact: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날과 2027년의 두 글자에서 계산된 두 가지 부수 관계를 다른 관계 종류와 구별합니다. / 조건: 2027년 未와 출생일 戌의 직접 관계표에서 형·파 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다. / 한계: 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "view": {
   "label": "태어난 날과 2027년의 글자 조합",
   "text": "전통 사주에서 태어난 날을 표시하는 동물은 개이고, 2027년을 표시하는 동물은 양입니다. 이 두 글자의 조합은 관계표의 세부 분류 두 가지에 해당합니다. 다만 글자가 마주 서는 조합이나 짝을 이루는 조합에는 해당하지 않습니다. 이 숫자는 실제로 생길 일의 횟수가 아닙니다.\n\n출생 당시의 시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.\n\n이 표만으로는 어느 조합의 영향이 더 큰지, 실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다."
  }
 },
 {
  "chart": {
   "year": "甲戌",
   "month": "癸酉",
   "day": "甲子",
   "hour": "乙丑"
  },
  "title": "2027년 풀이의 의미와 한계",
  "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
  "topics": [
   "change",
   "impact"
  ],
  "label": "태어난 날과 2027년의 글자",
  "body": "태어난 날의 아래 글자는 쥐, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 한 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 달·시간의 글자 사이에도 별도의 관계가 표시됩니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "evidence": "impact: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날과 2027년의 두 글자에서 계산된 한 가지 부수 관계를 다른 관계 종류와 구별합니다. / 조건: 2027년 未와 출생일 子의 직접 관계표에서 해 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다. / 한계: 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "view": {
   "label": "태어난 날과 2027년의 글자 조합",
   "text": "전통 사주에서 태어난 날을 표시하는 동물은 쥐이고, 2027년을 표시하는 동물은 양입니다. 이 두 글자의 조합은 관계표의 세부 분류 한 가지에 해당합니다. 다만 글자가 마주 서는 조합이나 짝을 이루는 조합에는 해당하지 않습니다. 이 숫자는 실제로 생길 일의 횟수가 아닙니다.\n\n출생 당시의 달·시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.\n\n이 표만으로는 어느 조합의 영향이 더 큰지, 실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다."
  }
 },
 {
  "chart": {
   "year": "甲戌",
   "month": "癸酉",
   "day": "甲子",
   "hour": "辛未"
  },
  "title": "2027년 풀이의 의미와 한계",
  "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
  "topics": [
   "change",
   "impact"
  ],
  "label": "태어난 날과 2027년의 글자",
  "body": "태어난 날의 아래 글자는 쥐, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 한 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 달·시간의 글자 사이에도 별도의 관계가 표시됩니다. 태어난 시간의 아래 글자도 양을 나타냅니다. 태어난 날과 그 시간 사이에 같은 한 가지 분류가 이미 있어 2027년에 새로 생긴 관계 종류라고 보지 않습니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "evidence": "impact: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날과 2027년의 두 글자에서 계산된 한 가지 부수 관계를 다른 관계 종류와 구별합니다. / 조건: 2027년 未와 출생일 子의 직접 관계표에서 해 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다. / 한계: 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "view": {
   "label": "태어난 날과 2027년의 글자 조합",
   "text": "전통 사주에서 태어난 날을 표시하는 동물은 쥐이고, 2027년을 표시하는 동물은 양입니다. 이 두 글자의 조합은 관계표의 세부 분류 한 가지에 해당합니다. 다만 글자가 마주 서는 조합이나 짝을 이루는 조합에는 해당하지 않습니다. 이 숫자는 실제로 생길 일의 횟수가 아닙니다.\n\n출생 당시의 달·시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.\n\n특히 출생 당시의 시간을 표시하는 글자도 양에 해당합니다. 태어난 날과 이 글자의 조합에는 같은 한 가지 분류가 이미 있어 2027년에 처음 생기는 분류로 보지 않습니다.\n\n이 표만으로는 어느 조합의 영향이 더 큰지, 실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다."
  }
 },
 {
  "chart": {
   "year": "辛酉",
   "month": "辛丑",
   "day": "戊戌",
   "hour": "己未"
  },
  "title": "2027년 풀이의 의미와 한계",
  "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
  "topics": [
   "change",
   "impact"
  ],
  "label": "태어난 날과 2027년의 글자",
  "body": "태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 두 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 해·달·시간의 글자 사이에도 별도의 관계가 표시됩니다. 태어난 시간의 아래 글자도 양을 나타냅니다. 태어난 날과 그 시간 사이에 같은 두 가지 분류가 이미 있어 2027년에 새로 생긴 관계 종류라고 보지 않습니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "evidence": "impact: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날과 2027년의 두 글자에서 계산된 두 가지 부수 관계를 다른 관계 종류와 구별합니다. / 조건: 2027년 未와 출생일 戌의 직접 관계표에서 형·파 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다. / 한계: 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.",
  "view": {
   "label": "태어난 날과 2027년의 글자 조합",
   "text": "전통 사주에서 태어난 날을 표시하는 동물은 개이고, 2027년을 표시하는 동물은 양입니다. 이 두 글자의 조합은 관계표의 세부 분류 두 가지에 해당합니다. 다만 글자가 마주 서는 조합이나 짝을 이루는 조합에는 해당하지 않습니다. 이 숫자는 실제로 생길 일의 횟수가 아닙니다.\n\n출생 당시의 해·달·시간을 표시하는 글자와 태어난 날의 글자 사이에도 관계표에 기록된 조합이 있습니다.\n\n특히 출생 당시의 시간을 표시하는 글자도 양에 해당합니다. 태어난 날과 이 글자의 조합에는 같은 두 가지 분류가 이미 있어 2027년에 처음 생기는 분류로 보지 않습니다.\n\n이 표만으로는 어느 조합의 영향이 더 큰지, 실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다."
  }
 }
];
function annualDayReaderProjection(section,report){
 if(section?.id!=='year_2027'||report?.meta?.targetYear!==2027)return null;
 const chart=report.meta.chart;
 if(!chart||typeof chart!=='object'||Array.isArray(chart))return null;
 const fields=['bodyTopics','bodyLabels','body','evidence'];
 const topics=section.bodyTopics;
 if(!Array.isArray(topics)||!topics.length||new Set(topics).size!==topics.length||
     fields.some(k=>!Array.isArray(section[k])||section[k].length!==topics.length||new Set(section[k]).size!==topics.length||Array.from(section[k]).some(v=>typeof v!=='string'||!v.trim()))||
     !section.evidence.every((v,i)=>v.startsWith(topics[i]+': ')))return null;
 const index=topics.indexOf('impact');
 if(index<0)return null;
 const match=reviewedAnnualDayRows.find(r=>
  Object.keys(chart).length===Object.keys(r.chart).length&&Object.keys(r.chart).every(k=>Object.hasOwn(chart,k)&&chart[k]===r.chart[k])&&
  section.title===r.title&&section.keyJudgment===r.keyJudgment&&
  r.topics.length===topics.length&&r.topics.every((t,i)=>t===topics[i])&&
  section.bodyLabels[index]===r.label&&section.body[index]===r.body&&section.evidence[index]===r.evidence);
 return match?{index,label:match.view.label,text:match.view.text}:null;
}
// Presentation-only compatibility snapshot of the eight server-owned MBTI
// rows and four condition templates. The actual normal compiler, strict schema,
// and decoder remain the authority; tests compare every one of the 64 rows
// against them. No stored text is changed by this presentation.
// Snapshot divergence fails closed to the stored row, never an approximate match.
const legacyMbtiRows={
 "I": [
  "의견을 말하기 전 생각 정리",
  "입력하신 {type}에서 I는 다른 사람과 의견을 나누기 전에 혼자 생각을 정리하는 과정이 더 편안하다는 선호를 뜻합니다.",
  "친구들과 함께 읽은 책에 대해 이야기한다고 해봅시다. 모임 전에 인상 깊었던 부분과 궁금한 점을 짧게 적어 두면 대화를 시작하기가 한결 수월할 수 있습니다. 그렇다고 모든 답을 혼자 정해 갈 필요는 없습니다. 대화에서 생각이 달라지거나 새로운 질문이 생길 수도 있으니까요.",
  "어떤 방식이 더 편안한지에 관한 입력이며, 친구가 많거나 적다는 뜻은 아닙니다.",
  "혼자 생각을 정리하는 과정을 더 편안하게 여기는 선호"
 ],
 "E": [
  "이야기를 주고받으며 생각 정리",
  "입력하신 {type}에서 E는 다른 사람과 이야기하거나 활동을 함께하면서 생각을 정리하는 쪽을 선호한다는 뜻입니다.",
  "친구들과 같은 책을 읽고 모인다고 해봅시다. 처음부터 의견을 완성해 가기보다 서로 인상 깊었던 부분을 이야기하는 중에 궁금한 점이나 다른 해석을 발견할 수 있습니다. 하지만 대화에서 떠오른 생각을 모두 결론으로 삼기보다 필요한 내용은 책을 다시 읽으며 확인할 수 있습니다.",
  "이 설명은 대화를 시작하는 방식의 차이를 다룹니다. 실제 말수나 사람을 사귀는 능력에 대한 평가는 아닙니다.",
  "사람이나 외부 활동과 상호작용하며 생각을 정리하는 선호"
 ],
 "J": [
  "미리 정한 일정과 남은 정보",
  "입력하신 {type}에서 J는 결정할 일을 미리 정리하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했는데 전시 장소는 아직 공지되지 않았다고 해봅시다. 예매 마감과 만날 시간을 먼저 정해 두면 당일 서두르지 않을 수 있습니다. 장소나 이동 시간을 모르는 상태에서 모든 일정을 확정하면 다시 계획을 세워야 하므로, 확정 가능한 것과 남겨 둘 것을 나눠 놓는 방법도 있습니다.",
  "계획을 먼저 세우려는 선호를 설명한 것이며, 성실함이나 실제 마감 준수 여부와는 별개입니다.",
  "결정과 일정을 미리 정리하고 진행하는 쪽을 선호"
 ],
 "P": [
  "새로운 정보에 맞춰 바꿀 여유",
  "입력하신 {type}에서 P는 새 정보가 들어올 때 계획을 바꿀 수 있도록 결정의 여지를 남겨 두는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했지만 아직 장소가 확정되지 않았다고 해봅시다. 이동 순서를 미리 확정하지 않으면 장소 공지에 맞춰 일정을 조정하기 쉽습니다. 다만 예매 마감처럼 기다리면 선택 자체가 사라지는 일은 먼저 정해야 합니다. 바꿀 수 있는 일정과 결정해야 할 시점을 나누는 것이 도움이 됩니다.",
  "일정을 정하는 방식에 관한 선호이며, 일을 미루거나 마감을 어긴다는 뜻은 아닙니다.",
  "정보와 선택의 여지를 열어 두며 상황에 맞춰 조정하는 쪽을 선호"
 ],
 "S": [
  "확인한 사실과 아직 모르는 사실",
  "직접 입력한 {type}의 S는 정보를 접할 때 구체적인 사실과 실제 경험을 먼저 살피는 선호입니다.",
  "가령 방문 안내문에 주소와 개장 시각은 적혀 있지만 휴무일 안내가 없다고 해봅시다. 적혀 있는 두 사항을 먼저 대조하고, 휴무일처럼 빠진 항목은 방문 전에 따로 알아볼 수 있습니다. 이전에 비슷한 장소가 문을 열었던 경험이 있어도 이번 장소의 휴무일이 같다는 자료가 되지는 않습니다.",
  "이 선호는 실제 기억력이나 정보 판단의 정확도를 측정한 결과가 아닙니다.",
  "구체적으로 확인한 사실과 이전 경험을 먼저 살피는 정보 선호"
 ],
 "N": [
  "연결해 읽은 자료와 실제 경로",
  "직접 입력한 {type}의 N은 정보를 읽을 때 자료 사이의 연결과 가능한 해석을 먼저 떠올리는 선호입니다.",
  "가령 처음 가는 장소의 안내문에 건물 이름과 버스 정류장 안내가 따로 적혀 있다고 해봅시다. 두 자료를 연결하면 몇 가지 이동 경로를 생각해 볼 수 있습니다. 그중 실제로 갈 수 있는 길을 고르려면 지도에 표시된 보행로와 현재 이용 가능한 출입구를 따로 알아봐야 합니다. 가능한 경로를 떠올리는 일과 그 경로가 실제로 열려 있는지를 알아보는 일은 다릅니다.",
  "입력한 선호는 실제 길 찾기 능력이나 정보 판단의 정확도를 측정한 결과가 아닙니다.",
  "자료 사이의 연결과 가능한 해석을 먼저 살피는 정보 선호"
 ],
 "T": [
  "두 제안서에 같은 필수 조건 적용",
  "직접 입력한 {type}의 T는 판단할 때 논리적 일관성과 같은 원칙을 먼저 살피는 선호입니다.",
  "가령 모임에서 서로 다른 두 사람의 제안서를 받아 결정해야 한다고 해봅시다. 제출된 사실 자료를 모은 뒤, 두 제안 모두에 적용할 필수 조건을 먼저 정합니다. 한 제안에만 예외를 허용하려면 그 예외를 다른 제안에도 적용할 수 있는지 따져 봅니다. 다만 자료가 부족하다면 같은 기준을 쓰더라도 어느 제안이 적합한지는 아직 알 수 없습니다.",
  "이 선호로 실제 판단의 우열이나 공감 능력, 지능을 판정하지 않습니다.",
  "논리적 일관성과 같은 기준의 적용을 먼저 살피는 판단 선호"
 ],
 "F": [
  "공지 방식이 독자에게 미칠 영향",
  "직접 입력한 {type}의 F는 판단할 때 중요하게 여기는 가치와 사람에게 미칠 영향을 먼저 살피는 선호입니다.",
  "가령 모임 공지를 종이와 화면 중 어느 방식으로 전달할지 고른다고 해봅시다. 공지를 받아야 할 사람이 화면의 작은 글씨를 읽기 어려운지, 종이 안내를 받기 어려운 참여자도 있는지 각 방식의 영향을 살펴볼 수 있습니다. 필요한 안내를 누구도 놓치지 않는 것이 중요한 가치라면, 그 영향에 따라 두 전달 방법을 비교하는 질문입니다.",
  "이 선호가 실제 친절함이나 공감 능력, 논리적 판단 능력을 증명하는 자료는 아닙니다.",
  "중요하게 여기는 가치와 사람에게 미치는 영향을 먼저 살피는 판단 선호"
 ]
};
const legacyMbtiSpecs={
 "energy": [
  0,
  "생각을 정리할 때 혼자 숙고할지 외부 상호작용을 거칠지",
  "의견을 나누기 전 혼자 정리할 시간과 대화할 기회 중 무엇을 먼저 둘 것인가",
  "말수·사회성·대인 능력과 실제 행동 빈도는 확인하지 않았다"
 ],
 "planning": [
  3,
  "일정과 결정을 일찍 닫을지 상황을 보며 선택의 여지를 유지할지",
  "남아 있는 정보를 기다릴 때 마감 시점을 미리 정할지 수정 여지를 남길 것인가",
  "성실함·미루는 습관·실행 성과나 마감 준수 여부는 측정하지 않았다"
 ],
 "information": [
  1,
  "정보를 접할 때 구체적인 사실을 우선할지 가능한 연결을 우선할지",
  "새 자료가 도착했을 때 무엇을 먼저 확인하고 어떤 정보를 보완할 것인가",
  "실제 판단 정확도·상상력·창의력·업무 능력은 측정하지 않았다"
 ],
 "judgment": [
  2,
  "선택할 때 일관된 기준을 우선할지 사람에게 미치는 영향을 우선할지",
  "두 제안에서 충족해야 할 조건과 사람에게 미칠 영향을 비교할 때 무엇을 먼저 확인할 것인가",
  "지능·공감 능력·실제 결단력이나 어느 판단이 더 옳은지는 측정하지 않았다"
 ]
};
const reviewedMbtiText={
 "I": [
  "입력하신 {type}에서 I는 다른 사람과 의견을 나누기 전에 혼자 생각을 정리하는 과정이 더 편안하다는 선호를 뜻합니다.",
  "친구들과 함께 읽은 책에 대해 이야기한다고 해봅시다. 모임 전에 인상 깊었던 부분과 궁금한 점을 짧게 적어 두면 대화를 시작하기가 한결 수월할 수 있습니다. 그렇다고 모든 답을 혼자 정해 갈 필요는 없습니다. 대화에서 생각이 달라지거나 새로운 질문이 생길 수도 있으니까요.",
  "어떤 방식이 더 편안한지에 관한 입력이며, 친구가 많거나 적다는 뜻은 아닙니다."
 ],
 "E": [
  "입력하신 {type}에서 E는 다른 사람과 이야기하거나 활동을 함께하면서 생각을 정리하는 쪽을 선호한다는 뜻입니다.",
  "친구들과 같은 책을 읽고 모인다고 해봅시다. 처음부터 의견을 완성해 가기보다 서로 인상 깊었던 부분을 이야기하는 중에 궁금한 점이나 다른 해석을 발견할 수 있습니다. 하지만 대화에서 떠오른 생각을 모두 결론으로 삼기보다 필요한 내용은 책을 다시 읽으며 확인할 수 있습니다.",
  "이 설명은 대화를 시작하는 방식의 차이를 다룹니다. 실제 말수나 사람을 사귀는 능력에 대한 평가는 아닙니다."
 ],
 "J": [
  "입력하신 {type}에서 J는 결정할 일을 미리 정리하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했는데 전시 장소는 아직 공지되지 않았다고 해봅시다. 예매 마감과 만날 시간을 먼저 정해 두면 당일 서두르지 않을 수 있습니다. 장소나 이동 시간을 모르는 상태에서 모든 일정을 확정하면 다시 계획을 세워야 하므로, 확정 가능한 것과 남겨 둘 것을 나눠 놓는 방법도 있습니다.",
  "계획을 먼저 세우려는 선호를 설명한 것이며, 성실함이나 실제 마감 준수 여부와는 별개입니다."
 ],
 "P": [
  "입력하신 {type}에서 P는 새 정보가 들어올 때 계획을 바꿀 수 있도록 결정의 여지를 남겨 두는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했지만 아직 장소가 확정되지 않았다고 해봅시다. 이동 순서를 미리 확정하지 않으면 장소 공지에 맞춰 일정을 조정하기 쉽습니다. 다만 예매 마감처럼 기다리면 선택 자체가 사라지는 일은 먼저 정해야 합니다. 바꿀 수 있는 일정과 결정해야 할 시점을 나누는 것이 도움이 됩니다.",
  "일정을 정하는 방식에 관한 선호이며, 일을 미루거나 마감을 어긴다는 뜻은 아닙니다."
 ],
 "S": [
  "입력하신 {type}에서 S는 새 정보를 접할 때 구체적인 사실과 직접 경험부터 살피는 쪽을 뜻합니다.",
  "어떤 장소의 안내문에 주소와 문 여는 시간은 나와 있는데 휴무일은 빠져 있다고 해봅시다. 적혀 있는 주소와 시간부터 확인하고, 휴무일은 방문 전에 따로 알아볼 수 있습니다. 전에 비슷한 장소가 문을 열었다고 해서 이번 장소도 같은 요일에 영업한다고 볼 수는 없습니다.",
  "이 설명만으로 실제 기억력이 얼마나 좋은지, 정보를 얼마나 정확하게 판단하는지는 알 수 없습니다."
 ],
 "N": [
  "입력하신 {type}에서 N은 새 정보를 읽을 때 서로 다른 자료가 어떻게 연결되는지, 어떤 해석이 가능한지부터 생각하는 쪽을 뜻합니다.",
  "처음 가는 장소의 안내문에 건물 이름과 버스 정류장 정보가 따로 나와 있다고 해봅시다. 두 정보를 연결해 보면 몇 가지 길을 떠올릴 수 있습니다. 하지만 실제로 그 길을 이용하려면 지도에서 걸어갈 수 있는 길이 있는지, 지금 열려 있는 출입구가 어디인지 따로 확인해야 합니다. 길을 떠올리는 것과 실제로 갈 수 있는지는 별개의 문제입니다.",
  "입력하신 유형만으로 실제로 길을 얼마나 잘 찾는지, 정보를 얼마나 정확하게 판단하는지는 알 수 없습니다."
 ],
 "T": [
  "입력하신 {type}에서 T는 판단할 때 앞뒤가 맞는지, 같은 원칙을 적용할 수 있는지부터 살피는 쪽을 뜻합니다.",
  "모임에서 두 사람의 제안서를 받아 하나를 고른다고 해봅시다. 제출된 자료를 살펴보고 두 제안이 모두 충족해야 할 조건을 먼저 정할 수 있습니다. 한쪽에만 예외를 두려면 다른 쪽에도 그 예외를 적용할 수 있는지 따져 봐야 합니다. 다만 자료가 충분하지 않다면 같은 기준을 적용해도 어느 제안이 더 적합한지는 아직 알 수 없습니다.",
  "이 유형만으로 다른 사람보다 판단을 더 잘하는지, 공감 능력이나 지능이 어느 정도인지는 알 수 없습니다."
 ],
 "F": [
  "입력하신 {type}에서 F는 결정을 내릴 때 중요하게 여기는 가치와 그 결정이 사람들에게 어떤 영향을 줄지부터 살피는 쪽을 뜻합니다.",
  "모임 공지를 종이로 할지 화면으로 보여 줄지 고른다고 해봅시다. 화면의 작은 글씨를 읽기 어려운 사람이 있을 수 있고, 반대로 종이 안내를 받기 어려운 사람도 있을 수 있습니다. 누구도 중요한 안내를 놓치지 않는 것이 중요하다면, 각각의 방식이 참여자에게 어떤 영향을 주는지 비교해 볼 수 있습니다.",
  "입력하신 유형만으로 실제로 얼마나 친절한지, 공감을 얼마나 잘하는지, 논리적으로 얼마나 잘 판단하는지는 알 수 없습니다."
 ]
};
function mbtiReaderProjections(section,report){
 const type=report?.meta?.mbti;
 if(typeof type!=='string'||!/^[EI][SN][TF][JP]$/.test(type)||
    section?.id!=='mbti_contradiction')return [];
 // Keep the original exact old header path. A new reader-first header is
 // accepted only with its shared exact ordinary source proof and receipt;
 // an arbitrary header/title match cannot activate MBTI projections.
 const oldHeader=section.title==='입력한 성격 유형과 출생 풀이'&&
    section.keyJudgment==='직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.';
 if(!oldHeader&&root.REPORT_NATIVE_MBTI_HEADER_VIEW?.verified(section,report)!==true)return [];
 const keys=['bodyTopics','bodyLabels','body','evidence'];
 const topics=section.bodyTopics,order=['agreement','difference','information','judgment','energy','planning'];
 if(!Array.isArray(topics)||!topics.length||
    keys.some(k=>!Array.isArray(section[k])||section[k].length!==topics.length||
       new Set(section[k]).size!==topics.length||Array.from(section[k]).some(v=>typeof v!=='string'||!v.trim()))||
    !topics.every((t,i)=>order.includes(t)&&(i===0||order.indexOf(t)>order.indexOf(topics[i-1])))||
    !section.evidence.every((v,i)=>v.startsWith(topics[i]+': ')))return [];
 const result=[];
 for(const topic of ['information','judgment','energy','planning']){
  const index=topics.indexOf(topic);
  if(index<0)continue;
  const [offset,question,before,boundary]=legacyMbtiSpecs[topic],code=type[offset];
  const [label,template,application,limit,meaning]=legacyMbtiRows[code];
  const interpretation=template.replace('{type}',type);
  const body=interpretation+' '+application+' '+limit;
  const condition='사용자가 입력한 MBTI '+type+'의 '+code+' 선호를 '+question+'라는 질문으로만 풀이한다. '+meaning+
    '를 선호한다는 입력의 뜻은 '+before+'의 한쪽 출발점일 뿐이다. '+boundary+
    '. 사주 계산이 이 선호를 증명하거나 반박한 것은 아니다.';
  const evidence=topic+': person.mbti / 해석: '+interpretation+' / 조건: '+condition+' / 한계: '+limit;
  if(section.bodyLabels[index]!==label||section.body[index]!==body||section.evidence[index]!==evidence)continue;
  result.push({index,label,text:reviewedMbtiText[code].map(t=>t.replace('{type}',type)).join('\n\n')});
 }
 return result;
}
// Only a verified presentation passes projected=true. All text is
// escaped before inserting visual line breaks; counts still reflect two topics.
function readerParagraphHtml(text,label,projected){
 return '<p>'+(projected?'<strong>'+esc(label)+'</strong><br><br>'+
  String(text).split('\n\n').map(esc).join('<br><br>'):esc(text))+'</p>';
}
// Display existing canonical topic labels only for a report whose delivered
// scope has actually been validated. Historical/unverified labels stay hidden.
// Projected reader text already includes a heading and must not duplicate it.
// Header subtitle is a display-only consequence of the exact ordinary
// source/receipt proof, never a generic rendering of raw archived titles.
// Exact source-reviewed career and annual headings from actual normal reports.
const reviewedNativeChapterSubtitles=[{"meta":{"chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"targetYear":2027,"mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":12,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":12,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"section":{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},"title":"새 방법을 제안하기 전에"},{"meta":{"chart":{"year":"癸卯","month":"乙丑","day":"癸亥","hour":"壬戌"},"targetYear":2027,"mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact","new_triad","root_contrast"],"deliveredTopicIds":["change","new_triad","root_contrast"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":6,"actualTopicCount":12,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":12,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"section":{"id":"career","title":"낯선 방법을 익혀 결과로 확인하기","keyJudgment":"새 방법의 원리를 이해했다면 실제로 원하는 결과가 나왔는지도 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["새로운 방법의 원리와 실제 결과"],"body":["전통 사주에서 이 조합은 낯선 방법의 원리를 이해하는 일이 완성품을 만드는 방법에 제한을 두는 관계로 봅니다. 사용법을 이해한 것과 실제로 일을 제대로 마친 것은 다릅니다.\n\n처음 쓰는 사진 편집 프로그램으로 행사 안내 사진을 만든다고 가정해 봅시다. 글자 크기와 사진 해상도 설정이 왜 필요한지 이해하더라도, 완성한 이미지가 휴대전화에서 글씨를 읽을 수 있는 상태인지 확인해야 합니다. 반대로 사진이 한 번 잘 나왔어도 어떤 설정 덕분이었는지 알아야 다음 작업에 같은 방법을 적용할 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.辛 (월지 辛 편인); natal.year.hidden.乙 (연지 乙 식신) / 해석: 낯선 방법을 이해하는 일과 그 방법으로 일을 제대로 마치는 일은 따로 확인해야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성된 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},"title":"낯선 방법을 익혀 결과로 확인하기"},{"meta":{"chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"targetYear":2027,"mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"section":{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},"title":"배운 방법과 완성한 결과"},{"meta":{"chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"targetYear":2027,"mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"section":{"id":"year_2027","title":"2027년 준비한 일을 마치는 조건","keyJudgment":"준비한 일을 실제 결과로 마치는 방법을 살펴봅니다.","mood":"reflective","bodyTopics":["change"],"bodyLabels":["준비를 끝내고 결과를 보여 주기"],"body":["2027년에는 전통 사주 풀이를 통해 배운 내용을 실제 결과로 완성하는 일에 주목할 수 있습니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n동네 축제에서 작은 전시를 준비한다고 가정해 봅시다. 작품을 만드는 방법을 알아도 전시 날짜까지 어떤 작품을 몇 점 걸어야 하는지 정하지 않았다면 완성된 결과를 보여 주기 어렵습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."],"evidence":["change: facts.annualTenGods / 해석: 2027년의 전통 분류 식신: 배운 것을 써서 결과물을 완성하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."]},"title":"2027년 준비한 일을 마치는 조건"},{"meta":{"chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"targetYear":2027,"mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"section":{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]},"title":"기존 방법을 바꿔 볼 때"},{"meta":{"chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"targetYear":2027,"mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"section":{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.year.hidden.戊 (연지 戊 정인); natal.month.hidden.壬 (월지 壬 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 달의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 월지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},"title":"새 방법을 제안하기 전에"},{"meta":{"chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"targetYear":2027,"mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"section":{"id":"year_2027","title":"2027년 뜻밖의 부탁을 맡는 조건","keyJudgment":"이미 맡은 일과 갑자기 추가된 부탁을 따로 생각해 봅니다.","mood":"reflective","bodyTopics":["change"],"bodyLabels":["갑자기 생긴 부탁을 맡을지"],"body":["전통 사주로 보는 2027년 풀이는 기존에 맡은 일과 뜻밖에 들어온 부탁을 구별하는 데 주목합니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n여행 출발 전날 친구가 다른 사람의 짐도 실어 달라고 부탁한다고 해 봅시다. 원래 맡은 짐과 추가 짐의 부피, 전달할 장소가 어떻게 다른지 살펴야 할 수 있습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."],"evidence":["change: facts.annualTenGods / 해석: 2027년의 전통 분류 편관: 예상하지 못한 요구나 책임에 대응하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."]},"title":"2027년 뜻밖의 부탁을 맡는 조건"},{"meta":{"chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"targetYear":2027,"mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"section":{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},"title":"새 방법을 제안하기 전에"},{"meta":{"chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"targetYear":2027,"mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"section":{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.\n\n기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.\n\n새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.\n\n이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]},"title":"기존 방법을 바꿔 볼 때"}];
function mbtiMoneyContextProjection(section,report,gate){
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1')return null;
 return root.REPORT_NATIVE_MBTI_MONEY_CONTEXT_VIEW?.project(section,report)||null;
}
function verifiedChapterSubtitle(section,report,gate){
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1')return '';
 if(section?.id==='mbti_contradiction'&&root.REPORT_NATIVE_MBTI_HEADER_VIEW?.verified(section,report)===true){
  const view=mbtiMoneyContextProjection(section,report,gate);
  return '<h3 class="report-chapter-subtitle">'+esc(view?.title||section.title)+'</h3>';
 }
 const meta=Object.fromEntries(['chart','targetYear','mbti','readerDecision','deliveryContract'].map(k=>[k,report.meta[k]])),fields=['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'];
 const matched=section&&reviewedNativeChapterSubtitles.find(r=>JSON.stringify(r.meta)===JSON.stringify(meta)&&JSON.stringify(report.sections?.map(s=>s.id))===JSON.stringify(r.ids)&&fields.every(k=>JSON.stringify(section[k])===JSON.stringify(r.section[k])));
 return matched?'<h3 class="report-chapter-subtitle report-reviewed-chapter-subtitle">'+esc(matched.title)+'</h3>':'';
}
// A conditional action-oriented recap is not a measured trait. Only
// these independently verified source-bound summaries qualify for a
// different reader label; all archive/unsupported rows keep old labels.
const reviewedConditionalRecaps=[{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":79,"achievement":60,"emotion":79,"planning":62,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","결과물","새 배치"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 결과","description":"작업 방법과 실제 완성품을 구별했습니다."},{"sectionId":"relationship","title":"공동 비용과 전할 말","description":"공동 물품의 비용과 맡은 일을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["앞선 수입 풀이에서는 결과물을 완성해도 다음 일을 계속하려면 반복되는 비용을 마련해야 한다는 관계를 살폈습니다. 실제로 그런 일을 하고 있다면 지금 남겨 둘 현금을 정할 때 다음 작업에 계속 들어갈 교통비나 소모품 비용도 따로 잡아 두는 편이 좋습니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"strengths":["일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다."],"watchouts":["함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요."],"routines":[],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"sourceSections":[{"id":"money","title":"매달 납입과 재료비","keyJudgment":"납입 뒤 현금과 상환 비용은 따로 살핍니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["한 번 번 돈으로 다음 일을 준비하기","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 결과물을 만들어 대가를 받는 일이 일을 계속할 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 한 번 돈을 벌었다고 끝나는 것이 아니라 다음 일을 시작할 때 필요한 비용까지 남는지 살필 필요가 있습니다.\n\n예를 들어 사진 촬영을 맡아 사진을 전달하고 돈을 받았다고 가정해 봅시다. 다음 의뢰의 교통비와 인화 비용을 빼면 실제로 사용할 수 있는 돈이 얼마나 남는지 달라집니다. 반대로 비용을 정확히 알아도 사진의 분량과 제출 날짜, 받을 돈이 정해지지 않으면 다음 일을 계속할 수 있을지 알 수 없습니다.\n\n사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","적금과 대출을 두고 고민하실 때는 매달 들어가는 돈과 필요할 때 한꺼번에 마련해야 할 돈을 나눠 보는 편이 좋습니다. 전통 사주에서는 이 두 가지 돈 관리 방식을 같은 종류의 다른 관점으로 읽습니다. 계산상 한쪽이 다른 쪽에 영향을 주는 관계는 아니며 어느 쪽이 낫다는 뜻도 아닙니다.\n\n적금을 유지하는 경우에는 매달 약정 금액을 넣고도 생활비와 비상금이 남는지, 적금 밖에서 따로 마련할 돈은 없는지 살펴볼 필요가 있습니다. 대출을 상환하는 경우에는 갚고 나서 매달 부담할 상환액이 어떻게 달라지는지, 상환에 쓸 돈을 마련한 뒤에도 생활에 필요한 현금이 남는지 살펴볼 필요가 있습니다. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 식신); natal.year.hidden.戊 (연지 戊 정재) / 해석: 한 번 판매해서 돈을 받았다고 끝나는 것이 아니라, 다음 일을 맡을 때 필요한 비용이 남는지도 살펴야 합니다. 전통 사주에서 태어난 해의 아랫글자에 담긴 한 글자는 완성한 결과물을 전달하는 일, 같은 곳의 다른 글자는 반복 비용과 필요한 자원을 꾸준히 관리하는 일을 뜻합니다. 앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 식신은 완성해서 전달할 결과물의 범위을 묻고, 연지 지장간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 끝내야 할 결과물과 마감 기준이 빠집니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다. 옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다. 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.year.hidden.戊 (연지 戊 정재); natal.hour.hidden.己 (시지 己 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},{"id":"relationship","title":"가까운 관계에서 살펴볼 조건","keyJudgment":"출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["전통 사주에서는 함께 쓰는 물건이나 비용을 꾸준히 관리하는 일이, 서로 정한 약속을 지키는 데 도움이 되는 관계로 풀이합니다.\n\n가까운 사람과 물건을 맡겨 둘 공간을 함께 쓰기로 했다면 매달 보관료를 어떻게 부담할지 먼저 정해 보세요. 그래야 함께 쓰기로 한 약속을 계속 지킬 여건이 생깁니다. 다만 비용을 나누기로 했다고 사용한 뒤 누가 정리할지까지 정해진 것은 아닙니다. 반대로 정리를 맡은 사람이 있더라도 반복되는 비용을 어떻게 나눌지는 별도로 이야기해야 합니다.\n\n이 이야기는 두 전통적 뜻을 쉽게 떠올리기 위한 가정입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","전하고 싶은 내용을 구체적으로 말하는 일과 대화 방식 자체를 바꿔 달라고 요청하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 성질의 표현으로 분류하지만, 한쪽이 다른 쪽을 돕거나 막는 관계는 계산되지 않았습니다.\n\n예를 들어 친구에게 다음에 만나서 여행 계획을 이야기하자고 했다면 그건 만나서 나눌 이야기를 전한 겁니다. 그런데 친구가 늘 내 답을 듣기 전에 날짜를 정했다면 이번에는 내 일정도 듣고 날짜를 잡아 달라고 부탁할 수 있습니다. 여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고, 일정부터 들어 달라는 말만 하면 무엇을 이야기하자는지 알 수 없습니다.\n\n이 사례만으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":80,"achievement":48,"emotion":69,"planning":83,"independence":53}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","반복 비용","외부 거래"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 변경","description":"장비의 이해와 개선 승인의 조건을 다르게 살폈습니다."},{"sectionId":"relationship","title":"물품과 약속","description":"공동 물품의 확보 및 반환 책임을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"strengths":["새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다."],"watchouts":["함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다."],"routines":[],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"sourceSections":[{"id":"money","title":"돈을 쓰기 전 확인할 두 조건","keyJudgment":"적금과 상환에서 남길 현금의 기준이 다릅니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["새로운 제안을 첫 거래로 이어 갈 조건","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 기존 방법을 바꾸려는 제안이 새로운 거래에 필요한 돈이나 물품을 마련하는 데 도움이 되는 관계로 읽습니다. 좋은 아이디어가 실제 거래로 이어지려면 필요한 자금과 물품도 제때 준비할 수 있어야 합니다.\n\n예를 들어 동네 모임에 판매할 답례품의 구성을 새롭게 바꾸자는 제안을 했다고 해 봅시다. 주문할 사람들이 새 구성을 좋아해도 포장재를 구할 곳과 첫 주문을 준비할 돈이 없으면 계획만 남습니다. 반대로 돈과 재료가 있어도 사람들이 새 구성을 받아들일지는 확인해야 합니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","적금과 대출을 두고 고민하실 때는 매달 들어가는 돈과 필요할 때 한꺼번에 마련해야 할 돈을 나눠 보는 편이 좋습니다. 전통 사주에서는 이 두 가지 돈 관리 방식을 같은 종류의 다른 관점으로 읽습니다. 계산상 한쪽이 다른 쪽에 영향을 주는 관계는 아니며 어느 쪽이 낫다는 뜻도 아닙니다.\n\n적금을 유지하는 경우에는 매달 약정 금액을 넣고도 생활비와 비상금이 남는지, 적금 밖에서 따로 마련할 돈은 없는지 살펴볼 필요가 있습니다. 대출을 상환하는 경우에는 갚고 나서 매달 부담할 상환액이 어떻게 달라지는지, 상환에 쓸 돈을 마련한 뒤에도 생활에 필요한 현금이 남는지 살펴볼 필요가 있습니다. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 상관); natal.year.hidden.戊 (연지 戊 편재) / 해석: 새 상품을 제안해도 필요한 돈과 물건을 제때 마련하지 못하면 실제 거래로 이어지기 어렵습니다. 전통 사주 풀이에서 태어난 해의 아랫글자에 담긴 한 글자는 기존 방식을 바꾸려는 제안을, 같은 곳의 다른 글자는 외부에서 필요한 자원인 돈과 물건을 마련하는 일을 뜻합니다. 첫 번째 관점이 두 번째를 뒷받침하는 관계로 읽습니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 상관은 기존 절차를 바꿀 때의 승인과 근거을 묻고, 연지 지장간의 편재은 외부에서 필요한 자원을 확보할 경로을 묻는다. 첫 번째만 검토하면 필요한 자원을 어디서 확보할지가 빠집니다. 반대로 두 번째만 검토하면 바뀐 방법을 승인할 기준이 남아 있습니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.hour.hidden.己 (시지 己 정재); natal.year.hidden.戊 (연지 戊 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},{"id":"relationship","title":"함께 쓰는 물건과 약속을 바꾸는 조건","keyJudgment":"물품을 마련하는 방법이 생겨도 반환 약속을 바꾸려면 다시 합의해야 합니다.","mood":"reflective","bodyTopics":["closeness"],"bodyLabels":["다른 물건을 구하는 일과 약속을 바꾸는 일"],"body":["가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다. 전통 사주에서는 새 방법을 제안하는 일이 필요한 물건을 마련하는 데 도움이 되고, 물건을 마련하는 일이 정한 약속을 지키는 데 도움이 되는 관계로 풉니다. 하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.\n\n예를 들어 두 사람이 함께 읽을 책을 빌리고 일요일까지 돌려주기로 했다고 해 봅시다. 한 사람이 다른 곳에서 같은 책을 구하자고 제안하면 책을 빌릴 방법이 하나 더 생깁니다. 새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.\n\n책을 빌리는 이야기는 가정한 사례입니다. 상대가 실제로 동의할지, 감정이나 관계가 어떻게 달라질지, 세 관계 중 어느 쪽의 영향이 더 큰지는 알 수 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 편재); natal.day.hidden.辛 (일지 辛 정관); natal.day.hidden.丁 (일지 丁 상관) / 해석: 가까운 사람과 이미 정한 약속이 있을 때 새 방법을 찾는 것과 상대의 동의를 얻는 것은 다른 일입니다. 전통 사주에서는 태어난 날의 세 안쪽 글자를 바깥에서 필요한 물건을 마련하는 일, 서로 지키기로 한 책임, 기존 방식을 바꾸자는 제안으로 읽습니다. 다른 방법을 제안하면 필요한 물건을 구하는 데 도움이 될 수 있고, 물건을 구하면 맡은 약속을 지키는 데 도움이 될 수 있습니다. 다만 새 제안이 이미 정한 약속과 부딪칠 수도 있다고 풀이합니다. / 조건: 일지 지장간 戊(편재) / 일지 지장간 辛(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 필요한 도움이나 물품을 외부에서 마련하는 경로를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. 세 번째 출생일 안쪽 丁(상관)은 戊를 돕는 방향과 辛을 제약하는 방향이 함께 계산된다. / 한계: 책 대여 이야기는 세 관계를 쉽게 떠올리기 위한 가상의 예입니다. 상대가 실제로 동의할지, 감정이나 관계에 어떤 변화가 있을지, 세 관계 중 어느 것이 더 강할지는 뜻하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":68,"achievement":48,"emotion":82,"planning":76,"independence":68}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"지금 하는 일과 새 기술을 배우는 방법을 구별해 읽은 사주 풀이입니다. 실제 직무와 학습 조건에 따라 선택은 달라질 수 있습니다.","keywords":["배움","자료 이해","비용"],"highlights":[{"sectionId":"career","title":"기존 일과 새 기술","description":"설명을 받을 길과 새 자료를 이해할 조건을 나누었습니다."},{"sectionId":"money","title":"재료와 비용","description":"새 재료에 드는 돈과 반복 비용을 구별했습니다."},{"sectionId":"relationship","title":"함께 쓰는 자료","description":"공동 자료의 매달 비용을 나누는 질문을 살폈습니다."}]},"finalJudgment":{"headline":"업무에 관한 두 선택의 판단 조건","body":["기존 일을 유지할 경우에는 받은 설명과 실제 작업 기록을 함께 보세요. 같은 실수가 반복된다면 어디에서 막혔는지 찾는 데 도움이 됩니다. 새로운 기술을 배울 경우에는 시범을 따라 하는 것만으로 끝내지 마세요. 처음 보는 연습 문제도 왜 그렇게 푸는지 설명해 보고, 가르치는 사람에게 이해가 맞는지 확인받을 기회가 있는지 알아보세요. 이 풀이만으로 어느 선택이 나을지는 알 수 없습니다. 지금 일을 하면서 새 기술을 배우는 방법도 있습니다."],"strengths":["받은 설명과 실제 작업 결과를 대조하면 배울 부분을 구체적으로 찾는 데 도움이 됩니다."],"watchouts":["시범을 따라 할 수 있다고 처음 접하는 예제까지 이해했다고 볼 수는 없습니다."],"routines":[],"closingQuestion":"실제로 어떤 업무를 하고 있고 어떤 기술을 새로 배우려는지, 배울 시간과 도움을 받을 수 있는지를 확인하면 두 선택을 더 구체적으로 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"sourceSections":[{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":84,"achievement":70,"emotion":65,"planning":70,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"처음 맡은 일과 새로 더해진 요구, 이해하기 어려운 내용을 구별해 읽은 사주 풀이입니다. 실제 스트레스 정도와 원인은 따로 살펴야 합니다.","keywords":["원래의 일","새 부탁","자료 이해"],"highlights":[{"sectionId":"stress","title":"휴식과 계속","description":"잠시 중단해 남긴 질문과 계속하며 답을 얻는 조건을 구별했습니다."},{"sectionId":"career","title":"배움과 변경","description":"익힌 기능과 변경 이후의 모습을 다르게 살폈습니다."},{"sectionId":"money","title":"구입비와 계속 드는 비용","description":"한 번 쓰는 돈과 반복 지출을 나누었습니다."}]},"finalJudgment":{"headline":"완성된 풀이에서 살펴볼 기준","body":["이번 풀이에서는 처음 맡은 책임과 뒤늦게 더해진 요구를 구별했습니다. 부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요. 무엇을 해야 할지 잘 몰라 부담스럽다면 아래 두 가지를 생각해 볼 수 있습니다. 잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요. 무리해서 결론을 내리기보다 나중에 다시 확인할 수 있는지도 생각해 보세요. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요. 받은 답을 원래 설명과 비교해도 이해되지 않는다면 그 부분을 남겨 두세요. 실제 건강 상태나 스트레스 원인을 알 수 없으므로 이 풀이만으로 쉬어야 할지 계속해야 할지 정할 수는 없습니다."],"strengths":["처음부터 맡기로 한 일과 새 부탁을 나누어 보면 무엇부터 확인할지 분명해질 수 있습니다."],"watchouts":["부담의 원인을 알지 못한 채 새로 들어온 모든 요구까지 맡기로 했다고 가정하지 않는 편이 좋습니다."],"routines":[],"closingQuestion":"부담이 늘어난 때의 상황과 지금 맡아야 할 일을 구별해 보면 어느 선택을 검토할지에 필요한 실제 조건을 더 알 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"sourceSections":[{"id":"stress","title":"기존 약속과 새 요청을 구별하는 기준","keyJudgment":"이미 맡은 책임과 새로 생긴 요구는 따로 살필 조건입니다.","mood":"reflective","bodyTopics":["trigger","response"],"bodyLabels":["기존 약속과 새 요청의 구별","설명을 받을 때와 스스로 이해할 때"],"body":["이미 하기로 한 일과 뒤늦게 받은 부탁은 별개입니다. 전통 사주에서는 정해진 역할을 지키는 뜻과 뜻밖의 요청에 대응하는 뜻을 같은 계열로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n예를 들어 가족과 저녁에 만나기로 했는데 지인이 같은 시간에 새 부탁을 했다고 해 볼까요. 가족과의 약속을 지키기로 했다는 사실이 지인의 부탁까지 들어주기로 했다는 뜻은 아닙니다. 새 부탁에 얼마나 시간이 드는지와 처음 약속한 일정을 따로 생각해 볼 수 있습니다. 만약 새 부탁을 맡기로 했다면 원래 약속은 어떻게 지킬지 다시 의논해야 할 수도 있습니다.\n\n이 사례는 가정이며 실제로 어떤 일을 맡았거나 어떤 감정을 느꼈는지는 알 수 없습니다.","처음 보는 내용을 이해하는 일과 필요한 설명을 다른 사람에게 듣는 일은 다릅니다. 전통 사주에서는 두 가지 뜻을 같은 계열의 다른 방식으로 읽으며, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n가령 낯선 안내문을 받았는데 잘 이해되지 않는 부분이 하나 남았다고 해 볼까요. 잠시 휴식을 취할 경우에는 이해하지 못한 부분을 적어 두고, 나중에 다시 살펴볼 수 있도록 결론을 미루는 방법이 있습니다. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고, 받은 답을 원래 설명과 비교해 무엇이 달라졌는지 살펴볼 수 있습니다.\n\n실제 스트레스의 정도나 건강 상태는 이 풀이로 알 수 없습니다. 쉬는 것과 계속하는 것 중 어느 쪽이 나은지도 정해 주는 내용은 아닙니다."],"evidence":["trigger: natal.year.stem (연간 丙 정관); natal.hour.hidden.丁 (시지 丁 편관) / 해석: 태어난 해의 겉글자는 이미 약속한 역할과 책임을 살피는 뜻이고, 시간의 안쪽 글자는 갑작스럽게 더해진 요구에 대응하는 뜻입니다. 두 글자는 전통 계산에서 같은 성질에 속하지만 뜻이 서로 같지는 않습니다. / 조건: 연간 천간 丙(정관)의 질문: 기존 약속과 맡은 책임 / 시지 지장간 丁(편관)의 질문: 예상하지 못한 새로운 요구 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 실제 부담이나 감정 반응은 이 계산으로 확인하지 않습니다.","response: natal.year.hidden.戊 (연지 戊 정인); natal.hour.hidden.己 (시지 己 편인) / 해석: 태어난 해의 안쪽 글자는 도움을 받아 필요한 내용을 익히는 뜻이고 시간의 안쪽 글자는 낯선 설명을 스스로 이해하는 뜻입니다. / 조건: 연지 지장간 戊(정인)의 질문: 도움을 받아 검토할 설명 / 시지 지장간 己(편인)의 질문: 낯선 내용의 뜻을 다시 이해하는 과정 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 두 글자가 같은 계열이라는 계산이지만 실제로 스트레스가 줄거나 어떤 선택이 더 좋은지는 확인하지 않았습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":68,"achievement":48,"emotion":82,"planning":76,"independence":68}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"지금 하는 일과 새 기술을 배우는 방법을 구별해 읽은 사주 풀이입니다. 실제 직무와 학습 조건에 따라 선택은 달라질 수 있습니다.","keywords":["배움","자료 이해","비용"],"highlights":[{"sectionId":"career","title":"기존 일과 새 기술","description":"설명을 받을 길과 새 자료를 이해할 조건을 나누었습니다."},{"sectionId":"money","title":"재료와 비용","description":"새 재료에 드는 돈과 반복 비용을 구별했습니다."},{"sectionId":"relationship","title":"함께 쓰는 자료","description":"공동 자료의 매달 비용을 나누는 질문을 살폈습니다."}]},"finalJudgment":{"headline":"업무에 관한 두 선택의 판단 조건","body":["기존 일을 유지할 경우에는 받은 설명과 실제 작업 기록을 함께 보세요. 같은 실수가 반복된다면 어디에서 막혔는지 찾는 데 도움이 됩니다. 새로운 기술을 배울 경우에는 시범을 따라 하는 것만으로 끝내지 마세요. 처음 보는 연습 문제도 왜 그렇게 푸는지 설명해 보고, 가르치는 사람에게 이해가 맞는지 확인받을 기회가 있는지 알아보세요. 이 풀이만으로 어느 선택이 나을지는 알 수 없습니다. 지금 일을 하면서 새 기술을 배우는 방법도 있습니다."],"strengths":["받은 설명과 실제 작업 결과를 대조하면 배울 부분을 구체적으로 찾는 데 도움이 됩니다."],"watchouts":["시범을 따라 할 수 있다고 처음 접하는 예제까지 이해했다고 볼 수는 없습니다."],"routines":[],"closingQuestion":"실제로 어떤 업무를 하고 있고 어떤 기술을 새로 배우려는지, 배울 시간과 도움을 받을 수 있는지를 확인하면 두 선택을 더 구체적으로 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"sourceSections":[{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.\n\n기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.\n\n새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.\n\n이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":84,"achievement":70,"emotion":65,"planning":70,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"처음 맡은 일과 새로 더해진 요구, 이해하기 어려운 내용을 구별해 읽은 사주 풀이입니다. 실제 스트레스 정도와 원인은 따로 살펴야 합니다.","keywords":["원래의 일","새 부탁","자료 이해"],"highlights":[{"sectionId":"stress","title":"휴식과 계속","description":"잠시 중단해 남긴 질문과 계속하며 답을 얻는 조건을 구별했습니다."},{"sectionId":"career","title":"배움과 변경","description":"익힌 기능과 변경 이후의 모습을 다르게 살폈습니다."},{"sectionId":"money","title":"구입비와 계속 드는 비용","description":"한 번 쓰는 돈과 반복 지출을 나누었습니다."}]},"finalJudgment":{"headline":"완성된 풀이에서 살펴볼 기준","body":["이번 풀이에서는 처음 맡은 책임과 뒤늦게 더해진 요구를 구별했습니다. 부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요. 무엇을 해야 할지 잘 몰라 부담스럽다면 아래 두 가지를 생각해 볼 수 있습니다. 잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요. 무리해서 결론을 내리기보다 나중에 다시 확인할 수 있는지도 생각해 보세요. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요. 받은 답을 원래 설명과 비교해도 이해되지 않는다면 그 부분을 남겨 두세요. 실제 건강 상태나 스트레스 원인을 알 수 없으므로 이 풀이만으로 쉬어야 할지 계속해야 할지 정할 수는 없습니다."],"strengths":["처음부터 맡기로 한 일과 새 부탁을 나누어 보면 무엇부터 확인할지 분명해질 수 있습니다."],"watchouts":["부담의 원인을 알지 못한 채 새로 들어온 모든 요구까지 맡기로 했다고 가정하지 않는 편이 좋습니다."],"routines":[],"closingQuestion":"부담이 늘기 시작한 때에 무슨 일이 있었는지, 지금 맡고 있는 일은 무엇인지부터 나눠 생각해 보세요. 쉬는 것과 계속하는 것 중 어느 쪽을 검토할지 판단할 때 도움이 될 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"sourceSections":[{"id":"stress","title":"이미 맡은 일과 뒤늦은 부탁","keyJudgment":"이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다.","mood":"reflective","bodyTopics":["trigger","response"],"bodyLabels":["기존 약속과 새 요청의 구별","설명을 받을 때와 스스로 이해할 때"],"body":["이미 하기로 한 일과 뒤늦게 받은 부탁은 별개입니다. 전통 사주에서는 정해진 역할을 지키는 뜻과 뜻밖의 요청에 대응하는 뜻을 같은 계열로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n예를 들어 가족과 저녁에 만나기로 했는데 지인이 같은 시간에 새 부탁을 했다고 해 볼까요. 가족과의 약속을 지키기로 했다는 사실이 지인의 부탁까지 들어주기로 했다는 뜻은 아닙니다. 새 부탁에 얼마나 시간이 드는지와 처음 약속한 일정을 따로 생각해 볼 수 있습니다. 만약 새 부탁을 맡기로 했다면 원래 약속은 어떻게 지킬지 다시 의논해야 할 수도 있습니다.\n\n이 사례는 가정이며 실제로 어떤 일을 맡았거나 어떤 감정을 느꼈는지는 알 수 없습니다.","처음 보는 내용을 이해하는 일과 필요한 설명을 다른 사람에게 듣는 일은 다릅니다. 전통 사주에서는 두 가지 뜻을 같은 계열의 다른 방식으로 읽으며, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n가령 낯선 안내문을 받았는데 잘 이해되지 않는 부분이 하나 남았다고 해 볼까요. 잠시 휴식을 취할 경우에는 이해하지 못한 부분을 적어 두고, 나중에 다시 살펴볼 수 있도록 결론을 미루는 방법이 있습니다. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고, 받은 답을 원래 설명과 비교해 무엇이 달라졌는지 살펴볼 수 있습니다.\n\n실제 스트레스의 정도나 건강 상태는 이 풀이로 알 수 없습니다. 쉬는 것과 계속하는 것 중 어느 쪽이 나은지도 정해 주는 내용은 아닙니다."],"evidence":["trigger: natal.year.stem (연간 丙 정관); natal.hour.hidden.丁 (시지 丁 편관) / 해석: 태어난 해의 겉글자는 이미 약속한 역할과 책임을 살피는 뜻이고, 시간의 안쪽 글자는 갑작스럽게 더해진 요구에 대응하는 뜻입니다. 두 글자는 전통 계산에서 같은 성질에 속하지만 뜻이 서로 같지는 않습니다. / 조건: 연간 천간 丙(정관)의 질문: 기존 약속과 맡은 책임 / 시지 지장간 丁(편관)의 질문: 예상하지 못한 새로운 요구 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 실제 부담이나 감정 반응은 이 계산으로 확인하지 않습니다.","response: natal.year.hidden.戊 (연지 戊 정인); natal.hour.hidden.己 (시지 己 편인) / 해석: 태어난 해의 안쪽 글자는 도움을 받아 필요한 내용을 익히는 뜻이고 시간의 안쪽 글자는 낯선 설명을 스스로 이해하는 뜻입니다. / 조건: 연지 지장간 戊(정인)의 질문: 도움을 받아 검토할 설명 / 시지 지장간 己(편인)의 질문: 낯선 내용의 뜻을 다시 이해하는 과정 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 두 글자가 같은 계열이라는 계산이지만 실제로 스트레스가 줄거나 어떤 선택이 더 좋은지는 확인하지 않았습니다."]}]}];
function verifiedConditionalRecapLabels(report,gate){
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1')return null;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),fields=['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'];
 if(!Array.isArray(report.sections))return null;
 const matched=reviewedConditionalRecaps.find(r=>same(report.meta,r.meta)&&same(report.cover,r.cover)&&
  same(report.finalJudgment,r.finalJudgment)&&same(report.sections.map(s=>s.id),r.ids)&&
  r.sourceSections.every(s=>{const x=report.sections.find(z=>z.id===s.id);return x&&fields.every(k=>same(x[k],s[k]));}));
 return matched?{strengths:'살려 볼 점',watchouts:'주의할 점',note:'실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.'}:null;
}
function verifiedTopicHeadingHtml(section,index,report,gate){
 const contract=report?.meta?.deliveryContract;
 if(gate?.pass!==true||gate.structuralPass!==true||
    gate.scopeVerification!=='verified-delivery-contract'||
    contract?.kind!=='verified-adaptive-delivery-v1'||
    !Array.isArray(section?.bodyLabels)||!Array.isArray(section.bodyTopics)||
    section.bodyLabels.length!==section.body.length||
    section.bodyTopics.length!==section.body.length)return '';
 const label=section.bodyLabels[index];
 return typeof label==='string'&&label.trim()?
  '<h3 class="report-topic-heading">'+esc(label)+'</h3>':'';
}
// Counts classify overlapping sources, not an independently valuable remainder.
const valueLabels=[
 ['knownPublicSourceOverlap','무료 풀이와 근거 일부가 겹치는 항목',['saju_core.strength','year_2027.change','money.earning','career.workstyle']],
 ['selfReportedOnly','입력하신 MBTI 선호만 설명한 항목',['mbti_contradiction.information','mbti_contradiction.judgment','mbti_contradiction.energy','mbti_contradiction.planning']],
 ['frameworkComparison','사주와 입력하신 MBTI를 비교한 항목',['mbti_contradiction.agreement','mbti_contradiction.difference']],
 ['annualRoleAlreadyNatal','출생 풀이에 나온 역할을 2027년에도 적용한 항목',['year_2027.change','year_2027_money.change','year_2027_career.change']],
 ['annualPairAlreadyNatal','출생 풀이에 나온 관계를 2027년에도 적용한 항목',['year_2027.impact','year_2027_relationship.change']]
];
const valueFallback='무료 풀이와 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.';
const repeatLabel='다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목';
const repeatTargets=['year_2027_money.change','year_2027_career.change'];
function valueDisclosureText(value,scope,topicCount,allowedIds){
 const fallback=scope==='candidate'?'기본 풀이 초안과 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.':valueFallback,v2=value?.kind==='report-value-disclosure-v2'&&scope==='delivered';
 if((!v2&&value?.kind!=='report-value-disclosure-v1')||value.scope!==scope||
    value.topicCount!==topicCount||!Number.isInteger(topicCount)||topicCount<0||
    value.independentPaidValueApproved!==false||!(allowedIds instanceof Set)||
    allowedIds.size!==topicCount)return fallback;
 const labels=v2?[...valueLabels,['sameNatalPairAlreadyDelivered',repeatLabel,repeatTargets]]:valueLabels;
 const keys=['kind','scope','topicCount','independentPaidValueApproved',
  ...labels.flatMap(([key])=>[key+'TopicIds',key+'TopicCount'])];
 if(v2)keys.push('sameNatalPairPriorTopics');
 if(Object.keys(value).length!==keys.length||keys.some(key=>!Object.hasOwn(value,key))||
    (root.REPORT_VALIDATOR?.validateValueDisclosure&&
     !root.REPORT_VALIDATOR.validateValueDisclosure(value,scope,[...allowedIds])))return fallback;
 const lines=[];
 for(const [key,label,eligible] of labels){
  const ids=value[key+'TopicIds'],count=value[key+'TopicCount'];
  if(!Array.isArray(ids)||!Number.isInteger(count)||count!==ids.length||
     new Set(ids).size!==ids.length||ids.some(id=>!allowedIds.has(id)||!eligible.includes(id)))return fallback;
  if(count)lines.push((scope==='candidate'&&key==='knownPublicSourceOverlap'?'기본 풀이 초안과 근거 일부가 겹치는 항목':label)+' '+count+'개');
 }
 if(v2){
  const map=value.sameNatalPairPriorTopics,ids=value.sameNatalPairAlreadyDeliveredTopicIds,ordered=[...allowedIds];
  if(!map||typeof map!=='object'||Array.isArray(map)||Object.keys(map).length!==ids.length||
    !ids.every(id=>Object.hasOwn(map,id)&&value.annualRoleAlreadyNatalTopicIds.includes(id)&&
     Array.isArray(map[id])&&map[id].length&&new Set(map[id]).size===map[id].length&&
     map[id].every(prior=>typeof prior==='string'&&!prior.startsWith('year_2027.')&&!prior.startsWith('year_2027_')&&
      allowedIds.has(prior)&&ordered.indexOf(prior)<ordered.indexOf(id))))return fallback;
 }
 return (lines.length?lines.join(' · ')+'. ':'')+
  '한 항목이 여러 분류에 들어갈 수 있으므로 숫자를 합치면 실제 항목 수와 다를 수 있습니다. 이 숫자는 별도의 유료 해석 가치나 검수 승인이 확인되었다는 뜻이 아닙니다.';
}
const named=Object.freeze({
 saju_core:'사주 기본',mbti_contradiction:'사주와 MBTI',
 decision:'선택과 결정',money:'돈',career:'일',
 relationship:'관계',stress:'압박과 대처',
 integrated_judgment:'종합 풀이',year_2027:'2027년 풀이',
 year_2027_money:'2027년 금전',year_2027_career:'2027년 직업',
 year_2027_relationship:'2027년 관계'
});
// Per-paragraph note uses only validated delivered catalog IDs. No internal
// source paths or arbitrary text are rendered; historical v1 receipts omit it.
function annualRepeatNote(report,sectionId,topic){
 const value=report?.meta?.deliveryContract?.valueDisclosure;
 if(value?.kind!=='report-value-disclosure-v2')return '';
 const ids=array(report?.sections).flatMap(s=>array(s?.bodyTopics).map(t=>s.id+'.'+t));
 const target=sectionId+'.'+topic;
 if(valueDisclosureText(value,'delivered',ids.length,new Set(ids))===valueFallback||
  !value.sameNatalPairAlreadyDeliveredTopicIds.includes(target))return '';
 const chapters=[...new Set(value.sameNatalPairPriorTopics[target].map(id=>named[id.split('.')[0]]))].filter(Boolean);
 return (chapters.length?chapters.join('·')+' 풀이에서 다룬':'앞의 풀이에서 다룬')+
  ' 두 전통 분류를 2027년 위치에 다시 적용한 내용입니다. 새로운 분류가 두 개 늘어난 것은 아닙니다.';
}
const style=[
 ':root{color-scheme:light;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif;color:#1b2735;background:#edf2f7}',
 '*{box-sizing:border-box}body{margin:0}main{max-width:860px;margin:20px auto;background:white;padding:48px 52px;box-shadow:0 12px 40px #23364a14}',
 'h1{font-size:30px;line-height:1.35;margin:10px 0}h2{font-size:23px;line-height:1.4;margin:0 0 12px}h3{font-size:17px;margin:26px 0 8px}',
 'p,li{font-size:15px;line-height:1.9;overflow-wrap:anywhere}p{margin:9px 0}small,.subtle{font-size:12px;color:#5e6d7e}',
 'header{padding-bottom:30px;border-bottom:2px solid #213e62}header .eyebrow{font-size:13px;font-weight:700;color:#315e94}',
 '.scope{font-size:13px;background:#f2f6fc;padding:12px 15px;border-radius:9px;margin-top:20px}',
 'nav{background:#f6f9fc;padding:20px 24px;border-radius:14px;margin:26px 0}nav ol{margin:12px 0 0;padding-left:24px;columns:2}',
 'a{color:#234d89;text-decoration:none}a:hover{text-decoration:underline}',
 'article{border-top:1px solid #dce5ef;padding:29px 0;break-inside:avoid-page}',
 '.chapter-label{font-size:12px;color:#446a92;font-weight:700;margin-bottom:8px}',
 '.judgment{font-weight:650;background:#f1f5fb;border-left:4px solid #5078aa;padding:12px 15px;border-radius:2px 8px 8px 2px}',
 '.topic{margin:20px 0;break-inside:avoid-page}.topic h3{margin-top:18px}.topic p{white-space:pre-wrap}',
 '.free-month-recap{border-left:3px solid #bdc7d4;background:#f6f8fb;padding:10px 15px;margin-top:24px}.free-month-recap .recap-notice{font-size:13px;color:#526477;font-weight:650}',
 'ul{padding-left:24px}.reader-question{background:#fffaed;padding:12px 14px;border-radius:10px}',
 ' .choice-shortcut{background:#f0f5fc;padding:18px 20px;border-radius:12px;border:1px solid #d7e3f1;margin:22px 0}.choice-shortcut p{margin:5px 0 10px;font-size:13px}.choice-shortcut-links a{display:inline-block;margin:5px 10px 5px 0;padding:7px 12px;border-radius:8px;background:white;border:1px solid #b6cbe8;font-size:13px;font-weight:650}',
 '.final{background:#fafbfd;margin-top:24px;padding:26px 28px;border-radius:14px;border:1px solid #e4eaf0}',
 '.keywords{margin-top:18px;color:#425e80}.keywords span{display:inline-block;padding:5px 10px;background:#edf4fd;border-radius:24px;margin:4px}',
 '.chart{border-collapse:collapse;margin-top:22px;width:100%}.chart th,.chart td{padding:8px;border:1px solid #dce5ef;text-align:left;font-size:13px}',
 'footer{border-top:1px solid #dce5ef;padding-top:20px;margin-top:32px;color:#607083;font-size:12px;line-height:1.8}',
 '@media(max-width:680px){main{padding:24px 20px;margin:0;box-shadow:none}nav ol{columns:1}h1{font-size:25px}h2{font-size:21px}}',
 '@media print{@page{size:A4;margin:18mm}body{background:#fff}main{margin:0;max-width:none;padding:0;box-shadow:none}nav{break-inside:avoid}article{break-before:auto}a{color:inherit}}'
].join('');
function build(report){
 const raw=array(report?.sections);
 if(!raw.length)throw Error('READABLE_EXPORT_NO_COMPLETED_CHAPTERS');
 const headingGate=report?.meta?.deliveryContract&&root.REPORT_VALIDATOR?.validate?
  root.REPORT_VALIDATOR.validate(report):null;
 const sections=raw.map((s,i)=>{
  if(!s||typeof s.id!=='string'||!Object.hasOwn(named,s.id)||
     !Array.isArray(s.body)||!s.body.length||
     s.body.some(t=>typeof t!=='string'||!t.trim()))
   throw Error('READABLE_EXPORT_INVALID_COMPLETED_CHAPTER:'+(i+1));
  const projected=coreReaderProjection(s,report);
  return {...projected,position:i+1,readerProjected:projected!==s,chapterSubtitle:verifiedChapterSubtitle(s,report,headingGate),mbtiMoneyContext:mbtiMoneyContextProjection(s,report,headingGate),annualProjection:annualDayReaderProjection(s,report),mbtiProjections:mbtiReaderProjections(s,report)};
 });
 if(new Set(sections.map(s=>s.id)).size!==sections.length)
  throw Error('READABLE_EXPORT_DUPLICATE_CHAPTER');
 const accurate=sections.every(s=>
  Array.isArray(s.bodyTopics)&&s.bodyTopics.length===s.body.length&&
  s.bodyTopics.every(t=>typeof t==='string'&&t.length>0)&&
  new Set(s.bodyTopics).size===s.bodyTopics.length);
 const actualTopics=accurate?sections.reduce((n,s)=>n+s.body.length,0):null;
 const freeTopicCount=accurate?sections.reduce((n,s)=>n+s.bodyTopics.filter((_,i)=>freeMonthRecap(s,i)).length,0):null;
 const disclosure=actualTopics===null?'':valueDisclosureText(report?.meta?.deliveryContract?.valueDisclosure,
  'delivered',actualTopics,new Set(sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t))));
 const buyerChoice=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered(report)||null;
 const choiceShortcuts=buyerChoice?
  '<aside class="choice-shortcut" aria-label="고민과 관련된 실제 풀이"><strong>내 고민과 관련된 풀이</strong><p>아래에서 고민과 관련된 풀이를 바로 읽을 수 있습니다.</p><div class="choice-shortcut-links">'+
  (buyerChoice.coreAnswer?'<a href="#part-'+(buyerChoice.coreAnswer.chapterIndex+1)+'-topic-'+(buyerChoice.coreAnswer.topicIndex+1)+'">태어난 시간으로 더 살펴본 선택</a>':'')+
  (buyerChoice.decisionIndex!==null?'<a href="#part-'+(buyerChoice.decisionIndex+1)+'">선택·결정 풀이</a>':'')+
  (buyerChoice.related?'<a href="#part-'+(buyerChoice.related.chapterIndex+1)+'-topic-'+(buyerChoice.related.topicIndex+1)+'">고민에 대한 자세한 풀이</a>':'')+
  '</div><small>직접 적어 주신 고민입니다. 사주만으로 고민의 정답을 정할 수는 없습니다.</small></aside>':'';

 const name=String(report?.meta?.name||'독자').trim();
 const mbti=String(report?.meta?.mbti||'모름').trim()||'모름';
 const hasMbti=mbti!=='모름';
 const title=hasMbti?'사주 × MBTI 보고서':'사주 보고서';
 // Match the actual live-reader labels for a Saju-only report. Never
 // imply that MBTI preferences were analyzed when the user entered 모름.
 const chapterLabel=id=>!hasMbti&&id==='mbti_contradiction'?
  '성격 풀이의 다른 관점':!hasMbti&&id==='integrated_judgment'?
  '사주 종합':named[id];
 const cover=report?.cover||{};
 const keys=array(cover.keywords).filter(v=>typeof v==='string'&&v.trim()).slice(0,8);
 const nameText=name?esc(name):'독자';
 const summary=esc(sections.length+'개 장'+(actualTopics===null?'':
  ' · 세부 풀이 '+actualTopics+'개'+
  (freeTopicCount?' · 그중 출생월 복습 '+freeTopicCount+'개':'')));
 const chart=report?.meta?.chart||{};
 // Keep the original calculated characters in the stored report/JSON.
 // The reading-only table spells the exact two characters in Korean,
 // followed by their traditional symbols; it makes no new interpretation.
 const stems={甲:['갑','큰 나무'],乙:['을','풀과 덩굴'],丙:['병','큰 불'],丁:['정','작은 불'],戊:['무','큰 흙'],己:['기','부드러운 흙'],庚:['경','단단한 쇠'],辛:['신','정제된 쇠'],壬:['임','큰 물'],癸:['계','작은 물']};
 const branches={子:['자','쥐'],丑:['축','소'],寅:['인','호랑이'],卯:['묘','토끼'],辰:['진','용'],巳:['사','뱀'],午:['오','말'],未:['미','양'],申:['신','원숭이'],酉:['유','닭'],戌:['술','개'],亥:['해','돼지']};
 const readablePair=value=>{
  const letters=[...value];
  const a=stems[letters[0]],b=branches[letters[1]];
  return letters.length===2&&a&&b?
   a[0]+b[0]+' · '+a[1]+' / '+b[1]:'계산 정보를 읽을 수 없음';
 };
 const chartRows=[['태어난 해',chart.year],['태어난 달',chart.month],['태어난 날',chart.day],['태어난 시간',chart.hour]]
  .filter(row=>typeof row[1]==='string'&&row[1].trim());
 const hourUnknown=!chartRows.some(row=>row[0]==='태어난 시간');
 const table=chartRows.length?
  '<table class="chart"><caption class="subtle">'+
  (hourUnknown?'출생정보에서 계산된 자리와 시간 미상 안내':'출생정보에서 계산된 네 자리')+
  '</caption><tbody>'+
  chartRows.map(([key,v])=>'<tr><th scope="row">'+esc(key)+'</th><td>'+esc(readablePair(v))+'</td></tr>').join('')+
  (hourUnknown?'<tr><th scope="row">태어난 시간</th><td>시간 모름 — 출생시간을 입력하지 않아 계산하지 않음</td></tr>':'')+
  '</tbody></table>':'';
 const body=sections.map(s=>{
  const judgment=String(s.mbtiMoneyContext?.keyJudgment||s.keyJudgment||'').trim();
  const questionOwner=s.id==='decision'||
   (buyerChoice?.decisionChapterId===null&&
    (buyerChoice?.related?.chapterId===s.id||
     (!buyerChoice?.related&&s.id==='saju_core'&&
      buyerChoice?.coreAnswer?.chapterId==='saju_core')));
  const customerQuestion=questionOwner&&typeof report?.meta?.readerDecision==='string'&&
   report.meta.readerDecision.trim()?
   '<div class="reader-question"><strong>내가 직접 적은 고민</strong><p>'+
   esc(report.meta.readerDecision.trim())+'</p><small>직접 적어 주신 고민입니다. 사주로 알아낸 내용은 아닙니다.</small></div>':'';
  const paragraphs=s.body.map((text,i)=>{
   const recap=freeMonthRecap(s,i),repeat=annualRepeatNote(report,s.id,s.bodyTopics?.[i]);
   const projection=s.annualProjection?.index===i?s.annualProjection:s.mbtiMoneyContext?.projection?.index===i?s.mbtiMoneyContext.projection:s.mbtiProjections.find(p=>p.index===i);
   return '<section class="topic'+(recap?' free-month-recap':'')+'" id="part-'+s.position+'-topic-'+(i+1)+'">'+
    (recap?'<div class="recap-notice">기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음</div>':'')+
    (repeat?'<small class="annual-repeat-note">'+esc(repeat)+'</small>':'')+
    (s.readerProjected||projection?'':verifiedTopicHeadingHtml(s,i,report,headingGate))+
    readerParagraphHtml(projection?projection.text:text,projection?projection.label:s.bodyLabels?.[i],s.readerProjected||!!projection)+'</section>';
  }).join('');
  return '<article id="part-'+s.position+'"><h2>'+esc(chapterLabel(s.id))+'</h2>'+
   (s.readerProjected?'<h3>'+esc(s.title)+'</h3>':s.chapterSubtitle)+
   (judgment?'<p>'+esc(judgment)+'</p>':'')+
   customerQuestion+paragraphs+'</article>';
 }).join('');
 const final=report?.finalJudgment,recapLabels=verifiedConditionalRecapLabels(report,headingGate);
 const finalContent=final&&typeof final==='object'?(
  '<section class="final" id="final"><h2>총평</h2>'+
  (final.headline?'<p>'+esc(final.headline)+'</p>':'')+
  array(final.body).filter(t=>typeof t==='string'&&t.trim())
   .map(t=>'<p>'+esc(t)+'</p>').join('')+
  (recapLabels?'<p class="conditional-recap-note">'+esc(recapLabels.note)+'</p>':'')+
  (array(final.strengths).length?'<p><strong>'+esc(recapLabels?.strengths||'강점')+'</strong></p><ul>'+
   array(final.strengths).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+
  (array(final.watchouts).length?'<p><strong>'+esc(recapLabels?.watchouts||'주의점')+'</strong></p><ul>'+
   array(final.watchouts).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+
  (array(final.routines).length?'<p><strong>실천 방법</strong></p><ol>'+
   array(final.routines).map(r=>'<li><strong>'+esc(r.trigger)+'</strong> — '+
    esc(r.action)+' <span class="subtle">'+esc(r.reason)+'</span></li>').join('')+'</ol>':'')+
  (final.closingQuestion?'<p>'+esc(final.closingQuestion)+'</p>':'')+
  '</section>'):'';
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;">'+
  '<title>'+esc(title)+'</title><style>'+style+'</style></head><body><main>'+
  '<header><div class="eyebrow">'+(hasMbti?'사주 × MBTI':'사주')+' · 개인 보관용</div>'+
  '<h1>'+nameText+'님의 '+esc(title)+'</h1>'+
  '<p class="subtle">완성된 보고서를 읽고 인쇄할 수 있도록 저장한 문서입니다. 인터넷 연결이 필요하지 않습니다.'+
  (mbti==='모름'?'':' · 직접 입력한 MBTI: '+esc(mbti))+'</p>'+
  (cover.headline?'<h2>'+esc(cover.headline)+'</h2>':'')+
  (cover.description?'<p>'+esc(cover.description)+'</p>':'')+
  '<div class="scope">실제로 작성된 내용: '+summary+'</div>'+
  (actualTopics===null?'':'<p class="subtle">위 숫자는 전체 풀이 항목 수입니다. 무료 풀이와 일부 내용이 겹치므로 모두 새로운 유료 해석이라는 뜻은 아닙니다.</p>')+
  (disclosure?'<p class="subtle report-value-disclosure">'+esc(disclosure)+'</p>':'')+
  (keys.length?'<div class="keywords">'+keys.map(k=>'<span>#'+esc(k.replace(/^#+/,''))+'</span>').join('')+'</div>':'')+
  table+'</header>'+choiceShortcuts+
  '<nav aria-label="실제 작성된 장 목록"><strong>내 보고서 목차</strong><ol>'+
  sections.map(s=>'<li><a href="#part-'+s.position+'">'+esc(chapterLabel(s.id))+'</a> <small>('+
   s.body.length+'개 작성'+
   (s.body.some((_,i)=>freeMonthRecap(s,i))?' · 출생월 복습 1개':'')+')</small></li>').join('')+
  (finalContent?'<li><a href="#final">총평</a></li>':'')+
  '</ol></nav>'+body+finalContent+
  '<footer>이 파일에는 개인의 이름, 사주 해석 및 직접 입력한 고민이 포함될 수 있습니다. 외부에 공유하기 전에 내용을 확인하세요. '+
  '사주와 MBTI의 해석은 개인의 실제 성격·능력이나 미래 사건을 객관적으로 확인한 결과가 아닙니다. '+
  '이 파일은 실제 작성된 문단만 담으며, 생략된 장이나 문단을 채워 넣지 않습니다.</footer>'+
  '</main></body></html>';
}
function save(report){
 const documentText=build(report);
 const blob=new Blob([documentText],{type:'text/html;charset=utf-8'});
 const url=URL.createObjectURL(blob),anchor=document.createElement('a');
 anchor.href=url;anchor.download='saju-mbti-readable-report.html';
 anchor.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
root.REPORT_READER_EXPORT={build,save,valueDisclosureText,annualRepeatNote,coreReaderProjection,annualDayReaderProjection,mbtiReaderProjections,readerParagraphHtml,verifiedTopicHeadingHtml,verifiedChapterSubtitle,verifiedConditionalRecapLabels,mbtiMoneyContextProjection};
})(window);
