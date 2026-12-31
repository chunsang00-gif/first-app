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
   "year": "甲戌",
   "month": "甲戌",
   "day": "甲戌",
   "hour": "乙丑"
  },
  "targetYear": 2027,
  "mbti": "ISFP",
  "readerDecision": "적금을 유지할지 대출을 상환할지 고민입니다.",
  "section": {
   "id": "saju_core",
   "title": "해와 달에 겹치는 자기 몫",
   "keyJudgment": "태어난 해와 달에서 자기 몫의 뜻이 함께 확인됩니다.",
   "evidence": [
    "temperament: natal.hour.stem (시간 乙 겁재); natal.hour.hidden.己 (시지 己 정재) / 해석: 태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 태어난 시간의 겉글자는 함께 쓸 돈을 나누는 뜻이고, 태어난 시간의 안쪽 글자는 매달 정해진 비용을 감당하는 뜻입니다. / 조건: 가령 둘이 나눠 내던 비용을 이번 달에 혼자 맡는다면, 수입이 같아도 다음 달까지 묶어 둘 수 있는 돈은 줄어듭니다. 공동 부담에서 내 몫이 얼마인지 알아야 매달 남길 금액도 정할 수 있다는 풀이입니다. / 한계: 출생시간의 두 글자를 대조한 전통 풀이의 범위이며 실제 행동이나 결과는 확인되지 않습니다.",
    "strength: natal.month.stem (월간 甲 비견); natal.month.hidden.戊 (월지 戊 편재) / 해석:  태어난 달의 겉글자는 자기 몫을 직접 맡는 뜻이고, 안쪽 글자는 여러 곳에서 돈과 재료를 마련하는 뜻입니다. 이 사주에서는 맡은 일의 범위가 쓸 수 있는 자원을 제한한다고 풉니다. / 조건: 공동 구매를 맡았다면 계좌에 모인 돈 전부를 내 뜻대로 쓸 수는 없습니다. 다른 사람이 용도를 정해 보낸 돈을 빼야 내가 움직일 수 있는 금액이 나옵니다. / 한계: 두 글자의 전통적 관계를 풀이한 예이며 실제 행동과 결과는 확인되지 않습니다."
   ],
   "mood": "reflective",
   "bodyTopics": [
    "temperament",
    "strength"
   ],
   "bodyLabels": [
    "공동 지출 뒤에 남는 돈",
    "내가 맡을 몫과 쓸 수 있는 돈"
   ],
   "body": [
    "태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 태어난 시간의 겉글자는 함께 쓸 돈을 나누는 뜻이고, 태어난 시간의 안쪽 글자는 매달 정해진 비용을 감당하는 뜻입니다. 가령 둘이 나눠 내던 비용을 이번 달에 혼자 맡는다면, 수입이 같아도 다음 달까지 묶어 둘 수 있는 돈은 줄어듭니다. 공동 부담에서 내 몫이 얼마인지 알아야 매달 남길 금액도 정할 수 있다는 풀이입니다.",
    "태어난 달의 겉글자는 자기 몫을 직접 맡는 뜻이고, 안쪽 글자는 여러 곳에서 돈과 재료를 마련하는 뜻입니다. 이 사주에서는 맡은 일의 범위가 쓸 수 있는 자원을 제한한다고 풉니다. 공동 구매를 맡았다면 계좌에 모인 돈 전부를 내 뜻대로 쓸 수는 없습니다. 다른 사람이 용도를 정해 보낸 돈을 빼야 내가 움직일 수 있는 금액이 나옵니다."
   ]
  },
  "view": {
   "title": "함께 내기로 한 돈, 내가 쓸 수 있는 돈",
   "keyJudgment": "같이 내기로 한 돈이 있다면 내가 얼마를 부담할지가 중요합니다. 맡아서 관리하는 돈은 정해진 용도 안에서만 쓸 수 있습니다.",
   "bodyLabels": [
    "같이 부담하던 돈이 달라질 때",
    "맡아 관리하는 돈을 쓸 수 있는 범위"
   ],
   "body": [
    "수입은 그대로인데 생활비가 버거워질 때가 있습니다. 태어난 시간에 관한 사주 풀이에서는 공동으로 내는 돈 중 내 몫에 따라 매달 감당할 비용도 달라진다고 봅니다.\n\n예를 들어 가족과 반씩 부담하던 생활비를 어느 달부터 혼자 내게 되었다고 해 볼까요. 전체 생활비가 그대로여도 내 몫은 늘어납니다. 비용 자체가 늘어난 것과 내가 내기로 한 몫이 늘어난 것은 다른 문제라는 뜻입니다. 수입과 다른 지출이 그대로라면 내게 남는 돈은 줄어들겠지요.\n\n실제로 가족과 생활비를 나눠 내고 있다는 뜻은 아닙니다. 함께 내기로 한 돈이 있을 때 그중 내 몫이 매달 부담할 비용에 어떻게 연결되는지 설명하기 위한 예입니다.",
    "태어난 달에 관한 사주 풀이에서는 맡은 일에 따라 돈이나 물건을 어디까지 쓸 수 있는지도 달라진다고 봅니다.\n\n가령 여러 사람이 공동으로 물건을 사기로 하고 필요한 돈을 한 사람에게 맡겼다고 해 봅시다. 돈이 모여 있어도 그중 정해진 물건값은 다른 용도로 마음대로 사용할 수 없습니다. 필요한 돈이나 물건을 마련할 수 있더라도 맡기로 한 일의 범위 안에서만 쓸 수 있다는 뜻입니다.\n\n앞의 풀이는 함께 내는 비용에서 내 몫을, 여기서는 맡은 돈이나 물건을 어디까지 쓸 수 있는지를 설명합니다. 이 부분은 출생월의 기존 무료 풀이이며 실제로 다른 사람의 돈을 맡았거나 어떤 일을 하고 있다는 사실을 알아낸 것은 아닙니다."
   ]
  }
 },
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
   "title": "새 방법을 생각할 때 필요한 것",
   "keyJudgment": "방법을 바꾸자는 생각이 구체적이면 필요한 물건도 분명해집니다. 태어난 시간에 관한 사주에서는 이런 관계에 주목합니다.",
   "bodyLabels": [
    "아이디어를 구체화할 때",
    "출생월 풀이: 뜻밖의 요구와 내가 맡을 일"
   ],
   "body": [
    "새 방법을 떠올렸다고 필요한 재료가 저절로 마련되는 것은 아닙니다. 태어난 시간에 관한 사주에서는 다른 방법을 구상하는 일이 필요한 돈이나 물건을 마련하는 데 도움이 된다고 봅니다.\n\n예를 들어 빗물이 들어오는 창문에 덮개를 달기로 했다면, 어떤 모양으로 바꿀지 정하는 과정에서 필요한 재료의 종류와 크기도 구체적으로 정할 수 있습니다. 무엇을 구해야 할지 알면 준비할 물건을 찾아보기 쉬워집니다.\n\n이 풀이는 실제로 아이디어가 뛰어나다거나 필요한 물건을 구할 수 있다는 뜻이 아닙니다. 새 기술을 배우는 데 어떤 도움이 필요한지는 아래 일 풀이에서 별도로 살펴봅니다.",
    "태어난 달에 관한 사주에서는 갑작스러운 요구를 얼마나 맡아야 하는지에 따라 각자가 할 수 있는 일의 범위도 달라진다고 봅니다. 기존 무료 풀이에 해당하며 실제 요청이나 직장 생활을 확인한 내용은 아닙니다."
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
   "title": "필요한 물건을 구할 수 있는 길",
   "keyJudgment": "당장 가진 물건이 없더라도 밖에서 필요한 것을 마련할 길이 있는지를 보는 풀이입니다.",
   "bodyLabels": [
    "가지고 있는 물건과 빌릴 수 있는 물건",
    "출생월 풀이: 맡은 역할과 함께 쓰는 물건"
   ],
   "body": [
    "태어난 시간에 관한 사주에서는 밖에서 필요한 물건을 마련하는 일이 뜻밖의 요구에 대응하는 데 도움이 된다고 풉니다. 주목하는 것은 이미 가지고 있는 것뿐 아니라 밖에서 구할 수 있는 것까지입니다.\n\n가령 짐을 옮기는 데 필요한 도구가 집에 없더라도 빌릴 곳이 있다면 가능한 운반 방법은 달라집니다. 반대로 빌릴 곳이 없다면 같은 방법을 그대로 쓸 수는 없습니다. 이미 가진 것과 밖에서 마련할 수 있는 것이 서로 다른 이유입니다.\n\n실제로 도구를 갖고 있거나 빌릴 수 있는지, 뜻밖의 부탁을 받았는지는 알 수 없습니다.",
    "태어난 달에 관한 사주에서는 어떤 역할을 맡았는지에 따라 함께 쓰는 물건이나 돈을 나눌 수 있는 범위도 달라진다고 봅니다. 맡은 역할이 있다고 모든 공동 자원을 자유롭게 쓸 수 있는 것은 아닙니다.\n\n태어난 해는 호랑이, 달은 원숭이로 표시됩니다. 전통 사주표에서 두 표시는 서로 마주 보는 조합이지만 실제 갈등이나 어느 한쪽이 더 강하다는 뜻은 아닙니다. 이 내용은 기존 무료 풀이의 복습입니다."
   ]
  }
 }
];
function answeredWorkCoreProjection(report,gate){
 if(!gate||gate.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||gate.customerSaleApproved!==false)return null;
 const current=root.REPORT_NATIVE_ANSWERED_WORK_CORE_VIEW?.project(report),related=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered(report)?.related;
 if(!current||related?.chapterId!==current.answer.chapterId||related.topicId!==current.answer.topicId||related.chapterIndex!==current.answer.chapterIndex||related.topicIndex!==current.answer.topicIndex)return null;
 return current;
}

// Generic learning: source-proven directional pairs, not a chart whitelist.
// The reviewed raw language and evidence suffix must still match exactly.
// This only changes how the existing paragraphs are read (free month remains free).
const genericCoreRows=[
 {
  "topic": "temperament",
  "fromRole": "식신",
  "toRole": "편재",
  "edge": "supports",
  "oldLabel": "완성할 물건과 필요한 재료",
  "oldBody": "태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 안쪽 글자는 완성한 결과물을 내놓는 뜻이고 겉글자는 필요한 돈이나 재료를 마련하는 뜻입니다. 가령 나무 상자를 만들기로 했다면 어느 크기와 수량의 상자를 끝낼지 정해야 그에 필요한 재료도 알아볼 수 있습니다. 재료를 구할 곳만 알아보면 완성해야 할 상자의 조건이 아직 남습니다. 이 사례는 전통 풀이의 가정이며 실제 작업 경험을 뜻하지 않습니다.",
  "evidenceSuffix": "두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
  "monthCommand": false,
  "label": "무엇을 끝낼지 정하면 준비가 쉬워집니다",
  "text": "이 사주 풀이에서는 완성할 결과가 돈이나 재료를 마련하는 기준이 된다고 봅니다.\n\n예를 들어 나무 상자를 만들기로 했다면, 먼저 필요한 크기와 수량을 정해 보세요. 그래야 어떤 재료를 얼마나 구해야 할지 알 수 있습니다. 재료를 구할 곳만 알아두었다고 일이 완성되는 것은 아닙니다.\n\n실제로 이런 일을 하셨거나 작업에 필요한 돈을 잘 마련한다는 뜻은 아닙니다."
 },
 {
  "topic": "temperament",
  "fromRole": "비견",
  "toRole": "식신",
  "edge": "supports",
  "oldLabel": "각자 맡을 일과 완성할 결과",
  "oldBody": "태어난 시간의 겉글자가 안쪽 글자를 뒷받침합니다. 겉글자는 각자 맡을 몫을 정하는 뜻이고 안쪽 글자는 완성한 결과물을 내놓는 뜻입니다. 가령 여러 사람이 행사 안내판을 만들기로 했다면 누가 문구를 쓰고 누가 그림을 그릴지 정해야 어떤 안내판을 언제까지 완성할지 구체적으로 정할 수 있습니다. 맡을 일을 나누었어도 완성할 안내판이 무엇인지는 따로 확인해야 합니다. 실제 협업이나 작업 성과를 판단한 것은 아닙니다.",
  "evidenceSuffix": "두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
  "monthCommand": false,
  "label": "맡을 몫과 완성할 결과는 서로 연결됩니다",
  "text": "이 사주 풀이에서는 각자 맡을 일을 분명히 하는 것이 결과를 완성하는 데 도움이 되는 관계로 봅니다.\n\n예를 들어 여럿이 안내판을 만들기로 했다면, 누가 문구를 쓰고 누가 그림을 그릴지 정해 보세요. 역할을 나누면 진행하기가 쉬워지지만, 어떤 결과물을 언제까지 완성할지는 별도로 맞춰야 합니다.\n\n실제로 협업을 잘하거나 좋은 성과를 낸다는 판단은 아닙니다."
 },
 {
  "topic": "strength",
  "fromRole": "편재",
  "toRole": "편관",
  "edge": "supports",
  "oldLabel": "태어난 달의 두 글자 복습",
  "oldBody": "태어난 달의 겉글자는 갑작스러운 요구에 대응하는 책임 범위를 정하는 질문이고, 중심 안쪽 글자는 외부에서 필요한 자원을 확보하는 질문입니다. 전통 계산에서는 안쪽 글자의 뜻이 겉글자의 뜻을 뒷받침하는 방향입니다. 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다.",
  "evidenceSuffix": "태어난 달의 겉글자는 갑작스러운 요구에 대응하는 책임 범위를 정하는 질문이고, 중심 안쪽 글자는 외부에서 필요한 자원을 확보하는 질문입니다. 전통 계산에서는 안쪽 글자의 뜻이 겉글자의 뜻을 뒷받침하는 방향입니다. / 조건: 태어난 달에 계산된 두 글자의 뜻만 비교하는 복습입니다. / 한계: 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다.",
  "monthCommand": false,
  "label": "갑작스러운 부탁을 받을 때 맡을 범위",
  "text": "태어난 달의 풀이에서는 외부에서 필요한 도움이나 물건을 마련할 수 있는 조건이, 뜻밖의 부탁에 대응할 책임 범위를 정하는 데 도움이 된다고 봅니다.\n\n갑자기 일을 더 맡아 달라는 요청이 있다면, 그 일을 처리할 인력이나 필요한 도구를 구할 수 있는지부터 확인해 보세요. 준비가 가능하다는 것과 모든 책임을 맡아야 한다는 것은 다릅니다.\n\n이 내용은 출생월 무료 풀이의 복습이며 실제로 그런 부탁을 받았다는 뜻은 아닙니다."
 },
 {
  "topic": "strength",
  "fromRole": "정재",
  "toRole": "정인",
  "edge": "restrains",
  "oldLabel": "태어난 달의 두 글자 복습",
  "oldBody": "태어난 달의 겉글자는 매달 드는 비용을 꾸준히 관리하는 뜻이고 안쪽 글자는 설명이나 도움을 받아 배우는 뜻입니다. 전통 사주에서는 겉의 뜻이 안쪽의 뜻에 제한을 두는 관계로 풀이합니다. 예를 들어 교육을 받으려고 해도 매달 감당할 수 있는 비용에 따라 어떤 교육을 받을 수 있는지가 달라집니다. 실제로 교육을 받고 있거나 학습 성과가 좋다는 뜻은 아닙니다.",
  "evidenceSuffix": "두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
  "monthCommand": true,
  "label": "꾸준히 배우려면 감당할 비용도 조건입니다",
  "text": "태어난 달의 두 의미를 함께 보면, 매달 꾸준히 감당할 수 있는 비용에 따라 도움을 받거나 설명을 들어 배우는 조건이 달라질 수 있다고 풀이합니다.\n\n교육을 새로 받으려면 한 번 내는 비용뿐 아니라 지속해서 내야 할 금액도 확인해 보세요. 배우고 싶은 마음이 있어도 비용을 오래 감당할 수 있는지는 별개의 문제입니다.\n\n이 내용은 출생월 무료 풀이의 복습이며 실제로 교육을 받고 있거나 학습 성과가 좋다는 뜻은 아닙니다."
 }
];
function genericLearningCoreProjection(section,report,gate){
 try{
  if(section?.id!=='saju_core'||report?.meta?.deliveryContract?.actualChapterCount!==6||
     report.meta.deliveryContract.actualTopicCount!==8||
     !genericLearningScopeProjection(report,gate))return null;
  const c=report.meta.deliveryContract,chart=report.meta.chart,receipt=c.chapters.find(s=>s.id==='saju_core');
  if(section!==report.sections.find(s=>s.id==='saju_core')||
    JSON.stringify(section.bodyTopics)!=='["temperament","strength"]'||
    JSON.stringify(receipt?.deliveredTopicIds)!=='["temperament","strength"]'||
    !c.valueDisclosure.knownPublicSourceOverlapTopicIds.includes('saju_core.strength')||
    c.valueDisclosure.knownPublicSourceOverlapTopicIds.includes('saju_core.temperament')||
    !['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===2))return null;
  const hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const stems='甲乙丙丁戊己庚辛壬癸',day=stems.indexOf(chart.day[0]),elem=si=>Math.floor(si/2);
  if(day<0)return null;
  const parse=(ref,pillar,layer)=>{
   const p=layer==='stem'?'간':'지',name=pillar==='hour'?'시':'월';
   const m=/^natal\.(hour|month)\.(stem|hidden\.([甲乙丙丁戊己庚辛壬癸])) \(([시월][간지]) ([甲乙丙丁戊己庚辛壬癸]) ([가-힣]+)\)$/.exec(ref);
   if(!m||m[1]!==pillar||m[4]!==name+p)return null;
   const ch=chart[pillar],si=stems.indexOf(m[5]),visible=layer==='stem';
   if(typeof ch!=='string'||ch.length!==2||si<0||
     (visible?m[2]!=='stem'||ch[0]!==m[5]:m[3]!==m[5]||!hidden[ch[1]]?.includes(m[5])))return null;
   if(pillar==='month'&&!visible&&hidden[ch[1]][0]!==m[5])return null;
   const relation=(elem(si)-elem(day)+5)%5,same=si%2===day%2;
   const role=(same?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[relation];
   return m[6]===role?{role,element:elem(si)}:null;
  };
  const body=[],bodyLabels=[];
  for(let i=0;i<2;i++){
   const topic=section.bodyTopics[i],pillar=i===0?'hour':'month',parts=section.evidence[i].split(' / 해석: ');
   if(parts.length!==2||!parts[0].startsWith(topic+': '))return null;
   const refs=parts[0].slice(topic.length+2).split('; '),monthCommand=refs.length===3&&refs[2]==='facts.structuralEvidence.monthCommand';
   if(refs.length!==(monthCommand?3:2)||i===0&&monthCommand)return null;
   const a=parse(refs[0],pillar,'stem'),b=parse(refs[1],pillar,'hidden');
   if(!a||!b)return null;
   const forward=(b.element-a.element+5)%5,backward=(a.element-b.element+5)%5;
   const edge=forward===1||backward===1?'supports':forward===2||backward===2?'restrains':null;
   const [from,to]=forward===1||forward===2?[a,b]:[b,a];
   const row=genericCoreRows.find(r=>r.topic===topic&&r.fromRole===from.role&&r.toRole===to.role&&r.edge===edge&&
     r.monthCommand===monthCommand&&r.oldLabel===section.bodyLabels[i]&&r.oldBody===section.body[i]&&r.evidenceSuffix===parts[1]);
   if(!row)return null;
   body.push(row.text);bodyLabels.push(row.label);
  }
  return {...section,body,bodyLabels};
 }catch{return null;}
}


// Follow-through for the generic learning reader, restricted to verified
// 6/8 delivery + exact source-owned directional/singleton/annual wording.
// Never changes raw evidence or introduces another source to a singleton.
const genericFollowthroughRows=[
 {
  "section": "career",
  "role": "정인",
  "other": "상관",
  "repeat": false,
  "topic": "workstyle",
  "oldBody": "전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "oldLabel": "기존 절차에서 지켜야 할 것과 바꿔도 되는 것",
  "suffix": "일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 해의 윗글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연간 천간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "label": "기존 절차를 바꿔도 되는지 판단할 때",
  "text": "기존 방법을 바꾸고 싶다면 먼저 그 방법이 왜 생겼는지 확인하는 것이 중요합니다. 전통 사주에서는 이미 배운 지침과 조언이 새로운 방법을 판단하는 기준이 되는 관계로 풀이합니다.\n\n예를 들어 지금 하는 일을 더 빨리 끝내려고 확인 절차를 줄일 생각이라면, 기존 절차에서 어떤 실수를 막고 있었는지 먼저 살펴보세요. 새 방법도 그 실수를 막을 수 있는지 확인해야 속도만 좋아진 것인지 실제로 일이 개선된 것인지 구별할 수 있습니다.\n\n이는 방법을 바꾸기 전에 확인해 볼 조건이지, 실제 업무 능력이나 이직·승진의 결과를 뜻하지는 않습니다."
 },
 {
  "section": "career",
  "role": "편인",
  "other": "상관",
  "repeat": false,
  "topic": "workstyle",
  "oldBody": "전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "oldLabel": "다른 방법이 더 나은 이유",
  "suffix": "새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 같은 곳의 다른 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "label": "새 방법의 원리를 이해한 뒤 검증할 때",
  "text": "새 방법이 왜 더 나을지 설명할 수 있어야 실제로 바꿀 만한지도 평가할 수 있습니다. 전통 사주에서는 낯선 방법의 원리를 이해하는 일이 새로운 방법을 제안하는 데 필요한 기준이 되는 관계로 풀이합니다.\n\n예를 들어 늘 손으로 작성하던 기록을 다른 방식으로 처리하려 한다면, 새 방법으로 어떤 오류를 줄일 수 있는지 먼저 알아보세요. 실제 시험에 같은 조건을 적용했을 때 그 오류가 줄어드는지도 따로 확인해야 합니다. 원리를 이해하는 것과 결과가 나아지는 것은 서로 다른 문제입니다.\n\n이는 방법을 검토할 때 참고할 조건이지, 실제 업무 능력이나 이직·승진의 결과를 뜻하지는 않습니다."
 },
 {
  "section": "relationship",
  "role": "편인",
  "other": null,
  "repeat": false,
  "topic": "closeness",
  "oldBody": "태어난 날의 한 전통 풀이에서는 낯선 설명의 의미를 스스로 이해하는 뜻을 읽습니다. 가령 가족이 처음 듣는 모임 장소의 이름을 말한다면, 이름만으로 어디인지 짐작하는 것과 실제 위치를 물어보는 일은 다릅니다. 이 사례는 말의 뜻을 이해하는 가정이며 실제 상대의 마음이나 관계를 확인한 결과는 아닙니다.",
  "oldLabel": "가까운 사람이 전한 낯선 말",
  "suffix": "두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
  "label": "가까운 사람의 말을 이해하는 과정",
  "text": "가까운 사이에도 처음 듣는 설명은 바로 이해하기 어려울 수 있습니다. 이 사주 풀이에서는 낯선 말의 뜻을 스스로 이해하는 과정에 주목합니다.\n\n가령 가족이 익숙하지 않은 일을 설명한다면, 먼저 어떤 뜻인지 생각해 보고 이해가 안 되는 부분은 직접 물어볼 수 있습니다. 내가 짐작한 내용이 상대가 전하려던 뜻과 같은지는 별도로 확인해야 합니다.\n\n이 풀이로 실제 가족 관계나 상대의 마음을 알 수는 없습니다."
 },
 {
  "section": "relationship",
  "role": "편재",
  "other": null,
  "repeat": false,
  "topic": "closeness",
  "oldBody": "태어난 날의 전통 사주 풀이에서는 필요할 때 밖에서 물건이나 도움을 마련하는 뜻을 읽습니다. 가까운 사람과 함께 음식을 만들기로 했다고 가정하면, 재료를 각자 가져올지 필요한 도구를 빌릴지 먼저 의논할 수 있습니다. 필요한 것을 마련하는 문제를 설명하는 한 가지 뜻이며 실제로 어떤 관계를 맺고 있는지, 상대를 얼마나 배려하는지는 알 수 없습니다.",
  "oldLabel": "함께할 일에 필요한 물건을 마련하기",
  "suffix": "두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.",
  "label": "함께할 일에 부족한 것을 마련할 때",
  "text": "가까운 사람과 함께 무언가 준비할 때는 필요한 물건이나 도움을 어디서 마련할지도 중요합니다. 이 사주 풀이에서는 부족한 것을 외부에서 마련하는 일에 주목합니다.\n\n가령 가족과 함께 식사를 준비한다면 각자 준비할 재료와 따로 빌리거나 구해야 할 도구를 나눠 볼 수 있습니다. 함께하기로 했다는 사실만으로 필요한 것이 모두 갖춰지는 것은 아닙니다.\n\n이 풀이로 실제 관계의 친밀함이나 서로를 얼마나 배려하는지는 알 수 없습니다."
 },
 {
  "section": "year_2027",
  "role": "비견",
  "other": null,
  "repeat": false,
  "topic": "change",
  "oldBody": "전통 사주로 보는 2027년의 한 가지 주제는 여럿이 하는 일에서 스스로 맡을 몫을 분명히 하는 것입니다.\n\n예를 들어 친구들과 여행을 준비한다면 숙소를 예약할 사람과 전체 비용을 계산할 사람을 정해 볼 수 있습니다. 여러 사람이 함께한다고 해서 내가 맡을 부분까지 저절로 정해지는 것은 아닙니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.",
  "oldLabel": "내가 맡을 부분을 분명히 할 때",
  "suffix": "2027년의 전통 분류 비견: 자기 몫을 직접 맡는 일. / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다.",
  "label": "내가 맡을 부분을 분명히 할 때",
  "text": "2027년 전통 사주 풀이에서는 여러 사람이 함께하는 일에서 내가 맡을 몫을 정하는 데 주목합니다.\n\n가령 일을 함께 맡게 된다면, 내 책임은 어디까지이고 다른 사람에게 맡길 부분은 무엇인지 먼저 확인해 볼 수 있습니다.\n\n이 풀이는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 대상으로 합니다. 실제로 새로운 일이 생기거나 책임이 늘어난다는 예측은 아닙니다."
 },
 {
  "section": "year_2027",
  "role": "비견",
  "other": null,
  "repeat": true,
  "topic": "change",
  "oldBody": "전통 사주로 보는 2027년의 한 가지 주제는 여럿이 하는 일에서 스스로 맡을 몫을 분명히 하는 것입니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n예를 들어 친구들과 여행을 준비한다면 숙소를 예약할 사람과 전체 비용을 계산할 사람을 정해 볼 수 있습니다. 여러 사람이 함께한다고 해서 내가 맡을 부분까지 저절로 정해지는 것은 아닙니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.",
  "oldLabel": "내가 맡을 부분을 분명히 할 때",
  "suffix": "2027년의 전통 분류 비견: 자기 몫을 직접 맡는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다.",
  "label": "앞서 살핀 자신의 몫, 2027년에서도",
  "text": "앞서 기본 성향에서 살펴본 ‘내가 맡을 몫을 정하는 일’은 2027년 풀이에도 다시 나옵니다. 올해 처음 생기는 주제는 아닙니다.\n\n이 풀이는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 대상으로 합니다. 같은 주제가 반복된 것이므로 새로운 역할이나 책임이 생긴다는 뜻은 아닙니다."
 }
];
// The historical mock archive used a generic two-source sentence even
// for one source. Keep its display proof unchanged, and recognize only the
// separately reviewed one-source synthetic evidence for the exact role.
const truthfulSingletonReaderSuffixes=Object.freeze({
 '편인':'태어난 날의 한 가지 전통 분류에서 낯선 설명을 스스로 이해하는 뜻을 읽습니다. / 조건: 가상의 가족 대화에서 처음 듣는 모임 장소의 뜻을 확인하는 경우입니다. / 한계: 실제 사건을 예측하지 않습니다.',
 '편재':'태어난 날의 한 가지 전통 분류에서 필요한 물건이나 도움을 밖에서 마련하는 뜻을 읽습니다. / 조건: 가상의 공동 요리에서 재료나 도구를 마련하는 경우입니다. / 한계: 실제 사건을 예측하지 않습니다.'
});
function genericLearningFollowthrough(section,report,gate){
 try{
  if(!['career','relationship','year_2027'].includes(section?.id))return null;
  const secs=report.sections,c=report.meta.deliveryContract,v=c.valueDisclosure,chart=report.meta.chart;
  const core=genericLearningCoreProjection(secs.find(s=>s.id==='saju_core'),report,gate);
  if(!core||section!==secs.find(s=>s.id===section.id))return null;
  const expected={career:['workstyle','growth'],relationship:['closeness'],year_2027:['change']},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!same(v.knownPublicSourceOverlapTopicIds,['saju_core.strength','money.earning','career.workstyle','year_2027.change'])||
     v.sameNatalPairAlreadyDeliveredTopicIds?.length!==0||v.annualPairAlreadyNatalTopicIds?.length!==0)return null;
  const hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const stems='甲乙丙丁戊己庚辛壬癸',day=stems.indexOf(chart.day[0]),element=i=>Math.floor(i/2),role=i=>{
    if(i<0||day<0)return null;
    return (i%2===day%2?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[(element(i)-element(day)+5)%5];
  };
  const names={year:'연',month:'월',day:'일',hour:'시'};
  if(Object.keys(chart).length!==4||Object.keys(names).some(k=>typeof chart[k]!=='string'||chart[k].length!==2||!stems.includes(chart[k][0])||!hidden[chart[k][1]]))return null;
  const parse=ref=>{
   const m=/^natal\.(year|month|day|hour)\.(stem|hidden\.([甲乙丙丁戊己庚辛壬癸])) \(([연월일시][간지]) ([甲乙丙丁戊己庚辛壬癸]) ([가-힣]+)\)$/.exec(ref);
   if(!m)return null;
   const [,pos,layer,h,position,stem,declared]=m,visible=layer==='stem',ch=chart[pos],i=stems.indexOf(stem);
   if(position!==names[pos]+(visible?'간':'지')||(visible?pos==='day'||ch[0]!==stem:h!==stem||!hidden[ch[1]].includes(stem))||role(i)!==declared)return null;
   return {id:ref.split(' ')[0],pos,layer,role:declared,element:element(i)};
  };
  const annualRole=role(stems.indexOf('丁'));
  if(annualRole!=='비견')return null;
  // Day's visible stem supplies the reference role, not a second natal
  // source. The binding ledger considers the other visible stems and hidden stems.
  const repeated=Object.keys(names).some(k=>k!=='day'&&chart[k][0]==='丁'||hidden[chart[k][1]].includes('丁'));
  if(!same(v.annualRoleAlreadyNatalTopicIds,repeated?['year_2027.change']:[]))return null;
  // A prior reader link is allowed only when the projected core paragraph
  // actually displays the own-role -> completion pair in this report.
  if(repeated&&core.bodyLabels[0]!=='맡을 몫과 완성할 결과는 서로 연결됩니다')return null;
  const out={};
  for(const id of Object.keys(expected)){
   const s=secs.find(s=>s.id===id),receipt=c.chapters.find(s=>s.id===id),topics=expected[id];
   if(!s||!same(s.bodyTopics,topics)||!same(receipt?.deliveredTopicIds,topics)||
    !['body','bodyLabels','evidence'].every(k=>Array.isArray(s[k])&&s[k].length===topics.length))return null;
   const parts=s.evidence[0].split(' / 해석: ');
   if(parts.length!==2||!parts[0].startsWith(topics[0]+': '))return null;
   const refs=parts[0].slice(topics[0].length+2).split('; ');
   let r1,r2;
   if(id==='career'){
    if(refs.length!==2)return null;
    const a=parse(refs[0]),b=parse(refs[1]);
    if(!a||!b||a.id===b.id||a.pos!=='year'||b.pos!=='year'||b.layer==='stem'||
      (b.element-a.element+5)%5!==2)return null;
    r1=a.role;r2=b.role;
   }else if(id==='relationship'){
    if(refs.length!==1)return null;
    const a=parse(refs[0]);if(!a||a.pos!=='day'||a.layer==='stem')return null;
    r1=a.role;r2=null;
   }else{
    if(refs.length!==1||refs[0]!=='facts.annualTenGods')return null;
    r1=annualRole;r2=null;
   }
   const row=genericFollowthroughRows.find(row=>row.section===id&&row.topic===topics[0]&&row.role===r1&&row.other===r2&&row.repeat===(id==='year_2027'&&repeated)&&
    row.oldBody===s.body[0]&&row.oldLabel===s.bodyLabels[0]&&(row.suffix===parts[1]||id==='relationship'&&refs.length===1&&truthfulSingletonReaderSuffixes[r1]===parts[1]));
   if(!row)return null;
   out[id]={index:0,label:row.label,text:row.text};
  }
  return out[section.id];
 }catch{return null;}
}


// Reviewed generic forward-only final reader layer. Each paragraph uses the
// exact canonical role and evidence direction; MBTI is only the entered type.
const genericFinalRows=[
 {
  "section": "mbti_contradiction",
  "role": "편관",
  "repeat": false,
  "oldBody": "지인이 주말 행사 준비를 같이하자고 했다고 해 볼까요. 입력하신 ISFP의 S와 F는 구체적인 사실과 사람에게 미칠 영향을 먼저 살피는 선호를 뜻합니다. 행사에서 실제로 맡을 일이 무엇인지 살펴본 뒤 가족이나 함께 준비하는 사람이 받을 부담도 생각해 볼 수 있겠지요.\n\n태어난 달의 전통 사주 풀이에서는 예상 밖의 요청이나 부담이 생겼을 때 맡을 책임에 주목합니다. 행사 도중 갑자기 사람이 빠졌을 때 어디까지 대신 맡기로 했는지 생각해 볼 수 있습니다. 꼭 돕고 싶더라도 감당할 수 없는 부분까지 처음부터 약속할 필요는 없습니다.\n\n사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다.",
  "oldLabel": "참여 의사와 갑작스러운 요청의 범위",
  "suffix": "직접 입력한 정보·판단 선호와 태어난 달의 전통 분류 편관 (예상 밖의 요청이나 부담이 생겼을 때 맡을 책임)는 서로 별개의 해석입니다. / 조건: 가정한 행사 준비에서 참여 조건과 별도로 확인할 준비 사항을 살피는 경우입니다. / 한계: 사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다.",
  "label": "하고 싶은 일과 맡을 책임은 다릅니다",
  "text": "입력하신 ISFP에서는 구체적인 상황과 다른 사람이 받을 영향을 살피는 선호를 읽습니다. 전통 사주에서는 예상하지 못한 부탁을 받았을 때 어디까지 맡을지도 따로 살핍니다.\n\n예를 들어 함께 일하는 사람이 갑자기 도움을 부탁했다면, 실제로 필요한 일이 무엇인지 알아보고 도와줄 수 있는 부분을 정해 볼 수 있습니다. 상대의 사정을 이해했다고 해서 모든 책임까지 맡아야 하는 것은 아닙니다.\n\n두 풀이는 서로 다른 기준입니다. 실제로 어떤 선택을 하거나 그런 성격을 지녔는지는 확인한 것이 아닙니다."
 },
 {
  "section": "mbti_contradiction",
  "role": "정재",
  "repeat": false,
  "oldBody": "지인이 주말 행사 준비를 같이하자고 했다고 해 볼까요. 입력하신 ISFP의 S와 F는 구체적인 사실과 사람에게 미칠 영향을 먼저 살피는 선호를 뜻합니다. 행사에서 실제로 맡을 일이 무엇인지 살펴본 뒤 가족이나 함께 준비하는 사람이 받을 부담도 생각해 볼 수 있겠지요.\n\n태어난 달의 전통 사주 풀이에서는 일정하게 들어가는 비용을 관리하는 문제에 주목합니다. 행사가 한 번으로 끝나지 않고 정기적으로 열린다면 매번 부담할 참가비나 교통비부터 계산해 보세요. 첫 회 비용이 괜찮다고 해서 다음 회차까지 같은 부담을 감당할 수 있다는 뜻은 아닙니다.\n\n사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다.",
  "oldLabel": "참여 여부와 반복해서 드는 비용",
  "suffix": "직접 입력한 정보·판단 선호와 태어난 달의 전통 분류 정재 (일정하게 들어가는 비용을 관리하는 문제)는 서로 별개의 해석입니다. / 조건: 가정한 행사 준비에서 참여 조건과 별도로 확인할 준비 사항을 살피는 경우입니다. / 한계: 사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다.",
  "label": "함께하는 일과 계속 드는 부담",
  "text": "입력하신 ISFP에서는 구체적인 상황과 다른 사람이 받을 영향을 살피는 선호를 읽습니다. 전통 사주에서는 한 번의 결정으로 계속 드는 비용도 따로 살핍니다.\n\n예를 들어 함께 정기 교육을 받을 계획이라면 교육 일정과 가족이 받게 될 부담뿐 아니라 매달 내야 할 수강료와 교통비도 확인해 볼 수 있습니다. 처음에는 좋은 선택처럼 보여도 계속 감당할 수 있는지는 다른 문제입니다.\n\n두 풀이는 서로 다른 기준입니다. 실제로 어떤 선택을 하거나 그런 성격을 지녔는지는 확인한 것이 아닙니다."
 },
 {
  "section": "money",
  "role": "편재",
  "repeat": true,
  "oldBody": "태어난 해의 안쪽 글자는 기존 방식을 바꾸어 제안하는 뜻이고 태어난 달의 안쪽 글자는 밖에서 필요한 돈이나 물건을 마련하는 뜻입니다. 첫 번째 뜻이 두 번째 뜻을 뒷받침하는 관계로 읽습니다. 자원을 마련하는 뜻은 태어난 달의 안쪽 글자와 태어난 시간의 겉글자에도 같은 글자로 확인되며 더 강하다는 뜻은 아닙니다. 가령 포장재를 바꾸어 쓰자고 제안한다면 바꿀 방법을 승인받을 기준과 새 재료를 어디서 확보할지 모두 확인해야 합니다. 제안만 하면 필요한 자원을 어디서 확보할지가 빠집니다. 반대로 재료만 구하면 바뀐 방법을 승인할 기준이 남습니다. 실제 수입이나 거래 성사를 예측하지 않습니다.",
  "oldLabel": "방법 변경과 필요한 자원을 구할 길",
  "suffix": "두 출처의 전통적 의미를 구별합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 상관은 기존 절차를 바꿀 때의 승인과 근거을 묻고, 월지 지장간의 편재은 외부에서 필요한 자원을 확보할 경로을 묻는다. 첫 번째만 검토하면 필요한 자원을 어디서 확보할지가 빠집니다. 반대로 두 번째만 검토하면 바뀐 방법을 승인할 기준이 남아 있습니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 실제 사건을 예측하지 않습니다.",
  "label": "제안을 실제 거래로 이어 가는 조건",
  "text": "새로운 방법을 내놓았더라도 필요한 돈과 물건을 마련할 수 있어야 실제 거래로 이어집니다. 전통 사주에서는 새롭게 제안하는 일이 외부에서 필요한 자원을 마련하는 데 도움이 되는 관계로 읽습니다.\n\n예를 들어 판매할 물건의 포장을 바꾸고 싶다면 고객이 새 포장을 받아들일지와 쓸 재료를 정해진 비용 안에서 구할 수 있는지를 따로 확인해 보세요. 자금과 물품이 준비돼도 제안 자체가 받아들여졌는지는 별개의 문제입니다.\n\n필요한 자원을 마련하는 뜻은 태어난 때의 풀이에서 두 번 나타나지만, 더 강하게 작용한다고 판단하지는 않습니다.\n\n실제로 거래가 성사되거나 수입이 늘어날지는 이 풀이만으로 알 수 없습니다."
 },
 {
  "section": "money",
  "role": "편재",
  "repeat": false,
  "oldBody": "전통 사주에서 이 조합은 기존 방법을 바꾸려는 제안이 새로운 거래에 필요한 돈이나 물품을 마련하는 데 도움이 되는 관계로 읽습니다. 좋은 아이디어가 실제 거래로 이어지려면 필요한 자금과 물품도 제때 준비할 수 있어야 합니다.\n\n예를 들어 동네 모임에 판매할 답례품의 구성을 새롭게 바꾸자는 제안을 했다고 해 봅시다. 주문할 사람들이 새 구성을 좋아해도 포장재를 구할 곳과 첫 주문을 준비할 돈이 없으면 계획만 남습니다. 반대로 돈과 재료가 있어도 사람들이 새 구성을 받아들일지는 확인해야 합니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.",
  "oldLabel": "새로운 제안을 첫 거래로 이어 갈 조건",
  "suffix": "새 상품을 제안해도 필요한 돈과 물건을 제때 마련하지 못하면 실제 거래로 이어지기 어렵습니다. 전통 사주 풀이에서 태어난 해의 아랫글자에 담긴 한 글자는 기존 방식을 바꾸려는 제안을, 태어난 달의 아랫글자에 담긴 한 글자는 외부에서 필요한 자원인 돈과 물건을 마련하는 일을 뜻합니다. 첫 번째 관점이 두 번째를 뒷받침하는 관계로 읽습니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 상관은 기존 절차를 바꿀 때의 승인과 근거을 묻고, 월지 지장간의 편재은 외부에서 필요한 자원을 확보할 경로을 묻는다. 첫 번째만 검토하면 필요한 자원을 어디서 확보할지가 빠집니다. 반대로 두 번째만 검토하면 바뀐 방법을 승인할 기준이 남아 있습니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.",
  "label": "제안을 실제 거래로 이어 가는 조건",
  "text": "새로운 방법을 내놓았더라도 필요한 돈과 물건을 마련할 수 있어야 실제 거래로 이어집니다. 전통 사주에서는 새롭게 제안하는 일이 외부에서 필요한 자원을 마련하는 데 도움이 되는 관계로 읽습니다.\n\n예를 들어 판매할 물건의 포장을 바꾸고 싶다면 고객이 새 포장을 받아들일지와 쓸 재료를 정해진 비용 안에서 구할 수 있는지를 따로 확인해 보세요. 자금과 물품이 준비돼도 제안 자체가 받아들여졌는지는 별개의 문제입니다.\n\n실제로 거래가 성사되거나 수입이 늘어날지는 이 풀이만으로 알 수 없습니다."
 },
 {
  "section": "money",
  "role": "정재",
  "repeat": false,
  "oldBody": "전통 사주에서 이 조합은 기존 방법을 바꾸는 제안이 계속 드는 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 새로운 방식이 좋아 보여도 반복 비용이 늘었다면 실제로 돈을 아낀 것은 아닐 수 있습니다.\n\n예를 들어 소규모 수업을 종이 교재 대신 온라인 교재로 바꾸려 한다고 해 봅시다. 인쇄비는 줄어도 매달 이용료와 자료를 준비하는 시간이 늘어난다면 비용을 함께 따져야 합니다. 반대로 이용료가 저렴해도 참여자가 자료를 열 수 없거나 수업에 필요한 내용을 담지 못한다면 굳이 바꿀 필요가 줄어듭니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.",
  "oldLabel": "새 방법이 정말 반복 비용을 줄이는지",
  "suffix": "새롭게 바꾼 방법이 좋아 보여도 계속 드는 비용이 늘면 실제로 아낀 것이 아닐 수 있습니다. 전통 사주 풀이에서 태어난 해의 아랫글자에 담긴 한 글자는 기존 방법을 바꾸자는 제안과, 태어난 달의 윗글자는 반복해서 들어가는 비용과 자원을 꾸준히 관리하는 일과 연결됩니다. 첫 번째 역할이 두 번째를 뒷받침하는 것으로 읽습니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 상관은 기존 절차를 바꿀 때의 승인과 근거을 묻고, 월간 천간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 바뀐 방법을 승인할 기준이 남아 있습니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.",
  "label": "새로운 방식을 오래 유지할 수 있는지",
  "text": "새로운 제안이 계속 드는 비용을 관리하는 데 도움이 되는 관계로 풀이합니다. 한 번 비용을 줄이는 것과 앞으로도 부담을 줄이는 것은 다릅니다.\n\n예를 들어 매장이나 일을 운영하면서 쓰던 도구를 월 이용료가 드는 서비스로 바꾼다면, 처음 구입할 돈뿐 아니라 몇 달 동안 내야 할 비용과 실제 필요한 기능을 같이 비교해 볼 수 있습니다. 첫 비용만 저렴하다고 계속 쓰는 데도 유리하다고 볼 수는 없습니다.\n\n실제로 수입이 늘거나 비용이 줄어들지는 이 풀이만으로 알 수 없습니다."
 }
];
const genericFinalSummary={
 "headline": "지금의 일과 새로운 배움, 무엇부터 확인할까요",
 "body": [
  "지금 일을 계속하면서 필요한 설명이나 지도를 받을 수 있는지 먼저 알아보고, 새 기술은 지도받는 안전한 환경에서 연습할 시간과 기회가 있는지 확인해 보세요.",
  "두 선택 중 하나를 사주로 정할 수는 없습니다. 실제 업무의 범위와 필요한 지원, 배움에 쓸 시간을 알면 구체적으로 비교할 수 있습니다."
 ],
 "strengths": [
  "설명을 받을 방법과 연습 여건을 각각 확인하기."
 ],
 "watchouts": [
  "교육을 마쳐도 새 업무나 책임을 맡는 것이 자동으로 결정되지는 않습니다."
 ],
 "routines": [],
 "closingQuestion": "현재 할 수 있는 배움과 새 기술을 위해 따로 마련해야 할 여건 중 어떤 쪽이 현실적으로 준비돼 있나요?",
 "afterClosingText": ""
};
// Independent editorial review 19:00: only the existing verified reverse
// learning receipt is eligible. This changes the visible MBTI topic, not the
// original source, total assessment, report scope or any paid-value claim.
const reverseGenericMbtiReviewed={
 "old": {
  "id": "mbti_contradiction",
  "title": "행사에 계속 참여하려면 드는 비용",
  "keyJudgment": "입력하신 MBTI 유형은 구체적인 사실과 참가자에게 미칠 영향을 먼저 살피는 방식을 뜻합니다. 사주에서는 그와 별도로 정기적으로 열릴 때 부담할 참가비와 교통비가 얼마인지도 살핍니다.",
  "evidence": [
   "agreement: person.mbti; natal.month.stem (월간 庚 정재) / 해석: 직접 입력한 정보·판단 선호와 태어난 달의 전통 분류 정재 (일정하게 들어가는 비용을 관리하는 문제)는 서로 별개의 해석입니다. / 조건: 가정한 행사 준비에서 참여 조건과 별도로 확인할 준비 사항을 살피는 경우입니다. / 한계: 사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다."
  ],
  "mood": "reflective",
  "bodyTopics": [
   "agreement"
  ],
  "bodyLabels": [
   "참여 여부와 반복해서 드는 비용"
  ],
  "body": [
   "지인이 주말 행사 준비를 같이하자고 했다고 해 볼까요. 입력하신 ISFP의 S와 F는 구체적인 사실과 사람에게 미칠 영향을 먼저 살피는 선호를 뜻합니다. 행사에서 실제로 맡을 일이 무엇인지 살펴본 뒤 가족이나 함께 준비하는 사람이 받을 부담도 생각해 볼 수 있겠지요.\n\n태어난 달의 전통 사주 풀이에서는 일정하게 들어가는 비용을 관리하는 문제에 주목합니다. 행사가 한 번으로 끝나지 않고 정기적으로 열린다면 매번 부담할 참가비나 교통비부터 계산해 보세요. 첫 회 비용이 괜찮다고 해서 다음 회차까지 같은 부담을 감당할 수 있다는 뜻은 아닙니다.\n\n사주와 MBTI가 실제 성격에서 일치하는지, 어떤 선택을 했는지는 이 풀이로 알 수 없습니다."
  ]
 },
 "view": {
  "subtitle": "함께하기로 한 일이 계속될 때",
  "keyJudgment": "함께할 마음이 있는 것과 계속 부담할 비용이 마련되는 것은 다른 문제입니다.",
  "label": "참여 여부와 매번 드는 비용",
  "text": "입력하신 ISFP에서 S와 F는 구체적인 상황과 다른 사람에게 미칠 영향을 살피는 선호를 뜻합니다. 전통 사주에서는 이와 별개로 반복해서 드는 비용을 관리하는 문제를 봅니다.\n\n가령 함께 일하는 사람이 주말마다 열리는 모임을 준비하자고 했다면 맡게 될 일과 다른 사람의 일정을 먼저 확인해 볼 수 있습니다. 매번 드는 교통비나 참가비를 누가 부담할지도 정해 볼 수 있겠지요. 한 번 참여할 수 있다고 해서 이후 비용도 계속 감당할 수 있다는 뜻은 아닙니다.\n\n이는 서로 다른 풀이 기준입니다. 실제 성격이나 어떤 선택을 했는지는 확인한 것이 아닙니다."
 }
};
// A valid stem and valid branch alone do not constitute a legal pillar.
function legalDeliveredNatalPillars(chart){
 const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
 const valid=p=>typeof p==='string'&&p.length===2&&stems.includes(p[0])&&branches.includes(p[1])&&stems.indexOf(p[0])%2===branches.indexOf(p[1])%2;
 return !!chart&&['year','month','day'].every(k=>valid(chart[k]))&&(chart.hour==null||valid(chart.hour));
}
function reverseGenericMbtiReader(report,gate){
 const m=report?.meta,c=m?.deliveryContract,v=c?.valueDisclosure,s=report?.sections?.find(r=>r.id==='mbti_contradiction');
 if(m?.readerDecision!=='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.'||m.mbti!=='ISFP'||c?.actualChapterCount!==6||c.actualTopicCount!==8||
   !genericLearningScopeProjection(report,gate)||!genericLearningCoreProjection(report.sections.find(x=>x.id==='saju_core'),report,gate)||
   !genericLearningFollowthrough(report.sections.find(x=>x.id==='career'),report,gate)||
   JSON.stringify(v?.frameworkComparisonTopicIds)!=='["mbti_contradiction.agreement"]'||JSON.stringify(v?.selfReportedOnlyTopicIds)!=='[]')return null;
 const receipt=c.chapters.find(x=>x.id==='mbti_contradiction');
 if(JSON.stringify(receipt?.deliveredTopicIds)!=='["agreement"]'||JSON.stringify(s)!==JSON.stringify(reverseGenericMbtiReviewed.old))return null;
 const chart=m.chart,stems='甲乙丙丁戊己庚辛壬癸',d=stems.indexOf(chart?.day?.[0]),p=stems.indexOf(chart?.month?.[0]);
 if(d<0||p!==6||d%2===p%2||(Math.floor(p/2)-Math.floor(d/2)+5)%5!==2)return null;
 return {topics:{mbti_contradiction:{index:0,...reverseGenericMbtiReviewed.view}},final:null};
}
function genericLearningFinalReader(report,gate){
 try{
  if(report?.meta?.readerDecision==='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.')return reverseGenericMbtiReader(report,gate);
  const m=report?.meta,c=m?.deliveryContract,v=c?.valueDisclosure,secs=report?.sections;
  if(m?.readerDecision!=='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'||m.mbti!=='ISFP'||
    c?.actualChapterCount!==6||c.actualTopicCount!==8||
    !genericLearningScopeProjection(report,gate)||
    !genericLearningCoreProjection(secs.find(s=>s.id==='saju_core'),report,gate)||
    !genericLearningFollowthrough(secs.find(s=>s.id==='career'),report,gate))return null;
  if(!v.frameworkComparisonTopicIds?.includes('mbti_contradiction.agreement')||
    v.selfReportedOnlyTopicIds?.length!==0||!v.knownPublicSourceOverlapTopicIds?.includes('money.earning'))return null;
  const chart=m.chart,hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const stems='甲乙丙丁戊己庚辛壬癸',day=stems.indexOf(chart.day[0]),elem=x=>Math.floor(x/2),names={year:'연',month:'월',day:'일',hour:'시'};
  if(day<0)return null;
  const parse=ref=>{
   const m=/^natal\.(year|month|day|hour)\.(stem|hidden\.([甲乙丙丁戊己庚辛壬癸])) \(([연월일시][간지]) ([甲乙丙丁戊己庚辛壬癸]) ([가-힣]+)\)$/.exec(ref);
   if(!m)return null;
   const [,pos,layer,h,position,stem,role]=m,visible=layer==='stem',p=chart[pos],si=stems.indexOf(stem);
   if(!p||p.length!==2||si<0||position!==names[pos]+(visible?'간':'지')||
    (visible?pos==='day'||p[0]!==stem:h!==stem||!hidden[p[1]]?.includes(stem)))return null;
   const relation=(elem(si)-elem(day)+5)%5,same=si%2===day%2;
   if(role!==(same?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[relation])return null;
   return {id:ref.split(' ')[0],pos,layer,role,stem,element:elem(si)};
  };
  const out={},expected={mbti_contradiction:'agreement',money:'earning'};
  for(const id of Object.keys(expected)){
   const s=secs.find(s=>s.id===id),receipt=c.chapters.find(s=>s.id===id),topic=expected[id],same=a=>JSON.stringify(a)===JSON.stringify([topic]);
   if(!s||!same(s.bodyTopics)||!same(receipt?.deliveredTopicIds)||!['body','bodyLabels','evidence'].every(k=>Array.isArray(s[k])&&s[k].length===1))return null;
   const parts=s.evidence[0].split(' / 해석: ');if(parts.length!==2||!parts[0].startsWith(topic+': '))return null;
   const refs=parts[0].slice(topic.length+2).split('; ');
   let role,repeat=false;
   if(id==='mbti_contradiction'){
    if(refs.length!==2||refs[0]!=='person.mbti')return null;
    const a=parse(refs[1]);if(!a||a.pos!=='month'||a.layer!=='stem')return null;
    role=a.role;
   }else{
    if(refs.length!==2&&refs.length!==3)return null;
    const a=parse(refs[0]),b=parse(refs[1]);
    if(!a||!b||a.role!=='상관'||a.pos!=='year'||a.layer==='stem'||b.pos!=='month'||
      (b.element-a.element+5)%5!==1)return null;
    role=b.role;
    if(role==='편재'&&b.layer==='stem'||role==='정재'&&b.layer!=='stem')return null;
    if(refs.length===3){
     const d=parse(refs[2]);if(!d||d.pos!=='hour'||d.layer!=='stem'||d.stem!==b.stem||d.role!==b.role||d.id===b.id)return null;
     repeat=true;
    }
    if(repeat!==(chart.hour[0]===b.stem))return null;
   }
   const row=genericFinalRows.find(r=>r.section===id&&r.role===role&&r.repeat===repeat&&r.oldBody===s.body[0]&&r.oldLabel===s.bodyLabels[0]&&r.suffix===parts[1]);
   if(!row)return null;
   let header={};
   if(id==='mbti_contradiction'){
    const known=({"편관":{"title":"행사 도중 뜻밖의 부탁을 받는다면","oldJudgment":"입력하신 MBTI 유형은 구체적인 사실과 참가자에게 미칠 영향을 먼저 살피는 방식을 뜻합니다. 사주에서는 그와 별도로 갑자기 사람이 빠졌을 때 어디까지 대신 맡기로 했는지도 살핍니다.","subtitle":"뜻밖의 부탁을 받았을 때","keyJudgment":"입력하신 MBTI에서는 구체적인 상황과 사람에게 미칠 영향을 살피는 선호를 읽습니다. 사주에서는 예상 밖의 부탁을 받았을 때 어디까지 맡을지도 따로 살핍니다."},"정재":{"title":"행사에 계속 참여하려면 드는 비용","oldJudgment":"입력하신 MBTI 유형은 구체적인 사실과 참가자에게 미칠 영향을 먼저 살피는 방식을 뜻합니다. 사주에서는 그와 별도로 정기적으로 열릴 때 부담할 참가비와 교통비가 얼마인지도 살핍니다.","subtitle":"함께하는 일이 계속될 때","keyJudgment":"입력하신 MBTI에서는 구체적인 상황과 사람에게 미칠 영향을 살피는 선호를 읽습니다. 사주에서는 그 선택으로 계속 부담할 비용도 따로 살핍니다."}})[role];
    if(!known||s.title!==known.title||s.keyJudgment!==known.oldJudgment)return null;
    header={subtitle:known.subtitle,keyJudgment:known.keyJudgment};
   }
   out[id]={index:0,label:row.label,text:row.text,...header};
  }
  return {topics:out,final:{...genericFinalSummary,body:[...genericFinalSummary.body],strengths:[...genericFinalSummary.strengths],watchouts:[...genericFinalSummary.watchouts],routines:[]}};
 }catch{return null;}
}

// Reader-only rephrasing of the existing, independently computed day-branch
// conflict topic. Reconstruct every ordered source location and exact old
// canonical body/evidence from the delivered chart; do not add a paid topic.
function natalClashReaderProjection(section,report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||section?.id!=='relationship'||report.sections.filter(s=>s.id==='relationship').length!==1||report.sections.find(s=>s.id==='relationship')!==section)return null;
  const topics=section.bodyTopics,receipt=report.meta.deliveryContract.chapters.find(x=>x.id==='relationship');
  if(!Array.isArray(topics)||topics.filter(x=>x==='conflict').length!==1||JSON.stringify(topics)!==JSON.stringify(receipt?.deliveredTopicIds)||!receipt.allowedTopicIds?.includes('conflict')||!['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===topics.length))return null;
  const index=topics.indexOf('conflict'),chart=report.meta.chart,branches='子丑寅卯辰巳午未申酉戌亥',stems='甲乙丙丁戊己庚辛壬癸';
  const animals=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'],positions={year:'태어난 해',month:'태어난 달',hour:'태어난 시간'};
  const valid=p=>typeof p==='string'&&p.length===2&&stems.includes(p[0])&&branches.includes(p[1]);
  if(!legalDeliveredNatalPillars(chart))return null;
  const db=branches.indexOf(chart.day[1]),day=animals[db],other=Object.entries(positions).filter(([k])=>valid(chart[k])&&(branches.indexOf(chart[k][1])-db+12)%12===6).map(([k,position])=>({position,branch:chart[k][1],animal:animals[branches.indexOf(chart[k][1])]}));
  const count=['','한','두','세'][other.length];if(!count)return null;
  const object=word=>(word.charCodeAt(word.length-1)-0xAC00)%28?'을':'를';
  const interpretation='태어난 날의 아래 글자는 '+day+object(day)+' 나타냅니다. '+other.map(r=>r.position+'의 아래 글자는 '+r.animal+object(r.animal)+' 나타냅니다.').join(' ')+' 전통 관계표에서는 태어난 날과 '+other.map(r=>r.position).join('·')+' 사이에 각각 마주 보는 배치가 확인됩니다. 전체 '+count+' 쌍입니다.';
  const oldScene='가령 두 사람이 함께 쓰는 물건을 한 사람은 그대로 보관하고 싶고, 다른 사람은 처분하고 싶다면 두 요구를 같은 물건에 동시에 그대로 적용할 수 없습니다. 어떤 요청을 먼저 처리할지 정하려면 실제 두 사람의 권한과 뜻을 따로 알아야 합니다.';
  const oldLimit='다른 배치와 비교해 어느 쪽이 더 강한지는 정하지 않았습니다. 실제 다툼이나 관계의 끝을 예측하는 것도 아닙니다.';
  const condition='출생일 '+chart.day[1]+'와 출생 당시 '+other.map(r=>r.position+' '+r.branch).join(' / ')+' 사이의 직접 충 '+count+' 쌍만 비교합니다. 실제 인간관계의 강약이나 사건은 판단하지 않습니다.';
  const label=other.length===1?'태어난 날과 '+other[0].position.replace('태어난 ','')+'의 마주 보는 배치':'태어난 날과 '+count+' 자리의 마주 보는 배치';
  if(section.bodyLabels[index]!==label||section.body[index]!==interpretation+' '+oldScene+' '+oldLimit||section.evidence[index]!=='conflict: facts.natalClashes / 해석: '+interpretation+' / 조건: '+condition+' / 한계: '+oldLimit)return null;
  const hasFinal=word=>(word.charCodeAt(word.length-1)-0xAC00)%28!==0;
  const pairs=other.map(r=>'태어난 날의 '+day+(hasFinal(day)?'과 ':'와 ')+r.position+'의 '+r.animal);
  const subject=pairs.join(', ')+(hasFinal(other.at(-1).animal)?'이':'가')+(other.length>1?' 각각':'');
  const first='전통 사주에서는 '+subject+' 서로 반대편에 있는 배치로 풀이됩니다.';
  const scene='가령 함께 쓰는 물건을 한 사람은 남겨 두고 싶고 다른 사람은 정리하고 싶다면, 두 사람이 원하는 대로 동시에 할 수는 없겠지요. 누가 결정할 수 있는 물건인지, 서로 왜 그렇게 생각하는지 먼저 이야기해 볼 수 있습니다.';
  const limit=other.length===1?'이 풀이에서 확인한 것은 태어난 날과 '+other[0].position.replace('태어난 ','')+'의 글자 배치입니다. 실제로 다투거나 헤어질 일을 예측한 것은 아닙니다.':'이 풀이에서 확인한 것은 출생 때의 글자 배치입니다. 어느 관계가 더 강하거나 실제로 다투고 헤어질지는 알 수 없습니다.';
  return {index,label:'서로 다른 요구를 받아들일 때',text:[first,scene,limit].join('\n\n'),pairCount:other.length};
 }catch{return null;}
}
// Source grammar contracts, not profile/date matches. The browser
// reconstructs both selected natal role pairs and their exact delivered evidence.
const relationshipExpressionGrammar=[
  {
    "label": "전하고 싶은 말과 정하는 방식",
    "body": "태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고 태어난 날의 안쪽 글자는 이미 정한 방식을 바꾸자는 의견을 표현하는 뜻입니다. 두 글자는 같은 성질이며 어느 쪽이 다른 쪽을 돕거나 제약하는 방향으로 읽지 않습니다. 가령 가족이 다음 달에 함께할 행사에 대해 이야기한다고 해 봅시다. 행사 장소를 의논하고 싶다는 말과 기존처럼 한 사람이 날짜를 정하기보다 모두의 일정을 모아 날짜를 정하자는 요청은 다릅니다. 장소 이야기만 하면 날짜를 정하는 방식의 변경이 빠집니다. 날짜를 함께 정하자는 말만 하면 어디에서 무엇을 의논할지는 남습니다. 실제 상대방의 감정과 말투, 관계가 어떻게 될지는 알 수 없습니다.",
    "interpretation": "두 출처의 전통적 의미를 구별합니다.",
    "condition": "제시한 가상 상황에서만 비교합니다.",
    "limit": "실제 사건을 예측하지 않습니다."
  },
  {
    "label": "전하고 싶은 내용과 대화 방식의 변경 요청",
    "body": "내가 원하는 일을 전하는 것과 서로 결정하는 방식을 바꿔 달라고 부탁하는 일은 다릅니다. 전통 사주에서는 두 가지를 모두 말로 뜻을 전하는 방식으로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는 관계로 보지는 않습니다.\n\n친구와 여행을 준비하면서 다음 모임에서 숙소를 정하자고 말하는 건 만나서 나눌 이야기를 전한 겁니다. 그런데 상대가 내 일정을 듣기 전에 모임 날짜를 정하는 경우라면, 이번에는 내 일정도 듣고 날짜를 함께 정해 달라고 부탁할 수 있습니다. 숙소 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠지고, 내 일정을 먼저 들어 달라는 말만 하면 모임에서 어떤 이야기를 나누자는 건지 알 수 없습니다.\n\n실제 말투나 상대의 감정, 관계의 변화를 이 풀이로 알 수는 없습니다.",
    "interpretation": "태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다.",
    "condition": "가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다.",
    "limit": "이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."
  }
];
const relationshipExpressionClosenessGrammar=[
  {
    "label": "함께 나눌 몫이 정해질 때 바꿀 수 있는 약속",
    "body": "전통 사주에서는 함께 쓰는 시간이나 물건을 나누는 일이, 이미 정한 방식을 바꾸는 제안에 힘을 보태는 관계로 풀이합니다.\n\n예를 들어 가까운 사람이 번갈아 쓰던 물건을 한곳에 두고 함께 쓰자고 제안했다면, 먼저 각자가 사용할 시간과 옮겨야 할 물건을 나누어 생각해 보세요. 그 몫이 정해지면 새 방식을 실제로 의논하기가 쉬워집니다. 하지만 나누기로 한 시간만 정했다고 새로운 방식에 동의한 것은 아니며, 바꿀 내용도 따로 이야기를 나누어야 합니다.\n\n이 사례는 두 전통적인 뜻을 비교하기 위한 가정이며 실제 약속이나 관계의 성패는 알 수 없습니다.",
    "interpretation": "두 출처의 전통적 의미를 구별합니다.",
    "limit": "실제 사건을 예측하지 않습니다."
  },
  {
    "label": "함께 쓰는 비용과 서로 맡을 일",
    "body": "함께하기로 한 일을 계속하려면 그때마다 필요한 돈이나 물건도 꾸준히 마련해야 합니다. 이 사주에서는 함께 쓰는 비용과 물품을 관리하는 일이 서로 정한 약속을 지키는 데 도움이 된다고 풀이합니다.\n\n친구들과 정기적으로 만나 여행을 준비한다고 해 볼까요. 함께 쓰는 공간의 이용료나 준비물을 누가 얼마나 부담할지 정하면 모임을 이어 가기가 쉬워집니다. 그렇다고 비용을 나눈 사람들 중 누가 예약하거나 정리를 맡을지까지 저절로 정해지는 것은 아닙니다. 반대로 예약이나 정리 담당자만 정했다면 필요한 돈이나 물품을 어떻게 마련할지도 따로 정해야 합니다.\n\n이는 함께할 일을 준비하는 가상의 상황입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.",
    "interpretation": "두 출처의 전통적 의미를 구별합니다.",
    "limit": "실제 사건을 예측하지 않습니다."
  }
];
// Source-owned relationship triangle: retain exact original and paid receipt.
const promiseReaderCopy=Object.freeze({"title": "함께 쓰는 물건과 약속을 바꾸는 조건", "judgment": "물품을 마련하는 방법이 생겨도 반환 약속을 바꾸려면 다시 합의해야 합니다.", "label": "다른 물건을 구하는 일과 약속을 바꾸는 일", "body": "가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다. 전통 사주에서는 새 방법을 제안하는 일이 필요한 물건을 마련하는 데 도움이 되고, 물건을 마련하는 일이 정한 약속을 지키는 데 도움이 되는 관계로 풉니다. 하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.\n\n예를 들어 두 사람이 함께 읽을 책을 빌리고 일요일까지 돌려주기로 했다고 해 봅시다. 한 사람이 다른 곳에서 같은 책을 구하자고 제안하면 책을 빌릴 방법이 하나 더 생깁니다. 새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.\n\n책을 빌리는 이야기는 가정한 사례입니다. 상대가 실제로 동의할지, 감정이나 관계가 어떻게 달라질지, 세 관계 중 어느 쪽의 영향이 더 큰지는 알 수 없습니다.", "tail": "가까운 사람과 이미 정한 약속이 있을 때 새 방법을 찾는 것과 상대의 동의를 얻는 것은 다른 일입니다. 전통 사주에서는 태어난 날의 세 안쪽 글자를 바깥에서 필요한 물건을 마련하는 일, 서로 지키기로 한 책임, 기존 방식을 바꾸자는 제안으로 읽습니다. 다른 방법을 제안하면 필요한 물건을 구하는 데 도움이 될 수 있고, 물건을 구하면 맡은 약속을 지키는 데 도움이 될 수 있습니다. 다만 새 제안이 이미 정한 약속과 부딪칠 수도 있다고 풀이합니다. / 조건: 일지 지장간 {a}(편재) / 일지 지장간 {b}(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 필요한 도움이나 물품을 외부에서 마련하는 경로를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. 세 번째 출생일 안쪽 {c}(상관)은 {a}를 돕는 방향과 {b}을 제약하는 방향이 함께 계산된다. / 한계: 책 대여 이야기는 세 관계를 쉽게 떠올리기 위한 가상의 예입니다. 상대가 실제로 동의할지, 감정이나 관계에 어떤 변화가 있을지, 세 관계 중 어느 것이 더 강할지는 뜻하지 않습니다.", "newText": "가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다. 전통 사주에서는 새 방법을 제안하는 일이 필요한 물건을 마련하는 데 도움이 되고, 물건을 마련하는 일이 정한 약속을 지키는 데 도움이 되는 관계로 풉니다. 하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.\n\n예를 들어 두 사람이 함께 읽을 책을 빌리고 일요일까지 돌려주기로 했다고 해 봅시다. 한 사람이 다른 곳에서 같은 책을 구하자고 제안하면 책을 빌릴 방법이 하나 더 생깁니다. 새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있습니다. 다만 먼저 빌린 책을 일요일까지 돌려주기로 한 약속은 그대로입니다. 반환 약속 자체를 바꾸고 싶다면 다시 합의해야 합니다.\n\n책을 빌리는 이야기는 가정한 사례입니다. 상대가 실제로 동의할지, 감정이나 관계가 어떻게 달라질지, 세 관계 중 어느 쪽의 영향이 더 큰지는 알 수 없습니다."});
function relationshipPromiseProjection(section,report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||!root.REPORT_VALIDATOR?.validate||!verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||
   report.meta.targetYear!==2027||section?.id!=='relationship'||report.sections.filter(s=>s.id==='relationship').length!==1||report.sections.find(s=>s.id==='relationship')!==section)return null;
  const {chart,deliveryContract:c}=report.meta,v=c.valueDisclosure,rec=c.chapters.find(x=>x.id===section.id),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||v.independentPaidValueApproved!==false||v.knownPublicSourceOverlapTopicIds?.includes('relationship.closeness')||
   v.sameNatalPairAlreadyDeliveredTopicIds?.includes('relationship.closeness')||!legalDeliveredNatalPillars(chart)||Object.keys(chart).length!==4||!chart.hour||
   rec?.anchorTopic!=='closeness'||!same(rec.deliveredTopicIds,['closeness'])||!same(section.bodyTopics,['closeness'])||
   !['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===1))return null;
  const links=root.REPORT_BUYER_QUESTION_LINKS,linked=links?.locateDelivered?.(report);
  if(links?.chosenDomain?.(report.meta.readerDecision)!=='money'||linked?.related?.chapterId!=='money'||linked?.related?.topicId!=='spending')return null;
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const role=x=>root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole(chart.day[0],x),day=hidden[chart.day[1]],elem=x=>Math.floor(stems.indexOf(x)/2);
  if(stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10)return null;
  // Other natal citations must still correspond to the delivered chart. An
  // unrelated chart edit must not leave an old presentation proof enabled.
  const names={year:'연',month:'월',day:'일',hour:'시'};
  for(const chapter of report.sections)for(const entry of chapter.evidence||[]){
   const head=entry.split(' / 해석: ')[0].slice(entry.indexOf(': ')+2);
   for(const citation of head.split('; '))if(citation.startsWith('natal.')){
    const match=/^natal\.(year|month|day|hour)\.(stem|hidden\.([甲乙丙丁戊己庚辛壬癸])) \(([연월일시][간지]) ([甲乙丙丁戊己庚辛壬癸]) ([가-힣]+)\)$/.exec(citation);
    if(!match)return null;
    const [,pos,layer,h,position,stem,sourceRole]=match,visible=layer==='stem',pillar=chart[pos];
    if(position!==names[pos]+(visible?'간':'지')||(visible?pillar[0]!==stem:h!==stem||!hidden[pillar[1]]?.includes(stem))||sourceRole!==(visible&&pos==='day'?'일간':role(stem)))return null;
   }
  }
  const rr=['편재','정관','상관'],sets=rr.map(r=>day.filter(x=>role(x)===r));
  if(sets.some(x=>x.length!==1))return null;
  const [a,b,d]=sets.map(x=>x[0]),direction=(x,y)=>(elem(y)-elem(x)+5)%5;
  if(direction(a,b)!==1||direction(d,a)!==1||direction(d,b)!==2)return null;
  const refs=[a,b,d].map(x=>'natal.day.hidden.'+x),prefix='closeness: '+[a,b,d].map((x,i)=>refs[i]+' (일지 '+x+' '+rr[i]+')').join('; ');
  for(const prior of report.sections.slice(0,report.sections.indexOf(section)))for(const e of prior.evidence||[]){const p=e.split(' / 해석: ')[0];if(refs.every(x=>p.includes(x+' (')))return null;}
  const old=promiseReaderCopy,tail=old.tail.replaceAll('{a}',a).replaceAll('{b}',b).replaceAll('{c}',d);
  if(section.title!==old.title||section.keyJudgment!==old.judgment||section.bodyLabels[0]!==old.label||section.body[0]!==old.body||section.evidence[0]!==prefix+' / 해석: '+tail)return null;
  return {index:0,label:old.label,text:old.newText,formatOnly:true};
 }catch{return null;}
}
function promiseSummaryProjection(report,gate){
 const section=report?.sections?.find(x=>x.id==='relationship'),view=relationshipPromiseProjection(section,report,gate),f=report?.finalJudgment;
 if(!view||!f||JSON.stringify(f.watchouts)!=='["함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다."]')return null;
 return {...f,watchouts:['책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.']};
}
function relationshipExpressionFamilyProjection(section,report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||report?.meta?.targetYear!==2027||section?.id!=='relationship'||
   report.sections.filter(s=>s.id==='relationship').length!==1||report.sections.find(s=>s.id==='relationship')!==section)return null;
  const c=report.meta.deliveryContract,t=section.bodyTopics,receipt=c.chapters.find(r=>r.id==='relationship');
  if(c.actualChapterCount!==report.sections.length||c.actualTopicCount!==report.sections.reduce((n,s)=>n+(Array.isArray(s.bodyTopics)?s.bodyTopics.length:0),0)||c.chapters.length!==report.sections.length||c.valueDisclosure?.topicCount!==c.actualTopicCount)return null;
  if(!Array.isArray(t)||JSON.stringify(t)!==JSON.stringify(['closeness','expression'])||JSON.stringify(t)!==JSON.stringify(receipt?.deliveredTopicIds)||
   !receipt.allowedTopicIds?.includes('expression')||!receipt.allowedTopicIds?.includes('closeness')||
   c.valueDisclosure?.independentPaidValueApproved!==false||c.valueDisclosure?.knownPublicSourceOverlapTopicIds?.includes('relationship.expression')||
   !['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===2))return null;
  const chart=report.meta.chart,stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']},names={year:'연',month:'월',day:'일',hour:'시'};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),valid=p=>typeof p==='string'&&p.length===2&&stems.includes(p[0])&&branches.includes(p[1])&&stems.indexOf(p[0])%2===branches.indexOf(p[1])%2;
  if(!chart||Object.keys(chart).length!==4||!Object.keys(names).every(k=>valid(chart[k])))return null;
  const d=stems.indexOf(chart.day[0]),elem=x=>Math.floor(x/2),all=[];
  for(const pos of Object.keys(names)){
   const add=(stem,layer)=>{const i=stems.indexOf(stem),relation=(elem(i)-elem(d)+5)%5,role=(i%2===d%2?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[relation];all.push({id:'natal.'+pos+'.'+(layer==='stem'?'stem':'hidden.'+stem),pos,layer,stem,role,element:elem(i),position:names[pos]+(layer==='stem'?'간':'지')});};
   if(pos!=='day')add(chart[pos][0],'stem');
   for(const stem of hidden[chart[pos][1]])add(stem,'hidden');
  }
  // Canonical role selection: the first occurrence of each subtype in the
  // same ordered permitted natal ledger. Reject the separate exposure family
  // rather than reimplement its stronger priority rules in a reader.
  const eligible=all.filter(r=>['식신','상관'].includes(r.role));
  if(eligible.some(h=>h.pos==='month'&&h.layer==='hidden'&&eligible.some(v=>['year','hour'].includes(v.pos)&&v.layer==='stem'&&v.stem===h.stem&&v.role===h.role)))return null;
  const a=eligible.find(r=>r.role==='식신'),b=eligible.find(r=>r.role==='상관');
  if(!a||!b||a.pos!=='year'||a.layer!=='hidden'||b.pos!=='day'||b.layer!=='hidden'||a.element!==b.element)return null;
  const refs=[a.id,b.id],renderRefs=rs=>rs.map(r=>r.id+' ('+r.position+' '+r.stem+' '+r.role+')').join('; ');
  const evidence=(topic,rs,row)=>topic+': '+renderRefs(rs)+' / 해석: '+row.interpretation+' / 조건: '+row.condition+' / 한계: '+row.limit;
  const expr=relationshipExpressionGrammar.find((g,i)=>section.bodyLabels[1]===g.label&&section.body[1]===g.body&&section.evidence[1]===evidence('expression',[a,b],g)&&
   // The native historical literal was produced by an exact source contract;
   // do not extend it to additional unreviewed native raw shapes.
   (i===0||same(refs,['natal.year.hidden.丁','natal.day.hidden.丙'])));
  if(!expr)return null;
  // Reconstruct the prior closeness pair from the actual day hidden ledger,
  // using the server's pair-family priority. Exact body, label, evidence and
  // direction are required before selecting a different example.
  const day=all.filter(r=>r.pos==='day'&&r.layer==='hidden'),pairs=[
   [['비견','겁재'],['정관','편관']],[['식신','상관'],['정인','편인']],[['정재','편재'],['정관','편관']],
   [['비견','겁재'],['식신','상관']],[['정재','편재'],['정인','편인']],[['식신','상관'],['정재','편재']]
  ];
  let prior;for(const [first,second] of pairs){const p=day.find(r=>first.includes(r.role)),q=day.find(r=>second.includes(r.role));if(p&&q){prior=[p,q];break;}}
  if(!prior||(prior[1].element-prior[0].element+5)%5!==1)return null;
  const roles=prior.map(r=>r.role),alternate=same(roles,['겁재','상관']);
  if(!alternate&&!same(roles,['정재','정관']))return null;
  const oldClose=relationshipExpressionClosenessGrammar[alternate?0:1];
  const namesFor=alternate?['함께 사용할 자원과 나눌 몫','이미 정한 방식을 바꾸자는 제안']:['계속 관리할 공동 자원과 비용','서로 합의한 약속과 책임의 경계'];
  const scene=alternate?'함께 맡을 일과 의견을 나누는 가상 대화':'함께 쓰는 물품과 지킬 약속을 정하는 가상 상황';
  const condition=prior.map(r=>r.position+' 지장간 '+r.stem+'('+r.role+')').join(' / ')+'가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. '+scene+'에서 한쪽은 '+namesFor[0]+'를, 다른 쪽은 '+namesFor[1]+'를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다.';
  if(section.bodyLabels[0]!==oldClose.label||section.body[0]!==oldClose.body||section.evidence[0]!==evidence('closeness',prior,{...oldClose,condition}))return null;
  // A prior paragraph must not cite this exact pair. The delivery disclosure
  // already denies approval of independent paid value; never designate a
  // new paid insight here even when a later annual paragraph repeats it.
  for(const s of report.sections.slice(0,report.sections.indexOf(section)))for(const e of s.evidence||[]){
   const prefix=e.split(' / 해석: ')[0];if(refs.every(r=>prefix.includes(r+' (')))return null;
  }
  const opening='내가 원하는 것을 말하는 일과 함께 결정하는 방식을 바꿔 달라고 부탁하는 일은 다릅니다. 전통 사주에서는 두 가지 모두 뜻을 표현하는 것으로 읽지만, 어느 쪽이 다른 쪽을 돕거나 막는다고 보지는 않습니다.';
  const first=alternate?'예를 들어 가족과 저녁에 함께 볼 프로그램을 고른다고 해 볼까요. “오늘은 다큐멘터리를 보고 싶어요”는 내가 원하는 것을 말한 것입니다. 반면 평소 한 사람만 프로그램을 골랐다면 “이번부터 각자 보고 싶은 것을 하나씩 얘기하고 함께 골라요”라고 부탁할 수 있습니다. 이 말은 프로그램을 정하는 방식에 관한 요청입니다.':'예를 들어 가족 단체 대화방에서 식사 약속을 잡는다고 해 볼까요. “이번에는 집 근처에서 식사하면 좋겠어요”는 내가 원하는 내용을 전한 말입니다. 반면 “날짜를 정하기 전에 각자 가능한 시간을 먼저 확인했으면 좋겠어요”는 약속을 정하는 방식을 바꿔 달라는 부탁입니다.';
  const second=alternate?'보고 싶은 프로그램만 말하면 앞으로 함께 고르고 싶다는 부탁은 전해지지 않을 수 있습니다. 반대로 함께 고르자고만 하면 오늘 무엇을 보고 싶은지는 알 수 없습니다.':'원하는 장소만 말하면 약속을 어떻게 정할지에 관한 부탁이 빠질 수 있습니다. 반대로 날짜를 정하는 방법만 바꾸자고 하면 어디에서 만나고 싶은지 알 수 없습니다.';
  const limit='실제 말투나 상대의 반응, 관계의 변화는 이 풀이만으로 알 수 없습니다.';
  return {index:1,label:'내 의견을 전할 때 빠지기 쉬운 것',text:[opening,first,second,limit].join('\n\n')};
 }catch{return null;}
}

// Narrow source-owned hour reader fallback. These two independently edited
// role relations use exact delivered old prose + ordered source evidence,
// a legal chart, and the verified financial question context. No change to
// the earlier public month recap, chapter header, raw source, or paid scope.
const nativeHourRoleFamilyCopy={
 // Same canonical source relation as the isolated natal decoder's
 // resource:편관:편재 APPLICATIONS row. The scene below is a new reviewed
 // reader example, not retained provider-authored content or a new topic.
 '편관:편재':{
  direction:4,canonicalHourPair:true,oldLabel:'갑작스러운 책임의 조건',
  oldBody:'태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 태어난 시간의 안쪽 글자는 필요한 돈이나 물품을 마련하는 뜻입니다. 겉글자는 갑자기 생긴 요구와 책임을 살피는 뜻입니다. 갑작스러운 요구를 맡을 때 쓸 돈이나 물품을 마련할 길이 있는지가 책임을 감당하는 조건입니다.',
  evidenceSuffix:' / 해석: 태어난 시간의 안쪽 글자가 겉글자를 뒷받침합니다. 태어난 시간의 안쪽 글자는 필요한 돈이나 물품을 마련하는 뜻입니다. 겉글자는 갑자기 생긴 요구와 책임을 살피는 뜻입니다. / 조건: 갑작스러운 요구를 맡을 때 쓸 돈이나 물품을 마련할 길이 있는지가 책임을 감당하는 조건입니다. / 한계: 출생시간의 두 글자를 대조한 전통 풀이의 범위이며 실제 행동이나 결과는 확인되지 않습니다.',
  // Adjacent free recap stays untouched. Its independently reviewed role
  // grammar and full evidence must still match, not just its two references.
  freeRecapProof:{
   monthRole:'겁재',mainRole:'정관',
   label:'함께 쓸 몫과 맡은 역할 복습',
   body:'태어난 달의 겉글자는 공동 자원을 나누는 뜻이고, 중심 안쪽 글자는 정해진 역할과 규칙을 맡는 뜻입니다. 전통 계산에서는 안쪽 글자의 뜻이 겉글자의 뜻을 제약하는 방향입니다. 예를 들어 무료 풀이에서 보았듯 공동 자원의 사용 몫을 결정하는 상황에서 각자가 쓸 몫이 정해졌다고 사용을 승인하거나 이상이 없는지 확인할 사람까지 정해진 것은 아닙니다. 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다.',
   evidenceSuffix:' / 해석: 정해진 역할과 규칙의 뜻이 공동 자원을 나누는 뜻을 제약하는 계산 방향입니다. / 조건: 무료 출생월 풀이에서 이미 살핀 공동 자원의 사용 몫과 역할·승인·검수의 기준을 복습합니다. / 한계: 실제 공동 자원이나 성격의 정도, 행동 결과를 판단하지 않습니다.'
  },
  label:'뜻밖의 부탁을 감당할 조건',
  text:'전통 사주에서는 필요한 돈이나 물품을 마련하는 일이 뜻밖의 부탁을 어디까지 맡을 수 있는지 정할 때 도움이 되는 관계로 풀이합니다.\n\n예를 들어 야외 행사에 비를 막을 천막을 준비해 달라는 부탁을 갑자기 받았다고 해 보세요. 천막을 빌릴 곳과 필요한 비용, 행사 전에 가져올 수 있는지를 알아보면 어디까지 맡을 수 있을지 판단하는 데 도움이 됩니다. 준비하기 어렵다면 다른 사람이 맡아야 할 부분을 미리 이야기할 수 있습니다.\n\n이 사례는 두 뜻의 전통적 관계를 설명하기 위한 가정이며 실제로 부탁을 받거나 일을 맡았다는 뜻은 아닙니다.'
 },
 '겁재:편재':{
  direction:2,oldLabel:'공동 부담과 외부 자원',
  oldBody:'태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 겉글자는 함께 쓰는 자원의 몫을 나누는 뜻이고 안쪽 글자는 밖에서 필요한 돈과 재료를 마련하는 질문입니다. 두 사람이 필요한 장비를 함께 빌린다고 가정하면 빌려 올 곳을 알아도 각자의 부담액이 결정되지 않으면 내가 지불할 금액을 계산할 수 없습니다. 실제 자산이나 행동을 확인한 것은 아닙니다.',
  label:'함께 부담할 몫과 마련할 물건',text:'전통 사주에서는 함께 쓸 돈이나 물건의 몫을 정하는 일이, 밖에서 필요한 자원을 마련할 때의 조건이 되는 관계로 풀이합니다.\n\n가령 두 사람이 장비를 함께 빌리려 한다면, 빌릴 곳을 알아보는 것과 각자 얼마나 부담할지를 정하는 일은 별개입니다. 부담할 몫에 맞춰 어떤 대여 조건을 검토할 수 있을지 달라질 수 있습니다.\n\n이는 준비할 자원을 판단할 때 참고할 조건이며 실제 자산이나 지출을 확인한 내용은 아닙니다.'
 },
 '상관:정재':{
  direction:1,oldLabel:'새 계획과 반복 비용',
  oldBody:'태어난 시간의 겉글자가 안쪽 글자를 뒷받침합니다. 겉글자는 기존 방법을 바꿔 제안하는 뜻이고, 안쪽 글자는 반복 비용을 꾸준히 관리하는 질문입니다. 가령 난방 시간을 바꾸는 계획을 세워도 바뀐 요금의 월별 차이를 비교하지 않으면 반복해서 낼 비용은 알 수 없습니다. 실제 지출 내역은 알 수 없습니다.',
  label:'새로운 계획과 계속 드는 비용',text:'전통 사주에서는 기존 방법을 바꾸어 제안하는 일이 반복해서 드는 비용을 관리하는 데 도움이 되는 관계로 풀이합니다.\n\n예를 들어 집의 난방 시간을 바꾸려 한다면, 바뀐 시간에 생활하기 불편한 점은 없는지와 이후 난방비가 얼마나 달라지는지를 함께 확인해 볼 수 있습니다. 시간을 바꾸었다고 비용이 반드시 줄어드는 것은 아닙니다.\n\n이는 방법과 지출 조건을 비교하는 가상의 예이며 실제 지출이나 절약 효과를 확인한 것은 아닙니다.'
 },
 // Same-role public month recap + a separately verified hour pair. The
 // original authored evidence is matched verbatim, not the older generic
 // evidence grammar. This is reader display only.
 '편인:정재':{
   "direction": 3,
   "oldLabel": "이해한 조건과 계속 감당할 비용",
   "oldBody": "태어난 시간의 안쪽 글자가 겉글자를 제약합니다. 태어난 시간의 안쪽 글자는 반복해서 드는 비용을 관리하는 뜻이고, 겉글자는 처음 접하는 내용을 스스로 이해하는 뜻입니다. 가령 매달 이용료를 내는 외국어 수업을 알아본다고 해 봅시다. 수업 설명을 읽고 수업 방식을 충분히 이해하더라도, 매달 정해진 비용을 내며 원하는 기간 동안 참여할 수 있을지는 별도로 확인해야 합니다. 비용을 마련할 수 있다면 수업에서 배우는 내용이 내가 필요한 것과 맞는지도 확인해 보세요. 이처럼 이해한 내용과 계속 이용할 수 있는 조건은 구별해서 살피는 풀이입니다. 실제로 수업을 듣거나 비용을 냈다는 뜻은 아닙니다.",
   "evidenceSuffix": " / 해석: 태어난 시간의 안쪽에 있는 반복 비용 관리의 뜻이 겉에 있는 독자적 이해의 뜻을 제약하는 전통 관계입니다. / 조건: 매달 이용료를 내는 수업에서 수업 설명을 이해하는 일과 계속 비용을 감당할 조건을 구별하는 가상 상황입니다. / 한계: 실제 수업 참여, 지출 기록, 능력이나 선택 결과를 확인하지 않았습니다.",
   "label": "이해한 내용과 감당할 비용",
   "text": "전통 사주에서는 매달 감당할 비용이 처음 접하는 내용을 이해하고 적용할 때 고려해야 할 조건이 된다고 풀이합니다.\n\n예를 들어 매달 수업료를 내는 외국어 강좌를 알아본다면, 수업 방식이 필요한 배움과 맞는지 설명을 읽어 볼 수 있습니다. 그 비용을 원하는 기간 동안 계속 감당할 수 있는지도 확인해야 합니다. 반대로 수업료를 낼 수 있어도 필요한 내용을 배울 수 있는지는 별도로 확인해야 합니다.\n\n이는 어떤 조건을 검토할지 설명하는 예이지 실제 수업 참여나 지출, 학습 결과를 확인한 내용은 아닙니다.",
   "deferredFreeRecap": {
     "role": "상관",
     "oldLabel": "태어난 달의 두 글자 복습",
     "oldBody": "태어난 달의 겉글자와 중심 안쪽 글자는 모두 기존 방식과 다른 방법을 제안하는 질문을 다룹니다. 전통 계산에서는 같은 성질에 속하는 글자지만 실제 능력이 더 강하다는 뜻은 아닙니다. 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다.",
     "evidenceSuffix": " / 해석: 태어난 달의 겉글자와 중심 안쪽 글자는 모두 기존 방식과 다른 방법을 제안하는 질문을 다룹니다. 전통 계산에서는 같은 성질에 속하는 글자지만 실제 능력이 더 강하다는 뜻은 아닙니다. / 조건: 태어난 달에 계산된 두 글자의 뜻만 비교하는 복습입니다. / 한계: 이 계산으로 실제 행동이나 성과를 확인하지는 않습니다.",
     "label": "출생월 풀이: 새로운 방법 제안",
     "text": "태어난 달의 겉글자와 중심 안쪽 글자에서는 모두 익숙한 방식을 바꾸거나 새로운 방법을 제안하는 뜻을 읽습니다. 같은 뜻이 반복되더라도 실제로 변화를 잘 만들거나 더 강한 성격을 가졌다는 뜻은 아닙니다. 기존 무료 풀이의 복습입니다."
   }
 }
};
// Check all delivered natal citations against the chart before this more
// exact family is selected. The report does not contain a birth date to
// reconstruct, so this is citation/role consistency, not a calendar audit.
function nativeHourDeferredNatalCitations(report,chart,hidden,role){
 const names={year:'연',month:'월',day:'일',hour:'시'};
 for(const s of report.sections){
  if(!Array.isArray(s.evidence)||s.evidence.length!==s.bodyTopics.length)return false;
  for(let i=0;i<s.evidence.length;i++){
   const e=s.evidence[i],prefix=s.bodyTopics[i]+': ';
   if(typeof e!=='string'||!e.startsWith(prefix)||!e.includes(' / 해석: '))return false;
   const refs=e.slice(prefix.length,e.indexOf(' / 해석: ')).split('; '),seen=new Set();
   const add=id=>{if(seen.has(id))return false;seen.add(id);return true;};
   // Every citation must be a nonempty unique known source ID. This family
   // only has three verified non-natal source shapes; an unrecognized or
   // out-of-topic reference is not silently ignored.
   for(const citation of refs){
    if(!citation)return false;
    if(citation==='person.mbti'){
     if(s.id!=='mbti_contradiction'||!/^[EI][SN][TF][JP]$/.test(report.meta.mbti)||!add(citation))return false;
     continue;
    }
    if(citation==='facts.annualTenGods'){
     if(s.id!=='year_2027'||s.bodyTopics[i]!=='change'||!add(citation))return false;
     continue;
    }
    if(citation.startsWith('annual.')){
     const annualStem='甲乙丙丁戊己庚辛壬癸'[(report.meta.targetYear-4)%10],annualRole=role(annualStem);
     if(s.id!=='year_2027_career'||s.bodyTopics[i]!=='change'||!annualRole||
      citation!=='annual.stem ('+report.meta.targetYear+'년 천간 '+annualStem+' '+annualRole+')'||!add('annual.stem'))return false;
     continue;
    }
    const m=/^natal\.(year|month|day|hour)\.(stem|hidden\.([甲乙丙丁戊己庚辛壬癸])) \(([연월일시][간지]) ([甲乙丙丁戊己庚辛壬癸]) ([가-힣]+)\)$/.exec(citation);
    if(!m)return false;
    const [,pos,layer,h,position,stem,sourceRole]=m,visible=layer==='stem',pillar=chart[pos];
    if(!add('natal.'+pos+'.'+layer))return false;
    if(position!==names[pos]+(visible?'간':'지')||
     (visible?pillar[0]!==stem:h!==stem||!hidden[pillar[1]]?.includes(stem))||
     sourceRole!==(visible&&pos==='day'?'일간':role(stem)))return false;
   }
  }
 }
 return true;
}
function nativeHourDeferredFreeRecap(section,report,chart,hidden,role,inner,row){
 const f=row.deferredFreeRecap,stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
 if(!f||report.meta.targetYear!==2027||report.meta.readerDecision!=='적금을 유지할지 대출을 상환할지 고민입니다.')return null;
 // A legal sexagenary pair can still be inconsistent with the year/month
 // or day/hour stem relationship. Reject those forged combinations.
 const yearStem=stems.indexOf(chart.year[0]),dayStem=stems.indexOf(chart.day[0]),monthOffset=(branches.indexOf(chart.month[1])-2+12)%12,hourBranch=branches.indexOf(chart.hour[1]);
 if(stems.indexOf(chart.month[0])!==(yearStem%5*2+2+monthOffset)%10||
   stems.indexOf(chart.hour[0])!==(dayStem%5*2+hourBranch)%10)return null;
 // The paid extension's hidden stem was not already present anywhere else
 // in the natal chart. A merely public-visible role check is insufficient.
 if(['year','month','day'].some(k=>chart[k][0]===inner||hidden[chart[k][1]].includes(inner))||chart.hour[0]===inner)return null;
 // The particular already-public authoring proof was a same-role month
 // with an unambiguous sole hidden stem, and a separate optional day-clash
 // question. Do not promote that question or claim it was delivered.
 const monthStem=chart.month[0],monthHidden=hidden[chart.month[1]];
 if(monthHidden.length!==1||monthStem!==monthHidden[0]||role(monthStem)!==f.role)return null;
 const opposite=branches[(branches.indexOf(chart.day[1])+6)%12];
 if(!['year','month','hour'].some(k=>chart[k][1]===opposite))return null;
 const relationship=report.meta.deliveryContract.chapters.find(c=>c.id==='relationship');
 if(!relationship?.allowedTopicIds?.includes('conflict')||!nativeHourDeferredNatalCitations(report,chart,hidden,role))return null;
 const expected='strength: natal.month.stem (월간 '+monthStem+' '+f.role+'); natal.month.hidden.'+monthHidden[0]+' (월지 '+monthHidden[0]+' '+f.role+')'+f.evidenceSuffix;
 if(section.bodyLabels[1]!==f.oldLabel||section.body[1]!==f.oldBody||section.evidence[1]!==expected)return null;
 return {index:1,label:f.label,text:f.text};
}
// Reader-only canonical independent hour-pair projection: exact role, direction,
 // source path, original label/body/evidence and verified scope; no dates.
function nativeHourUnderstandingProjection(section,report,gate){
 try{
  const {chart,deliveryContract:c}=report.meta,v=c.valueDisclosure;
  if(!verifiedReaderFlowGate(report,gate)||report.meta.targetYear!==2027||!legalDeliveredNatalPillars(chart)||!chart.hour||Reflect.ownKeys(chart).length!==4||
    c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||v.independentPaidValueApproved!==false||
    v.knownPublicSourceOverlapTopicIds?.includes('saju_core.temperament')||
    !v.knownPublicSourceOverlapTopicIds?.includes('saju_core.strength')||
    v.sameNatalPairAlreadyDeliveredTopicIds?.includes('saju_core.temperament'))return null;
  const linked=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered?.(report);
  if(linked?.related?.chapterId!=='career'||linked?.related?.topicId!=='growth')return null;
  const rec=c.chapters.find(x=>x.id==='saju_core'),stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
  const hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  if(rec?.anchorTopic!=='strength'||JSON.stringify(rec.allowedTopicIds)!=='["temperament","strength"]'||JSON.stringify(rec.deliveredTopicIds)!=='["temperament","strength"]'||JSON.stringify(section.bodyTopics)!=='["temperament","strength"]'||!['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===2))return null;
  const role=x=>root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole(chart.day[0],x),outer=chart.hour[0];
  if(role(outer)!=='편인'||stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
    stems.indexOf(outer)!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10)return null;
  const candidates=hidden[chart.hour[1]].filter(x=>role(x)==='식신');
  if(candidates.length!==1)return null;const inner=candidates[0];
  if((Math.floor(stems.indexOf(inner)/2)-Math.floor(stems.indexOf(outer)/2)+5)%5!==2||outer===inner||
    ['year','month','day'].some(k=>(k!=='day'&&chart[k][0]===inner)||hidden[chart[k][1]].includes(inner)))return null;
  const interpretation='태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 태어난 시간의 겉글자는 새 정보를 이해하는 방식, 안쪽 글자는 결과물을 준비하는 순서를 가리킵니다.';
  const condition='이해가 덜 됐다면 결과물을 보여줄 순서부터 정해도 무엇을 보여줄지 기준이 비기 쉽다는 풀이입니다.';
  const evidence='temperament: natal.hour.stem (시간 '+outer+' 편인); natal.hour.hidden.'+inner+' (시지 '+inner+' 식신) / 해석: '+interpretation+' / 조건: '+condition+' / 한계: 출생시간의 두 글자를 대조한 전통 풀이의 범위이며 실제 행동이나 결과는 확인되지 않습니다.';
  if(section.bodyLabels[0]!=='결과를 보여주기 전의 조건'||section.body[0]!==interpretation+' '+condition||section.evidence[0]!==evidence)return null;
  const keyJudgment=role(chart.month[0])==='비견'&&role(chart.year[0])==='편재'&&section.keyJudgment==='태어난 달에서는 자기 몫을, 태어난 해에서는 자원 활용을 살피는 뜻이 확인됩니다.'?'태어난 달의 풀이에서는 각자 맡을 몫을, 태어난 해의 풀이에서는 필요한 자원을 활용할 방법을 살펴봅니다.':undefined;
  return {index:0,keyJudgment,label:'새로 배운 것을 결과로 보여 주기 전에',text:'새로 배운 내용을 충분히 이해하지 못한 채 보여 줄 순서부터 정하면, 정작 어떤 내용을 보여 줘야 할지 막막해질 수 있습니다.\n\n태어난 시간의 두 글자를 비교하는 전통 풀이에서는 새 정보를 제대로 이해하지 못하면 결과물을 준비하는 데 제약이 생길 수 있다고 봅니다. 실제 능력이나 성과를 판단한 내용은 아닙니다.'};
 }catch{return null;}
}
function nativeHourRoleFamilyProjection(section,report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||section?.id!=='saju_core'||report.sections.filter(s=>s.id==='saju_core').length!==1||report.sections.find(s=>s.id==='saju_core')!==section||
    !root.REPORT_VALIDATOR?.validate||!verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||coreReaderProjection(section,report)!==section||genericLearningCoreProjection(section,report,gate))return null;
  const understanding=nativeHourUnderstandingProjection(section,report,gate);if(understanding)return understanding;
  const {chart,deliveryContract:c,readerDecision:q}=report.meta,v=c.valueDisclosure,links=root.REPORT_BUYER_QUESTION_LINKS,linked=links?.locateDelivered?.(report);
  if(!chart||typeof chart!=='object'||Array.isArray(chart)||Reflect.ownKeys(chart).length!==4||!['year','month','day','hour'].every(k=>Object.hasOwn(chart,k))||
    !legalDeliveredNatalPillars(chart)||!chart.hour||links?.chosenDomain?.(q)!=='money'||linked?.related?.chapterId!=='money'||linked?.related?.topicId!=='spending'||
    c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||c.actualChapterCount!==report.sections.length||!Array.isArray(c.chapters)||c.chapters.length!==report.sections.length||
    c.chapters.some((r,i)=>r.id!==report.sections[i].id||JSON.stringify(r.deliveredTopicIds)!==JSON.stringify(report.sections[i].bodyTopics))||c.actualTopicCount!==report.sections.reduce((n,s)=>n+s.bodyTopics.length,0)||
    v?.independentPaidValueApproved!==false||v.topicCount!==c.actualTopicCount||!v.knownPublicSourceOverlapTopicIds?.includes('saju_core.strength')||v.knownPublicSourceOverlapTopicIds.includes('saju_core.temperament')||
    v.sameNatalPairAlreadyDeliveredTopicIds?.includes('saju_core.temperament'))return null;
  const receipt=c.chapters.find(r=>r.id==='saju_core');
  if(receipt?.anchorTopic!=='strength'||JSON.stringify(receipt.allowedTopicIds)!=='["temperament","strength"]'||JSON.stringify(section.bodyTopics)!=='["temperament","strength"]'||
    !['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===2))return null;
  const stems='甲乙丙丁戊己庚辛壬癸',hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const role=stem=>root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole?.(chart.day[0],stem),outer=chart.hour[0],a=role(outer);
  const publicRoles=[chart.year[0],chart.month[0],hidden[chart.month[1]][0],outer].map(role);
  if(publicRoles.some(x=>!x))return null;
  const candidates=hidden[chart.hour[1]].filter(x=>['정재','편재'].includes(role(x))&&!publicRoles.includes(role(x)));
  if(candidates.length!==1)return null;const inner=candidates[0],b=role(inner),row=nativeHourRoleFamilyCopy[a+':'+b];
  if(!row||(Math.floor(stems.indexOf(inner)/2)-Math.floor(stems.indexOf(outer)/2)+5)%5!==row.direction)return null;
  const expected='temperament: natal.hour.stem (시간 '+outer+' '+a+'); natal.hour.hidden.'+inner+' (시지 '+inner+' '+b+')'+
   (row.evidenceSuffix||' / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.');
  if(section.bodyLabels[0]!==row.oldLabel||section.body[0]!==row.oldBody||section.evidence[0]!==expected)return null;
  if(row.canonicalHourPair){
   const branches='子丑寅卯辰巳午未申酉戌亥',monthStem=chart.month[0],main=hidden[chart.month[1]][0];
   if(q!=='적금을 유지할지 대출을 상환할지 고민입니다.'||v.kind!=='report-value-disclosure-v2'||v.scope!=='delivered'||
    stems.indexOf(monthStem)!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
    stems.indexOf(outer)!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10||
    ['year','month','day'].some(k=>(k!=='day'&&chart[k][0]===inner)||hidden[chart[k][1]].includes(inner))||outer===inner)return null;
   const free=row.freeRecapProof;
   if(!free||role(monthStem)!==free.monthRole||role(main)!==free.mainRole||
    (Math.floor(stems.indexOf(main)/2)-Math.floor(stems.indexOf(monthStem)/2)+5)%5!==3)return null;
   const recapPrefix='strength: natal.month.stem (월간 '+monthStem+' '+free.monthRole+'); natal.month.hidden.'+main+' (월지 '+main+' '+free.mainRole+')';
   if(section.bodyLabels[1]!==free.label||section.body[1]!==free.body||section.evidence[1]!==recapPrefix+free.evidenceSuffix)return null;
  }
  if(row.deferredFreeRecap){
   const freeRecap=nativeHourDeferredFreeRecap(section,report,chart,hidden,role,inner,row);
   if(!freeRecap)return null;
   return {index:0,label:row.label,text:row.text,freeRecap};
  }
  return {index:0,label:row.label,text:row.text};
 }catch{return null;}
}
function coreReaderProjection(section,report){
 if(section?.id==='saju_core'&&report?.meta?.readerDecision==='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.'&&
    report.meta.deliveryContract?.actualChapterCount===7&&root.REPORT_VALIDATOR?.validate&&
    genericLearningScopeProjection(report,root.REPORT_VALIDATOR.validate(report))){
  const row=reviewedReverseWorkCore(section,report);
  if(row)return {...section,...row.view,body:[...row.view.body],bodyLabels:[...row.view.bodyLabels]};
 }

 if(section?.id==='saju_core'&&root.REPORT_VALIDATOR?.validate){const current=answeredWorkCoreProjection(report,root.REPORT_VALIDATOR.validate(report));if(current)return {...section,...current.core,body:[...current.core.body],bodyLabels:[...current.core.bodyLabels]};}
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
const reviewedIsfpAnnualReference={"meta":{"mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"view":{"label":"계산 참고: 태어난 날과 2027년","text":"전통 사주에서 태어난 날은 개, 2027년은 양으로 표시합니다. 관계표에서 개와 양은 두 가지 세부 분류에 해당합니다. 하지만 서로 마주 보는 조합이나 짝이 되는 조합은 아닙니다. 분류가 두 가지라고 해서 실제 일이 두 번 일어난다는 뜻도 아닙니다.\n\n태어난 날과 태어난 시간을 나타내는 글자 사이에도 별도의 관계가 표시되어 있습니다.\n\n어느 관계가 더 강한지, 실제 인간관계에 어떤 변화가 생길지는 이 표만으로 알 수 없습니다. 이 항목은 구체적인 사건 풀이가 아니라 계산 참고입니다."}};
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
 if(!match)return null;
 const current=reviewedIsfpAnnualReference;
 const isCurrentReference=match===reviewedAnnualDayRows[0]&&
  report.meta.mbti===current.meta.mbti&&report.meta.readerDecision===current.meta.readerDecision&&
  JSON.stringify(report.meta.deliveryContract)===JSON.stringify(current.meta.deliveryContract);
 const view=isCurrentReference?current.view:match.view;
 return {index,label:view.label,text:view.text};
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
const coherentDimensions={"S":["확인한 사실부터 보기","새 정보를 받아들일 때 구체적인 사실과 직접 경험부터 살피는 방식을 선호한다는 뜻입니다. 자료에 적힌 내용과 아직 확인하지 못한 부분을 나눠 두면 무엇을 더 알아야 하는지 분명해집니다. 실제 기억력이나 정보 판단의 정확성을 평가한 것은 아닙니다."],"N":["정보 사이의 연결 살피기","새 정보를 받아들일 때 서로 어떻게 연결되고 어떤 가능성이 있는지를 먼저 떠올리는 방식을 선호한다는 뜻입니다. 여러 가능성을 생각하더라도 확인된 정보와 아직 가정인 부분을 나눠 볼 수 있습니다. 실제 창의력이나 판단의 정확성을 측정한 것은 아닙니다."],"T":["같은 기준으로 선택하기","선택할 때 앞뒤가 맞는지, 같은 기준으로 비교할 수 있는지를 먼저 살피는 방식을 선호한다는 뜻입니다. 상황이 다르면 어느 경우에 예외를 둘 수 있는지도 따져볼 수 있습니다. 실제 지능이나 공감 능력, 판단의 우열을 평가한 것은 아닙니다."],"F":["중요한 가치와 다른 사람의 입장","선택할 때 자신이 중요하게 여기는 가치와 다른 사람에게 미칠 영향을 먼저 살피는 방식을 선호한다는 뜻입니다. 선택의 영향을 받는 사람이 있다면 그 입장을 함께 고려하는 기준입니다. 실제 친절함이나 공감 능력, 논리적 판단 능력을 평가한 것은 아닙니다."],"I":["혼자 생각을 정리할 시간","다른 사람과 이야기하기 전에 혼자 생각을 정리하는 편이 편안하다는 뜻입니다. 의견을 말하기 전에 궁금한 점을 적어 두는 것도 한 방법이겠지요. 말수가 적거나 사람을 사귀기 어렵다는 뜻은 아닙니다."],"E":["이야기를 나누며 생각 정리하기","다른 사람과 대화하거나 같이 활동하면서 생각을 정리하는 편을 선호한다는 뜻입니다. 대화 중 새 질문이나 관점을 발견할 수도 있습니다. 실제 말수나 사회성을 평가한 것은 아닙니다."],"J":["일정을 미리 정해 두기","결정할 일을 먼저 정하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다. 마감이 있는 일과 미리 정하기 어려운 일을 구별해 두면 상황이 달라져도 계획을 조정할 수 있습니다. 실제 성실함이나 마감 준수 여부를 평가한 것은 아닙니다."],"P":["새 상황에 맞춰 바꿀 여유","새로운 정보가 들어올 때 계획을 바꿀 여지를 남겨 두는 쪽을 선호한다는 뜻입니다. 바꿀 수 있는 일정과 기다리면 선택할 기회가 사라지는 일을 나눠 생각할 수 있습니다. 일을 미루거나 마감을 어기는 사람이라는 뜻은 아닙니다."]};
function mbtiReaderProjections(section,report){
 const previous=legacyDimensionProjections(section,report),type=report?.meta?.mbti;
 const natural=section?.id==='mbti_contradiction'?canonicalMbtiAgreementReader(section,report,root.REPORT_VALIDATOR?.validate?.(report)):null;
 const add=rows=>natural?[natural,...rows]:rows;
 const table={information:1,judgment:2,energy:0,planning:3},notice="아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.";
 const withNotice=rows=>rows.map((row,i)=>i===0?{...row,text:notice+'\n\n'+row.text}:row);
 if(root.REPORT_NATIVE_MBTI_HEADER_VIEW?.verified(section,report)===true){
  return add(withNotice(previous.map(p=>{const key=section.bodyTopics[p.index],row=coherentDimensions[type[table[key]]];return row?{index:p.index,label:row[0],text:row[1]}:p;})));
 }
 if(root.REPORT_NATIVE_MBTI_GROUPED_STRESS_VIEW?.project(section,report)){
  // Exact independently verified grouped reader artifact only.
  return withNotice(['energy','planning'].map(key=>{const index=section.bodyTopics.indexOf(key),row=coherentDimensions[type[table[key]]];return {index,label:row[0],text:row[1]};}).filter(p=>p.index>=0));
 }
 return add(previous);
}
function legacyDimensionProjections(section,report){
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
const reviewedNativeChapterSubtitles=[{"meta":{"chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"targetYear":2027,"mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":12,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":12,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"section":{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},"title":"새 방법을 제안하기 전에"},{"meta":{"chart":{"year":"癸卯","month":"乙丑","day":"癸亥","hour":"壬戌"},"targetYear":2027,"mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact","new_triad","root_contrast"],"deliveredTopicIds":["change","new_triad","root_contrast"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":6,"actualTopicCount":12,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":12,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"section":{"id":"career","title":"낯선 방법을 익혀 결과로 확인하기","keyJudgment":"새 방법의 원리를 이해했다면 실제로 원하는 결과가 나왔는지도 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["새로운 방법의 원리와 실제 결과"],"body":["전통 사주에서 이 조합은 낯선 방법의 원리를 이해하는 일이 완성품을 만드는 방법에 제한을 두는 관계로 봅니다. 사용법을 이해한 것과 실제로 일을 제대로 마친 것은 다릅니다.\n\n처음 쓰는 사진 편집 프로그램으로 행사 안내 사진을 만든다고 가정해 봅시다. 글자 크기와 사진 해상도 설정이 왜 필요한지 이해하더라도, 완성한 이미지가 휴대전화에서 글씨를 읽을 수 있는 상태인지 확인해야 합니다. 반대로 사진이 한 번 잘 나왔어도 어떤 설정 덕분이었는지 알아야 다음 작업에 같은 방법을 적용할 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.辛 (월지 辛 편인); natal.year.hidden.乙 (연지 乙 식신) / 해석: 낯선 방법을 이해하는 일과 그 방법으로 일을 제대로 마치는 일은 따로 확인해야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성된 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},"title":"낯선 방법을 익혀 결과로 확인하기"},{"meta":{"chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"targetYear":2027,"mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"section":{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},"title":"배운 방법과 완성한 결과"},{"meta":{"chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"targetYear":2027,"mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"section":{"id":"year_2027","title":"2027년 준비한 일을 마치는 조건","keyJudgment":"준비한 일을 실제 결과로 마치는 방법을 살펴봅니다.","mood":"reflective","bodyTopics":["change"],"bodyLabels":["준비를 끝내고 결과를 보여 주기"],"body":["2027년에는 전통 사주 풀이를 통해 배운 내용을 실제 결과로 완성하는 일에 주목할 수 있습니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n동네 축제에서 작은 전시를 준비한다고 가정해 봅시다. 작품을 만드는 방법을 알아도 전시 날짜까지 어떤 작품을 몇 점 걸어야 하는지 정하지 않았다면 완성된 결과를 보여 주기 어렵습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."],"evidence":["change: facts.annualTenGods / 해석: 2027년의 전통 분류 식신: 배운 것을 써서 결과물을 완성하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."]},"title":"2027년 준비한 일을 마치는 조건"},{"meta":{"chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"targetYear":2027,"mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"section":{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]},"title":"기존 방법을 바꿔 볼 때"},{"meta":{"chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"targetYear":2027,"mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"section":{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.year.hidden.戊 (연지 戊 정인); natal.month.hidden.壬 (월지 壬 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 달의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 월지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},"title":"새 방법을 제안하기 전에"},{"meta":{"chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"targetYear":2027,"mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"section":{"id":"year_2027","title":"2027년 뜻밖의 부탁을 맡는 조건","keyJudgment":"이미 맡은 일과 갑자기 추가된 부탁을 따로 생각해 봅니다.","mood":"reflective","bodyTopics":["change"],"bodyLabels":["갑자기 생긴 부탁을 맡을지"],"body":["전통 사주로 보는 2027년 풀이는 기존에 맡은 일과 뜻밖에 들어온 부탁을 구별하는 데 주목합니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n여행 출발 전날 친구가 다른 사람의 짐도 실어 달라고 부탁한다고 해 봅시다. 원래 맡은 짐과 추가 짐의 부피, 전달할 장소가 어떻게 다른지 살펴야 할 수 있습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."],"evidence":["change: facts.annualTenGods / 해석: 2027년의 전통 분류 편관: 예상하지 못한 요구나 책임에 대응하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."]},"title":"2027년 뜻밖의 부탁을 맡는 조건"},{"meta":{"chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"targetYear":2027,"mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"section":{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},"title":"새 방법을 제안하기 전에"},{"meta":{"chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"targetYear":2027,"mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"section":{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.\n\n기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.\n\n새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.\n\n이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]},"title":"기존 방법을 바꿔 볼 때"},{"meta":{"chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"targetYear":2027,"mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"section":{"id":"year_2027","title":"2027년에 다시 나온 주제: 일의 마무리","keyJudgment":"태어난 때의 풀이에도 같은 의미가 나옵니다.","mood":"reflective","bodyTopics":["change"],"bodyLabels":["준비를 끝내고 결과를 보여 주기"],"body":["2027년 사주 풀이에서 다시 나오는 주제는 배운 것을 써서 결과물을 완성하는 일입니다. 올해 처음 생긴 뜻은 아닙니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."],"evidence":["change: facts.annualTenGods / 해석: 2027년의 전통 분류 식신: 배운 것을 써서 결과물을 완성하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."]},"title":"2027년에 다시 나온 주제: 일의 마무리"},{"meta":{"chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"targetYear":2027,"mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"section":{"id":"year_2027","title":"2027년에 다시 나온 주제: 뜻밖의 부탁","keyJudgment":"태어난 때의 풀이에도 같은 의미가 나옵니다.","mood":"reflective","bodyTopics":["change"],"bodyLabels":["갑자기 생긴 부탁을 맡을지"],"body":["2027년 사주 풀이에서 다시 나오는 주제는 예상하지 못한 요구에 대응하는 일입니다. 올해 처음 생긴 뜻은 아닙니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."],"evidence":["change: facts.annualTenGods / 해석: 2027년의 전통 분류 편관: 예상하지 못한 요구나 책임에 대응하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."]},"title":"2027년에 다시 나온 주제: 뜻밖의 부탁"},{"meta":{"chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"targetYear":2027,"mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"section":{"id":"relationship","title":"함께 정한 약속과 서로 전할 말","keyJudgment":"함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["함께하기로 한 일을 계속하려면 그때마다 필요한 돈이나 물건도 꾸준히 마련해야 합니다. 이 사주에서는 함께 쓰는 비용과 물품을 관리하는 일이 서로 정한 약속을 지키는 데 도움이 된다고 풀이합니다.\n\n친구들과 정기적으로 만나 여행을 준비한다고 해 볼까요. 함께 쓰는 공간의 이용료나 준비물을 누가 얼마나 부담할지 정하면 모임을 이어 가기가 쉬워집니다. 그렇다고 비용을 나눈 사람들 중 누가 예약하거나 정리를 맡을지까지 저절로 정해지는 것은 아닙니다. 반대로 예약이나 정리 담당자만 정하면 필요한 돈이나 물품을 어떻게 마련할지가 남습니다.\n\n이는 함께할 일을 준비하는 가상의 상황입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","내가 원하는 일을 전하는 것과 서로 결정하는 방식을 바꿔 달라고 부탁하는 일은 다릅니다. 전통 사주에서는 두 가지를 모두 말로 뜻을 전하는 방식으로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는 관계로 보지는 않습니다.\n\n친구와 여행을 준비하면서 다음 모임에서 숙소를 정하자고 말하는 건 만나서 나눌 이야기를 전한 겁니다. 그런데 상대가 내 일정을 듣기 전에 모임 날짜를 정하는 경우라면, 이번에는 내 일정도 듣고 날짜를 함께 정해 달라고 부탁할 수 있습니다. 숙소 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠지고, 내 일정을 먼저 들어 달라는 말만 하면 모임에서 무엇을 이야기할지는 남습니다.\n\n실제 말투나 상대의 감정, 관계의 변화를 이 풀이로 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]},"title":"함께 정한 약속과 서로 전할 말"},{"meta":{"chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"targetYear":2027,"mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"section":{"id":"relationship","title":"함께 정한 약속과 서로 전할 말","keyJudgment":"함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["함께하기로 한 일을 계속하려면 그때마다 필요한 돈이나 물건도 꾸준히 마련해야 합니다. 이 사주에서는 함께 쓰는 비용과 물품을 관리하는 일이 서로 정한 약속을 지키는 데 도움이 된다고 풀이합니다.\n\n친구들과 정기적으로 만나 여행을 준비한다고 해 볼까요. 함께 쓰는 공간의 이용료나 준비물을 누가 얼마나 부담할지 정하면 모임을 이어 가기가 쉬워집니다. 그렇다고 비용을 나눈 사람들 중 누가 예약하거나 정리를 맡을지까지 저절로 정해지는 것은 아닙니다. 반대로 예약이나 정리 담당자만 정했다면 필요한 돈이나 물품을 어떻게 마련할지도 따로 정해야 합니다.\n\n이는 함께할 일을 준비하는 가상의 상황입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","내가 원하는 일을 전하는 것과 서로 결정하는 방식을 바꿔 달라고 부탁하는 일은 다릅니다. 전통 사주에서는 두 가지를 모두 말로 뜻을 전하는 방식으로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는 관계로 보지는 않습니다.\n\n친구와 여행을 준비하면서 다음 모임에서 숙소를 정하자고 말하는 건 만나서 나눌 이야기를 전한 겁니다. 그런데 상대가 내 일정을 듣기 전에 모임 날짜를 정하는 경우라면, 이번에는 내 일정도 듣고 날짜를 함께 정해 달라고 부탁할 수 있습니다. 숙소 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠지고, 내 일정을 먼저 들어 달라는 말만 하면 모임에서 어떤 이야기를 나누자는 건지 알 수 없습니다.\n\n실제 말투나 상대의 감정, 관계의 변화를 이 풀이로 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]},"title":"함께 정한 약속과 서로 전할 말"}];
function mbtiMoneyContextProjection(section,report,gate){
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1')return null;
 return root.REPORT_NATIVE_MBTI_MONEY_CONTEXT_VIEW?.project(section,report)||root.REPORT_NATIVE_MBTI_WORK_CONTEXT_VIEW?.project(section,report)||root.REPORT_NATIVE_MBTI_GROUPED_STRESS_VIEW?.project(section,report)||null;
}
const careerWorkstyleCopy={
 "정인": {
  "oldTitle": "새 방법을 제안하기 전에",
  "oldJudgment": "기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.",
  "oldLabel": "기존 절차에서 지켜야 할 것과 바꿔도 되는 것",
  "oldBody": "전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "tail": "일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 {firstNatural}의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 {secondNatural}의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 {firstPosition} 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, {secondPosition} 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "topics": [
   "workstyle"
  ],
  "view": {
   "subtitle": "기존 지침을 바꾸기 전에",
   "keyJudgment": "바꾸기 전에 기존 지침이 막아 주던 실수를 확인해야 합니다.",
   "label": "지켜야 할 것과 바꿀 수 있는 것",
   "text": "전통 사주에서는 이미 배운 지침이나 조언이 새로운 방법을 판단하는 기준이 되는 관계로 풀이합니다.\n\n예를 들어 일을 빨리 끝내려고 확인 절차를 줄이려 한다면, 기존 확인 과정에서 어떤 오류를 막고 있었는지부터 알아보세요. 새 방법을 검토할 때는 같은 오류를 놓치지 않는지도 확인해야 합니다. 단순히 시간이 줄었다고 바꾼 방법이 더 나은 것은 아닙니다.\n\n이는 방법을 검토하는 기준일 뿐, 실제 업무 능력이나 성과, 취업·승진 여부를 뜻하지는 않습니다. 두 뜻 중 어느 쪽이 더 강한지도 알 수 없습니다."
  }
 },
 "편인": {
  "oldTitle": "기존 방법을 바꿔 볼 때",
  "oldJudgment": "새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.",
  "oldLabel": "다른 방법이 더 나은 이유",
  "oldBody": "전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "tail": "새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 {firstNatural}의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 {secondNatural}의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 {firstPosition} 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, {secondPosition} 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "topics": [
   "workstyle",
   "growth"
  ],
  "view": {
   "subtitle": "새 방법을 검토할 때",
   "keyJudgment": "새 방법의 원리를 이해하는 것과 실제로 검증하는 것은 다릅니다.",
   "label": "왜 바꿀 만한지 확인하기",
   "text": "전통 사주에서는 낯선 방법의 원리를 이해하는 일이 새로운 방법을 제안하는 데 필요한 기준이 되는 관계로 풀이합니다.\n\n가령 늘 손으로 작성하던 기록을 다른 방식으로 처리하려 한다면, 새 방법으로 어떤 오류를 줄일 수 있는지 설명할 수 있어야 합니다. 같은 조건에서 시험해 보고 예상한 오류가 정말 줄어드는지도 확인할 수 있습니다. 반대로 결과가 좋아 보여도 무엇이 달라졌는지 알아야 다음에도 그 방법을 판단할 수 있겠지요.\n\n이는 방법을 검토하는 기준일 뿐, 실제 업무 능력이나 성과, 취업·승진 여부를 뜻하지는 않습니다. 두 뜻 중 어느 쪽이 더 강한지도 알 수 없습니다."
  },
  "growth": {
   "label": "기존 업무의 배움과 새 기술의 이해",
   "text": "가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.\n\n기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.\n\n새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.\n\n이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다.",
   "evidence": "growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."
  }
 }
};
// Reader-only career workstyle rewrite from independently reviewed native
// role families. Rebuild the current ordered canonical source pair from the
// delivered chart, never from a date/name/MBTI list, and preserve all other rows.
function careerWorkstyleProjection(section,report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||section?.id!=='career'||report.sections.filter(s=>s.id==='career').length!==1||
    report.sections.find(s=>s.id==='career')!==section||section.mood!=='reflective'||report.meta.targetYear!==2027)return null;
  // Older source-owned alternate reader layers retain precedence. Do not
  // replace their header or topic paragraphs if a projection already exists.
  if(genericLearningFollowthrough(section,report,gate)||genericLearningFinalReader(report,gate)?.topics?.career)return null;
  // Verify current report as well as caller gate; a forged or stale receipt
  // must not confer access to a reviewed display projection.
  if(!root.REPORT_VALIDATOR?.validate||!verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report)))return null;
  const c=report.meta.deliveryContract,v=c.valueDisclosure,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||v?.kind!=='report-value-disclosure-v2'||v.scope!=='delivered'||
    v.independentPaidValueApproved!==false||c.actualChapterCount!==report.sections.length||
    c.actualTopicCount!==report.sections.reduce((n,s)=>n+s.bodyTopics.length,0)||v.topicCount!==c.actualTopicCount||
    !Array.isArray(c.chapters)||c.chapters.length!==report.sections.length||
    c.chapters.some((r,i)=>r.id!==report.sections[i].id||!same(r.deliveredTopicIds,report.sections[i].bodyTopics)))return null;
  const receipt=c.chapters.find(r=>r.id==='career'),topics=section.bodyTopics;
  if(receipt?.anchorTopic!=='workstyle'||!same(receipt.allowedTopicIds,['workstyle','teamwork','growth'])||
    !same(receipt.deliveredTopicIds,topics)||!Array.isArray(topics)||topics[0]!=='workstyle'||
    topics.filter(t=>t==='workstyle').length!==1||!['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===topics.length))return null;
  const chart=report.meta.chart,positions=['year','month','day','hour'],names={year:'연',month:'월',day:'일',hour:'시'},natural={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'},
   stems='甲乙丙丁戊己庚辛壬癸',hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const branches='子丑寅卯辰巳午未申酉戌亥';
  if(!chart||Object.keys(chart).length!==4||positions.some(k=>typeof chart[k]!=='string'||chart[k].length!==2||!stems.includes(chart[k][0])||!hidden[chart[k][1]]||stems.indexOf(chart[k][0])%2!==branches.indexOf(chart[k][1])%2))return null;
  const day=stems.indexOf(chart.day[0]),element=i=>Math.floor(i/2),role=i=>(i%2===day%2?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[(element(i)-element(day)+5)%5];
  const all=positions.flatMap(pos=>[
   ...(pos==='day'?[]:[{id:'natal.'+pos+'.stem',pos,layer:'stem',stem:chart[pos][0],position:names[pos]+'간'}]),
   ...hidden[chart[pos][1]].map(stem=>({id:'natal.'+pos+'.hidden.'+stem,pos,layer:'hidden',stem,position:names[pos]+'지'}))
  ]).map(r=>({...r,role:role(stems.indexOf(r.stem)),element:element(stems.indexOf(r.stem))}));
  // Match current deterministic guidance/bridge order: eligible roles in
  // year/month/day/hour order, visible then hidden. Prior source bridge
  // prefers month-hidden/year-or-hour-visible exact exposure; none of the
  // approved copy applies to such a choice, so fail closed.
  const rows=all.filter(r=>['정인','편인','식신','상관'].includes(r.role));
  const exposure=rows.some(h=>h.pos==='month'&&h.layer==='hidden'&&rows.some(s=>['year','hour'].includes(s.pos)&&s.layer==='stem'&&s.stem===h.stem&&s.role===h.role));
  const a=rows.find(r=>['정인','편인'].includes(r.role)),b=rows.find(r=>['식신','상관'].includes(r.role));
  if(exposure||!a||!b||a.id===b.id||b.role!=='상관'||a.layer!=='hidden'||b.layer!=='hidden'||a.pos===b.pos||
    (b.element-a.element+5)%5!==2)return null;
  const row=careerWorkstyleCopy[a.role];
  if(!row||!same(topics,row.topics)||section.title!==row.oldTitle||section.keyJudgment!==row.oldJudgment||
    section.body[0]!==row.oldBody||section.bodyLabels[0]!==row.oldLabel)return null;
  const tail=row.tail.replaceAll('{firstNatural}',natural[a.pos]).replaceAll('{secondNatural}',a.pos===b.pos?'같은 곳의 다른 글자':natural[b.pos])
   .replaceAll('{firstPosition}',a.position).replaceAll('{secondPosition}',b.position);
  const ref=r=>r.id+' ('+r.position+' '+r.stem+' '+r.role+')';
  if(section.evidence[0]!=='workstyle: '+ref(a)+'; '+ref(b)+' / 해석: '+tail)return null;
  // WORK62's additional existing buyer answer stays byte-exact; the approved
  // role family never masks another learning/annual/growth view or raw row.
  if(row.growth){
   if(section.body[1]!==row.growth.text||section.bodyLabels[1]!==row.growth.label||section.evidence[1]!==row.growth.evidence)return null;
   const refs=row.growth.evidence.split(' / 해석: ')[0].slice('growth: '.length).split('; ');
   if(refs.length!==2||refs.some(s=>!all.some(r=>ref(r)===s)))return null;
  }
  return {index:0,...row.view};
 }catch{return null;}
}

// Reader-only fallback for independently edited native MBTI role families.
// Existing more specific context/generic projections keep precedence. The
// original native shared proof verifies exact header, text, ordered evidence,
// chart legality and receipt; this does not infer actual personality.
const nativeMbtiRoleFamilyCopy={
 "상관": {
   "subtitle": "함께하는 일의 방법을 바꿀 때",
   "keyJudgment": "취지에 공감해도 새로운 방법이 모두에게 편리한지는 따로 살펴볼 필요가 있습니다.",
   "label": "새로 바꿀 방법과 꼭 남길 내용",
   "text": "입력하신 ISFP에서 S와 F는 구체적인 상황과 사람에게 미칠 영향을 살피는 선호를 뜻합니다. 전통 사주에서는 이와 별개로 기존 방법에 의문을 제기하고 다른 방식을 제안하는 문제를 살핍니다.\n\n가령 함께하는 모임의 안내문을 더 짧게 바꾸려 한다면, 읽는 사람이 어떤 내용을 필요로 하는지부터 확인해 볼 수 있습니다. 보기 쉽게 정리하는 것만큼 모임 장소와 준비물처럼 꼭 필요한 정보가 빠지지 않았는지도 중요합니다.\n\n이는 입력한 선호와 전통 풀이를 같은 가상 상황에서 살펴본 예입니다. 실제 성격이나 어떤 선택을 했는지는 확인한 것이 아닙니다."
 },
 "편인": {
  "subtitle": "처음 보는 안내를 이해할 때",
  "keyJudgment": "다른 사람에게 도움이 되려면 필요한 내용을 제대로 이해하는 과정도 중요합니다.",
  "label": "어떤 내용인지 파악하고 확인하기",
  "text": "입력하신 ISFP에서 S와 F는 구체적인 상황과 사람에게 미칠 영향을 살피는 선호를 뜻합니다. 전통 사주에서는 이와 별개로 익숙하지 않은 설명을 스스로 이해하는 과정에 주목합니다.\n\n가령 모임에 처음 오는 사람에게 찾아오는 길을 알려 주기로 했다면, 실제 주소와 오는 사람이 이용할 교통편을 먼저 확인해 볼 수 있습니다. 새로 보는 노선 안내라면 어느 곳에서 갈아타야 하는지 제대로 이해했는지도 살펴보세요. 이해한 내용을 상대가 이용할 수 있는 안내로 전달할 때는 실제 경로와 맞는지 확인하는 편이 좋습니다.\n\n이는 입력한 선호와 전통 풀이를 같은 가상 상황에서 살펴본 예입니다. 실제 성격이나 어떤 선택을 했는지 확인한 것은 아닙니다."
 },
 "식신": {
  "subtitle": "함께하기로 했다면 무엇을 준비할까",
  "keyJudgment": "참여하려는 마음과 약속한 준비를 끝내는 것은 다른 문제입니다.",
  "label": "전달할 결과물과 준비 시간",
  "text": "입력하신 ISFP에서 S와 F는 구체적인 상황과 사람에게 미칠 영향을 살피는 선호를 뜻합니다. 전통 사주에서는 이와 별개로 준비한 것을 실제 결과물로 내놓는 과정에 주목합니다.\n\n가령 친구들과 독서 모임을 준비하며 책을 소개하기로 했다면, 어떤 이야기를 들으면 함께 책을 읽는 데 도움이 될지 생각해 볼 수 있습니다. 모임에서 다룰 분량과 소개할 자료를 언제까지 준비할지도 함께 확인해 보세요. 모임의 취지에 공감하는 것만으로 준비가 끝나는 것은 아니기 때문입니다.\n\n이는 입력한 선호와 전통 풀이를 같은 가상 상황에서 살펴본 예입니다. 실제 성격이나 어떤 선택을 했는지 확인한 것은 아닙니다."
 },
 "편관": {
  "subtitle": "뜻밖의 부탁을 받았을 때",
  "keyJudgment": "상대의 사정을 이해하는 것과 내가 맡을 몫을 정하는 것은 다른 문제입니다.",
  "label": "도움이 필요한 상황과 내가 맡을 일",
  "text": "입력하신 ISFP에서 S와 F는 구체적인 상황과 사람에게 미칠 영향을 살피는 선호를 뜻합니다. 전통 사주에서는 이와 별개로 예상하지 못한 부탁을 받았을 때 맡을 책임을 살핍니다.\n\n가령 가까운 사람들과 모임을 준비하던 중 한 사람이 갑자기 빠졌다면, 어떤 준비가 남았는지 알아보고 다른 사람에게 어떤 도움이 필요한지 생각해 볼 수 있습니다. 대신 맡을 일과 아직 다른 사람의 도움이 필요한 일을 구분하면 어디까지 약속할지 정하는 데 도움이 됩니다. 상대가 어려운 상황이라고 해서 모든 일을 대신 맡을 수 있는 것은 아닙니다.\n\n이는 입력한 선호와 전통 풀이를 같은 가상 상황에서 살펴본 예입니다. 실제 성격이나 어떤 선택을 했는지 확인한 것은 아닙니다."
 }
};
function nativeMbtiRoleFamilyProjection(section,report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||section?.id!=='mbti_contradiction'||!root.REPORT_VALIDATOR?.validate||
    !verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||root.REPORT_NATIVE_MBTI_HEADER_VIEW?.verified(section,report)!==true||
    mbtiMoneyContextProjection(section,report,gate)||genericLearningFinalReader(report,gate)?.topics?.mbti_contradiction)return null;
  const {mbti:type,chart,deliveryContract:c}=report.meta,v=c.valueDisclosure;
  if(c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||c.actualChapterCount!==report.sections.length||
    !Array.isArray(c.chapters)||c.chapters.length!==report.sections.length||c.chapters.some((r,i)=>r.id!==report.sections[i].id||JSON.stringify(r.deliveredTopicIds)!==JSON.stringify(report.sections[i].bodyTopics))||
    c.actualTopicCount!==report.sections.reduce((n,s)=>n+s.bodyTopics.length,0)||v?.independentPaidValueApproved!==false||v.topicCount!==c.actualTopicCount)return null;
  const role=root.REPORT_NATIVE_MBTI_HEADER_VIEW.chartRole(chart.day[0],chart.month[0]);
  if(type!=='ISFP'&&!(type==='ESFP'&&role==='편관'))return null;
  // New expression-role copy is reviewed on complete legal charts.
  // Keep older role families and historical scope unchanged.
  if(role==='상관'){
   const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
   if(Reflect.ownKeys(chart).length!==4||!Object.hasOwn(chart,'hour')||
    stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
    stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10)return null;
  }
  // Editor reviewed the role scenes in these actually delivered question
  // contexts, not every archived report with the same month stem. Preserve
  // the prior view for other/unlinked contexts; this is a reader scope
  // condition, not a claim of semantic answer quality or purchase authority.
  const links=root.REPORT_BUYER_QUESTION_LINKS,domain=links?.chosenDomain?.(report.meta.readerDecision),linked=links?.locateDelivered?.(report);
  const expected=type==='ISFP'?['money','spending']:['career','growth'];
  if(domain!==expected[0]||linked?.related?.chapterId!==expected[0]||linked?.related?.topicId!==expected[1])return null;
  const row=nativeMbtiRoleFamilyCopy[role];if(!row)return null;
  return {index:0,...row,text:row.text.replace('입력하신 ISFP에서 S와 F','입력하신 '+type+'에서 S와 F')};
 }catch{return null;}
}
// Preserve all earlier review projections before the source-exact fallback.
function canonicalMbtiAgreementReader(section,report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||!root.REPORT_VALIDATOR?.validate||!verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||
    section?.id!=='mbti_contradiction'||!legalDeliveredNatalPillars(report.meta.chart)||!report.meta.chart.hour||
    report.meta.targetYear!==2027||report.meta.mbti!=='ISFP'||report.sections.filter(x=>x.id===section.id).length!==1||report.sections.find(x=>x.id===section.id)!==section||
    mbtiMoneyContextProjection(section,report,gate)||genericLearningFinalReader(report,gate)?.topics?.mbti_contradiction)return null;
  const {chart,deliveryContract:c}=report.meta,role=root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole(chart.day[0],chart.month[0]),copy=root.REPORT_NATIVE_MBTI_READER_COPY;
  const rec=c.chapters.find(x=>x.id===section.id),v=c.valueDisclosure;
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
  if(stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
    stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10||rec?.anchorTopic!=='agreement'||
    JSON.stringify(rec.deliveredTopicIds)!==JSON.stringify(section.bodyTopics)||section.bodyTopics[0]!=='agreement'||!v?.frameworkComparisonTopicIds?.includes('mbti_contradiction.agreement'))return null;
  const fixed=copy?.comparisonFor('ISFP',role),header=copy?.headerFor('ISFP',role);
  const ordinary=root.REPORT_NATIVE_MBTI_HEADER_VIEW.verified(section,report)===true;
  const marked=c.reflectionAdmission?.kind==='marked-reflection-dev-structural-v2'&&c.reflectionAdmission.authenticatedPaidReceipt===false&&section.bodyTopics.includes('difference');
  const linked=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered?.(report);
  if(marked?role!=='편인'||linked?.related?.topicId!=='spending':!ordinary||role!=='비견'||linked?.related?.chapterId!=='career'||linked?.related?.topicId!=='growth')return null;
  if(!ordinary&&!marked||!fixed||!header||section.title!==header.title||section.keyJudgment!==header.keyJudgment||section.bodyLabels[0]!==fixed.label||section.body[0]!==fixed.text||
    section.evidence[0]!=='agreement: person.mbti; natal.month.stem (월간 '+chart.month[0]+' '+role+') / 해석: '+fixed.interpretation+' / 조건: '+fixed.condition+' / 한계: '+fixed.limit)return null;
  const variants={
   편인:['새 정보의 이해와 행사 준비','사주에서는 낯선 설명을 이해하는 방법도 별도로 살핍니다.','처음 쓰는 행사 신청 도구라면 사용법을 어디에서 배울지 알아보세요. 화면이 익숙해 보여도 신청한 내용이 제대로 전달되는지는 직접 확인해야 합니다.'],
   비견:['좋은 제안과 맡을 일','사주에서는 함께 일할 때 각자 맡을 몫을 정하는 문제도 살핍니다.','함께하기로 했다면 누가 접수하고 누가 물품을 챙길지 정해 두면 좋습니다. 취지가 마음에 들어도 맡을 일이 정해지지 않으면 생각보다 많은 시간을 써야 할 수 있으니까요.'],
   편관:['참여 의사와 뜻밖의 부탁','사주에서는 예상 밖의 요청이나 부담이 생겼을 때 맡을 책임도 살핍니다.','행사 도중 사람이 갑자기 빠지면 어디까지 대신 맡기로 했는지 생각해 보세요. 꼭 돕고 싶더라도 감당하기 어려운 일까지 처음부터 약속할 필요는 없습니다.']
  };
  const row=variants[role];if(!row)return null;
  return {index:0,label:row[0],keyJudgment:'입력한 MBTI는 제안을 검토할 때의 선호를 설명하고, 사주는 행사 준비에서 따로 살펴볼 문제를 보여 줍니다.',text:'주말 행사 준비를 함께하자는 제안을 받았다고 해 보겠습니다. 입력하신 ISFP의 S와 F는 실제로 맡을 일과 주변 사람에게 미칠 부담을 먼저 살피는 쪽을 선호한다는 뜻입니다.\n\n'+row[1]+' '+row[2]+'\n\n'+fixed.limit};
 }catch{return null;}
}
const annualRepeatFamilyCopy={
 "year_2027_career": {
  "oldTitle": "2027년 직업에서 살펴볼 조건",
  "oldJudgment": "뜻밖의 요청을 처리하는 일과 이미 맡은 업무의 절차를 지키는 일은 별개입니다.",
  "oldLabel": "예상 밖의 업무 요청 · 정해진 역할과 규칙",
  "oldBody": "태어난 때의 직업 풀이에서는 예상하지 못한 요구가 들어올 때의 대응을 살핍니다. 2027년에는 이미 정해진 역할 안에서 어떤 일을 끝내야 할지에도 주목합니다. 태어난 때의 풀이에도 두 뜻이 함께 있어 2027년에 처음 생긴 뜻은 아닙니다.\n\n가령 한동안 갑자기 밀려오는 업무를 도맡았다고 해 봅시다. 새로 정해진 담당 업무가 있다면 예외적인 요청까지 계속 떠맡아야 하는 것은 아닙니다. 정식으로 맡게 된 일에서 지켜야 할 절차와 별도로 부탁받은 일을 확인해 두면 어느 쪽을 먼저 마쳐야 할지 생각하기 쉽습니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다.",
  "newView": {
   "subtitle": "2027년에 다시 보는 정해진 업무",
   "keyJudgment": "정해진 일과 갑작스러운 부탁은 맡을 범위와 확인할 절차가 다릅니다.",
   "label": "정해진 역할과 예외적인 요청",
   "text": "출생 때의 사주 풀이에서는 예상하지 못한 요청에 대응하는 뜻을, 2027년 풀이에서는 이미 정해진 역할과 절차에 따르는 뜻을 살핍니다. 두 뜻은 태어난 때에도 함께 나옵니다. 올해 새로 생긴 주제는 아닙니다.\n\n가령 업무가 이미 정해져 있다면 맡은 범위와 따를 절차부터 확인할 수 있습니다. 원래 범위를 벗어난 부탁이라면 누구에게 승인받고 어디까지 맡을지 따로 확인하는 문제입니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
  },
  "tail": "{natalPosition}는 예고되지 않은 요구에 대응하는 질문에 해당하고, 2027년의 겉글자는 정해진 역할과 규칙을 따르는 질문에 해당합니다. 같은 전통 분류 안에서 서로 다른 질문입니다. 두 질문은 태어난 때에도 함께 나타나며, 2027년에는 그중 하나가 다시 나타납니다. / 조건: 가령 출생 때의 뜻은 기존 범위를 벗어난 요청이 갑자기 오면 어떤 예외 승인과 담당 범위를 확인할지 살펴보는 경우로, 2027년의 뜻은 이미 승인된 업무에서 맡은 범위와 따를 절차가 무엇인지 살펴보는 경우로 설명합니다. 두 경우에 확인할 내용은 다릅니다. / 한계: 이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
 },
 "year_2027_relationship": {
  "oldTitle": "2027년 관계에서 살펴볼 약속",
  "oldJudgment": "두 사람이 함께 동의할 조건을 살펴보는 가상 상황을 읽습니다.",
  "oldLabel": "서로 동의할 약속의 조건",
  "oldBody": "태어난 날의 아래 글자는 말, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 서로 짝을 이룹니다. 태어난 시간의 아래 글자에도 양이 있습니다. 태어난 날과 그 시간 사이에 같은 한 가지 관계 분류가 이미 있어 2027년에 새로운 종류의 관계가 생겼다고 보지 않습니다. 가령 두 사람이 만나기로 했어도 한 사람은 오전에만, 다른 사람은 저녁에만 가능하다면 아직 약속 조건이 맞지 않은 것입니다. 두 사람이 함께 동의할 수 있는 시간을 구별해 살피는 질문입니다. 이 관계 외에 겹쳐 있는 다른 배치도 있습니다. 어느 관계가 더 강한지 또는 실제 만남이나 이별이 일어날지는 이 계산으로 알 수 없습니다.",
  "newView": {
   "subtitle": "2027년에도 나타나는 출생 때의 글자 배치",
   "keyJudgment": "같은 짝 관계가 반복된 것이므로 새 만남을 뜻하지는 않습니다.",
   "label": "말과 양의 짝 관계",
   "text": "태어난 날의 말과 2027년의 양은 전통 사주에서 서로 짝을 이루는 배치입니다. 태어난 시간에도 양이 있어 이 짝 관계는 출생 때에도 확인됩니다. 다른 글자 배치도 함께 있으므로 이 짝만으로 어느 관계가 더 중요하다고 판단하지는 않습니다.\n\n가령 두 사람이 만나기로 했어도 가능한 시간이 다르다면 서로 동의할 시간을 다시 의논해야 합니다. 이 예는 함께할 약속의 조건을 살펴보는 경우입니다.\n\n실제 만남이나 이별이 생길지, 상대와 잘 맞을지는 이 풀이로 알 수 없습니다."
  },
  "evidence": "change: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날의 아래 글자는 말, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 서로 짝을 이룹니다. 태어난 시간의 아래 글자에도 양이 있습니다. 태어난 날과 그 시간 사이에 같은 한 가지 관계 분류가 이미 있어 2027년에 새로운 종류의 관계가 생겼다고 보지 않습니다. / 조건: 가령 두 사람이 만나기로 했어도 한 사람은 오전에만, 다른 사람은 저녁에만 가능하다면 아직 약속 조건이 맞지 않은 것입니다. 두 사람이 함께 동의할 수 있는 시간을 구별해 살피는 질문입니다. / 한계: 어느 관계가 더 강한지 또는 실제 만남이나 이별이 일어날지는 이 계산으로 알 수 없습니다."
 }
};
// Reader-only copy for the independently reviewed repeat role and direct
// repeat-pair family. Reconstruct ordered natal roles / exact day-year
// branch observation from a legal delivered chart, not any date whitelist.
// Reader-only approved repeat learning family. The 2027 丁 role must
// actually repeat in a legal natal chart; the career comparison uses the
// first distinct 丙 subtype from the normal ordered source selection.
const annualLearningRepeatCopy={
 "year_2027": {
  "old": {
   "id": "year_2027",
   "title": "2027년 풀이의 의미와 한계",
   "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
   "evidence": [
    "change: facts.annualTenGods / 해석: 2027년의 전통 분류 정인: 배움과 이미 주어진 안내나 도움을 이해하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."
   ],
   "mood": "reflective",
   "bodyTopics": [
    "change"
   ],
   "bodyLabels": [
    "배운 내용을 내 상황에 적용하기"
   ],
   "body": [
    "전통 사주로 보는 2027년 풀이는 이미 받은 안내와 도움을 얼마나 이해했는지 살펴보는 데 주목합니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n예를 들어 새로운 앱을 쓰기 전에 안내 글을 읽었다고 해 보겠습니다. 읽자마자 이해한 부분과 여전히 다른 사람의 도움이 필요한 부분을 나눠 볼 수 있습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."
   ]
  },
  "receipt": {
   "id": "year_2027",
   "anchorTopic": "change",
   "allowedTopicIds": [
    "change",
    "impact"
   ],
   "deliveredTopicIds": [
    "change"
   ]
  },
  "view": {
   "keyJudgment": "2027년 풀이에서 다시 나오는 뜻은 도움을 받아 배우는 일입니다.",
   "label": "출생 풀이에서 다시 이어지는 배움",
   "text": "2027년의 전통 사주 풀이에서는 필요한 설명이나 도움을 받아 익히는 뜻이 다시 나옵니다. 태어난 때에도 같은 의미가 있어 2027년에 처음 생긴 주제는 아닙니다.\n\n이 풀이는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 대상으로 합니다. 실제로 새로운 교육이나 역할이 생긴다는 예측은 아닙니다."
  }
 },
 "year_2027_career": {
  "old": {
   "id": "year_2027_career",
   "title": "2027년 직업에서 살펴볼 조건",
   "keyJudgment": "낯선 자료를 혼자 읽는 일과 필요한 도움을 어디서 받을지 살피는 일은 별개입니다.",
   "evidence": [
    "change: annual.stem (2027년 천간 丁 정인); natal.hour.stem (시간 丙 편인) / 해석: 태어난 시간의 겉글자는 낯선 자료의 내용을 스스로 연결해 이해하는 질문에 해당하고, 2027년의 겉글자는 필요한 설명이나 도움을 받아 익히는 질문에 해당합니다. 같은 전통 분류 안에서 서로 다른 질문입니다. 두 질문은 태어난 때에도 함께 나타나며, 2027년에는 그중 하나가 다시 나타납니다. / 조건: 가령 출생 때의 뜻은 처음 보는 작업 문서를 읽을 때 어떤 부분의 뜻을 직접 연결해 이해할지 살펴보는 경우로, 2027년의 뜻은 새 교육 안내가 주어졌을 때 어떤 설명이나 도움을 받아 익힐지 살펴보는 경우로 설명합니다. 두 경우에 확인할 내용은 다릅니다. / 한계: 이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
   ],
   "mood": "reflective",
   "bodyTopics": [
    "change"
   ],
   "bodyLabels": [
    "자료를 스스로 이해하기 · 설명을 받아 배우기"
   ],
   "body": [
    "처음 보는 작업 문서를 혼자 읽어 이해하는 것과 모르는 부분을 다른 사람에게 물어 배우는 것은 다릅니다. 출생 때의 사주에서는 낯선 자료에서 뜻을 알아내는 부분을, 2027년 풀이에서는 필요한 설명을 받아 익히는 부분을 읽습니다. 두 뜻은 출생 풀이에도 있어 2027년에 처음 생긴 뜻은 아닙니다.\n\n가령 새 기술의 작업 설명서를 읽고 작업 순서를 짐작했다고 해 봅시다. 문서가 허용하는 작업 범위까지 정확히 알게 된 것인지는 별개입니다. 혼자 알아낸 부분과 설명이 더 필요한 부분을 나눠 적고 이전 담당자에게 물어볼 수 있습니다. 받은 설명대로 적용해 보면 어디까지 배웠는지 살펴보기 쉬워집니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
   ]
  },
  "receipt": {
   "id": "year_2027_career",
   "anchorTopic": "change",
   "allowedTopicIds": [
    "change"
   ],
   "deliveredTopicIds": [
    "change"
   ]
  },
  "view": {
   "keyJudgment": "혼자 이해한 부분과 설명이 더 필요한 부분은 구별할 수 있습니다.",
   "label": "스스로 이해하는 일과 도움을 받아 배우는 일",
   "text": "출생 때의 사주에서는 처음 접하는 자료의 뜻을 스스로 이해하는 일을, 2027년 풀이에서는 필요한 설명이나 도움을 받아 익히는 일을 살핍니다. 같은 계열의 서로 다른 배움이며, 두 뜻은 태어난 때에도 함께 나옵니다.\n\n가령 익숙하지 않은 작업 안내를 받았다면 어떤 내용을 혼자 이해했는지, 어떤 부분에서 담당자에게 추가 설명을 구해야 하는지 나누어 볼 수 있습니다. 실제로 작업하기 전에는 필요한 지도와 허용된 작업 범위도 확인해야 합니다.\n\n이 풀이로 새로운 업무나 이직·승진, 학습 성과를 예측하지는 않습니다.",
   "subtitle": "2027년의 배움과 원리 이해"
  }
 }
};
function annualLearningRepeatProjection(section,report,gate){
 try{
  const id=section?.id,row=annualLearningRepeatCopy[id],topic=id+'.change';
  if(!row||!verifiedReaderFlowGate(report,gate)||!root.REPORT_VALIDATOR?.validate||
   !verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||
   report.meta.targetYear!==2027||report.sections.filter(s=>s.id===id).length!==1||
   report.sections.find(s=>s.id===id)!==section||
   annualContinuationProjection(section,report,gate)||annualDayReaderProjection(section,report)||
   genericLearningFollowthrough(section,report,gate)||genericLearningFinalReader(report,gate)?.topics?.[id])return null;
  const c=report.meta.deliveryContract,v=c.valueDisclosure,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||c.saleApproved!==false||
   v?.kind!=='report-value-disclosure-v2'||v.scope!=='delivered'||v.independentPaidValueApproved!==false||
   c.actualChapterCount!==report.sections.length||c.actualTopicCount!==report.sections.reduce((n,s)=>n+s.bodyTopics.length,0)||v.topicCount!==c.actualTopicCount||
   !Array.isArray(c.chapters)||c.chapters.length!==report.sections.length||
   c.chapters.some((r,i)=>r.id!==report.sections[i].id||!same(r.deliveredTopicIds,report.sections[i].bodyTopics))||
   !v.annualRoleAlreadyNatalTopicIds?.includes(topic)||v.annualPairAlreadyNatalTopicIds?.includes(topic)||
   v.sameNatalPairAlreadyDeliveredTopicIds?.includes(topic))return null;
  const receipt=c.chapters.find(r=>r.id===id);
  if(!same(receipt,row.receipt)||!Object.keys(row.old).every(k=>same(section[k],row.old[k])))return null;
  const chart=report.meta.chart,positions=['year','month','day','hour'],stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',
   hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  if(!chart||Reflect.ownKeys(chart).length!==4||positions.some(k=>!Object.hasOwn(chart,k)||typeof chart[k]!=='string'||chart[k].length!==2||
   !stems.includes(chart[k][0])||!hidden[chart[k][1]]||stems.indexOf(chart[k][0])%2!==branches.indexOf(chart[k][1])%2))return null;
  // A single pillar's parity is insufficient: the month stem belongs
  // to its year stem, and the hour stem belongs to its day stem.
  const yearIndex=stems.indexOf(chart.year[0]),dayIndex=stems.indexOf(chart.day[0]);
  const monthOffset=(branches.indexOf(chart.month[1])-2+12)%12;
  if(stems.indexOf(chart.month[0])!==((yearIndex%5)*2+2+monthOffset)%10||
   stems.indexOf(chart.hour[0])!==((dayIndex%5)*2+branches.indexOf(chart.hour[1]))%10)return null;
  const day=stems.indexOf(chart.day[0]),element=i=>Math.floor(i/2),role=s=>{
   const i=stems.indexOf(s);return (i%2===day%2?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[(element(i)-element(day)+5)%5];
  };
  if(role('丁')!=='정인')return null;
  const natal=positions.flatMap(pos=>[
   ...(pos==='day'?[]:[{pos,layer:'stem',stem:chart[pos][0]}]),
   ...hidden[chart[pos][1]].map(stem=>({pos,layer:'hidden',stem}))
  ]).map(r=>({...r,role:role(r.stem)}));
  if(!natal.some(r=>r.stem==='丁'&&r.role==='정인'))return null;
  if(id==='year_2027'){
   if(!v.knownPublicSourceOverlapTopicIds?.includes(topic))return null;
  }else{
   const first=natal.find(r=>r.role==='편인');
   if(!first||first.pos!=='hour'||first.layer!=='stem'||first.stem!=='丙')return null;
  }
  return {index:0,...row.view};
 }catch{return null;}
}
// Allocation is a presentation-only rule: the general year keeps role,
// season and uncertainty; a separately retained, source-correlated career
// learning comparison owns the scene. Only reviewed canonical grammars.
const annualLearningAllocationRows={
 "편인": {
  "natalRole": "정인",
  "general": {
   "title": "2027년 풀이의 의미와 한계",
   "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
   "mood": "reflective",
   "bodyLabels": "낯선 정보를 이해하는 방법",
   "body": "전통 사주로 보는 2027년 풀이는 낯선 정보를 어떻게 받아들이고 이해할지에 주목합니다.\n\n읽어 오던 안내문과 내용이 다른 새 공지를 보았다고 해 봅시다. 어느 부분이 달라졌는지 먼저 대조한 뒤 새로운 정보의 뜻을 알아볼 수 있습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.",
   "evidence": "change: facts.annualTenGods / 해석: 2027년의 전통 분류 편인: 낯선 정보나 다른 관점에서 이해하는 일. / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."
  },
  "domain": {
   "title": "2027년 직업에서 살펴볼 조건",
   "keyJudgment": "설명을 충분히 들었다고 낯선 자료의 의미까지 스스로 이해한 것은 아닙니다.",
   "mood": "reflective",
   "bodyLabels": "설명을 받아 배우기 · 자료를 스스로 이해하기",
   "body": "태어난 때의 직업 풀이에서는 도움이나 설명을 받아 익히는 쪽에 주목합니다. 2027년에는 처음 보는 자료를 자기 방식으로 이해하는 과정도 함께 살펴봅니다.\n\n가령 새로운 프로그램을 배운다고 해 볼까요. 강사가 알려 준 기능을 순서대로 따라 할 수 있어도, 처음 만나는 화면에서 어떤 기능부터 찾아야 하는지는 별도의 문제입니다. 설명을 받아 익히는 과정과 스스로 익숙하지 않은 부분의 뜻을 이해하는 과정을 구별해 볼 수 있습니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다.",
   "evidence": "{natalPosition}는 필요한 설명이나 도움을 받아 익히는 질문에 해당하고, 2027년의 겉글자는 낯선 자료의 내용을 스스로 연결해 이해하는 질문에 해당합니다. 같은 전통 분류 안에서 서로 다른 질문입니다. / 조건: 가령 출생 때의 뜻은 새 교육 안내가 주어졌을 때 어떤 설명이나 도움을 받아 익힐지 살펴보는 경우로, 2027년의 뜻은 처음 보는 작업 문서를 읽을 때 어떤 부분의 뜻을 직접 연결해 이해할지 살펴보는 경우로 설명합니다. 두 경우에 확인할 내용은 다릅니다. / 한계: 이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
  },
  "view": {
   "keyJudgment": "2027년 풀이에서는 처음 접한 자료를 이해하는 뜻을 살펴봅니다.",
   "label": "2027년에 살펴보는 새 자료의 뜻",
   "text": "2027년의 전통 사주 풀이에서는 처음 접하는 자료의 뜻을 스스로 이해하는 일에 주목합니다.\n\n이 풀이는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 대상으로 합니다. 실제로 새로운 교육이나 역할이 생긴다는 예측은 아닙니다."
  }
 },
 "정인": {
  "natalRole": "편인",
  "general": {
   "title": "2027년 풀이의 의미와 한계",
   "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
   "mood": "reflective",
   "bodyLabels": "배운 내용을 내 상황에 적용하기",
   "body": "전통 사주로 보는 2027년 풀이는 이미 받은 안내와 도움을 얼마나 이해했는지 살펴보는 데 주목합니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n예를 들어 새로운 앱을 쓰기 전에 안내 글을 읽었다고 해 보겠습니다. 읽자마자 이해한 부분과 여전히 다른 사람의 도움이 필요한 부분을 나눠 볼 수 있습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.",
   "evidence": "change: facts.annualTenGods / 해석: 2027년의 전통 분류 정인: 배움과 이미 주어진 안내나 도움을 이해하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."
  },
  "domain": {
   "title": "2027년 직업에서 살펴볼 조건",
   "keyJudgment": "낯선 자료를 혼자 읽는 일과 필요한 도움을 어디서 받을지 살피는 일은 별개입니다.",
   "mood": "reflective",
   "bodyLabels": "자료를 스스로 이해하기 · 설명을 받아 배우기",
   "body": "처음 보는 작업 문서를 혼자 읽어 이해하는 것과 모르는 부분을 다른 사람에게 물어 배우는 것은 다릅니다. 출생 때의 사주에서는 낯선 자료에서 뜻을 알아내는 부분을, 2027년 풀이에서는 필요한 설명을 받아 익히는 부분을 읽습니다. 두 뜻은 출생 풀이에도 있어 2027년에 처음 생긴 뜻은 아닙니다.\n\n가령 새 기술의 작업 설명서를 읽고 작업 순서를 짐작했다고 해 봅시다. 문서가 허용하는 작업 범위까지 정확히 알게 된 것인지는 별개입니다. 혼자 알아낸 부분과 설명이 더 필요한 부분을 나눠 적고 이전 담당자에게 물어볼 수 있습니다. 받은 설명대로 적용해 보면 어디까지 배웠는지 살펴보기 쉬워집니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다.",
   "evidence": "{natalPosition}는 낯선 자료의 내용을 스스로 연결해 이해하는 질문에 해당하고, 2027년의 겉글자는 필요한 설명이나 도움을 받아 익히는 질문에 해당합니다. 같은 전통 분류 안에서 서로 다른 질문입니다. 두 질문은 태어난 때에도 함께 나타나며, 2027년에는 그중 하나가 다시 나타납니다. / 조건: 가령 출생 때의 뜻은 처음 보는 작업 문서를 읽을 때 어떤 부분의 뜻을 직접 연결해 이해할지 살펴보는 경우로, 2027년의 뜻은 새 교육 안내가 주어졌을 때 어떤 설명이나 도움을 받아 익힐지 살펴보는 경우로 설명합니다. 두 경우에 확인할 내용은 다릅니다. / 한계: 이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
  },
  "view": {
   "keyJudgment": "2027년 풀이에서 다시 나오는 뜻은 도움을 받아 배우는 일입니다.",
   "label": "출생 풀이에서 다시 이어지는 배움",
   "text": "2027년의 전통 사주 풀이에서는 필요한 설명이나 도움을 받아 익히는 뜻이 다시 나옵니다. 태어난 때에도 같은 의미가 있어 2027년에 처음 생긴 주제는 아닙니다.\n\n이 풀이는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 대상으로 합니다. 실제로 새로운 교육이나 역할이 생긴다는 예측은 아닙니다."
  }
 }
};
// These independent existing optional rows are never rewritten here.
// Require their exact branch/root source grammar if they coexist with the
// overview allocation; malformed adjacent evidence cannot inherit the view.
function annualAllocationExistingRowsMatch(section,chart,natal){
 const positions=['year','month','day','hour'],branches='子丑寅卯辰巳午未申酉戌亥',stems='甲乙丙丁戊己庚辛壬癸',
  animals=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'],names={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'};
 const animal=b=>animals[branches.indexOf(b)],particle=s=>(s.charCodeAt(s.length-1)-0xAC00)%28?'을':'를';
 const match=(topic,ref,label,interpretation,condition,limit)=>{
  const i=section.bodyTopics.indexOf(topic);return i>=0&&section.bodyLabels[i]===label&&section.body[i]===interpretation+' '+limit&&
   section.evidence[i]===topic+': '+ref+' / 해석: '+interpretation+' / 조건: '+condition+' / 한계: '+limit;
 };
 for(const t of section.bodyTopics.slice(1)){
  if(t==='new_triad'){
   if(positions.some(p=>chart[p][1]==='未'))return false;
   const groups=[['亥卯未','삼합'],['巳午未','방합']].flatMap(([group,type])=>{
    const pos=[...group].filter(b=>b!=='未').map(b=>positions.find(p=>chart[p][1]===b));return pos.every(Boolean)?[{group,type,pos}]:[];
   });
   if(groups.length!==1)return false;
   const {group,type,pos}=groups[0],a=animal(chart[pos[0]][1]),b=animal(chart[pos[1]][1]);
   const interpretation=names[pos[0]]+'의 아래 글자는 '+a+', '+names[pos[1]]+'의 아래 글자는 '+b+particle(b)+' 나타냅니다. 태어났을 때 두 글자는 있었지만 양 글자는 없었습니다. 2027년의 아래 글자는 양이므로, 출생 때 없던 세 글자 배치가 2027년을 더한 전통 관계표에서 확인됩니다.';
   const condition='2027년의 未 지지가 더해지면 '+pos.map(p=>names[p]+' '+chart[p][1]).join('과 ')+' 지지와 함께 '+group+'('+type+')의 세 글자가 처음으로 모입니다. 태어날 때의 원국만으로는 이 세 글자가 모두 갖춰지지 않았습니다. 이는 전통 관계표의 구성요소가 완성된다는 뜻이지 합화, 좋은 시기, 수입·직업·인간관계 사건이 실제로 일어난다는 판정은 아닙니다.';
   if(!match(t,'facts.targetYearBranchRelations','출생 때 없던 세 자리 배치',interpretation,condition,'이 표에서 세 글자가 모였다는 사실만으로 어느 기운이 더 강해지거나 실제 좋은 일이 일어난다고 판단하지 않습니다.'))return false;
  }else if(t==='root_contrast'){
   const e=Math.floor(stems.indexOf(chart.day[0])/2),element=['나무','불','흙','쇠','물'][e];
   const roots=natal.filter(x=>x.layer==='hidden'&&Math.floor(stems.indexOf(x.stem)/2)===e),hits=roots.filter(x=>chart[x.pos][1]==='丑'),others=roots.filter(x=>chart[x.pos][1]!=='丑');
   if(hits.length!==1||others.length!==1||hits[0].pos===others[0].pos)return false;
   const hit=hits[0],alt=others[0],compare=x=>x.stem===chart.day[0]?'중심 글자와 똑같은 글자':'중심 글자와 다르지만 같은 '+element+' 계열에 속하는 글자';
   const interpretation='태어난 날의 중심 글자는 '+element+particle(element)+' 나타냅니다. '+names[hit.pos]+'의 안쪽에는 '+compare(hit)+'가 있고, '+names[alt.pos]+'의 안쪽에는 '+compare(alt)+'가 있습니다. 2027년의 양 글자와 '+names[hit.pos]+'의 '+animal(chart[hit.pos][1])+' 글자는 전통 관계표에서 서로 마주 보는 배치지만, '+names[alt.pos]+'의 '+animal(chart[alt.pos][1])+' 글자와는 그런 배치가 아닙니다.';
   const condition='태어난 날의 중심 글자 '+chart.day[0]+'와 같은 오행의 숨은 글자가 '+names[hit.pos]+'의 '+chart[hit.pos][1]+'와 '+names[alt.pos]+'의 '+chart[alt.pos][1]+'에 각각 계산됩니다. 2027년 지지 未는 '+names[hit.pos]+'의 '+chart[hit.pos][1]+'와 충 관계이지만 '+names[alt.pos]+'의 '+chart[alt.pos][1]+'는 같은 세운 충에 직접 포함되지 않습니다. 이는 서로 다른 출처 두 곳의 관계표 비교일 뿐, 뿌리가 소멸하거나 힘이 줄고 운세가 나빠진다는 뜻은 아닙니다.';
   if(!match(t,'facts.rootConditions','마주 보는 한 자리와 별도 자리',interpretation,condition,'한 자리에서 이런 관계가 확인됐다고 다른 자리의 글자까지 사라지거나 실제 힘이 약해진다고 판단하지 않습니다. 실제 생활의 변화도 이 계산만으로 알 수 없습니다.'))return false;
  }else return false;
 }
 return true;
}
function annualLearningAllocationProjection(section,report,gate){
 try{
  const id='year_2027',domainId='year_2027_career',topic=id+'.change',domainTopic=domainId+'.change';
  if(section?.id!==id||!verifiedReaderFlowGate(report,gate)||!root.REPORT_VALIDATOR?.validate||
   !verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||report.meta.targetYear!==2027||
   report.sections.find(s=>s.id===id)!==section||report.sections.filter(s=>s.id===id).length!==1||
   report.sections.filter(s=>s.id===domainId).length!==1||annualContinuationProjection(section,report,gate)||
   annualDayReaderProjection(section,report)||genericLearningFollowthrough(section,report,gate)||
   genericLearningFinalReader(report,gate)?.topics?.[id])return null;
  const c=report.meta.deliveryContract,v=c.valueDisclosure,domain=report.sections.find(s=>s.id===domainId),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||c.saleApproved!==false||
   v?.kind!=='report-value-disclosure-v2'||v.scope!=='delivered'||v.independentPaidValueApproved!==false||
   c.actualChapterCount!==report.sections.length||c.actualTopicCount!==report.sections.reduce((n,s)=>n+s.bodyTopics.length,0)||
   v.topicCount!==c.actualTopicCount||!Array.isArray(c.chapters)||c.chapters.length!==report.sections.length||
   c.chapters.some((r,i)=>r.id!==report.sections[i].id||!same(r.deliveredTopicIds,report.sections[i].bodyTopics))||
   !v.knownPublicSourceOverlapTopicIds.includes(topic)||
   [topic,domainTopic].some(t=>v.annualPairAlreadyNatalTopicIds.includes(t)||v.sameNatalPairAlreadyDeliveredTopicIds.includes(t)))return null;
  const receipt=c.chapters.find(x=>x.id===id),dr=c.chapters.find(x=>x.id===domainId);
  if(receipt?.anchorTopic!=='change'||section.bodyTopics[0]!=='change'||!receipt.allowedTopicIds.includes('change')||
   dr?.anchorTopic!=='change'||!same(dr.allowedTopicIds,['change'])||!same(domain.bodyTopics,['change'])||
   ![section,domain].every(s=>['body','bodyLabels','evidence'].every(k=>Array.isArray(s[k])&&s[k].length===s.bodyTopics.length)))return null;
  const chart=report.meta.chart,stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',
   names={year:'연',month:'월',day:'일',hour:'시'},natural={year:'해',month:'달',day:'날',hour:'시간'},
   hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  if(!chart||Reflect.ownKeys(chart).length!==4||!['year','month','day','hour'].every(k=>Object.hasOwn(chart,k)&&chart[k])||
   !legalDeliveredNatalPillars(chart)||chart.month==='丁未'||
   stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
   stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10)return null;
  const role=stem=>root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole?.(chart.day[0],stem),annual=role('丁'),row=annualLearningAllocationRows[annual];
  if(!row)return null;
  const natal=['year','month','day','hour'].flatMap(pos=>[
   ...(pos==='day'?[]:[{ref:'natal.'+pos+'.stem',pos,layer:'stem',stem:chart[pos][0]}]),
   ...hidden[chart[pos][1]].map(stem=>({ref:'natal.'+pos+'.hidden.'+stem,pos,layer:'hidden',stem}))
  ]).map(x=>({...x,role:role(x.stem)}));
  const first=natal.find(x=>x.role===row.natalRole),repeat=natal.some(x=>x.stem==='丁'&&x.role===annual);
  // Only these exact ordinary raw grammars have been reviewed: the
  // repeat 정인 and non-repeat 편인 variants. Unknown variants stay raw.
  if(!first||first.stem!=='丙'||repeat!==(annual==='정인')||
   [topic,domainTopic].some(t=>v.annualRoleAlreadyNatalTopicIds.includes(t)!==repeat))return null;
  const match=(s,g)=>['title','keyJudgment','mood'].every(k=>s[k]===g[k])&&s.bodyLabels[0]===g.bodyLabels&&s.body[0]===g.body;
  const position=names[first.pos]+(first.layer==='stem'?'간':'지'),word='태어난 '+natural[first.pos]+'의 '+(first.layer==='stem'?'겉글자':'안쪽 글자');
  const expected='change: annual.stem (2027년 천간 丁 '+annual+'); '+first.ref+' ('+position+' '+first.stem+' '+first.role+') / 해석: '+row.domain.evidence.replace('{natalPosition}',word);
  if(!match(section,row.general)||section.evidence[0]!==row.general.evidence||!match(domain,row.domain)||domain.evidence[0]!==expected||!annualAllocationExistingRowsMatch(section,chart,natal))return null;
  return {index:0,...row.view};
 }catch{return null;}
}


// Reviewed repeat-day demand family. General 2027 reading owns recurrence
// and period only; the independently delivered career paragraph retains
// the concrete comparison and scenario. No new topic or sale approval;
// the old raw warning remains in the stored report and quality result.
const annualDayDemandAllocationCopy={
 "general": {
  "title": "2027년 풀이의 범위",
  "keyJudgment": "뜻밖의 요청에 관한 전통적 뜻이 다시 나타납니다.",
  "mood": "reflective",
  "label": "예상 밖의 요청을 맡는 범위",
  "body": "태어난 날의 안쪽에서 읽던 갑작스러운 요구에 대한 대응이 2027년의 겉글자에서도 반복됩니다. 새 역할을 맡을 때는 예상 밖의 요청까지 어디까지 맡기로 했는지가 판단 기준입니다. 이 해석은 입춘부터 적용됩니다.",
  "evidence": "change: facts.annualTenGods; natal.day.hidden.丁 (일지 丁 편관) / 해석: 같은 글자와 전통적 분류가 출생일 안쪽과 2027년 겉에서 확인됩니다. / 조건: 새 역할을 맡을 때는 예상 밖의 요청까지 어디까지 맡기로 했는지가 판단 기준입니다. / 한계: 실제로 요청이 늘거나 직장이 바뀐다는 예측은 할 수 없습니다."
 },
 "career": {
  "title": "2027년 직업에서 살펴볼 조건",
  "keyJudgment": "평소 맡은 일과 갑자기 들어온 부탁은 처리할 때 살필 내용이 다릅니다.",
  "mood": "reflective",
  "label": "정해진 역할과 규칙 · 예상 밖의 업무 요청",
  "body": "2027년의 전통 풀이에서 읽는 뜻은 예상하지 못한 요청을 받아들일 때의 책임입니다. 출생 풀이에 나온 정해진 역할과 절차에 관한 뜻과 비교한 내용이며, 올해 실제 부탁이 늘어난다는 뜻은 아닙니다. 두 뜻은 출생 풀이에도 있어 2027년에 처음 생긴 뜻은 아닙니다.\n\n예를 들어 오늘 마감할 업무가 남아 있는데 당일 처리해 달라는 일이 더 들어왔다고 해 봅시다. 원래 일의 남은 분량과 새로 부탁받은 일의 마감이 언제인지 함께 적어 볼 수 있습니다. 두 일을 한꺼번에 마치기 어렵다면 일정을 조정할 수 있는 사람이 누구인지 살펴야 합니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다.",
  "evidence": "{natalPosition}는 정해진 역할과 규칙을 따르는 질문에 해당하고, 2027년의 겉글자는 예고되지 않은 요구에 대응하는 질문에 해당합니다. 같은 전통 분류 안에서 서로 다른 질문입니다. 두 질문은 태어난 때에도 함께 나타나며, 2027년에는 그중 하나가 다시 나타납니다. / 조건: 가령 출생 때의 뜻은 이미 승인된 업무에서 맡은 범위와 따를 절차가 무엇인지 살펴보는 경우로, 2027년의 뜻은 기존 범위를 벗어난 요청이 갑자기 오면 어떤 예외 승인과 담당 범위를 확인할지 살펴보는 경우로 설명합니다. 두 경우에 확인할 내용은 다릅니다. / 한계: 이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
 }
};
function annualDayDemandAllocationProjection(section,report,gate){
 try{
  const id='year_2027',domainId='year_2027_career',topic=id+'.change',domainTopic=domainId+'.change';
  if(section?.id!==id||!verifiedReaderFlowGate(report,gate)||!root.REPORT_VALIDATOR?.validate||
   !verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||report.meta.targetYear!==2027||
   report.sections.find(s=>s.id===id)!==section||report.sections.filter(s=>s.id===id).length!==1||
   report.sections.filter(s=>s.id===domainId).length!==1||annualContinuationProjection(section,report,gate)||
   annualDayReaderProjection(section,report)||genericLearningFollowthrough(section,report,gate)||
   genericLearningFinalReader(report,gate)?.topics?.[id])return null;
  const c=report.meta.deliveryContract,v=c.valueDisclosure,domain=report.sections.find(s=>s.id===domainId),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||c.saleApproved!==false||
   v?.kind!=='report-value-disclosure-v2'||v.scope!=='delivered'||v.independentPaidValueApproved!==false||
   c.actualChapterCount!==report.sections.length||c.actualTopicCount!==report.sections.reduce((n,s)=>n+s.bodyTopics.length,0)||
   v.topicCount!==c.actualTopicCount||!Array.isArray(c.chapters)||c.chapters.length!==report.sections.length||
   !Array.isArray(c.plannedIds)||!same(c.plannedIds,report.sections.map(s=>s.id))||new Set(c.plannedIds).size!==c.plannedIds.length||
   c.chapters.some((r,i)=>r.id!==report.sections[i].id||!same(r.deliveredTopicIds,report.sections[i].bodyTopics))||
   !v.knownPublicSourceOverlapTopicIds.includes(topic)||v.knownPublicSourceOverlapTopicIds.includes(domainTopic)||
   [topic,domainTopic].some(t=>!v.annualRoleAlreadyNatalTopicIds.includes(t)||v.annualPairAlreadyNatalTopicIds.includes(t)||
    v.sameNatalPairAlreadyDeliveredTopicIds.includes(t)))return null;
  const receipt=c.chapters.find(x=>x.id===id),dr=c.chapters.find(x=>x.id===domainId);
  if(receipt?.anchorTopic!=='change'||!same(receipt.allowedTopicIds,['change','impact'])||!same(receipt.deliveredTopicIds,['change'])||
   dr?.anchorTopic!=='change'||!same(dr.allowedTopicIds,['change'])||!same(dr.deliveredTopicIds,['change'])||
   ![section,domain].every(s=>same(s.bodyTopics,['change'])&&['body','bodyLabels','evidence'].every(k=>Array.isArray(s[k])&&s[k].length===1)))return null;
  const chart=report.meta.chart,positions=['year','month','day','hour'],stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',
   names={year:'연',month:'월',day:'일',hour:'시'},natural={year:'해',month:'달',day:'날',hour:'시간'},
   hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  if(!chart||Reflect.ownKeys(chart).length!==4||!positions.every(k=>{const d=Object.getOwnPropertyDescriptor(chart,k);return d?.enumerable&&Object.hasOwn(d,'value')&&typeof d.value==='string'&&d.value.length===2;})||
   !legalDeliveredNatalPillars(chart)||chart.month==='丁未'||
   stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
   stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10||
   !hidden[chart.day[1]].includes('丁'))return null;
  const role=stem=>root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole?.(chart.day[0],stem),annual=role('丁');
  if(annual!=='편관')return null;
  const natal=positions.flatMap(pos=>[
   ...(pos==='day'?[]:[{ref:'natal.'+pos+'.stem',pos,layer:'stem',stem:chart[pos][0]}]),
   ...hidden[chart[pos][1]].map(stem=>({ref:'natal.'+pos+'.hidden.'+stem,pos,layer:'hidden',stem}))
  ]).map(x=>({...x,role:role(x.stem)}));
  const first=natal.find(x=>x.role==='정관'),repeats=natal.filter(x=>x.stem==='丁'&&x.role===annual).map(x=>x.ref);
  // Initial reviewed family has exactly the day-inner repeated source, with
  // a separately selected first distinct duty counterpart. No unsupported
  // additional repeated positions are treated as a verified reader case.
  if(!first||first.stem!=='丙'||!same(repeats,['natal.day.hidden.丁']))return null;
  const row=annualDayDemandAllocationCopy,match=(s,g)=>['title','keyJudgment','mood'].every(k=>s[k]===g[k])&&s.bodyLabels[0]===g.label&&s.body[0]===g.body;
  const position=names[first.pos]+(first.layer==='stem'?'간':'지'),word='태어난 '+natural[first.pos]+'의 '+(first.layer==='stem'?'겉글자':'안쪽 글자');
  const expected='change: annual.stem (2027년 천간 丁 편관); '+first.ref+' ('+position+' '+first.stem+' 정관) / 해석: '+row.career.evidence.replace('{natalPosition}',word);
  if(!match(section,row.general)||section.evidence[0]!==row.general.evidence||!match(domain,row.career)||domain.evidence[0]!==expected)return null;
  return {index:0,keyJudgment:'출생 때의 풀이에도 있던 뜻입니다.',label:'출생 풀이에서 다시 이어지는 뜻',
   text:'2027년 풀이에서도 뜻밖의 요청에 대응하는 뜻을 살펴봅니다. 태어난 날의 풀이에도 같은 뜻이 있어, 2027년에 처음 나타난 주제는 아닙니다.\n\n이 풀이는 2027년 입춘부터 2028년 입춘 직전까지입니다. 실제로 새로운 요청이나 책임이 생긴다고 예측하지는 않습니다.',
   additionalPaidTopic:false,saleApproved:false};
 }catch{return null;}
}

function annualRepeatFamilyProjection(section,report,gate){
 const demandAllocation=annualDayDemandAllocationProjection(section,report,gate);if(demandAllocation)return demandAllocation;
 const allocation=annualLearningAllocationProjection(section,report,gate);if(allocation)return allocation;
 const learning=annualLearningRepeatProjection(section,report,gate);if(learning)return learning;
 try{
  const id=section?.id;
  if(!['year_2027_career','year_2027_relationship'].includes(id)||!verifiedReaderFlowGate(report,gate)||
    !root.REPORT_VALIDATOR?.validate||!verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||
    report.meta.targetYear!==2027||report.sections.filter(s=>s.id===id).length!==1||
    report.sections.find(s=>s.id===id)!==section||section.mood!=='reflective')return null;
  // Do not replace an existing annual continuation / distinct reader view.
  if(annualContinuationProjection(section,report,gate)||annualDayReaderProjection(section,report)||
   genericLearningFollowthrough(section,report,gate)||genericLearningFinalReader(report,gate)?.topics?.[id])return null;
  const c=report.meta.deliveryContract,v=c.valueDisclosure,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),topic=id+'.change';
  if(c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||v?.kind!=='report-value-disclosure-v2'||v.scope!=='delivered'||
   v.independentPaidValueApproved!==false||c.actualChapterCount!==report.sections.length||
   c.actualTopicCount!==report.sections.reduce((n,s)=>n+s.bodyTopics.length,0)||v.topicCount!==c.actualTopicCount||
   !Array.isArray(c.chapters)||c.chapters.length!==report.sections.length||
   c.chapters.some((r,i)=>r.id!==report.sections[i].id||!same(r.deliveredTopicIds,report.sections[i].bodyTopics))||
   v.sameNatalPairAlreadyDeliveredTopicIds?.includes(topic))return null;
  const receipt=c.chapters.find(r=>r.id===id);
  if(receipt?.anchorTopic!=='change'||!same(receipt.allowedTopicIds,['change'])||!same(receipt.deliveredTopicIds,['change'])||
   !same(section.bodyTopics,['change'])||!['body','bodyLabels','evidence'].every(k=>Array.isArray(section[k])&&section[k].length===1))return null;
  const row=annualRepeatFamilyCopy[id];
  if(section.title!==row.oldTitle||section.keyJudgment!==row.oldJudgment||section.body[0]!==row.oldBody||section.bodyLabels[0]!==row.oldLabel)return null;
  const chart=report.meta.chart,positions=['year','month','day','hour'],names={year:'연',month:'월',day:'일',hour:'시'},natural={year:'해',month:'달',day:'날',hour:'시간'},
   stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  if(!chart||Object.keys(chart).length!==4||positions.some(k=>!Object.hasOwn(chart,k)||typeof chart[k]!=='string'||chart[k].length!==2||!stems.includes(chart[k][0])||
    !hidden[chart[k][1]]||stems.indexOf(chart[k][0])%2!==branches.indexOf(chart[k][1])%2))return null;
  if(id==='year_2027_career'){
   if(!v.annualRoleAlreadyNatalTopicIds?.includes(topic)||v.annualPairAlreadyNatalTopicIds?.includes(topic))return null;
   const day=stems.indexOf(chart.day[0]),element=i=>Math.floor(i/2),
    role=i=>(i%2===day%2?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[(element(i)-element(day)+5)%5];
   // 2027 is 丁未; canonical planner selects the first DIFFERENT visible
   // annual-subtype/natal-subtype row in year/month/day/hour order. A
   // repeat elsewhere is the same stem+role, not a new event prediction.
   if(role(stems.indexOf('丁'))!=='정관')return null;
   const rows=positions.flatMap(pos=>[
    ...(pos==='day'?[]:[{ref:'natal.'+pos+'.stem',pos,layer:'stem',stem:chart[pos][0],position:names[pos]+'간'}]),
    ...hidden[chart[pos][1]].map(stem=>({ref:'natal.'+pos+'.hidden.'+stem,pos,layer:'hidden',stem,position:names[pos]+'지'}))
   ]).map(r=>({...r,role:role(stems.indexOf(r.stem))}));
   const first=rows.find(r=>r.role==='편관');
   if(!first||first.stem!=='丙'||first.layer!=='hidden'||!rows.some(r=>r.ref!==first.ref&&r.stem==='丁'&&r.role==='정관'))return null;
   const tail=row.tail.replace('{natalPosition}','태어난 '+natural[first.pos]+'의 안쪽 글자');
   if(section.evidence[0]!=='change: annual.stem (2027년 천간 丁 정관); '+first.ref+' ('+first.position+' '+first.stem+' 편관) / 해석: '+tail)return null;
  }else{
   // Approved direct 午未 pair already appears at the birth hour ONLY;
   // a different repeated position, secondary pair, or missing overlap
   // stays the original view. Other birth-day pair evidence must exist.
   if(!v.annualPairAlreadyNatalTopicIds?.includes(topic)||v.annualRoleAlreadyNatalTopicIds?.includes(topic)||
    chart.day[1]!=='午'||chart.hour[1]!=='未'||chart.year[1]==='未'||chart.month[1]==='未'||
    ![chart.year[1],chart.month[1]].some(x=>['子','丑','卯','午'].includes(x))||section.evidence[0]!==row.evidence)return null;
  }
  return {index:0,...row.newView};
 }catch{return null;}
}

function verifiedChapterSubtitle(section,report,gate){
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1')return '';
 const workstyle=careerWorkstyleProjection(section,report,gate);
 if(workstyle)return '<h3 class="report-chapter-subtitle">'+esc(workstyle.subtitle)+'</h3>';
 const annualRepeat=annualRepeatFamilyProjection(section,report,gate);
 if(annualRepeat?.subtitle)return '<h3 class="report-chapter-subtitle">'+esc(annualRepeat.subtitle)+'</h3>';
 if(section?.id==='mbti_contradiction'&&root.REPORT_NATIVE_MBTI_HEADER_VIEW?.verified(section,report)===true){
  const view=mbtiMoneyContextProjection(section,report,gate),family=nativeMbtiRoleFamilyProjection(section,report,gate);
  return '<h3 class="report-chapter-subtitle">'+esc(view?.title||family?.subtitle||section.title)+'</h3>';
 }
 const meta=Object.fromEntries(['chart','targetYear','mbti','readerDecision','deliveryContract'].map(k=>[k,report.meta[k]])),fields=['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'];
 const matched=section&&reviewedNativeChapterSubtitles.find(r=>JSON.stringify(r.meta)===JSON.stringify(meta)&&JSON.stringify(report.sections?.map(s=>s.id))===JSON.stringify(r.ids)&&fields.every(k=>JSON.stringify(section[k])===JSON.stringify(r.section[k])));
 return matched?'<h3 class="report-chapter-subtitle report-reviewed-chapter-subtitle">'+esc(matched.title)+'</h3>':'';
}
// A conditional action-oriented recap is not a measured trait. Only
// these independently verified source-bound summaries qualify for a
// different reader label; all archive/unsupported rows keep old labels.
const reviewedConditionalRecaps=[{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":79,"achievement":60,"emotion":79,"planning":62,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","결과물","새 배치"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 결과","description":"작업 방법과 실제 완성품을 구별했습니다."},{"sectionId":"relationship","title":"공동 비용과 전할 말","description":"공동 물품의 비용과 맡은 일을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["앞선 수입 풀이에서는 결과물을 완성해도 다음 일을 계속하려면 반복되는 비용을 마련해야 한다는 관계를 살폈습니다. 실제로 그런 일을 하고 있다면 지금 남겨 둘 현금을 정할 때 다음 작업에 계속 들어갈 교통비나 소모품 비용도 따로 잡아 두는 편이 좋습니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"strengths":["일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다."],"watchouts":["함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요."],"routines":[],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"sourceSections":[{"id":"money","title":"매달 납입과 재료비","keyJudgment":"납입 뒤 현금과 상환 비용은 따로 살핍니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["한 번 번 돈으로 다음 일을 준비하기","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 결과물을 만들어 대가를 받는 일이 일을 계속할 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 한 번 돈을 벌었다고 끝나는 것이 아니라 다음 일을 시작할 때 필요한 비용까지 남는지 살필 필요가 있습니다.\n\n예를 들어 사진 촬영을 맡아 사진을 전달하고 돈을 받았다고 가정해 봅시다. 다음 의뢰의 교통비와 인화 비용을 빼면 실제로 사용할 수 있는 돈이 얼마나 남는지 달라집니다. 반대로 비용을 정확히 알아도 사진의 분량과 제출 날짜, 받을 돈이 정해지지 않으면 다음 일을 계속할 수 있을지 알 수 없습니다.\n\n사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","적금과 대출을 두고 고민하실 때는 매달 들어가는 돈과 필요할 때 한꺼번에 마련해야 할 돈을 나눠 보는 편이 좋습니다. 전통 사주에서는 이 두 가지 돈 관리 방식을 같은 종류의 다른 관점으로 읽습니다. 계산상 한쪽이 다른 쪽에 영향을 주는 관계는 아니며 어느 쪽이 낫다는 뜻도 아닙니다.\n\n적금을 유지하는 경우에는 매달 약정 금액을 넣고도 생활비와 비상금이 남는지, 적금 밖에서 따로 마련할 돈은 없는지 살펴볼 필요가 있습니다. 대출을 상환하는 경우에는 갚고 나서 매달 부담할 상환액이 어떻게 달라지는지, 상환에 쓸 돈을 마련한 뒤에도 생활에 필요한 현금이 남는지 살펴볼 필요가 있습니다. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 식신); natal.year.hidden.戊 (연지 戊 정재) / 해석: 한 번 판매해서 돈을 받았다고 끝나는 것이 아니라, 다음 일을 맡을 때 필요한 비용이 남는지도 살펴야 합니다. 전통 사주에서 태어난 해의 아랫글자에 담긴 한 글자는 완성한 결과물을 전달하는 일, 같은 곳의 다른 글자는 반복 비용과 필요한 자원을 꾸준히 관리하는 일을 뜻합니다. 앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 식신은 완성해서 전달할 결과물의 범위을 묻고, 연지 지장간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 끝내야 할 결과물과 마감 기준이 빠집니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다. 옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다. 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.year.hidden.戊 (연지 戊 정재); natal.hour.hidden.己 (시지 己 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},{"id":"relationship","title":"가까운 관계에서 살펴볼 조건","keyJudgment":"출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["전통 사주에서는 함께 쓰는 물건이나 비용을 꾸준히 관리하는 일이, 서로 정한 약속을 지키는 데 도움이 되는 관계로 풀이합니다.\n\n가까운 사람과 물건을 맡겨 둘 공간을 함께 쓰기로 했다면 매달 보관료를 어떻게 부담할지 먼저 정해 보세요. 그래야 함께 쓰기로 한 약속을 계속 지킬 여건이 생깁니다. 다만 비용을 나누기로 했다고 사용한 뒤 누가 정리할지까지 정해진 것은 아닙니다. 반대로 정리를 맡은 사람이 있더라도 반복되는 비용을 어떻게 나눌지는 별도로 이야기해야 합니다.\n\n이 이야기는 두 전통적 뜻을 쉽게 떠올리기 위한 가정입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","전하고 싶은 내용을 구체적으로 말하는 일과 대화 방식 자체를 바꿔 달라고 요청하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 성질의 표현으로 분류하지만, 한쪽이 다른 쪽을 돕거나 막는 관계는 계산되지 않았습니다.\n\n예를 들어 친구에게 다음에 만나서 여행 계획을 이야기하자고 했다면 그건 만나서 나눌 이야기를 전한 겁니다. 그런데 친구가 늘 내 답을 듣기 전에 날짜를 정했다면 이번에는 내 일정도 듣고 날짜를 잡아 달라고 부탁할 수 있습니다. 여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고, 일정부터 들어 달라는 말만 하면 무엇을 이야기하자는지 알 수 없습니다.\n\n이 사례만으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":80,"achievement":48,"emotion":69,"planning":83,"independence":53}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","반복 비용","외부 거래"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 변경","description":"장비의 이해와 개선 승인의 조건을 다르게 살폈습니다."},{"sectionId":"relationship","title":"물품과 약속","description":"공동 물품의 확보 및 반환 책임을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"strengths":["새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다."],"watchouts":["함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다."],"routines":[],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"sourceSections":[{"id":"money","title":"돈을 쓰기 전 확인할 두 조건","keyJudgment":"적금과 상환에서 남길 현금의 기준이 다릅니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["새로운 제안을 첫 거래로 이어 갈 조건","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 기존 방법을 바꾸려는 제안이 새로운 거래에 필요한 돈이나 물품을 마련하는 데 도움이 되는 관계로 읽습니다. 좋은 아이디어가 실제 거래로 이어지려면 필요한 자금과 물품도 제때 준비할 수 있어야 합니다.\n\n예를 들어 동네 모임에 판매할 답례품의 구성을 새롭게 바꾸자는 제안을 했다고 해 봅시다. 주문할 사람들이 새 구성을 좋아해도 포장재를 구할 곳과 첫 주문을 준비할 돈이 없으면 계획만 남습니다. 반대로 돈과 재료가 있어도 사람들이 새 구성을 받아들일지는 확인해야 합니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","적금과 대출을 두고 고민하실 때는 매달 들어가는 돈과 필요할 때 한꺼번에 마련해야 할 돈을 나눠 보는 편이 좋습니다. 전통 사주에서는 이 두 가지 돈 관리 방식을 같은 종류의 다른 관점으로 읽습니다. 계산상 한쪽이 다른 쪽에 영향을 주는 관계는 아니며 어느 쪽이 낫다는 뜻도 아닙니다.\n\n적금을 유지하는 경우에는 매달 약정 금액을 넣고도 생활비와 비상금이 남는지, 적금 밖에서 따로 마련할 돈은 없는지 살펴볼 필요가 있습니다. 대출을 상환하는 경우에는 갚고 나서 매달 부담할 상환액이 어떻게 달라지는지, 상환에 쓸 돈을 마련한 뒤에도 생활에 필요한 현금이 남는지 살펴볼 필요가 있습니다. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 상관); natal.year.hidden.戊 (연지 戊 편재) / 해석: 새 상품을 제안해도 필요한 돈과 물건을 제때 마련하지 못하면 실제 거래로 이어지기 어렵습니다. 전통 사주 풀이에서 태어난 해의 아랫글자에 담긴 한 글자는 기존 방식을 바꾸려는 제안을, 같은 곳의 다른 글자는 외부에서 필요한 자원인 돈과 물건을 마련하는 일을 뜻합니다. 첫 번째 관점이 두 번째를 뒷받침하는 관계로 읽습니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 상관은 기존 절차를 바꿀 때의 승인과 근거을 묻고, 연지 지장간의 편재은 외부에서 필요한 자원을 확보할 경로을 묻는다. 첫 번째만 검토하면 필요한 자원을 어디서 확보할지가 빠집니다. 반대로 두 번째만 검토하면 바뀐 방법을 승인할 기준이 남아 있습니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.hour.hidden.己 (시지 己 정재); natal.year.hidden.戊 (연지 戊 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},{"id":"relationship","title":"함께 쓰는 물건과 약속을 바꾸는 조건","keyJudgment":"물품을 마련하는 방법이 생겨도 반환 약속을 바꾸려면 다시 합의해야 합니다.","mood":"reflective","bodyTopics":["closeness"],"bodyLabels":["다른 물건을 구하는 일과 약속을 바꾸는 일"],"body":["가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다. 전통 사주에서는 새 방법을 제안하는 일이 필요한 물건을 마련하는 데 도움이 되고, 물건을 마련하는 일이 정한 약속을 지키는 데 도움이 되는 관계로 풉니다. 하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.\n\n예를 들어 두 사람이 함께 읽을 책을 빌리고 일요일까지 돌려주기로 했다고 해 봅시다. 한 사람이 다른 곳에서 같은 책을 구하자고 제안하면 책을 빌릴 방법이 하나 더 생깁니다. 새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.\n\n책을 빌리는 이야기는 가정한 사례입니다. 상대가 실제로 동의할지, 감정이나 관계가 어떻게 달라질지, 세 관계 중 어느 쪽의 영향이 더 큰지는 알 수 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 편재); natal.day.hidden.辛 (일지 辛 정관); natal.day.hidden.丁 (일지 丁 상관) / 해석: 가까운 사람과 이미 정한 약속이 있을 때 새 방법을 찾는 것과 상대의 동의를 얻는 것은 다른 일입니다. 전통 사주에서는 태어난 날의 세 안쪽 글자를 바깥에서 필요한 물건을 마련하는 일, 서로 지키기로 한 책임, 기존 방식을 바꾸자는 제안으로 읽습니다. 다른 방법을 제안하면 필요한 물건을 구하는 데 도움이 될 수 있고, 물건을 구하면 맡은 약속을 지키는 데 도움이 될 수 있습니다. 다만 새 제안이 이미 정한 약속과 부딪칠 수도 있다고 풀이합니다. / 조건: 일지 지장간 戊(편재) / 일지 지장간 辛(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 필요한 도움이나 물품을 외부에서 마련하는 경로를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. 세 번째 출생일 안쪽 丁(상관)은 戊를 돕는 방향과 辛을 제약하는 방향이 함께 계산된다. / 한계: 책 대여 이야기는 세 관계를 쉽게 떠올리기 위한 가상의 예입니다. 상대가 실제로 동의할지, 감정이나 관계에 어떤 변화가 있을지, 세 관계 중 어느 것이 더 강할지는 뜻하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":68,"achievement":48,"emotion":82,"planning":76,"independence":68}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"지금 하는 일과 새 기술을 배우는 방법을 구별해 읽은 사주 풀이입니다. 실제 직무와 학습 조건에 따라 선택은 달라질 수 있습니다.","keywords":["배움","자료 이해","비용"],"highlights":[{"sectionId":"career","title":"기존 일과 새 기술","description":"설명을 받을 길과 새 자료를 이해할 조건을 나누었습니다."},{"sectionId":"money","title":"재료와 비용","description":"새 재료에 드는 돈과 반복 비용을 구별했습니다."},{"sectionId":"relationship","title":"함께 쓰는 자료","description":"공동 자료의 매달 비용을 나누는 질문을 살폈습니다."}]},"finalJudgment":{"headline":"업무에 관한 두 선택의 판단 조건","body":["기존 일을 유지할 경우에는 받은 설명과 실제 작업 기록을 함께 보세요. 같은 실수가 반복된다면 어디에서 막혔는지 찾는 데 도움이 됩니다. 새로운 기술을 배울 경우에는 시범을 따라 하는 것만으로 끝내지 마세요. 처음 보는 연습 문제도 왜 그렇게 푸는지 설명해 보고, 가르치는 사람에게 이해가 맞는지 확인받을 기회가 있는지 알아보세요. 이 풀이만으로 어느 선택이 나을지는 알 수 없습니다. 지금 일을 하면서 새 기술을 배우는 방법도 있습니다."],"strengths":["받은 설명과 실제 작업 결과를 대조하면 배울 부분을 구체적으로 찾는 데 도움이 됩니다."],"watchouts":["시범을 따라 할 수 있다고 처음 접하는 예제까지 이해했다고 볼 수는 없습니다."],"routines":[],"closingQuestion":"실제로 어떤 업무를 하고 있고 어떤 기술을 새로 배우려는지, 배울 시간과 도움을 받을 수 있는지를 확인하면 두 선택을 더 구체적으로 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"sourceSections":[{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":84,"achievement":70,"emotion":65,"planning":70,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"처음 맡은 일과 새로 더해진 요구, 이해하기 어려운 내용을 구별해 읽은 사주 풀이입니다. 실제 스트레스 정도와 원인은 따로 살펴야 합니다.","keywords":["원래의 일","새 부탁","자료 이해"],"highlights":[{"sectionId":"stress","title":"휴식과 계속","description":"잠시 중단해 남긴 질문과 계속하며 답을 얻는 조건을 구별했습니다."},{"sectionId":"career","title":"배움과 변경","description":"익힌 기능과 변경 이후의 모습을 다르게 살폈습니다."},{"sectionId":"money","title":"구입비와 계속 드는 비용","description":"한 번 쓰는 돈과 반복 지출을 나누었습니다."}]},"finalJudgment":{"headline":"완성된 풀이에서 살펴볼 기준","body":["이번 풀이에서는 처음 맡은 책임과 뒤늦게 더해진 요구를 구별했습니다. 부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요. 무엇을 해야 할지 잘 몰라 부담스럽다면 아래 두 가지를 생각해 볼 수 있습니다. 잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요. 무리해서 결론을 내리기보다 나중에 다시 확인할 수 있는지도 생각해 보세요. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요. 받은 답을 원래 설명과 비교해도 이해되지 않는다면 그 부분을 남겨 두세요. 실제 건강 상태나 스트레스 원인을 알 수 없으므로 이 풀이만으로 쉬어야 할지 계속해야 할지 정할 수는 없습니다."],"strengths":["처음부터 맡기로 한 일과 새 부탁을 나누어 보면 무엇부터 확인할지 분명해질 수 있습니다."],"watchouts":["부담의 원인을 알지 못한 채 새로 들어온 모든 요구까지 맡기로 했다고 가정하지 않는 편이 좋습니다."],"routines":[],"closingQuestion":"부담이 늘어난 때의 상황과 지금 맡아야 할 일을 구별해 보면 어느 선택을 검토할지에 필요한 실제 조건을 더 알 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"sourceSections":[{"id":"stress","title":"기존 약속과 새 요청을 구별하는 기준","keyJudgment":"이미 맡은 책임과 새로 생긴 요구는 따로 살필 조건입니다.","mood":"reflective","bodyTopics":["trigger","response"],"bodyLabels":["기존 약속과 새 요청의 구별","설명을 받을 때와 스스로 이해할 때"],"body":["이미 하기로 한 일과 뒤늦게 받은 부탁은 별개입니다. 전통 사주에서는 정해진 역할을 지키는 뜻과 뜻밖의 요청에 대응하는 뜻을 같은 계열로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n예를 들어 가족과 저녁에 만나기로 했는데 지인이 같은 시간에 새 부탁을 했다고 해 볼까요. 가족과의 약속을 지키기로 했다는 사실이 지인의 부탁까지 들어주기로 했다는 뜻은 아닙니다. 새 부탁에 얼마나 시간이 드는지와 처음 약속한 일정을 따로 생각해 볼 수 있습니다. 만약 새 부탁을 맡기로 했다면 원래 약속은 어떻게 지킬지 다시 의논해야 할 수도 있습니다.\n\n이 사례는 가정이며 실제로 어떤 일을 맡았거나 어떤 감정을 느꼈는지는 알 수 없습니다.","처음 보는 내용을 이해하는 일과 필요한 설명을 다른 사람에게 듣는 일은 다릅니다. 전통 사주에서는 두 가지 뜻을 같은 계열의 다른 방식으로 읽으며, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n가령 낯선 안내문을 받았는데 잘 이해되지 않는 부분이 하나 남았다고 해 볼까요. 잠시 휴식을 취할 경우에는 이해하지 못한 부분을 적어 두고, 나중에 다시 살펴볼 수 있도록 결론을 미루는 방법이 있습니다. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고, 받은 답을 원래 설명과 비교해 무엇이 달라졌는지 살펴볼 수 있습니다.\n\n실제 스트레스의 정도나 건강 상태는 이 풀이로 알 수 없습니다. 쉬는 것과 계속하는 것 중 어느 쪽이 나은지도 정해 주는 내용은 아닙니다."],"evidence":["trigger: natal.year.stem (연간 丙 정관); natal.hour.hidden.丁 (시지 丁 편관) / 해석: 태어난 해의 겉글자는 이미 약속한 역할과 책임을 살피는 뜻이고, 시간의 안쪽 글자는 갑작스럽게 더해진 요구에 대응하는 뜻입니다. 두 글자는 전통 계산에서 같은 성질에 속하지만 뜻이 서로 같지는 않습니다. / 조건: 연간 천간 丙(정관)의 질문: 기존 약속과 맡은 책임 / 시지 지장간 丁(편관)의 질문: 예상하지 못한 새로운 요구 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 실제 부담이나 감정 반응은 이 계산으로 확인하지 않습니다.","response: natal.year.hidden.戊 (연지 戊 정인); natal.hour.hidden.己 (시지 己 편인) / 해석: 태어난 해의 안쪽 글자는 도움을 받아 필요한 내용을 익히는 뜻이고 시간의 안쪽 글자는 낯선 설명을 스스로 이해하는 뜻입니다. / 조건: 연지 지장간 戊(정인)의 질문: 도움을 받아 검토할 설명 / 시지 지장간 己(편인)의 질문: 낯선 내용의 뜻을 다시 이해하는 과정 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 두 글자가 같은 계열이라는 계산이지만 실제로 스트레스가 줄거나 어떤 선택이 더 좋은지는 확인하지 않았습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":68,"achievement":48,"emotion":82,"planning":76,"independence":68}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"지금 하는 일과 새 기술을 배우는 방법을 구별해 읽은 사주 풀이입니다. 실제 직무와 학습 조건에 따라 선택은 달라질 수 있습니다.","keywords":["배움","자료 이해","비용"],"highlights":[{"sectionId":"career","title":"기존 일과 새 기술","description":"설명을 받을 길과 새 자료를 이해할 조건을 나누었습니다."},{"sectionId":"money","title":"재료와 비용","description":"새 재료에 드는 돈과 반복 비용을 구별했습니다."},{"sectionId":"relationship","title":"함께 쓰는 자료","description":"공동 자료의 매달 비용을 나누는 질문을 살폈습니다."}]},"finalJudgment":{"headline":"업무에 관한 두 선택의 판단 조건","body":["기존 일을 유지할 경우에는 받은 설명과 실제 작업 기록을 함께 보세요. 같은 실수가 반복된다면 어디에서 막혔는지 찾는 데 도움이 됩니다. 새로운 기술을 배울 경우에는 시범을 따라 하는 것만으로 끝내지 마세요. 처음 보는 연습 문제도 왜 그렇게 푸는지 설명해 보고, 가르치는 사람에게 이해가 맞는지 확인받을 기회가 있는지 알아보세요. 이 풀이만으로 어느 선택이 나을지는 알 수 없습니다. 지금 일을 하면서 새 기술을 배우는 방법도 있습니다."],"strengths":["받은 설명과 실제 작업 결과를 대조하면 배울 부분을 구체적으로 찾는 데 도움이 됩니다."],"watchouts":["시범을 따라 할 수 있다고 처음 접하는 예제까지 이해했다고 볼 수는 없습니다."],"routines":[],"closingQuestion":"실제로 어떤 업무를 하고 있고 어떤 기술을 새로 배우려는지, 배울 시간과 도움을 받을 수 있는지를 확인하면 두 선택을 더 구체적으로 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"sourceSections":[{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.\n\n기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.\n\n새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.\n\n이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":84,"achievement":70,"emotion":65,"planning":70,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"처음 맡은 일과 새로 더해진 요구, 이해하기 어려운 내용을 구별해 읽은 사주 풀이입니다. 실제 스트레스 정도와 원인은 따로 살펴야 합니다.","keywords":["원래의 일","새 부탁","자료 이해"],"highlights":[{"sectionId":"stress","title":"휴식과 계속","description":"잠시 중단해 남긴 질문과 계속하며 답을 얻는 조건을 구별했습니다."},{"sectionId":"career","title":"배움과 변경","description":"익힌 기능과 변경 이후의 모습을 다르게 살폈습니다."},{"sectionId":"money","title":"구입비와 계속 드는 비용","description":"한 번 쓰는 돈과 반복 지출을 나누었습니다."}]},"finalJudgment":{"headline":"완성된 풀이에서 살펴볼 기준","body":["이번 풀이에서는 처음 맡은 책임과 뒤늦게 더해진 요구를 구별했습니다. 부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요. 무엇을 해야 할지 잘 몰라 부담스럽다면 아래 두 가지를 생각해 볼 수 있습니다. 잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요. 무리해서 결론을 내리기보다 나중에 다시 확인할 수 있는지도 생각해 보세요. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요. 받은 답을 원래 설명과 비교해도 이해되지 않는다면 그 부분을 남겨 두세요. 실제 건강 상태나 스트레스 원인을 알 수 없으므로 이 풀이만으로 쉬어야 할지 계속해야 할지 정할 수는 없습니다."],"strengths":["처음부터 맡기로 한 일과 새 부탁을 나누어 보면 무엇부터 확인할지 분명해질 수 있습니다."],"watchouts":["부담의 원인을 알지 못한 채 새로 들어온 모든 요구까지 맡기로 했다고 가정하지 않는 편이 좋습니다."],"routines":[],"closingQuestion":"부담이 늘기 시작한 때에 무슨 일이 있었는지, 지금 맡고 있는 일은 무엇인지부터 나눠 생각해 보세요. 쉬는 것과 계속하는 것 중 어느 쪽을 검토할지 판단할 때 도움이 될 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"sourceSections":[{"id":"stress","title":"이미 맡은 일과 뒤늦은 부탁","keyJudgment":"이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다.","mood":"reflective","bodyTopics":["trigger","response"],"bodyLabels":["기존 약속과 새 요청의 구별","설명을 받을 때와 스스로 이해할 때"],"body":["이미 하기로 한 일과 뒤늦게 받은 부탁은 별개입니다. 전통 사주에서는 정해진 역할을 지키는 뜻과 뜻밖의 요청에 대응하는 뜻을 같은 계열로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n예를 들어 가족과 저녁에 만나기로 했는데 지인이 같은 시간에 새 부탁을 했다고 해 볼까요. 가족과의 약속을 지키기로 했다는 사실이 지인의 부탁까지 들어주기로 했다는 뜻은 아닙니다. 새 부탁에 얼마나 시간이 드는지와 처음 약속한 일정을 따로 생각해 볼 수 있습니다. 만약 새 부탁을 맡기로 했다면 원래 약속은 어떻게 지킬지 다시 의논해야 할 수도 있습니다.\n\n이 사례는 가정이며 실제로 어떤 일을 맡았거나 어떤 감정을 느꼈는지는 알 수 없습니다.","처음 보는 내용을 이해하는 일과 필요한 설명을 다른 사람에게 듣는 일은 다릅니다. 전통 사주에서는 두 가지 뜻을 같은 계열의 다른 방식으로 읽으며, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n가령 낯선 안내문을 받았는데 잘 이해되지 않는 부분이 하나 남았다고 해 볼까요. 잠시 휴식을 취할 경우에는 이해하지 못한 부분을 적어 두고, 나중에 다시 살펴볼 수 있도록 결론을 미루는 방법이 있습니다. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고, 받은 답을 원래 설명과 비교해 무엇이 달라졌는지 살펴볼 수 있습니다.\n\n실제 스트레스의 정도나 건강 상태는 이 풀이로 알 수 없습니다. 쉬는 것과 계속하는 것 중 어느 쪽이 나은지도 정해 주는 내용은 아닙니다."],"evidence":["trigger: natal.year.stem (연간 丙 정관); natal.hour.hidden.丁 (시지 丁 편관) / 해석: 태어난 해의 겉글자는 이미 약속한 역할과 책임을 살피는 뜻이고, 시간의 안쪽 글자는 갑작스럽게 더해진 요구에 대응하는 뜻입니다. 두 글자는 전통 계산에서 같은 성질에 속하지만 뜻이 서로 같지는 않습니다. / 조건: 연간 천간 丙(정관)의 질문: 기존 약속과 맡은 책임 / 시지 지장간 丁(편관)의 질문: 예상하지 못한 새로운 요구 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 실제 부담이나 감정 반응은 이 계산으로 확인하지 않습니다.","response: natal.year.hidden.戊 (연지 戊 정인); natal.hour.hidden.己 (시지 己 편인) / 해석: 태어난 해의 안쪽 글자는 도움을 받아 필요한 내용을 익히는 뜻이고 시간의 안쪽 글자는 낯선 설명을 스스로 이해하는 뜻입니다. / 조건: 연지 지장간 戊(정인)의 질문: 도움을 받아 검토할 설명 / 시지 지장간 己(편인)의 질문: 낯선 내용의 뜻을 다시 이해하는 과정 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 두 글자가 같은 계열이라는 계산이지만 실제로 스트레스가 줄거나 어떤 선택이 더 좋은지는 확인하지 않았습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":79,"achievement":60,"emotion":79,"planning":62,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","결과물","새 배치"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 결과","description":"작업 방법과 실제 완성품을 구별했습니다."},{"sectionId":"relationship","title":"공동 비용과 전할 말","description":"공동 물품의 비용과 맡은 일을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["앞선 수입 풀이에서는 결과물을 완성해도 다음 일을 계속하려면 반복되는 비용을 마련해야 한다는 관계를 살폈습니다. 실제로 그런 일을 하고 있다면 지금 남겨 둘 현금을 정할 때 다음 작업에 계속 들어갈 교통비나 소모품 비용도 따로 잡아 두는 편이 좋습니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"strengths":["일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다."],"watchouts":["함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요."],"routines":[],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"sourceSections":[{"id":"money","title":"매달 납입과 재료비","keyJudgment":"납입 뒤 현금과 상환 비용은 따로 살핍니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["한 번 번 돈으로 다음 일을 준비하기","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 결과물을 만들어 대가를 받는 일이 일을 계속할 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 한 번 돈을 벌었다고 끝나는 것이 아니라 다음 일을 시작할 때 필요한 비용까지 남는지 살필 필요가 있습니다.\n\n예를 들어 사진 촬영을 맡아 사진을 전달하고 돈을 받았다고 가정해 봅시다. 다음 의뢰의 교통비와 인화 비용을 빼면 실제로 사용할 수 있는 돈이 얼마나 남는지 달라집니다. 반대로 비용을 정확히 알아도 사진의 분량과 제출 날짜, 받을 돈이 정해지지 않으면 다음 일을 계속할 수 있을지 알 수 없습니다.\n\n사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","매달 일정한 돈을 관리하는 일과 필요할 때 한꺼번에 돈을 마련하는 일은 다릅니다. 이 사주의 금전 풀이에는 두 가지 뜻이 함께 나옵니다. 다만 한쪽이 다른 쪽을 돕거나 가로막는 관계로 풀이하지는 않습니다.\n\n적금을 유지하는 경우에는 매달 약속한 금액을 넣은 뒤 생활비와 비상금이 얼마나 남는지 살펴보세요. 적금 외에 따로 마련할 돈이 있는지도 생각해 보세요.\n\n대출을 상환하는 경우에는 갚고 나서 매달 내야 할 상환금이 어떻게 달라지는지, 갚은 뒤에도 생활에 필요한 현금이 남는지 살펴보세요. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 식신); natal.year.hidden.戊 (연지 戊 정재) / 해석: 한 번 판매해서 돈을 받았다고 끝나는 것이 아니라, 다음 일을 맡을 때 필요한 비용이 남는지도 살펴야 합니다. 전통 사주에서 태어난 해의 아랫글자에 담긴 한 글자는 완성한 결과물을 전달하는 일, 같은 곳의 다른 글자는 반복 비용과 필요한 자원을 꾸준히 관리하는 일을 뜻합니다. 앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 식신은 완성해서 전달할 결과물의 범위을 묻고, 연지 지장간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 끝내야 할 결과물과 마감 기준이 빠집니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다. 옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다. 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.year.hidden.戊 (연지 戊 정재); natal.hour.hidden.己 (시지 己 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},{"id":"relationship","title":"가까운 관계에서 살펴볼 조건","keyJudgment":"출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["전통 사주에서는 함께 쓰는 물건이나 비용을 꾸준히 관리하는 일이, 서로 정한 약속을 지키는 데 도움이 되는 관계로 풀이합니다.\n\n가까운 사람과 물건을 맡겨 둘 공간을 함께 쓰기로 했다면 매달 보관료를 어떻게 부담할지 먼저 정해 보세요. 그래야 함께 쓰기로 한 약속을 계속 지킬 여건이 생깁니다. 다만 비용을 나누기로 했다고 사용한 뒤 누가 정리할지까지 정해진 것은 아닙니다. 반대로 정리를 맡은 사람이 있더라도 반복되는 비용을 어떻게 나눌지는 별도로 이야기해야 합니다.\n\n이 이야기는 두 전통적 뜻을 쉽게 떠올리기 위한 가정입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","전하고 싶은 내용을 구체적으로 말하는 일과 대화 방식 자체를 바꿔 달라고 요청하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 성질의 표현으로 분류하지만, 한쪽이 다른 쪽을 돕거나 막는 관계는 계산되지 않았습니다.\n\n예를 들어 친구에게 다음에 만나서 여행 계획을 이야기하자고 했다면 그건 만나서 나눌 이야기를 전한 겁니다. 그런데 친구가 늘 내 답을 듣기 전에 날짜를 정했다면 이번에는 내 일정도 듣고 날짜를 잡아 달라고 부탁할 수 있습니다. 여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고, 일정부터 들어 달라는 말만 하면 무엇을 이야기하자는지 알 수 없습니다.\n\n이 사례만으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":80,"achievement":48,"emotion":69,"planning":83,"independence":53}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","반복 비용","외부 거래"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 변경","description":"장비의 이해와 개선 승인의 조건을 다르게 살폈습니다."},{"sectionId":"relationship","title":"물품과 약속","description":"공동 물품의 확보 및 반환 책임을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["앞선 수입 풀이에서는 새로운 방법을 실제 거래로 이어 가려면 첫 준비에 필요한 돈과 물품을 마련할 수 있어야 한다는 관계를 살폈습니다. 실제로 그런 계획이 있다면 지금 남길 현금에는 생활비뿐 아니라 처음 일을 준비할 비용까지 고려해야 합니다. 적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."],"strengths":["새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다."],"watchouts":["함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다."],"routines":[],"closingQuestion":"두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"sourceSections":[{"id":"money","title":"돈을 쓰기 전 확인할 두 조건","keyJudgment":"적금과 상환에서 남길 현금의 기준이 다릅니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["새로운 제안을 첫 거래로 이어 갈 조건","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 기존 방법을 바꾸려는 제안이 새로운 거래에 필요한 돈이나 물품을 마련하는 데 도움이 되는 관계로 읽습니다. 좋은 아이디어가 실제 거래로 이어지려면 필요한 자금과 물품도 제때 준비할 수 있어야 합니다.\n\n예를 들어 동네 모임에 판매할 답례품의 구성을 새롭게 바꾸자는 제안을 했다고 해 봅시다. 주문할 사람들이 새 구성을 좋아해도 포장재를 구할 곳과 첫 주문을 준비할 돈이 없으면 계획만 남습니다. 반대로 돈과 재료가 있어도 사람들이 새 구성을 받아들일지는 확인해야 합니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","매달 일정한 돈을 관리하는 일과 필요할 때 한꺼번에 돈을 마련하는 일은 다릅니다. 이 사주의 금전 풀이에는 두 가지 뜻이 함께 나옵니다. 다만 한쪽이 다른 쪽을 돕거나 가로막는 관계로 풀이하지는 않습니다.\n\n적금을 유지하는 경우에는 매달 약속한 금액을 넣은 뒤 생활비와 비상금이 얼마나 남는지 살펴보세요. 적금 외에 따로 마련할 돈이 있는지도 생각해 보세요.\n\n대출을 상환하는 경우에는 갚고 나서 매달 내야 할 상환금이 어떻게 달라지는지, 갚은 뒤에도 생활에 필요한 현금이 남는지 살펴보세요. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 상관); natal.year.hidden.戊 (연지 戊 편재) / 해석: 새 상품을 제안해도 필요한 돈과 물건을 제때 마련하지 못하면 실제 거래로 이어지기 어렵습니다. 전통 사주 풀이에서 태어난 해의 아랫글자에 담긴 한 글자는 기존 방식을 바꾸려는 제안을, 같은 곳의 다른 글자는 외부에서 필요한 자원인 돈과 물건을 마련하는 일을 뜻합니다. 첫 번째 관점이 두 번째를 뒷받침하는 관계로 읽습니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 상관은 기존 절차를 바꿀 때의 승인과 근거을 묻고, 연지 지장간의 편재은 외부에서 필요한 자원을 확보할 경로을 묻는다. 첫 번째만 검토하면 필요한 자원을 어디서 확보할지가 빠집니다. 반대로 두 번째만 검토하면 바뀐 방법을 승인할 기준이 남아 있습니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.hour.hidden.己 (시지 己 정재); natal.year.hidden.戊 (연지 戊 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},{"id":"relationship","title":"함께 쓰는 물건과 약속을 바꾸는 조건","keyJudgment":"물품을 마련하는 방법이 생겨도 반환 약속을 바꾸려면 다시 합의해야 합니다.","mood":"reflective","bodyTopics":["closeness"],"bodyLabels":["다른 물건을 구하는 일과 약속을 바꾸는 일"],"body":["가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다. 전통 사주에서는 새 방법을 제안하는 일이 필요한 물건을 마련하는 데 도움이 되고, 물건을 마련하는 일이 정한 약속을 지키는 데 도움이 되는 관계로 풉니다. 하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.\n\n예를 들어 두 사람이 함께 읽을 책을 빌리고 일요일까지 돌려주기로 했다고 해 봅시다. 한 사람이 다른 곳에서 같은 책을 구하자고 제안하면 책을 빌릴 방법이 하나 더 생깁니다. 새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.\n\n책을 빌리는 이야기는 가정한 사례입니다. 상대가 실제로 동의할지, 감정이나 관계가 어떻게 달라질지, 세 관계 중 어느 쪽의 영향이 더 큰지는 알 수 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 편재); natal.day.hidden.辛 (일지 辛 정관); natal.day.hidden.丁 (일지 丁 상관) / 해석: 가까운 사람과 이미 정한 약속이 있을 때 새 방법을 찾는 것과 상대의 동의를 얻는 것은 다른 일입니다. 전통 사주에서는 태어난 날의 세 안쪽 글자를 바깥에서 필요한 물건을 마련하는 일, 서로 지키기로 한 책임, 기존 방식을 바꾸자는 제안으로 읽습니다. 다른 방법을 제안하면 필요한 물건을 구하는 데 도움이 될 수 있고, 물건을 구하면 맡은 약속을 지키는 데 도움이 될 수 있습니다. 다만 새 제안이 이미 정한 약속과 부딪칠 수도 있다고 풀이합니다. / 조건: 일지 지장간 戊(편재) / 일지 지장간 辛(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 필요한 도움이나 물품을 외부에서 마련하는 경로를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. 세 번째 출생일 안쪽 丁(상관)은 戊를 돕는 방향과 辛을 제약하는 방향이 함께 계산된다. / 한계: 책 대여 이야기는 세 관계를 쉽게 떠올리기 위한 가상의 예입니다. 상대가 실제로 동의할지, 감정이나 관계에 어떤 변화가 있을지, 세 관계 중 어느 것이 더 강할지는 뜻하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다.","chart":{"year":"壬寅","month":"甲辰","day":"戊子","hour":"壬戌"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":68,"achievement":48,"emotion":82,"planning":76,"independence":68}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"지금 하는 일과 새 기술을 배우는 방법을 구별해 읽은 사주 풀이입니다. 실제 직무와 학습 조건에 따라 선택은 달라질 수 있습니다.","keywords":["배움","자료 이해","비용"],"highlights":[{"sectionId":"career","title":"기존 일과 새 기술","description":"설명을 받을 길과 새 자료를 이해할 조건을 나누었습니다."},{"sectionId":"money","title":"재료와 비용","description":"새 재료에 드는 돈과 반복 비용을 구별했습니다."},{"sectionId":"relationship","title":"함께 쓰는 자료","description":"공동 자료의 매달 비용을 나누는 질문을 살폈습니다."}]},"finalJudgment":{"headline":"업무에 관한 두 선택의 판단 조건","body":["이 사주에서는 설명을 듣고 배우는 일과 낯선 내용을 스스로 이해하는 일을 구별합니다. 어느 쪽이 더 강하다고 판단하지는 않습니다. 기존 일을 유지할 경우 받은 설명과 실제 작업 기록을 대조해 더 익힐 업무 절차를 찾을 수 있습니다. 새로운 기술을 배울 경우에는 처음 보는 예제를 직접 연습하고, 이해한 내용이 맞는지 물어볼 기회가 있는지 알아보세요."],"strengths":["받은 설명과 실제 작업 결과를 대조하면 배울 부분을 구체적으로 찾는 데 도움이 됩니다."],"watchouts":["시범을 따라 할 수 있다고 처음 접하는 예제까지 이해했다고 볼 수는 없습니다."],"routines":[],"closingQuestion":"실제로 하는 일과 배우려는 기술, 배울 여건을 아직 모르므로 어느 선택이 더 나을지 이 풀이만으로 정할 수는 없습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"sourceSections":[{"id":"career","title":"기존 방법을 바꿔 볼 때","keyJudgment":"새 방법을 이해했다고 끝난 것은 아닙니다. 실제로 더 나은지도 확인해야 합니다.","mood":"reflective","bodyTopics":["workstyle","growth"],"bodyLabels":["다른 방법이 더 나은 이유","기존 업무의 배움과 새 기술의 이해"],"body":["전통 사주에서 이 조합은 방법의 원리를 이해하는 일이 기존 방식을 바꾸려는 제안에 제한을 두는 관계로 봅니다. 새 방법을 시험하려면 먼저 기존 방법과 무엇이 다른지 알아야 합니다.\n\n동네 행사 신청을 종이 접수에서 온라인으로 바꾸자고 제안한다고 해 볼까요. 종이와 온라인 중 어떤 방식이 누락을 줄일 수 있는지 원리를 비교하고, 실제 시험 신청에서 사람들의 연락처와 신청 내용이 제대로 수집되는지 확인해야 합니다. 온라인 방식의 원리를 이해하는 일만으로 결과까지 좋아진 것은 아니며, 반대로 시험 결과가 좋아 보여도 왜 차이가 난 것인지 비교할 필요가 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.\n\n기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.\n\n새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.\n\n이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다."],"evidence":["workstyle: natal.year.hidden.丙 (연지 丙 편인); natal.hour.hidden.辛 (시지 辛 상관) / 해석: 새 방법을 제안하려면 기존 방식과 무엇이 다르고 어떤 상황에서 더 나은지부터 설명할 수 있어야 합니다. 전통 사주에서는 태어난 해의 아랫글자에 담긴 한 글자의 낯선 방법의 원리를 비교해 이해하는 뜻이 태어난 시간의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 연지 지장간의 편인은 낯선 방법의 원리를 어떻게 비교해 이해할지 묻고, 시지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 새 방법을 평가할 설명의 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","growth: natal.hour.hidden.丁 (시지 丁 정인); natal.year.hidden.丙 (연지 丙 편인) / 해석: 태어난 시간의 안쪽 글자는 도움과 가르침을 받아 배우는 질문을, 태어난 해의 안쪽 글자는 낯선 내용을 자기 방식으로 이해하는 질문을 나타냅니다. 전통 계산에서 두 글자는 같은 계열에 속하지만 한쪽이 다른 쪽보다 강하다는 뜻은 아닙니다. / 조건: 현재 일을 유지할 경우에는 기존 업무에서 받은 지침과 결과에 대한 피드백을 실제 작업 기록에 대조하고, 반복해서 놓친 부분을 무엇부터 더 익힐지 정할 수 있는지 살핍니다. 반대로 새로운 기술을 배우는 경우에는 교육자의 시범을 따라 할 기회가 있는지, 처음 보는 연습 예제의 원리를 스스로 풀어 말한 뒤 교육자에게 그 이해가 맞는지 확인받을 방법이 있는지를 구별합니다. 가르침을 받는 기회만으로 새로운 예제를 스스로 이해했다고 할 수 없고, 혼자 이해한 내용만으로 올바른 가르침을 받았는지 알 수 없습니다. / 한계: 실제 업무 능력, 학습 성과, 자격 취득이나 취업 결과를 이 계산으로 판단하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.","chart":{"year":"丙寅","month":"丙申","day":"辛卯","hour":"乙未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":84,"achievement":70,"emotion":65,"planning":70,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"stress","anchorTopic":"trigger","allowedTopicIds":["trigger","response"],"deliveredTopicIds":["trigger","response"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":19,"actualChapterCount":8,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["stress.trigger"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"처음 맡은 일과 새로 더해진 요구, 이해하기 어려운 내용을 구별해 읽은 사주 풀이입니다. 실제 스트레스 정도와 원인은 따로 살펴야 합니다.","keywords":["원래의 일","새 부탁","자료 이해"],"highlights":[{"sectionId":"stress","title":"휴식과 계속","description":"잠시 중단해 남긴 질문과 계속하며 답을 얻는 조건을 구별했습니다."},{"sectionId":"career","title":"배움과 변경","description":"익힌 기능과 변경 이후의 모습을 다르게 살폈습니다."},{"sectionId":"money","title":"구입비와 계속 드는 비용","description":"한 번 쓰는 돈과 반복 지출을 나누었습니다."}]},"finalJudgment":{"headline":"완성된 풀이에서 살펴볼 기준","body":["이번 풀이에서는 처음부터 맡기로 한 일과 새로 들어온 부탁을 구별합니다. 또 혼자 이해하는 일과 다른 사람의 설명을 듣는 일도 별개입니다. 잠시 휴식을 취할 경우 나중에 확인할 내용을 적어 두고 결론을 미룰 수 있습니다. 계속할 경우 지금 필요한 설명을 물어볼 수 있는지 확인해 보세요."],"strengths":["처음부터 맡기로 한 일과 새 부탁을 나누어 보면 무엇부터 확인할지 분명해질 수 있습니다."],"watchouts":["부담의 원인을 알지 못한 채 새로 들어온 모든 요구까지 맡기로 했다고 가정하지 않는 편이 좋습니다."],"routines":[],"closingQuestion":"실제 스트레스의 원인과 건강 상태를 알지 못하므로 이 사주만으로 어느 쪽을 선택해야 할지 정할 수는 없습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","stress","year_2027","year_2027_career"],"sourceSections":[{"id":"stress","title":"이미 맡은 일과 뒤늦은 부탁","keyJudgment":"이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다.","mood":"reflective","bodyTopics":["trigger","response"],"bodyLabels":["기존 약속과 새 요청의 구별","설명을 받을 때와 스스로 이해할 때"],"body":["이미 하기로 한 일과 뒤늦게 받은 부탁은 별개입니다. 전통 사주에서는 정해진 역할을 지키는 뜻과 뜻밖의 요청에 대응하는 뜻을 같은 계열로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n예를 들어 가족과 저녁에 만나기로 했는데 지인이 같은 시간에 새 부탁을 했다고 해 볼까요. 가족과의 약속을 지키기로 했다는 사실이 지인의 부탁까지 들어주기로 했다는 뜻은 아닙니다. 새 부탁에 얼마나 시간이 드는지와 처음 약속한 일정을 따로 생각해 볼 수 있습니다. 만약 새 부탁을 맡기로 했다면 원래 약속은 어떻게 지킬지 다시 의논해야 할 수도 있습니다.\n\n이 사례는 가정이며 실제로 어떤 일을 맡았거나 어떤 감정을 느꼈는지는 알 수 없습니다.","처음 보는 내용을 이해하는 일과 필요한 설명을 다른 사람에게 듣는 일은 다릅니다. 전통 사주에서는 두 가지 뜻을 같은 계열의 다른 방식으로 읽으며, 어느 한쪽이 다른 쪽을 돕거나 가로막는다는 뜻은 아닙니다.\n\n가령 낯선 안내문을 받았는데 잘 이해되지 않는 부분이 하나 남았다고 해 볼까요. 잠시 휴식을 취할 경우에는 이해하지 못한 부분을 적어 두고, 나중에 다시 살펴볼 수 있도록 결론을 미루는 방법이 있습니다. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보고, 받은 답을 원래 설명과 비교해 무엇이 달라졌는지 살펴볼 수 있습니다.\n\n실제 스트레스의 정도나 건강 상태는 이 풀이로 알 수 없습니다. 쉬는 것과 계속하는 것 중 어느 쪽이 나은지도 정해 주는 내용은 아닙니다."],"evidence":["trigger: natal.year.stem (연간 丙 정관); natal.hour.hidden.丁 (시지 丁 편관) / 해석: 태어난 해의 겉글자는 이미 약속한 역할과 책임을 살피는 뜻이고, 시간의 안쪽 글자는 갑작스럽게 더해진 요구에 대응하는 뜻입니다. 두 글자는 전통 계산에서 같은 성질에 속하지만 뜻이 서로 같지는 않습니다. / 조건: 연간 천간 丙(정관)의 질문: 기존 약속과 맡은 책임 / 시지 지장간 丁(편관)의 질문: 예상하지 못한 새로운 요구 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 실제 부담이나 감정 반응은 이 계산으로 확인하지 않습니다.","response: natal.year.hidden.戊 (연지 戊 정인); natal.hour.hidden.己 (시지 己 편인) / 해석: 태어난 해의 안쪽 글자는 도움을 받아 필요한 내용을 익히는 뜻이고 시간의 안쪽 글자는 낯선 설명을 스스로 이해하는 뜻입니다. / 조건: 연지 지장간 戊(정인)의 질문: 도움을 받아 검토할 설명 / 시지 지장간 己(편인)의 질문: 낯선 내용의 뜻을 다시 이해하는 과정 / 실제 오행 관계: 두 글자가 같은 오행에 속합니다. 실제 스트레스나 성격·건강·회복 결과를 측정하지 않았다. / 한계: 두 글자가 같은 계열이라는 계산이지만 실제로 스트레스가 줄거나 어떤 선택이 더 좋은지는 확인하지 않았습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":79,"achievement":60,"emotion":79,"planning":62,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","결과물","새 배치"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 결과","description":"작업 방법과 실제 완성품을 구별했습니다."},{"sectionId":"relationship","title":"공동 비용과 전할 말","description":"공동 물품의 비용과 맡은 일을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["결과물을 만들어 대가를 받는 일을 하고 계신다면, 다음 작업에 들 교통비나 소모품 비용도 남겨 둘 돈에 포함해 생각할 수 있습니다. 적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요. 대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요. 내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다."],"strengths":["일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다."],"watchouts":["함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요."],"routines":[],"closingQuestion":"실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"sourceSections":[{"id":"money","title":"매달 납입과 재료비","keyJudgment":"납입 뒤 현금과 상환 비용은 따로 살핍니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["한 번 번 돈으로 다음 일을 준비하기","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 결과물을 만들어 대가를 받는 일이 일을 계속할 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 한 번 돈을 벌었다고 끝나는 것이 아니라 다음 일을 시작할 때 필요한 비용까지 남는지 살필 필요가 있습니다.\n\n예를 들어 사진 촬영을 맡아 사진을 전달하고 돈을 받았다고 가정해 봅시다. 다음 의뢰의 교통비와 인화 비용을 빼면 실제로 사용할 수 있는 돈이 얼마나 남는지 달라집니다. 반대로 비용을 정확히 알아도 사진의 분량과 제출 날짜, 받을 돈이 정해지지 않으면 다음 일을 계속할 수 있을지 알 수 없습니다.\n\n사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","매달 일정한 돈을 관리하는 일과 필요할 때 한꺼번에 돈을 마련하는 일은 다릅니다. 이 사주의 금전 풀이에는 두 가지 뜻이 함께 나옵니다. 다만 한쪽이 다른 쪽을 돕거나 가로막는 관계로 풀이하지는 않습니다.\n\n적금을 유지하는 경우에는 매달 약속한 금액을 넣은 뒤 생활비와 비상금이 얼마나 남는지 살펴보세요. 적금 외에 따로 마련할 돈이 있는지도 생각해 보세요.\n\n대출을 상환하는 경우에는 갚고 나서 매달 내야 할 상환금이 어떻게 달라지는지, 갚은 뒤에도 생활에 필요한 현금이 남는지 살펴보세요. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 식신); natal.year.hidden.戊 (연지 戊 정재) / 해석: 한 번 판매해서 돈을 받았다고 끝나는 것이 아니라, 다음 일을 맡을 때 필요한 비용이 남는지도 살펴야 합니다. 전통 사주에서 태어난 해의 아랫글자에 담긴 한 글자는 완성한 결과물을 전달하는 일, 같은 곳의 다른 글자는 반복 비용과 필요한 자원을 꾸준히 관리하는 일을 뜻합니다. 앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 식신은 완성해서 전달할 결과물의 범위을 묻고, 연지 지장간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 끝내야 할 결과물과 마감 기준이 빠집니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다. 옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다. 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.year.hidden.戊 (연지 戊 정재); natal.hour.hidden.己 (시지 己 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},{"id":"relationship","title":"가까운 관계에서 살펴볼 조건","keyJudgment":"출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["전통 사주에서는 함께 쓰는 물건이나 비용을 꾸준히 관리하는 일이, 서로 정한 약속을 지키는 데 도움이 되는 관계로 풀이합니다.\n\n가까운 사람과 물건을 맡겨 둘 공간을 함께 쓰기로 했다면 매달 보관료를 어떻게 부담할지 먼저 정해 보세요. 그래야 함께 쓰기로 한 약속을 계속 지킬 여건이 생깁니다. 다만 비용을 나누기로 했다고 사용한 뒤 누가 정리할지까지 정해진 것은 아닙니다. 반대로 정리를 맡은 사람이 있더라도 반복되는 비용을 어떻게 나눌지는 별도로 이야기해야 합니다.\n\n이 이야기는 두 전통적 뜻을 쉽게 떠올리기 위한 가정입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","전하고 싶은 내용을 구체적으로 말하는 일과 대화 방식 자체를 바꿔 달라고 요청하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 성질의 표현으로 분류하지만, 한쪽이 다른 쪽을 돕거나 막는 관계는 계산되지 않았습니다.\n\n예를 들어 친구에게 다음에 만나서 여행 계획을 이야기하자고 했다면 그건 만나서 나눌 이야기를 전한 겁니다. 그런데 친구가 늘 내 답을 듣기 전에 날짜를 정했다면 이번에는 내 일정도 듣고 날짜를 잡아 달라고 부탁할 수 있습니다. 여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고, 일정부터 들어 달라는 말만 하면 무엇을 이야기하자는지 알 수 없습니다.\n\n이 사례만으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ISFP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"甲戌","day":"甲戌","hour":"乙丑"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":80,"achievement":48,"emotion":69,"planning":83,"independence":53}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","teamwork"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change","impact"]}],"evidenceEligibleTopicUpperBound":16,"actualChapterCount":6,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","반복 비용","외부 거래"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 변경","description":"장비의 이해와 개선 승인의 조건을 다르게 살폈습니다."},{"sectionId":"relationship","title":"물품과 약속","description":"공동 물품의 확보 및 반환 책임을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["새 거래를 준비하고 계신다면, 첫 거래에 필요한 자금과 재료비를 따로 고려할 필요가 있습니다. 적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요. 대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요. 내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다."],"strengths":["새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다."],"watchouts":["함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다."],"routines":[],"closingQuestion":"실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"sourceSections":[{"id":"money","title":"돈을 쓰기 전 확인할 두 조건","keyJudgment":"적금과 상환에서 남길 현금의 기준이 다릅니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["새로운 제안을 첫 거래로 이어 갈 조건","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 기존 방법을 바꾸려는 제안이 새로운 거래에 필요한 돈이나 물품을 마련하는 데 도움이 되는 관계로 읽습니다. 좋은 아이디어가 실제 거래로 이어지려면 필요한 자금과 물품도 제때 준비할 수 있어야 합니다.\n\n예를 들어 동네 모임에 판매할 답례품의 구성을 새롭게 바꾸자는 제안을 했다고 해 봅시다. 주문할 사람들이 새 구성을 좋아해도 포장재를 구할 곳과 첫 주문을 준비할 돈이 없으면 계획만 남습니다. 반대로 돈과 재료가 있어도 사람들이 새 구성을 받아들일지는 확인해야 합니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","매달 일정한 돈을 관리하는 일과 필요할 때 한꺼번에 돈을 마련하는 일은 다릅니다. 이 사주의 금전 풀이에는 두 가지 뜻이 함께 나옵니다. 다만 한쪽이 다른 쪽을 돕거나 가로막는 관계로 풀이하지는 않습니다.\n\n적금을 유지하는 경우에는 매달 약속한 금액을 넣은 뒤 생활비와 비상금이 얼마나 남는지 살펴보세요. 적금 외에 따로 마련할 돈이 있는지도 생각해 보세요.\n\n대출을 상환하는 경우에는 갚고 나서 매달 내야 할 상환금이 어떻게 달라지는지, 갚은 뒤에도 생활에 필요한 현금이 남는지 살펴보세요. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 상관); natal.year.hidden.戊 (연지 戊 편재) / 해석: 새 상품을 제안해도 필요한 돈과 물건을 제때 마련하지 못하면 실제 거래로 이어지기 어렵습니다. 전통 사주 풀이에서 태어난 해의 아랫글자에 담긴 한 글자는 기존 방식을 바꾸려는 제안을, 같은 곳의 다른 글자는 외부에서 필요한 자원인 돈과 물건을 마련하는 일을 뜻합니다. 첫 번째 관점이 두 번째를 뒷받침하는 관계로 읽습니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 상관은 기존 절차를 바꿀 때의 승인과 근거을 묻고, 연지 지장간의 편재은 외부에서 필요한 자원을 확보할 경로을 묻는다. 첫 번째만 검토하면 필요한 자원을 어디서 확보할지가 빠집니다. 반대로 두 번째만 검토하면 바뀐 방법을 승인할 기준이 남아 있습니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.hour.hidden.己 (시지 己 정재); natal.year.hidden.戊 (연지 戊 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"새 방법을 제안하기 전에","keyJudgment":"기존 방법을 바꾸려면 그 방법이 막아 주던 실수부터 살펴보세요.","mood":"reflective","bodyTopics":["workstyle","teamwork"],"bodyLabels":["기존 절차에서 지켜야 할 것과 바꿔도 되는 것","작업 배분과 마지막 확인 책임"],"body":["전통 사주에서 이 조합은 배워 둔 지침이 새로 제안할 방법에 제한을 두는 관계로 봅니다. 일을 더 빨리 하자는 제안이 나왔다면 기존 방법이 막아 주던 실수부터 살펴야 합니다.\n\n예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","동료끼리 담당 작업을 바꿔도 마지막 검사를 맡은 사람까지 저절로 달라지지는 않습니다. 전통 사주에서는 미리 정한 책임에 따라 동료끼리 나눌 수 있는 일의 범위가 달라지는 관계로 풉니다.\n\n동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다.\n\n가정한 사례입니다. 실제 직장에서 어떤 규칙을 따르는지, 동료와 갈등이 있는지, 누가 어떤 권한을 가졌는지 또는 업무 성과가 어떠한지는 이 풀이로 알 수 없습니다."],"evidence":["workstyle: natal.hour.hidden.癸 (시지 癸 정인); natal.year.hidden.丁 (연지 丁 상관) / 해석: 일을 더 빨리 하자는 제안이 나왔을 때, 기존 규칙이 왜 있었는지부터 알아야 바꿔도 되는 부분을 가를 수 있습니다. 전통 사주에서는 태어난 시간의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 기존 방식을 바꾸려는 제안에 기준을 두는 관계로 읽힙니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 시지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 상관은 기존 절차 대신 제안한 방법을 어떤 기준으로 검증할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 바뀐 절차의 타당성을 검증할 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.","teamwork: natal.year.stem (연간 甲 비견); natal.year.hidden.辛 (연지 辛 정관) / 해석: 전통 사주에서 태어난 해의 윗글자는 각자 맡을 몫을, 태어난 해의 아랫글자 속 한 글자는 미리 정해 놓은 규칙과 책임을 뜻합니다. 미리 정해 놓은 책임 범위 안에서 서로 작업을 나눌 수 있다는 관계로 읽습니다. / 조건: 동료 두 사람이 오늘 처리할 물량을 서로 바꾸기로 했다고 가정해 봅시다. 완제품을 확인하고 인계할 담당자가 따로 있다면 작업 물량을 바꾼 합의만으로 그 확인 책임도 옮겼다고 볼 수는 없습니다. 작업을 나누는 합의와 결과를 확인할 책임을 바꾸는 합의는 별개입니다. / 한계: 이 사례는 전통 풀이를 설명하기 위한 가정이며 실제 조직의 규칙이나 동료와의 갈등, 권한 또는 업무 성과를 확인한 내용은 아닙니다."]},{"id":"relationship","title":"함께 쓰는 물건과 약속을 바꾸는 조건","keyJudgment":"물품을 마련하는 방법이 생겨도 반환 약속을 바꾸려면 다시 합의해야 합니다.","mood":"reflective","bodyTopics":["closeness"],"bodyLabels":["다른 물건을 구하는 일과 약속을 바꾸는 일"],"body":["가까운 사람과 약속을 정한 뒤 더 좋은 방법을 찾았다고 해도 기존 약속까지 마음대로 바꿀 수 있는 것은 아닙니다. 전통 사주에서는 새 방법을 제안하는 일이 필요한 물건을 마련하는 데 도움이 되고, 물건을 마련하는 일이 정한 약속을 지키는 데 도움이 되는 관계로 풉니다. 하지만 새 방법을 제안하는 일이 이미 정한 약속과 부딪힐 수도 있다고 풀이합니다.\n\n예를 들어 두 사람이 함께 읽을 책을 빌리고 일요일까지 돌려주기로 했다고 해 봅시다. 한 사람이 다른 곳에서 같은 책을 구하자고 제안하면 책을 빌릴 방법이 하나 더 생깁니다. 새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.\n\n책을 빌리는 이야기는 가정한 사례입니다. 상대가 실제로 동의할지, 감정이나 관계가 어떻게 달라질지, 세 관계 중 어느 쪽의 영향이 더 큰지는 알 수 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 편재); natal.day.hidden.辛 (일지 辛 정관); natal.day.hidden.丁 (일지 丁 상관) / 해석: 가까운 사람과 이미 정한 약속이 있을 때 새 방법을 찾는 것과 상대의 동의를 얻는 것은 다른 일입니다. 전통 사주에서는 태어난 날의 세 안쪽 글자를 바깥에서 필요한 물건을 마련하는 일, 서로 지키기로 한 책임, 기존 방식을 바꾸자는 제안으로 읽습니다. 다른 방법을 제안하면 필요한 물건을 구하는 데 도움이 될 수 있고, 물건을 구하면 맡은 약속을 지키는 데 도움이 될 수 있습니다. 다만 새 제안이 이미 정한 약속과 부딪칠 수도 있다고 풀이합니다. / 조건: 일지 지장간 戊(편재) / 일지 지장간 辛(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 필요한 도움이나 물품을 외부에서 마련하는 경로를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. 세 번째 출생일 안쪽 丁(상관)은 戊를 돕는 방향과 辛을 제약하는 방향이 함께 계산된다. / 한계: 책 대여 이야기는 세 관계를 쉽게 떠올리기 위한 가상의 예입니다. 상대가 실제로 동의할지, 감정이나 관계에 어떤 변화가 있을지, 세 관계 중 어느 것이 더 강할지는 뜻하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":79,"achievement":60,"emotion":79,"planning":62,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","결과물","새 배치"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 결과","description":"작업 방법과 실제 완성품을 구별했습니다."},{"sectionId":"relationship","title":"공동 비용과 전할 말","description":"공동 물품의 비용과 맡은 일을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["결과물을 만들어 대가를 받는 일을 하고 계신다면, 다음 작업에 들 교통비나 소모품 비용도 남겨 둘 돈에 포함해 생각할 수 있습니다. 적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요. 대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요. 내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다."],"strengths":["일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다."],"watchouts":["함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요."],"routines":[],"closingQuestion":"실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"sourceSections":[{"id":"money","title":"매달 납입과 재료비","keyJudgment":"납입 뒤 현금과 상환 비용은 따로 살핍니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["한 번 번 돈으로 다음 일을 준비하기","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 결과물을 만들어 대가를 받는 일이 일을 계속할 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 한 번 돈을 벌었다고 끝나는 것이 아니라 다음 일을 시작할 때 필요한 비용까지 남는지 살필 필요가 있습니다.\n\n예를 들어 사진 촬영을 맡아 사진을 전달하고 돈을 받았다고 가정해 봅시다. 다음 의뢰의 교통비와 인화 비용을 빼면 실제로 사용할 수 있는 돈이 얼마나 남는지 달라집니다. 반대로 비용을 정확히 알아도 사진의 분량과 제출 날짜, 받을 돈이 정해지지 않으면 다음 일을 계속할 수 있을지 알 수 없습니다.\n\n사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","매달 일정한 돈을 관리하는 일과 필요할 때 한꺼번에 돈을 마련하는 일은 다릅니다. 이 사주의 금전 풀이에는 두 가지 뜻이 함께 나옵니다. 다만 한쪽이 다른 쪽을 돕거나 가로막는 관계로 풀이하지는 않습니다.\n\n적금을 유지하는 경우에는 매달 약속한 금액을 넣은 뒤 생활비와 비상금이 얼마나 남는지 살펴보세요. 적금 외에 따로 마련할 돈이 있는지도 생각해 보세요.\n\n대출을 상환하는 경우에는 갚고 나서 매달 내야 할 상환금이 어떻게 달라지는지, 갚은 뒤에도 생활에 필요한 현금이 남는지 살펴보세요. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 식신); natal.year.hidden.戊 (연지 戊 정재) / 해석: 한 번 판매해서 돈을 받았다고 끝나는 것이 아니라, 다음 일을 맡을 때 필요한 비용이 남는지도 살펴야 합니다. 전통 사주에서 태어난 해의 아랫글자에 담긴 한 글자는 완성한 결과물을 전달하는 일, 같은 곳의 다른 글자는 반복 비용과 필요한 자원을 꾸준히 관리하는 일을 뜻합니다. 앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 식신은 완성해서 전달할 결과물의 범위을 묻고, 연지 지장간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 끝내야 할 결과물과 마감 기준이 빠집니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다. 옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다. 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.year.hidden.戊 (연지 戊 정재); natal.hour.hidden.己 (시지 己 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},{"id":"relationship","title":"함께 정한 약속과 서로 전할 말","keyJudgment":"함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["함께하기로 한 일을 계속하려면 그때마다 필요한 돈이나 물건도 꾸준히 마련해야 합니다. 이 사주에서는 함께 쓰는 비용과 물품을 관리하는 일이 서로 정한 약속을 지키는 데 도움이 된다고 풀이합니다.\n\n친구들과 정기적으로 만나 여행을 준비한다고 해 볼까요. 함께 쓰는 공간의 이용료나 준비물을 누가 얼마나 부담할지 정하면 모임을 이어 가기가 쉬워집니다. 그렇다고 비용을 나눈 사람들 중 누가 예약하거나 정리를 맡을지까지 저절로 정해지는 것은 아닙니다. 반대로 예약이나 정리 담당자만 정하면 필요한 돈이나 물품을 어떻게 마련할지가 남습니다.\n\n이는 함께할 일을 준비하는 가상의 상황입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","내가 원하는 일을 전하는 것과 서로 결정하는 방식을 바꿔 달라고 부탁하는 일은 다릅니다. 전통 사주에서는 두 가지를 모두 말로 뜻을 전하는 방식으로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는 관계로 보지는 않습니다.\n\n친구와 여행을 준비하면서 다음 모임에서 숙소를 정하자고 말하는 건 만나서 나눌 이야기를 전한 겁니다. 그런데 상대가 내 일정을 듣기 전에 모임 날짜를 정하는 경우라면, 이번에는 내 일정도 듣고 날짜를 함께 정해 달라고 부탁할 수 있습니다. 숙소 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠지고, 내 일정을 먼저 들어 달라는 말만 하면 모임에서 무엇을 이야기할지는 남습니다.\n\n실제 말투나 상대의 감정, 관계의 변화를 이 풀이로 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]}]},{"meta":{"calculationNote":"입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.","characterGender":"male","name":"","mbti":"ENTP","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다.","chart":{"year":"甲戌","month":"乙亥","day":"乙巳","hour":"癸未"},"profileBalance":{"mode":"saju-mbti","note":"사주와 MBTI를 정해진 규칙으로 표시한 참고 지표","scaleLabel":"성격·능력·행동 빈도를 측정한 점수가 아닙니다","axes":{"relationship":79,"achievement":60,"emotion":79,"planning":62,"independence":63}},"targetYear":2027,"versions":{"ruleset":"premium-v2","prompt":"reader-depth-v2","schema":"concise-v8","deliveryContract":"verified-adaptive-delivery-v1"},"deliveryContract":{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","information","judgment","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning","spending"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","conflict"],"deliveredTopicIds":["closeness","expression"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_money","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":14,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":14,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.information","mbti_contradiction.judgment","mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_money.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":4,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_money.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_money.change":["relationship.expression"]}},"saleApproved":false}},"cover":{"headline":"사주와 MBTI를 함께 살펴본 풀이","description":"직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.","keywords":["공동 부담","결과물","새 배치"],"highlights":[{"sectionId":"money","title":"적금과 상환","description":"각 선택은 필요한 현금과 비용의 확인 조건이 다릅니다."},{"sectionId":"career","title":"배움과 결과","description":"작업 방법과 실제 완성품을 구별했습니다."},{"sectionId":"relationship","title":"공동 비용과 전할 말","description":"공동 물품의 비용과 맡은 일을 구별했습니다."}]},"finalJudgment":{"headline":"돈에 관한 두 선택의 판단 조건","body":["결과물을 만들어 대가를 받는 일을 하고 계신다면, 다음 작업에 들 교통비나 소모품 비용도 남겨 둘 돈에 포함해 생각할 수 있습니다. 적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요. 대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요. 내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다."],"strengths":["일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다."],"watchouts":["함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요."],"routines":[],"closingQuestion":"실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.","afterClosingText":""},"ids":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_money"],"sourceSections":[{"id":"money","title":"매달 납입과 재료비","keyJudgment":"납입 뒤 현금과 상환 비용은 따로 살핍니다.","mood":"reflective","bodyTopics":["earning","spending"],"bodyLabels":["한 번 번 돈으로 다음 일을 준비하기","적금과 대출, 정기 부담과 남길 돈"],"body":["전통 사주에서 이 조합은 결과물을 만들어 대가를 받는 일이 일을 계속할 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 한 번 돈을 벌었다고 끝나는 것이 아니라 다음 일을 시작할 때 필요한 비용까지 남는지 살필 필요가 있습니다.\n\n예를 들어 사진 촬영을 맡아 사진을 전달하고 돈을 받았다고 가정해 봅시다. 다음 의뢰의 교통비와 인화 비용을 빼면 실제로 사용할 수 있는 돈이 얼마나 남는지 달라집니다. 반대로 비용을 정확히 알아도 사진의 분량과 제출 날짜, 받을 돈이 정해지지 않으면 다음 일을 계속할 수 있을지 알 수 없습니다.\n\n사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.","매달 일정한 돈을 관리하는 일과 필요할 때 한꺼번에 돈을 마련하는 일은 다릅니다. 이 사주의 금전 풀이에는 두 가지 뜻이 함께 나옵니다. 다만 한쪽이 다른 쪽을 돕거나 가로막는 관계로 풀이하지는 않습니다.\n\n적금을 유지하는 경우에는 매달 약속한 금액을 넣은 뒤 생활비와 비상금이 얼마나 남는지 살펴보세요. 적금 외에 따로 마련할 돈이 있는지도 생각해 보세요.\n\n대출을 상환하는 경우에는 갚고 나서 매달 내야 할 상환금이 어떻게 달라지는지, 갚은 뒤에도 생활에 필요한 현금이 남는지 살펴보세요. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다."],"evidence":["earning: natal.year.hidden.丁 (연지 丁 식신); natal.year.hidden.戊 (연지 戊 정재) / 해석: 한 번 판매해서 돈을 받았다고 끝나는 것이 아니라, 다음 일을 맡을 때 필요한 비용이 남는지도 살펴야 합니다. 전통 사주에서 태어난 해의 아랫글자에 담긴 한 글자는 완성한 결과물을 전달하는 일, 같은 곳의 다른 글자는 반복 비용과 필요한 자원을 꾸준히 관리하는 일을 뜻합니다. 앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 연지 지장간의 식신은 완성해서 전달할 결과물의 범위을 묻고, 연지 지장간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 끝내야 할 결과물과 마감 기준이 빠집니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다. 옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다. 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.","spending: natal.year.hidden.戊 (연지 戊 정재); natal.hour.hidden.己 (시지 己 편재) / 해석: 꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."]},{"id":"career","title":"배운 방법과 완성한 결과","keyJudgment":"설명을 듣고 배웠다면 끝낸 일도 그 설명과 맞는지 살펴보세요.","mood":"reflective","bodyTopics":["workstyle"],"bodyLabels":["배운 대로 하고 결과까지 확인하기"],"body":["전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."],"evidence":["workstyle: natal.month.hidden.壬 (월지 壬 정인); natal.year.hidden.丁 (연지 丁 식신) / 해석: 처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 태어난 달의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 태어난 해의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 월지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, 연지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."]},{"id":"relationship","title":"함께 정한 약속과 서로 전할 말","keyJudgment":"함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다.","mood":"reflective","bodyTopics":["closeness","expression"],"bodyLabels":["함께 쓰는 비용과 서로 맡을 일","전하고 싶은 내용과 대화 방식의 변경 요청"],"body":["함께하기로 한 일을 계속하려면 그때마다 필요한 돈이나 물건도 꾸준히 마련해야 합니다. 이 사주에서는 함께 쓰는 비용과 물품을 관리하는 일이 서로 정한 약속을 지키는 데 도움이 된다고 풀이합니다.\n\n친구들과 정기적으로 만나 여행을 준비한다고 해 볼까요. 함께 쓰는 공간의 이용료나 준비물을 누가 얼마나 부담할지 정하면 모임을 이어 가기가 쉬워집니다. 그렇다고 비용을 나눈 사람들 중 누가 예약하거나 정리를 맡을지까지 저절로 정해지는 것은 아닙니다. 반대로 예약이나 정리 담당자만 정했다면 필요한 돈이나 물품을 어떻게 마련할지도 따로 정해야 합니다.\n\n이는 함께할 일을 준비하는 가상의 상황입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.","내가 원하는 일을 전하는 것과 서로 결정하는 방식을 바꿔 달라고 부탁하는 일은 다릅니다. 전통 사주에서는 두 가지를 모두 말로 뜻을 전하는 방식으로 보지만, 어느 한쪽이 다른 쪽을 돕거나 가로막는 관계로 보지는 않습니다.\n\n친구와 여행을 준비하면서 다음 모임에서 숙소를 정하자고 말하는 건 만나서 나눌 이야기를 전한 겁니다. 그런데 상대가 내 일정을 듣기 전에 모임 날짜를 정하는 경우라면, 이번에는 내 일정도 듣고 날짜를 함께 정해 달라고 부탁할 수 있습니다. 숙소 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠지고, 내 일정을 먼저 들어 달라는 말만 하면 모임에서 어떤 이야기를 나누자는 건지 알 수 없습니다.\n\n실제 말투나 상대의 감정, 관계의 변화를 이 풀이로 알 수는 없습니다."],"evidence":["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.","expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."]}]}];

// Scope correction for the reviewed ordinary learning answer, not a new
// interpretation. No birth-profile whitelist; derive the two natal references
// from the chart and confirm the delivered receipt, answer link and raw copy.
// Reverse-order answers use independently decoded, exact safe text and receipts.
// Generic scope remains semantic: no birth-chart whitelist. WORK62 additionally
// requires its pre-existing exact reviewed core and matching chart.
const reversedGenericLearning={body:"전통 사주에서는 설명이나 도움을 받아 배우는 일과 낯선 자료를 스스로 이해하는 일을 구별합니다. 어느 쪽이 더 강하다고 보지는 않습니다.\n\n새로운 기술을 배운다면 시범을 보고 지도받을 수 있는 안전한 환경에서 직접 연습할 기회가 있는지 알아보세요. 처음 보는 과제의 방법을 스스로 설명하고 지도자에게 확인받을 수 있는지도 살펴보세요.\n\n기존 일을 유지한다면 지금 하는 일 가운데 설명을 들으면 해결할 수 있는 부분과, 혼자 판단하기 어려운 부분을 나눠 보세요. 모르는 것을 누구에게 물어볼 수 있는지, 받은 설명을 다음 작업에 적용할 수 있는지도 살펴볼 수 있습니다.\n\n이런 배움의 조건은 비교할 수 있지만, 실제로 얼마나 잘 배울지나 어느 직업이 더 나을지는 사주만으로 알 수 없습니다.",suffix:"도움이나 설명을 받아 익히는 뜻과 낯선 내용을 스스로 이해하는 뜻을 같은 계열의 서로 다른 학습 질문으로 구별합니다. 어느 쪽도 다른 쪽을 돕거나 제약한다고 판단하지 않습니다. / 조건: 새로운 기술을 배울 경우 지도받는 안전한 환경에서 시범과 연습 기회를 살피고 이해 여부를 지도자에게 확인받을 수 있는지 살핍니다. 기존 일을 유지할 경우 필요한 설명을 구할 수 있는지와 받은 설명을 다음 작업에 적용할 수 있는지 살핍니다. / 한계: 실제 업무와 배우려는 기술, 학습 성과나 직업의 유불리를 확인하지 않았습니다.",coverDescription:"새 기술을 배울 때와 기존 일을 유지할 때의 배움 조건을 구별했습니다. 실제 선택은 업무와 학습 환경에 따라 달라질 수 있습니다.",finalJudgment:{"headline":"완성된 풀이에서 살펴볼 기준","body":["새로운 기술을 배울 경우에는 지도받을 수 있는 안전한 환경에서 직접 연습할 시간이 있는지 알아보세요. 처음 보는 과제의 방법을 설명하고 지도자에게 확인받을 기회도 필요합니다. 기존 일을 유지한다면 받은 설명과 실제 작업 기록을 함께 보며 더 익힐 업무 절차가 있는지 확인해 보세요."],"strengths":["필요한 설명을 받을 수 있는지와 실제 학습 여건을 따로 확인할 수 있습니다."],"watchouts":["기술을 익혔다는 것만으로 새로운 업무나 책임을 맡게 되었다고 볼 수는 없습니다."],"routines":[],"closingQuestion":"실제로 배우려는 기술과 현재 맡은 업무, 지도받을 여건과 필요한 시간을 알아야 어느 쪽이 더 나은지 비교할 수 있습니다.","afterClosingText":""},receipts:[{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending"],"deliveredTopicIds":["earning"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth","change"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression","coordination"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":6,"actualTopicCount":8,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":8,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":[],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":0,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":1,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":[],"sameNatalPairAlreadyDeliveredTopicCount":0,"sameNatalPairPriorTopics":{}},"saleApproved":false},{"kind":"verified-adaptive-delivery-v1","mode":"adaptive-v1","catalogVersion":"concise-v8","plannedIds":["saju_core","mbti_contradiction","money","career","relationship","year_2027","year_2027_career"],"chapters":[{"id":"saju_core","anchorTopic":"strength","allowedTopicIds":["temperament","strength"],"deliveredTopicIds":["temperament","strength"]},{"id":"mbti_contradiction","anchorTopic":"agreement","allowedTopicIds":["agreement","information","judgment","energy","planning"],"deliveredTopicIds":["agreement","energy","planning"]},{"id":"money","anchorTopic":"earning","allowedTopicIds":["earning","spending","risk"],"deliveredTopicIds":["earning","spending","risk"]},{"id":"career","anchorTopic":"workstyle","allowedTopicIds":["workstyle","teamwork","growth"],"deliveredTopicIds":["workstyle","growth"]},{"id":"relationship","anchorTopic":"closeness","allowedTopicIds":["closeness","expression"],"deliveredTopicIds":["closeness"]},{"id":"year_2027","anchorTopic":"change","allowedTopicIds":["change","impact"],"deliveredTopicIds":["change"]},{"id":"year_2027_career","anchorTopic":"change","allowedTopicIds":["change"],"deliveredTopicIds":["change"]}],"evidenceEligibleTopicUpperBound":18,"actualChapterCount":7,"actualTopicCount":13,"valueDisclosure":{"kind":"report-value-disclosure-v2","scope":"delivered","topicCount":13,"independentPaidValueApproved":false,"knownPublicSourceOverlapTopicIds":["saju_core.strength","money.earning","career.workstyle","year_2027.change"],"selfReportedOnlyTopicIds":["mbti_contradiction.energy","mbti_contradiction.planning"],"frameworkComparisonTopicIds":["mbti_contradiction.agreement"],"annualRoleAlreadyNatalTopicIds":["year_2027.change","year_2027_career.change"],"annualPairAlreadyNatalTopicIds":[],"knownPublicSourceOverlapTopicCount":4,"selfReportedOnlyTopicCount":2,"frameworkComparisonTopicCount":1,"annualRoleAlreadyNatalTopicCount":2,"annualPairAlreadyNatalTopicCount":0,"sameNatalPairAlreadyDeliveredTopicIds":["year_2027_career.change"],"sameNatalPairAlreadyDeliveredTopicCount":1,"sameNatalPairPriorTopics":{"year_2027_career.change":["career.growth"]}},"saleApproved":false}]};
function reviewedReverseWorkCore(section,report){
 const row=reviewedWorkStressCore.find(x=>x.readerDecision==='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'&&
  report.meta.targetYear===x.targetYear&&report.meta.mbti===x.mbti&&
  Object.keys(report.meta.chart||{}).length===4&&['year','month','day','hour'].every(k=>report.meta.chart[k]===x.chart[k])&&
  ['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'].every(k=>JSON.stringify(section?.[k])===JSON.stringify(x.section[k])));
 return row||null;
}

function genericLearningScopeProjection(report,gate){
 try{
  if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract')return null;
  const m=report?.meta,c=m?.deliveryContract,v=c?.valueDisclosure,secs=report?.sections;
  const reverse=m?.readerDecision==='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.';
  if(m?.targetYear!==2027||!legalDeliveredNatalPillars(m.chart)||(!reverse&&m.readerDecision!=='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.')||
   c?.kind!=='verified-adaptive-delivery-v1'||c.saleApproved!==false||v?.independentPaidValueApproved!==false||
   !Array.isArray(secs)||!Array.isArray(c.chapters)||!Array.isArray(c.plannedIds))return null;
  if(c.actualChapterCount!==secs.length||c.actualTopicCount!==secs.reduce((n,s)=>n+s.bodyTopics.length,0))return null;
  if(reverse){
   const ri=reversedGenericLearning.receipts.findIndex(rec=>JSON.stringify(rec)===JSON.stringify(c));
   if(ri<0||Object.hasOwn(m,'decisionContext')||Object.hasOwn(m,'readerDecisionContext')||report.cover?.description!==reversedGenericLearning.coverDescription||
    JSON.stringify(report.finalJudgment)!==JSON.stringify(reversedGenericLearning.finalJudgment))return null;
   // Larger report receives no generic 6/8 body projection. Its exact prior
   // WORK62 core proof is the only permitted larger reverse scope.
   if(ri===1&&!reviewedReverseWorkCore(secs.find(s=>s.id==='saju_core'),report))return null;
  }

  if(!secs.some(s=>s.id==='year_2027'&&s.bodyTopics.includes('change'))||
   secs.some(s=>s.id==='career'&&s.bodyTopics.includes('change')||s.evidence?.some(e=>typeof e==='string'&&/fortune\.activeDecade|fortune\.decade/.test(e))))return null;
  const career=secs.find(s=>s.id==='career'),ci=secs.indexOf(career),gi=career?.bodyTopics?.indexOf('growth');
  const rr=c.chapters.find(s=>s.id==='career');
  if(!career||gi<0||!rr?.deliveredTopicIds?.includes('growth')||rr.deliveredTopicIds.includes('change')||
   v.knownPublicSourceOverlapTopicIds?.includes('career.growth')||v.sameNatalPairAlreadyDeliveredTopicIds?.includes('career.growth'))return null;
  const linked=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered(report)?.related;
  if(linked?.chapterId!=='career'||linked.topicId!=='growth'||linked.chapterIndex!==ci||linked.topicIndex!==gi)return null;
  if(career.bodyLabels[gi]!=='설명을 받아 배우기와 스스로 이해하기'||career.body[gi]!== (reverse?reversedGenericLearning.body:"전통 사주에서는 설명이나 도움을 받아 배우는 일과 낯선 자료를 스스로 이해하는 일을 구별합니다. 어느 쪽이 더 강하다고 보지는 않습니다.\n\n기존 일을 유지한다면 지금 하는 일 가운데 설명을 들으면 해결할 수 있는 부분과, 혼자 판단하기 어려운 부분을 나눠 보세요. 모르는 것을 누구에게 물어볼 수 있는지, 받은 설명을 다음 작업에 적용할 수 있는지도 살펴볼 수 있습니다.\n\n새로운 기술을 배운다면 시범을 따라 해 보는 것뿐 아니라 처음 보는 연습 과제를 혼자 해 볼 기회가 있는지 알아보세요. 이해한 내용이 맞는지 경험이 있는 사람에게 확인받을 수 있는지도 살펴볼 필요가 있습니다.\n\n이런 배움의 조건은 비교할 수 있지만, 실제로 얼마나 잘 배울지나 어느 직업이 더 나을지는 사주만으로 알 수 없습니다."))return null;
  const e=career.evidence.filter(t=>typeof t==='string'&&t.startsWith('growth: '));
  if(e.length!==1)return null;
  const parts=e[0].split(' / 해석: ');if(parts.length!==2)return null;const [prefix,suffix]=parts;
  if(suffix!==(reverse?reversedGenericLearning.suffix:"도움이나 설명을 받아 익히는 뜻과 낯선 내용을 스스로 이해하는 뜻을 같은 계열의 서로 다른 학습 질문으로 구별합니다. 어느 쪽도 다른 쪽을 돕거나 제약한다고 판단하지 않습니다. / 조건: 기존 일을 유지할 경우 필요한 설명을 구할 수 있는지와 받은 설명을 다음 작업에 적용할 수 있는지 살핍니다. 새로운 기술을 배울 경우 시범 학습과 처음 보는 연습을 스스로 해 본 뒤 이해 여부를 확인받을 수 있는지 살핍니다. / 한계: 실제 업무와 배우려는 기술, 학습 성과나 직업의 유불리를 확인하지 않았습니다."))return null;
  const refs=prefix.slice('growth: '.length).split('; ');
  if(refs.length!==2)return null;
  const hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const names={year:'연',month:'월',day:'일',hour:'시'},stems='甲乙丙丁戊己庚辛壬癸',day=stems.indexOf(m.chart?.day?.[0]);
  if(day<0)return null;
  const sourceRefs=[];
  for(let i=0;i<2;i++){
   const match=/^(natal\.(year|month|day|hour)\.(stem|hidden\.([甲乙丙丁戊己庚辛壬癸]))) \(([연월일시][간지]) ([甲乙丙丁戊己庚辛壬癸]) (정인|편인)\)$/.exec(refs[i]);
   if(!match)return null;
   const [,id,pos,layer,h,position,stem,role]=match,pillar=m.chart?.[pos],si=stems.indexOf(stem),visible=layer==='stem';
   if(!pillar||pillar.length!==2||position!==names[pos]+(visible?'간':'지')||(visible?pillar[0]!==stem:h!==stem||!hidden[pillar[1]]?.includes(stem)))return null;
   if((Math.floor(si/2)+1)%5!==Math.floor(day/2)||role!==(si%2===day%2?'편인':'정인')||role!==['정인','편인'][i])return null;
   sourceRefs.push(id);
  }
  if(sourceRefs[0]===sourceRefs[1]||career.evidence.filter(t=>typeof t==='string'&&t.startsWith('workstyle: ')).some(t=>sourceRefs.every(id=>t.split(' / 해석: ')[0].includes(id+' ('))))return null;
  const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(reverse)return {coverDescription:reversedGenericLearning.coverDescription};
  if(!['출생 때의 전통 풀이와 10년 동안의 풀이를 구별했습니다.','출생 때의 풀이와 2027년 풀이를 함께 살펴봤습니다.'].includes(report.cover?.description)||!exact(report.finalJudgment,{"headline": "완성된 풀이에서 살펴볼 기준", "body": ["기존 일을 유지한다면 설명을 받아 해결할 부분과 스스로 이해할 부분을 나누어 확인하세요. 새로운 기술을 배우는 경우에는 시범을 보고 처음 보는 연습 과제를 직접 풀어 이해한 내용이 맞는지 확인받을 기회가 있는지 알아보세요. 실제 업무와 학습 환경을 모르므로 어느 쪽이 더 나은지는 정할 수 없습니다."], "strengths": ["실제로 맡은 업무의 기준과 새 요청의 범위를 구별하는 관점"], "watchouts": ["새 기술을 배웠다고 실제 역할과 책임 범위가 바뀌었다고 보지 않습니다."], "routines": [], "closingQuestion": "실제 하는 업무와 배우려는 기술, 필요한 지원과 시간을 알아야 구체적으로 비교할 수 있습니다.", "afterClosingText": ""}))return null;
  return {coverDescription:'출생 때의 풀이와 2027년 풀이를 함께 살펴봤습니다.'};
 }catch{return null;}
}

function verifiedConditionalRecapLabels(report,gate){
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1')return null;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),fields=['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'];
 if(!Array.isArray(report.sections))return null;
 const matched=reviewedConditionalRecaps.find(r=>same(report.meta,r.meta)&&same(report.cover,r.cover)&&
  same(report.finalJudgment,r.finalJudgment)&&same(report.sections.map(s=>s.id),r.ids)&&
  r.sourceSections.every(s=>{const x=report.sections.find(z=>z.id===s.id);return x&&fields.every(k=>same(x[k],s[k]));}));
 return (matched||answeredWorkCoreProjection(report,gate)||genericLearningScopeProjection(report,gate))?{strengths:'살려 볼 점',watchouts:'주의할 점',note:'실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.'}:null;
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
  // The delivered strength topic is always the existing free birth-month
  // recap in both reader layouts. An internally consistent count that omits
  // this proven overlap is not safe to quantify; keep the report readable.
  if(allowedIds.has('saju_core.strength')&&!value.knownPublicSourceOverlapTopicIds.includes('saju_core.strength'))return fallback;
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
// Only current verified delivered receipts may use the condensed reader view.
function verifiedScopeDisclosureHtml(report,gate,topicCount,allowedIds,printable=false){
 const value=report?.meta?.deliveryContract?.valueDisclosure;
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract'||
    gate.customerSaleApproved!==false||report?.meta?.deliveryContract?.kind!=='verified-adaptive-delivery-v1'||
    report.meta.deliveryContract.saleApproved!==false||value?.kind!=='report-value-disclosure-v2'||
    typeof root.REPORT_VALIDATOR?.validateValueDisclosure!=='function'||
    valueDisclosureText(value,'delivered',topicCount,allowedIds)===valueFallback)return '';
 const labels=[...valueLabels,[ 'sameNatalPairAlreadyDelivered',repeatLabel,repeatTargets]];
 const list='<ul>'+labels.map(([key,label])=>'<li>'+esc(label)+' '+value[key+'TopicCount']+'개</li>').join('')+
  '</ul><p>한 항목이 여러 분류에 들어갈 수 있어 숫자를 더하면 전체 항목 수와 다를 수 있습니다.</p>';
 return '<div class="report-scope-reader"><p>전체 '+topicCount+'개 중 무료 풀이와 일부 근거가 겹치는 항목은 '+value.knownPublicSourceOverlapTopicCount+
 '개입니다.</p><p>별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.</p>'+
 '<details class="report-scope-details"><summary>풀이 범위와 겹치는 항목 자세히 보기</summary>'+list+'</details>'+
 (printable?'<div class="report-scope-print" hidden>'+list+'</div>':'')+'</div>';
}
const scopeReaderStyle='.report-scope-reader{font-size:15px;line-height:1.65;overflow-wrap:anywhere;color:#37495e;margin:10px 0}.report-scope-reader p,.report-scope-reader li{font-size:15px;line-height:1.65;margin:6px 0}.report-scope-details summary{font-size:15px;font-weight:650;cursor:pointer;padding:9px 0;min-height:44px}.report-scope-details summary:focus-visible{outline:2px solid #315e94;outline-offset:3px}.report-scope-details ul{padding-left:22px;margin:6px 0}.report-scope-print[hidden]{display:none}@media print{.report-scope-details{display:none}.report-scope-print[hidden]{display:block!important}}';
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
// These projections are reader-only. The full validated source remains stored.
// A navigation heuristic is not an editorial verdict. Preserve the user's
// own question when no verified report link can be located, without claiming
// an answer or treating the question as a paid topic. Live notice is private
// to the reader and never included in share images.
function unlinkedQuestionNoticeHtml(report,gate,offline=false){
 try{
  if(!verifiedReaderFlowGate(report,gate)||typeof root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered!=='function')return '';
  const q=report?.meta?.readerDecision;
  if(typeof q!=='string'||!q.trim()||q.length>140||/[\r\n<>\u0000-\u001f\u007f]/.test(q)||root.REPORT_BUYER_QUESTION_LINKS.locateDelivered(report))return '';
  return '<aside class="'+(offline?'choice-shortcut reader-question':'report-question-guide')+'"'+(offline?'':' data-share-exclude')+' aria-label="입력한 고민과 답변 확인 범위"><strong>내가 직접 적은 고민</strong><p>'+esc(q.trim())+'</p><small>이 고민에 대한 별도 답변은 확인되지 않았습니다. 아래 풀이에 관련 내용이 있더라도 이 질문의 답으로 검증된 것은 아닙니다.</small></aside>';
 }catch{return '';}
}
function verifiedReaderFlowGate(report,gate){
 return gate?.pass===true&&gate.structuralPass===true&&gate.scopeVerification==='verified-delivery-contract'&&
  gate.customerSaleApproved===false&&report?.meta?.deliveryContract?.kind==='verified-adaptive-delivery-v1'&&report.meta.deliveryContract.saleApproved===false;
}
// Reader-only allocation of a previously disclosed free-month source. The
// comparison adds the reader's stated MBTI, not a second natal interpretation.
function mbtiFreeMonthRepeatProjection(section,report,gate){
 try{
  const validator=root.REPORT_VALIDATOR;
  if(!verifiedReaderFlowGate(report,gate)||!validator?.validate||section?.id!=='mbti_contradiction')return null;
  const {mbti:type,chart,deliveryContract:c}=report.meta,v=c.valueDisclosure,secs=report.sections;
  if(!/^[EI][SN][TF][JP]$/.test(type)||c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||
   !Array.isArray(secs)||!Array.isArray(c.chapters)||c.chapters.length!==secs.length||c.actualChapterCount!==secs.length||
   new Set(secs.map(x=>x.id)).size!==secs.length||JSON.stringify(c.plannedIds)!==JSON.stringify(secs.map(x=>x.id))||
   !secs.every((x,i)=>Array.isArray(x.bodyTopics)&&c.chapters[i].id===x.id&&JSON.stringify(c.chapters[i].deliveredTopicIds)===JSON.stringify(x.bodyTopics))||
   c.actualTopicCount!==secs.reduce((n,x)=>n+x.bodyTopics.length,0)||v?.topicCount!==c.actualTopicCount||v.independentPaidValueApproved!==false||
   valueDisclosureText(v,'delivered',c.actualTopicCount,new Set(secs.flatMap(x=>x.bodyTopics.map(t=>x.id+'.'+t))))===valueFallback||
   !v.knownPublicSourceOverlapTopicIds.includes('saju_core.strength')||!v.frameworkComparisonTopicIds.includes('mbti_contradiction.agreement'))return null;
  const core=secs.find(x=>x.id==='saju_core'),corePos=secs.indexOf(core);
  if(!core||secs.find(x=>x.id===section.id)!==section||corePos>=secs.indexOf(section))return null;
  const aligned=x=>Array.isArray(x.bodyTopics)&&new Set(x.bodyTopics).size===x.bodyTopics.length&&
   ['bodyTopics','bodyLabels','body','evidence'].every(k=>Array.isArray(x[k])&&x[k].length===x.bodyTopics.length&&new Set(x[k]).size===x.bodyTopics.length&&Array.from(x[k]).every(y=>typeof y==='string'&&y.trim()))&&x.evidence.every((y,i)=>y.startsWith(x.bodyTopics[i]+': '));
  if(!aligned(core)||!aligned(section))return null;
  const index=section.bodyTopics.indexOf('agreement'),target=core.bodyTopics.indexOf('strength');
  if(index<0||target<0||!freeMonthRecap(core,target))return null;
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',hidden={子:'癸',丑:'己',寅:'甲',卯:'乙',辰:'戊',巳:'丙',午:'丁',未:'己',申:'庚',酉:'辛',戌:'戊',亥:'壬'};
  if(!chart||typeof chart!=='object'||Array.isArray(chart)||!['year','month','day'].every(k=>Object.hasOwn(chart,k))||('hour' in chart&&!Object.hasOwn(chart,'hour'))||Reflect.ownKeys(chart).some(k=>!['year','month','day','hour'].includes(k))||
   Reflect.ownKeys(chart).some(k=>{const d=Object.getOwnPropertyDescriptor(chart,k);return !d?.enumerable||!Object.hasOwn(d,'value');})||
   Object.entries(chart).some(([k,p])=>!(k==='hour'&&p===null)&&(typeof p!=='string'||p.length!==2||!stems.includes(p[0])||!branches.includes(p[1])||stems.indexOf(p[0])%2!==branches.indexOf(p[1])%2))||
   stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
   (chart.hour&&stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10))return null;
  if(!verifiedReaderFlowGate(report,validator.validate(report)))return null;
  const role=stem=>root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole(chart.day[0],stem);
  const a=chart.month[0],b=hidden[chart.month[1]],roleA=role(a),roleB=role(b);
  if(!roleA||!roleB)return null;
  const outer='natal.month.stem (월간 '+a+' '+roleA+')',inner='natal.month.hidden.'+b+' (월지 '+b+' '+roleB+')';
  const refs=(raw,topic)=>{
   const parts=raw.split(' / 해석: ');
   if(parts.length!==2||!parts[1].includes(' / 조건: ')||!parts[1].includes(' / 한계: ')||!parts[0].startsWith(topic+': '))return null;
   return parts[0].slice(topic.length+2).split('; ');
  };
  const base=refs(core.evidence[target],'strength'),comparison=refs(section.evidence[index],'agreement');
  if(!base||!comparison||base[0]!==outer||base[1]!==inner||
   !(base.length===2||base.length===3&&base[2]==='facts.natalBranchRelations')||
   comparison.length!==2||comparison[0]!=='person.mbti'||![outer,inner].includes(comparison[1]))return null;
  // Exact current wire body and evidence proof, not merely citations.
  // The ordinary native comparison verifier already binds its full
  // canonical title/judgment/label/body/evidence to the MBTI and month role.
  const native= comparison[1]===outer&&root.REPORT_NATIVE_MBTI_HEADER_VIEW?.verified(section,report)===true;
  const legacyTail=' / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 제시한 가상 상황에서만 비교합니다. / 한계: 실제 사건을 예측하지 않습니다.';
  const legacy=comparison[1]===inner&&type==='ISFP'&&roleB==='겁재'&&
   section.title==='입력한 성격 유형과 출생 풀이'&&section.keyJudgment==='직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.'&&
   section.bodyLabels[index]==='안내를 읽고 참여할 때'&&
   section.body[index]==='직접 입력한 ISFP는 구체적인 사실과 중요하게 여기는 가치 및 사람에게 미칠 영향을 살피는 선호입니다. 가령 모임의 실제 진행 장소와 참가 목적을 먼저 알아보는 경우입니다. 태어난 달의 안쪽 글자는 별도로 함께 쓸 물건의 각자 몫을 묻습니다. 두 관점은 서로 다른 질문이며 실제 행동을 증명하거나 서로 일치한다고 결론 내리지 않습니다.'&&
   section.evidence[index]==='agreement: person.mbti; '+inner+legacyTail;
  if(!native&&!legacy)return null;
  // Canonical day-clash-deferred free recap matches the pure wire writer
  // grammar (role meanings, element direction, complete interpretation,
  // condition, limit). Independently reviewed older role-family recaps are
  // matched by full copy; no birth/date/whole-report whitelist.
  const meanings={비견:'각자 맡을 자기 몫을 정하는 질문',겁재:'공동 자원을 나누는 질문',식신:'결과물을 만들어 완성하는 질문',상관:'기존 방식과 다른 방법을 제안하는 질문',정재:'반복되는 비용을 꾸준히 관리하는 질문',편재:'외부에서 필요한 자원을 확보하는 질문',정관:'정해진 역할과 규칙을 따르는 질문',편관:'갑작스러운 요구에 대응하는 책임 범위를 정하는 질문',정인:'설명이나 도움을 받아 배우는 질문',편인:'낯선 자료의 뜻을 스스로 이해하는 질문'};
  const intro=roleA===roleB?'태어난 달의 겉글자와 중심 안쪽 글자는 모두 '+meanings[roleA]+'을 다룹니다.':'태어난 달의 겉글자는 '+meanings[roleA]+'이고, 중심 안쪽 글자는 '+meanings[roleB]+'입니다.';
  const direction=(Math.floor(stems.indexOf(b)/2)-Math.floor(stems.indexOf(a)/2)+5)%5;
  const directions=['같은 성질에 속하는 글자지만 실제 능력이 더 강하다는 뜻은 아닙니다.','겉글자의 뜻이 안쪽 글자의 뜻을 뒷받침하는 방향입니다.','겉글자의 뜻이 안쪽 글자의 뜻을 제약하는 방향입니다.','안쪽 글자의 뜻이 겉글자의 뜻을 제약하는 방향입니다.','안쪽 글자의 뜻이 겉글자의 뜻을 뒷받침하는 방향입니다.'];
  const interpretation=intro+' 전통 계산에서는 '+directions[direction],limit='이 계산으로 실제 행동이나 성과를 확인하지는 않습니다.';
  const prefix='strength: '+outer+'; '+inner;
  const canonicalFree=base.length===2&&core.bodyLabels[target]==='태어난 달의 두 글자 복습'&&core.body[target]===interpretation+' '+limit&&core.evidence[target]===prefix+' / 해석: '+interpretation+' / 조건: 태어난 달에 계산된 두 글자의 뜻만 비교하는 복습입니다. / 한계: '+limit;
  const free=nativeHourRoleFamilyCopy['편관:편재'].freeRecapProof;
  const reviewedFree=base.length===2&&roleA===free.monthRole&&roleB===free.mainRole&&direction===3&&core.bodyLabels[target]===free.label&&core.body[target]===free.body&&core.evidence[target]===prefix+free.evidenceSuffix;
  const legacyFree=base.length===3&&roleA==='정관'&&roleB==='겁재'&&(branches.indexOf(chart.year[1])-branches.indexOf(chart.month[1])+12)%12===6&&
   core.bodyLabels[target]==='맡은 일과 나눠 쓸 몫'&&core.body[target]==='태어난 해와 달의 아랫글자는 서로 맞서는 관계입니다. 태어난 달의 겉글자는 정해진 역할과 규칙을 맡는 뜻이고 안쪽 글자는 공동 자원을 배분하는 뜻입니다. 같은 자원을 쓰더라도 맡기로 한 일과 함께 사용할 몫은 서로 구별해 읽습니다.'&&
   core.evidence[target]===prefix+'; facts.natalBranchRelations'+legacyTail;
  if(!canonicalFree&&!reviewedFree&&!legacyFree)return null;
  // Retained raw text is not rewritten or used as evidence of behavior.
  return {index,corePos,target,type,originalLabel:section.bodyLabels[index],originalText:section.body[index],label:'입력한 MBTI와 무료 출생월 풀이를 함께 보기'};
 }catch{return null;}
}
function mbtiFreeMonthRepeatHtml(view,saved,reviewed=''){
 if(!view)return reviewed;
 const href=saved?'#part-'+(view.corePos+1)+'-topic-'+(view.target+1):'#topic-saju_core-'+view.target;
 return '<div class="mbti-free-month-repeat"><strong>'+esc(view.label)+'</strong><p>직접 입력하신 MBTI는 '+esc(view.type)+'입니다. 사주 쪽은 앞서 무료 출생월 풀이에서 살펴본 같은 글자의 뜻을 다시 참고합니다. 새로운 사주 근거는 아니며 두 풀이가 실제 성격에서 일치한다고 확인한 것도 아닙니다.</p><p class="report-flow-link"><a href="'+esc(href)+'" class="mbti-free-month-link">무료 출생월 설명 다시 보기</a></p>'+
  reviewed+'<details class="mbti-free-month-original"><summary>기존 비교 풀이 원문 보기</summary><div><strong>'+esc(view.originalLabel)+'</strong><br><br>'+String(view.originalText).split('\n\n').map(esc).join('<br><br>')+'</div></details></div>';
}
function careerDecadeProjection(section,report,gate){
 if(!verifiedReaderFlowGate(report,gate))return null;
 const view=root.REPORT_NATIVE_CAREER_DECADE_VIEW;
 const reviewed=view?.project(section,report);
 if(reviewed)return reviewed;
 return root.REPORT_VALIDATOR?.validate&&verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))?view?.localizeVerifiedPeriod?.(section,report)||null:null;
}
function annualContinuationProjection(section,report,gate){
 return verifiedReaderFlowGate(report,gate)?root.REPORT_NATIVE_ANNUAL_CONTINUATION_VIEW?.project(section,report)||null:null;
}
function moneyQuestionFlowProjection(report,gate){
 return verifiedReaderFlowGate(report,gate)?root.REPORT_NATIVE_MONEY_QUESTION_FLOW_VIEW?.project(report)||null:null;
}
function balancedRecapProjection(report,gate){
 const labels=verifiedConditionalRecapLabels(report,gate),view=labels&&root.REPORT_NATIVE_BALANCED_RECAP_VIEW?.project(report);
 return view?{...view,note:labels.note,strengthLabel:labels.strengths,watchLabel:labels.watchouts}:null;
}

// Q1/Q2 financial-summary allocation only. These are exact reviewed
// canonical text *families* with ordered role proofs; no birth/chart rows.
// Existing verified alternative views have priority, and no new paid
// topic, prediction, personal behavior, or preferred choice is asserted.
const q1AllocationCopy={
 "spending": {
  "label": "적금과 대출, 정기 부담과 남길 돈",
  "body": "매달 일정한 돈을 관리하는 일과 필요할 때 한꺼번에 돈을 마련하는 일은 다릅니다. 이 사주의 금전 풀이에는 두 가지 뜻이 함께 나옵니다. 다만 한쪽이 다른 쪽을 돕거나 가로막는 관계로 풀이하지는 않습니다.\n\n적금을 유지하는 경우에는 매달 약속한 금액을 넣은 뒤 생활비와 비상금이 얼마나 남는지 살펴보세요. 적금 외에 따로 마련할 돈이 있는지도 생각해 보세요.\n\n대출을 상환하는 경우에는 갚고 나서 매달 내야 할 상환금이 어떻게 달라지는지, 갚은 뒤에도 생활에 필요한 현금이 남는지 살펴보세요. 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.\n\n실제 적금 이율, 대출 이율과 수수료, 남길 비상금에 따라 결론이 달라집니다. 이 풀이만으로 어느 쪽이 더 유리한지 정할 수는 없습니다.",
  "evidenceSuffix": "꾸준한 자원 관리와 외부 자원 활용은 같은 계열의 서로 다른 관점입니다. 서로 돕거나 누르는 계산 방향은 없으며 어느 쪽이 우세한지도 판단하지 않았습니다. / 조건: 적금 유지와 대출 상환 각각에서 지속적인 부담과 필요한 자금 마련 조건을 구별합니다. / 한계: 실제 재정 내역, 소비 습관, 소득이나 선택 결과를 확인하지 않았습니다."
 },
 "career": {
  "label": "배운 대로 하고 결과까지 확인하기",
  "body": "전통 사주에서 이 조합은 배운 지침에 따라 결과물을 만드는 방식이 제한되는 관계로 봅니다. 일의 순서를 익혔다면 무엇을 제대로 마쳐야 하는지도 알아야 합니다.\n\n처음 모임의 회계 정리를 맡는다고 가정해 보겠습니다. 기존 담당자가 지출 영수증을 날짜별로 저장하고 합계를 맞추는 방법을 알려 주었다면 그대로 적용할 수 있습니다. 다만 설명을 잘 들었다고 해서 정산 결과가 정확하다는 뜻은 아닙니다. 제출하기 전에 실제 영수증과 합계를 확인해야 하는 이유입니다. 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.\n\n실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.",
  "evidenceSuffix": "처음 맡는 일을 자세히 설명받았다면 그 내용을 결과에서 확인할 수 있어야 합니다. 전통 사주에서는 {name0}의 아랫글자에 담긴 한 글자의 지침과 조언을 받아 배우는 뜻이 {name1}의 아랫글자에 담긴 한 글자의 완성한 결과물을 내놓는 방식에 기준을 두는 관계로 풀이합니다. / 조건: 가상으로 새 작업 방식을 검토하는 상황에서 {pos0}지 지장간의 정인은 기존 지침이나 조언을 어떤 근거로 배워 적용하는지 묻고, {pos1}지 지장간의 식신은 완성된 결과물을 어떤 기준으로 확인할지 묻는다. 방법을 이해하는 첫 조건만 검토하면 완료된 결과물과 검수 기준이 빠진다. 결과나 개선안을 검토하는 둘째 조건만 남기면 확인된 지침을 참고할 근거가 빠진다. 두 글자 사이의 오행 계산은 첫 번째 글자의 오행이 두 번째 글자의 오행을 극합니다. 이것이 실제 업무 능력, 입사·승진 결과 또는 사주상의 우선순위라는 뜻은 아니다. / 한계: 이 풀이는 실제 업무 능력이나 직장 성과, 입사나 승진 여부를 확인한 것이 아니며 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다."
 },
 "relationshipPair": {
  "label": "약속을 바꾸기 전에 필요한 설명",
  "body": "전통 사주에서는 필요한 설명이나 조언이 기존 약속을 바꾸려는 제안에 한계를 두는 관계로 풀이합니다.\n\n가까운 사람과 만나는 장소를 바꾸고 싶다고 가정해 볼까요. 원래 장소를 고른 이유가 상대의 이동 거리나 일정 때문이었다면 그 이유부터 들어야 어느 장소라야 괜찮은지 생각할 수 있습니다. 새로운 장소가 좋아 보인다는 이유만으로 기존 약속을 바꾸기는 어렵습니다. 반대로 원래 이유를 이해해도 서로 어떤 조건으로 바꿀지를 이야기하지 않으면 새 약속은 정해지지 않습니다.\n\n이는 두 뜻을 쉽게 떠올리기 위한 가정입니다. 실제 대화나 상대의 반응을 알 수는 없습니다.",
  "evidenceSuffix": "두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 {stem0}(상관) / 일지 지장간 {stem1}(정인)가 출생일의 서로 다른 숨은 글자에 확인된다. 두 번째 글자의 오행이 첫 번째 글자의 오행을 극합니다. 가까운 사람과 새 계획의 내용을 의논하는 가상 대화에서 한쪽은 이미 정한 방식을 바꾸자는 제안를, 다른 쪽은 서로 필요한 조언과 설명를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다."
 },
 "relationshipSingle": {
  "label": "갑작스러운 부탁에 대답할 때",
  "body": "가까운 사람에게 부탁을 받더라도 처음부터 모든 일을 대신 맡겠다고 약속할 필요는 없습니다. 태어난 날의 한 글자에는 예상하지 못한 요구를 받았을 때 어디까지 책임질지 살피는 뜻이 나옵니다. 예를 들어 가족이 갑자기 여러 가지 서류를 함께 확인해 달라고 부탁했다고 해 봅시다. 같이 읽어 볼 수 있는 부분과 잘 몰라서 담당 기관에 확인해야 하는 부분을 먼저 구별할 수 있습니다. 설명을 다 알아듣지 못한 상태에서 대신 결정하겠다고 약속하지 않아도 됩니다. 이 사례는 가까운 사람과 책임 범위를 이야기하는 경우를 가정한 것으로 실제 부탁이나 관계를 관찰한 내용은 아닙니다.",
  "evidenceSuffix": "태어난 날의 한 글자에 담긴 예상하지 못한 요구에 대응하는 뜻을, 가까운 사람의 가상 부탁에서 맡을 범위를 정하는 질문으로 읽습니다. / 조건: 가족이 갑자기 서류 확인을 부탁했을 때 함께 읽을 수 있는 범위와 담당 기관에 물어야 할 부분을 구분하는 상황입니다. / 한계: 실제 부탁, 대화 방식, 관계의 결과나 상대 감정을 확인하지 않았습니다."
 },
 "earningConditional": {
  "label": "한 번 번 돈으로 다음 일을 준비하기",
  "body": "전통 사주에서 이 조합은 결과물을 만들어 대가를 받는 일이 일을 계속할 비용을 관리하는 데 도움이 되는 관계로 읽습니다. 한 번 돈을 벌었다고 끝나는 것이 아니라 다음 일을 시작할 때 필요한 비용까지 남는지 살필 필요가 있습니다.\n\n예를 들어 사진 촬영을 맡아 사진을 전달하고 돈을 받았다고 가정해 봅시다. 다음 의뢰의 교통비와 인화 비용을 빼면 실제로 사용할 수 있는 돈이 얼마나 남는지 달라집니다. 반대로 비용을 정확히 알아도 사진의 분량과 제출 날짜, 받을 돈이 정해지지 않으면 다음 일을 계속할 수 있을지 알 수 없습니다.\n\n사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.\n\n실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.",
  "evidenceSuffix": "한 번 판매해서 돈을 받았다고 끝나는 것이 아니라, 다음 일을 맡을 때 필요한 비용이 남는지도 살펴야 합니다. 전통 사주에서 태어난 시간의 아랫글자에 담긴 한 글자는 완성한 결과물을 전달하는 일, 태어난 해의 아랫글자에 담긴 한 글자는 반복 비용과 필요한 자원을 꾸준히 관리하는 일을 뜻합니다. 앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다. / 조건: 가상으로 결과물을 제공하고 그 대가를 정하는 상황에서 시지 지장간의 식신은 완성해서 전달할 결과물의 범위을 묻고, 연지 지장간의 정재은 반복해서 들어갈 비용과 관리 자원을 묻는다. 첫 번째만 검토하면 일을 이어갈 비용과 자원 계획이 빠집니다. 반대로 두 번째만 검토하면 끝내야 할 결과물과 마감 기준이 빠집니다. 이 비교는 실제 수입·성격·재물운을 확인하거나 보장하지 않는다. / 한계: 두 글자 모두 사주표의 아랫글자 속에 숨어 있습니다. 사주표에서 두 글자 사이에는 태어난 달과 태어난 날의 글자도 있습니다. 옛 사주 풀이에서도 두 글자의 관계만 보고 수입이 생긴다고 판단하지는 않습니다. 태어난 달의 전체 풀이와 각 글자의 강약, 주변 글자가 미치는 영향까지 살피지 않았기 때문입니다. 이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다."
 }
};
const q1AllocationEndings={
 "pair": {
  "cover": {
   "headline": "사주와 MBTI를 함께 살펴본 풀이",
   "description": "직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.",
   "keywords": [
    "적금과 상환",
    "배움과 결과",
    "함께 정한 약속"
   ],
   "highlights": [
    {
     "sectionId": "money",
     "title": "적금 유지와 대출 상환",
     "description": "실제 이율과 상환 비용, 남겨 둘 현금을 비교할 조건을 살핍니다."
    },
    {
     "sectionId": "career",
     "title": "배운 방법을 결과로 확인하기",
     "description": "방법을 배우는 일과 결과가 필요한 기준에 맞는지 확인하는 일을 구별합니다."
    },
    {
     "sectionId": "relationship",
     "title": "함께 정한 약속을 바꿀 때",
     "description": "먼저 정한 이유와 바꾸고 싶은 내용을 구별합니다."
    }
   ]
  },
  "final": {
   "headline": "돈에 관한 두 선택의 판단 조건",
   "body": [
    "적금을 계속 납입할 경우에는 만기까지의 세후 이자뿐 아니라 만기 전에 해지하면 받을 금액을 함께 살펴보세요. 대출을 먼저 상환할 경우에는 같은 기간에 줄어드는 대출 이자에서 중도상환 수수료를 빼고 비교할 수 있습니다. 납입하거나 갚는 돈의 크기와 시점이 다르다면 이자만 비교해 결론을 내리기 어렵습니다. 실제 필요한 돈과 남겨 둘 생활비·비상금도 비교해야 합니다."
   ],
   "strengths": [
    "안내를 받아 익힌 방법을 적용한 뒤 필요한 결과가 나왔는지 확인하기."
   ],
   "watchouts": [
    "먼저 정한 약속의 이유를 듣고 바꾸고 싶은 내용을 구체적으로 전하기."
   ],
   "routines": [],
   "closingQuestion": "두 계약의 금리, 납입·상환 일정, 중도해지 및 중도상환 조건, 남겨 둘 비상금이 있어야 구체적인 비교가 가능합니다.",
   "afterClosingText": ""
  }
 },
 "single": {
  "cover": {
   "headline": "사주와 MBTI를 함께 살펴본 풀이",
   "description": "직접 입력하신 고민을 중심으로 사주 풀이에서 살펴볼 부분을 정리했습니다. 실제 선택은 적금과 대출의 조건을 비교한 뒤 판단할 수 있습니다.",
   "keywords": [
    "적금과 대출",
    "배운 방법과 결과",
    "부탁과 책임"
   ],
   "highlights": [
    {
     "sectionId": "money",
     "title": "적금 유지와 대출 상환",
     "description": "세후 이자와 상환 비용, 남길 현금을 비교할 수 있습니다."
    },
    {
     "sectionId": "career",
     "title": "설명을 받아 배우고 결과물을 확인하기",
     "description": "배운 방법을 실제 작업 결과에서 확인할 수 있습니다."
    },
    {
     "sectionId": "relationship",
     "title": "부탁에 대답할 때 맡을 범위",
     "description": "직접 도울 부분과 확인이 더 필요한 부분을 구별합니다."
    }
   ]
  },
  "final": {
   "headline": "돈에 관한 두 선택의 판단 조건",
   "body": [
    "결과물을 만들어 대가를 받는 일을 하고 계신다면, 다음 작업에 들 교통비나 소모품 비용도 남겨 둘 돈에 포함해 생각할 수 있습니다. 적금을 유지한다면 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 비교해 보세요. 대출을 상환한다면 같은 기간 줄어드는 이자에서 중도상환 수수료를 뺀 금액을 살펴보세요. 내는 돈의 크기와 시점이 다르면 이자만 비교하기 어렵고, 생활비와 비상금도 고려해야 합니다."
   ],
   "strengths": [
    "배운 방법을 적용한 뒤 실제 결과가 필요한 기준에 맞는지 확인하기."
   ],
   "watchouts": [
    "부탁을 받았을 때 직접 도울 부분과 다른 곳에서 확인해야 할 부분을 구별하기."
   ],
   "routines": [],
   "closingQuestion": "실제 금리와 납입·상환 일정, 해지·상환 비용, 남겨 둘 현금을 알아야 어느 쪽이 더 유리한지 비교할 수 있습니다.",
   "afterClosingText": ""
  }
 }
};
function q1SummaryAllocationProjection(report,gate){
 try{
  if(!verifiedReaderFlowGate(report,gate)||!root.REPORT_VALIDATOR?.validate||
   !verifiedReaderFlowGate(report,root.REPORT_VALIDATOR.validate(report))||
   moneyQuestionFlowProjection(report,gate)||balancedRecapProjection(report,gate)||genericLearningFinalReader(report,gate))return null;
  const m=report.meta,c=m.deliveryContract,v=c.valueDisclosure,secs=report.sections,q=m.readerDecision,chart=m.chart;
  if(!['적금을 유지할지 대출을 상환할지 고민입니다.','대출을 상환할지 적금을 유지할지 고민입니다.'].includes(q)||
   m.targetYear!==2027||(Object.hasOwn(m,'readerDecisionContext')||Object.hasOwn(m,'decisionContext'))||
   c.mode!=='adaptive-v1'||c.catalogVersion!=='concise-v8'||v?.kind!=='report-value-disclosure-v2'||v.scope!=='delivered'||v.independentPaidValueApproved!==false||
   !Array.isArray(secs)||!Array.isArray(c.chapters)||!Array.isArray(c.plannedIds)||
   c.actualChapterCount!==secs.length||c.actualTopicCount!==secs.reduce((n,s)=>n+s.bodyTopics.length,0)||v.topicCount!==c.actualTopicCount||
   c.chapters.length!==secs.length||c.plannedIds.length!==secs.length||new Set(c.plannedIds).size!==secs.length)return null;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(secs.some((s,i)=>s.id!==c.plannedIds[i]||s.id!==c.chapters[i].id||
   !same(s.bodyTopics,c.chapters[i].deliveredTopicIds)||new Set(s.bodyTopics).size!==s.bodyTopics.length||
   !s.bodyTopics.every(t=>c.chapters[i].allowedTopicIds.includes(t))||
   !['body','bodyLabels','evidence'].every(k=>Array.isArray(s[k])&&s[k].length===s.bodyTopics.length)))return null;
  const family=Object.keys(q1AllocationEndings).find(k=>same(report.finalJudgment,q1AllocationEndings[k].final)&&same(report.cover,q1AllocationEndings[k].cover));
  if(!family)return null;
  // Exact canonical role-based source proof, not a profile allowlist.
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',
   names={year:'해',month:'달',day:'날',hour:'시간'},positions={year:'연',month:'월',day:'일',hour:'시'},
   hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  if(!chart||Reflect.ownKeys(chart).length!==4||!['year','month','day','hour'].every(k=>{const d=Object.getOwnPropertyDescriptor(chart,k);return d?.enumerable&&Object.hasOwn(d,'value')&&typeof d.value==='string';})||!chart.hour||!legalDeliveredNatalPillars(chart)||
   stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||
   stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10)return null;
  const role=stem=>root.REPORT_NATIVE_MBTI_HEADER_VIEW?.chartRole?.(chart.day[0],stem);
  function row(sectionId,topicId,copy,roles,extra){
   const chapterIndex=secs.findIndex(s=>s.id===sectionId),s=secs[chapterIndex],topicIndex=s?.bodyTopics.indexOf(topicId);
   if(chapterIndex<0||topicIndex<0||!copy||s.body[topicIndex]!==copy.body||s.bodyLabels[topicIndex]!==copy.label)return null;
   const parts=s.evidence[topicIndex].split(' / 해석: '),prefix=topicId+': ';
   if(parts.length!==2||!parts[0].startsWith(prefix))return null;
   const citations=parts[0].slice(prefix.length).split('; '),refs=[];
   if(citations.length!==roles.length||new Set(citations).size!==citations.length)return null;
   for(const [i,citation] of citations.entries()){
    const match=/^natal\.(year|month|day|hour)\.hidden\.([甲乙丙丁戊己庚辛壬癸]) \(([연월일시])지 ([甲乙丙丁戊己庚辛壬癸]) ([가-힣]+)\)$/.exec(citation);
    if(!match)return null;
    const [,position,stem,p,printed,tenGod]=match;
    if(positions[position]!==p||stem!==printed||!hidden[chart[position][1]]?.includes(stem)||role(stem)!==tenGod||tenGod!==roles[i])return null;
    refs.push({position,stem,role:tenGod,element:Math.floor(stems.indexOf(stem)/2)});
   }
   if(extra&&!extra(refs))return null;
   let suffix=copy.evidenceSuffix;
   for(const [i,r] of refs.entries())suffix=suffix.replaceAll('{name'+i+'}','태어난 '+names[r.position]).replaceAll('{pos'+i+'}',positions[r.position]).replaceAll('{stem'+i+'}',r.stem);
   if(parts[1]!==suffix)return null;
   return {chapterId:sectionId,topicId,chapterIndex,topicIndex};
  }
  const savingFirst=q1AllocationCopy.spending;
  const pieces=savingFirst.body.split('\n\n');
  if(pieces.length!==4)return null;
  const spendingCopy=q==='대출을 상환할지 적금을 유지할지 고민입니다.'?{...savingFirst,body:[pieces[0],pieces[2],pieces[1],pieces[3]].join('\n\n')}:savingFirst;
  const spending=row('money','spending',spendingCopy,['정재','편재'],r=>r[0].element===r[1].element);
  const career=row('career','workstyle',q1AllocationCopy.career,['정인','식신'],r=>(r[1].element-r[0].element+5)%5===2);
  const relation=family==='pair'?row('relationship','closeness',q1AllocationCopy.relationshipPair,['상관','정인'],r=>r.every(x=>x.position==='day')&&(r[0].element-r[1].element+5)%5===2):
   row('relationship','closeness',q1AllocationCopy.relationshipSingle,['편관'],r=>r[0].position==='day');
  const earning=family==='single'?row('money','earning',q1AllocationCopy.earningConditional,['식신','정재'],r=>r[0].position==='hour'&&r[1].position==='year'&&(r[1].element-r[0].element+5)%5===1):null;
  if(!spending||!career||!relation||(family==='single'&&!earning))return null;
  const related=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered(report)?.related;
  if(!related||!Object.keys(spending).every(k=>related[k]===spending[k]))return null;
  return {headline:'적금과 대출, 무엇을 비교할까요',
   body:'어느 쪽이 유리한지는 아직 알 수 없습니다. 적금을 유지할 때 받을 세후 이자와 대출을 상환해서 줄어드는 이자에서 수수료를 뺀 금액을 같은 기간으로 비교해 보세요. 납입하거나 상환하는 금액과 시점이 다르면 이자만 비교해 결론을 내리기 어렵습니다. 두 경우에 생활비와 비상금으로 실제 남는 현금도 확인해야 합니다.',
   links:[{...spending,label:'돈 풀이: 적금 유지와 대출 상환'},...(earning?[{...earning,label:'돈 풀이: 다음 작업에 남겨 둘 비용'}]:[]),{...career,label:'일 풀이: 배운 대로 하고 결과까지 확인하기'},{...relation,label:family==='pair'?'관계 풀이: 약속을 바꾸기 전에 필요한 설명':'관계 풀이: 갑작스러운 부탁에 대답할 때'}],
   original:JSON.parse(JSON.stringify(report.finalJudgment)),
   additionalPaidTopic:false,saleApproved:false};
 }catch{return null;}
}
function q1SummaryAllocationHtml(view,offline=false){
 if(!view)return '';
 const href=t=>offline?'#part-'+(t.chapterIndex+1)+'-topic-'+(t.topicIndex+1):'#topic-'+t.chapterId+'-'+t.topicIndex;
 const f=view.original,link=t=>'<p class="report-flow-link"><a href="'+esc(href(t))+'">'+esc(t.label)+'</a></p>';
 return '<div class="report-q1-summary-allocation"><h3>'+esc(view.headline)+'</h3><p>'+esc(view.body)+'</p>'+link(view.links[0])+
  '<p><strong>앞선 풀이에서 다시 볼 점</strong></p><p class="conditional-recap-note">실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.</p>'+
  view.links.slice(1).map(link).join('')+
  '<details class="report-source-fold"><summary>기존 총평의 내용과 살펴볼 점</summary><div class="report-source-original">'+
  '<p>'+esc(f.headline)+'</p>'+f.body.map(t=>'<p>'+esc(t)+'</p>').join('')+
  '<p><strong>살려 볼 점</strong></p><ul>'+f.strengths.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
  '<p><strong>주의할 점</strong></p><ul>'+f.watchouts.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
  (f.routines.length?'<p><strong>실천 방법</strong></p><ol>'+f.routines.map(r=>'<li><strong>'+esc(r.trigger)+'</strong> — '+esc(r.action)+' '+esc(r.reason)+'</li>').join('')+'</ol>':'')+
  '<p>'+esc(f.closingQuestion)+'</p>'+(f.afterClosingText?'<p>'+esc(f.afterClosingText)+'</p>':'')+'</div></details></div>';
}

function balancedRecapHtml(view,offline=false){
 if(!view)return '';
 const href=offline?'#part-'+(view.chapterIndex+1)+'-topic-'+(view.topicIndex+1):'#topic-'+view.chapterId+'-'+view.topicIndex;
 return '<div class="report-balanced-recap"><p><strong>'+esc(view.heading)+'</strong></p><p class="report-flow-link"><a href="'+esc(href)+'">'+esc(view.linkText)+'</a></p>'+
  '<details class="report-source-fold"><summary>기존 총평의 살려 볼 점·주의할 점</summary><div class="report-source-original"><p class="conditional-recap-note">'+esc(view.note)+'</p>'+
  '<p><strong>'+esc(view.strengthLabel)+'</strong></p><ul>'+view.originalStrengths.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
  '<p><strong>'+esc(view.watchLabel)+'</strong></p><ul>'+view.originalWatchouts.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div></details></div>';
}
function annualContinuationHtml(view,offline=false,repeat=''){
 if(!view)return '';
 const href=offline?'#part-'+(view.priorSectionIndex+1)+'-topic-'+(view.priorTopicIndex+1):'#topic-'+view.priorChapterId+'-'+view.priorTopicIndex;
 return '<div class="report-annual-continuation">'+(repeat?'<small class="annual-repeat-note">'+esc(repeat)+'</small>':'')+
  readerParagraphHtml(view.text,view.label,true)+'<p>'+esc(view.periodText)+'</p><p class="report-flow-link"><a href="'+esc(href)+'">'+esc(view.linkText)+'</a></p>'+
  '<details class="report-source-fold"><summary>2027년 기존 풀이와 계산 근거 보기</summary><div class="report-source-original">'+
  readerParagraphHtml(view.originalText,view.originalLabel,true)+'<p class="report-source-evidence">'+esc(view.readerEvidence)+'</p></div></details></div>';
}
function moneyQuestionFlowHtml(view,offline=false){
 if(!view)return '';
 const t=view.spending,href=offline?'#part-'+(t.chapterIndex+1)+'-topic-'+(t.topicIndex+1):'#topic-'+t.sectionId+'-'+t.topicIndex;
 return '<div class="report-money-question-flow">'+view.finalBody.map(t=>'<p>'+esc(t)+'</p>').join('')+
  '<p>'+esc(view.comparisonNote)+'</p><p class="report-flow-link"><a href="'+esc(href)+'">'+esc(t.label)+'</a></p>'+
  '<details class="report-source-fold"><summary>총평 전체 풀이 보기</summary><div class="report-source-original">'+
  view.originalFinalBody.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></details></div>';
}
const readerFlowStyle='.report-source-fold{margin:12px 0;overflow-wrap:anywhere}.report-source-fold summary{font-size:15px;font-weight:650;line-height:1.6;cursor:pointer;min-height:44px;padding:10px 0}.report-source-fold summary:focus-visible,.report-flow-link a:focus-visible{outline:2px solid currentColor;outline-offset:3px}.report-flow-link a{display:inline-block;min-height:44px;padding:9px 0;text-decoration:underline;font-size:15px;line-height:1.6;overflow-wrap:anywhere}.report-source-original p,.report-annual-continuation p,.report-money-question-flow p{font-size:15px;line-height:1.6;overflow-wrap:anywhere}.report-source-evidence{font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere}@media print{details.report-source-fold::details-content{content-visibility:visible!important;display:block!important;height:auto!important;block-size:auto!important;overflow:visible!important}.report-source-fold{break-inside:auto}.report-source-fold summary{min-height:0}}';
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
 '#report-saved-contents{scroll-margin-top:12px}.report-return-nav{display:flex;justify-content:flex-end;margin:8px 0 18px}.report-return-nav a{display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border:1px solid #b6cbe8;border-radius:8px;color:#234d89;font-size:14px;line-height:1.5;text-decoration:underline}.report-return-nav a:focus-visible{outline:2px solid #315e94;outline-offset:2px}@media print{.report-return-nav{display:none!important}}',
 '@media(max-width:680px){main{padding:24px 20px;margin:0;box-shadow:none}nav ol{columns:1}h1{font-size:25px}h2{font-size:21px}}',
 '@media print{@page{size:A4;margin:18mm}body{background:#fff}main{margin:0;max-width:none;padding:0;box-shadow:none}nav{break-inside:avoid}article{break-before:auto}a{color:inherit}}'
].join('');
function build(report){
 const raw=array(report?.sections);
 if(!raw.length)throw Error('READABLE_EXPORT_NO_COMPLETED_CHAPTERS');
 const headingGate=report?.meta?.deliveryContract&&root.REPORT_VALIDATOR?.validate?
  root.REPORT_VALIDATOR.validate(report):null;
 const moneyFlow=moneyQuestionFlowProjection(report,headingGate);
 const genericFinal=genericLearningFinalReader(report,headingGate);
 const mbtiFreeMonthTarget=mbtiFreeMonthRepeatProjection(raw.find(s=>s.id==='mbti_contradiction'),report,headingGate);
 const sections=raw.map((s,i)=>{
  if(!s||typeof s.id!=='string'||!Object.hasOwn(named,s.id)||
     !Array.isArray(s.body)||!s.body.length||
     s.body.some(t=>typeof t!=='string'||!t.trim()))
   throw Error('READABLE_EXPORT_INVALID_COMPLETED_CHAPTER:'+(i+1));
  const projected=coreReaderProjection(s,report);
  return {...projected,position:i+1,readerProjected:projected!==s,genericCore:genericLearningCoreProjection(s,report,headingGate),nativeHourRoleFamily:nativeHourRoleFamilyProjection(s,report,headingGate),genericFollowthrough:genericLearningFollowthrough(s,report,headingGate),genericFinalTopic:genericFinal?.topics?.[s.id]||null,natalClashProjection:natalClashReaderProjection(s,report,headingGate),relationshipExpressionProjection:relationshipExpressionFamilyProjection(s,report,headingGate)||relationshipPromiseProjection(s,report,headingGate),chapterSubtitle:genericFinal?.topics?.[s.id]?.subtitle?'<h3 class="report-chapter-subtitle">'+esc(genericFinal.topics[s.id].subtitle)+'</h3>':verifiedChapterSubtitle(s,report,headingGate),mbtiMoneyContext:mbtiMoneyContextProjection(s,report,headingGate),nativeMbtiRoleFamily:nativeMbtiRoleFamilyProjection(s,report,headingGate),annualProjection:annualDayReaderProjection(s,report),annualRepeatFamilyProjection:annualRepeatFamilyProjection(s,report,headingGate),careerDecadeProjection:careerDecadeProjection(s,report,headingGate),careerWorkstyleProjection:careerWorkstyleProjection(s,report,headingGate),annualContinuation:annualContinuationProjection(s,report,headingGate),mbtiProjections:mbtiReaderProjections(s,report),mbtiFreeMonthRepeat:mbtiFreeMonthRepeatProjection(s,report,headingGate)};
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
 const scopeReader=actualTopics===null?'':verifiedScopeDisclosureHtml(report,headingGate,actualTopics,new Set(sections.flatMap(s=>s.bodyTopics.map(t=>t&&s.id+'.'+t))),true);
 const buyerChoice=root.REPORT_BUYER_QUESTION_LINKS?.locateDelivered(report)||null;
 const choiceShortcuts=buyerChoice?
  '<aside class="choice-shortcut" aria-label="고민과 관련된 실제 풀이"><strong>내 고민과 관련된 풀이</strong><p>아래에서 고민과 관련된 풀이를 바로 읽을 수 있습니다.</p><div class="choice-shortcut-links">'+
  (buyerChoice.coreAnswer?'<a href="#part-'+(buyerChoice.coreAnswer.chapterIndex+1)+'-topic-'+(buyerChoice.coreAnswer.topicIndex+1)+'">태어난 시간으로 더 살펴본 선택</a>':'')+
  (buyerChoice.decisionIndex!==null?'<a href="#part-'+(buyerChoice.decisionIndex+1)+'">선택·결정 풀이</a>':'')+
  (buyerChoice.related?'<a href="#part-'+(buyerChoice.related.chapterIndex+1)+'-topic-'+(buyerChoice.related.topicIndex+1)+'">고민에 대한 자세한 풀이</a>':'')+
  '</div><small>직접 적어 주신 고민입니다. 사주만으로 고민의 정답을 정할 수는 없습니다.</small></aside>':unlinkedQuestionNoticeHtml(report,headingGate,true);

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
 // Navigation links are not report topics and are hidden for print.
 const returnContents='<div class="report-return-nav"><a href="#report-saved-contents">목차로 돌아가기</a></div>';
 const body=sections.map(s=>{
  const judgment=String(s.genericFinalTopic?.keyJudgment||s.mbtiMoneyContext?.keyJudgment||s.nativeMbtiRoleFamily?.keyJudgment||s.nativeHourRoleFamily?.keyJudgment||s.mbtiProjections.find(p=>p.index===0)?.keyJudgment||s.careerWorkstyleProjection?.keyJudgment||s.annualRepeatFamilyProjection?.keyJudgment||s.keyJudgment||'').trim();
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
   const projection=s.genericFinalTopic?.index===i?s.genericFinalTopic:s.genericFollowthrough?.index===i?s.genericFollowthrough:s.genericCore?{text:s.genericCore.body[i],label:s.genericCore.bodyLabels[i]}:s.nativeHourRoleFamily?.index===i?s.nativeHourRoleFamily:s.nativeHourRoleFamily?.freeRecap?.index===i?s.nativeHourRoleFamily.freeRecap:s.careerDecadeProjection?.index===i?s.careerDecadeProjection:s.careerWorkstyleProjection?.index===i?s.careerWorkstyleProjection:s.annualProjection?.index===i?s.annualProjection:s.annualRepeatFamilyProjection?.index===i?s.annualRepeatFamilyProjection:s.mbtiMoneyContext?.projection?.index===i?s.mbtiMoneyContext.projection:s.nativeMbtiRoleFamily?.index===i?s.nativeMbtiRoleFamily:s.natalClashProjection?.index===i?s.natalClashProjection:s.relationshipExpressionProjection?.index===i?s.relationshipExpressionProjection:s.mbtiProjections.find(p=>p.index===i);
   return '<section class="topic'+(recap?' free-month-recap':'')+'" id="part-'+s.position+'-topic-'+(i+1)+'"'+(recap&&mbtiFreeMonthTarget?.corePos===s.position-1&&mbtiFreeMonthTarget.target===i?' tabindex="-1"':'')+'>'+
    (recap?'<div class="recap-notice">기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음</div>':'')+
    (s.annualContinuation?.index===i?annualContinuationHtml(s.annualContinuation,true,repeat):s.mbtiFreeMonthRepeat?.index===i?mbtiFreeMonthRepeatHtml(s.mbtiFreeMonthRepeat,true,s.readerProjected||projection&&!projection.formatOnly?readerParagraphHtml(projection?projection.text:text,projection?projection.label:s.bodyLabels?.[i],true):''):
      (repeat?'<small class="annual-repeat-note">'+esc(repeat)+'</small>':'')+
      (s.readerProjected||projection&&!projection.formatOnly?'':verifiedTopicHeadingHtml(s,i,report,headingGate))+
      readerParagraphHtml(projection?projection.text:text,projection?projection.label:s.bodyLabels?.[i],s.readerProjected||!!projection&&!projection.formatOnly))+'</section>';
  }).join('');
  return '<article id="part-'+s.position+'"><h2>'+esc(chapterLabel(s.id))+'</h2>'+
   (s.readerProjected?'<h3>'+esc(s.title)+'</h3>':s.chapterSubtitle)+
   (judgment?'<p>'+esc(judgment)+'</p>':'')+
   customerQuestion+paragraphs+'</article>'+returnContents;
 }).join('');
 const final=genericFinal?.final||promiseSummaryProjection(report,headingGate)||report?.finalJudgment,recapLabels=verifiedConditionalRecapLabels(report,headingGate),balancedRecap=balancedRecapProjection(report,headingGate),q1Summary=q1SummaryAllocationProjection(report,headingGate);
 const finalContent=final&&typeof final==='object'?(
  '<section class="final" id="final"'+(q1Summary?' tabindex="-1"':'')+'><h2>총평</h2>'+
  (q1Summary?q1SummaryAllocationHtml(q1Summary,true):((final.headline?'<p>'+esc(final.headline)+'</p>':'')+
  (moneyFlow?moneyQuestionFlowHtml(moneyFlow,true):array(final.body).filter(t=>typeof t==='string'&&t.trim()).map(t=>'<p>'+esc(t)+'</p>').join(''))+
  (balancedRecap?balancedRecapHtml(balancedRecap,true):((recapLabels?'<p class="conditional-recap-note">'+esc(recapLabels.note)+'</p>':'')+
  (array(final.strengths).length?'<p><strong>'+esc(recapLabels?.strengths||'강점')+'</strong></p><ul>'+
   array(final.strengths).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+
  (array(final.watchouts).length?'<p><strong>'+esc(recapLabels?.watchouts||'주의점')+'</strong></p><ul>'+
   array(final.watchouts).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')))+
  (array(final.routines).length?'<p><strong>실천 방법</strong></p><ol>'+
   array(final.routines).map(r=>'<li><strong>'+esc(r.trigger)+'</strong> — '+
    esc(r.action)+' <span class="subtle">'+esc(r.reason)+'</span></li>').join('')+'</ol>':'')+
  (final.closingQuestion?'<p>'+esc(final.closingQuestion)+'</p>':'')))+
  '</section>'):'';
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;">'+
  '<title>'+esc(title)+'</title><style>'+style+(scopeReader?scopeReaderStyle:'')+((q1Summary||moneyFlow||sections.some(s=>s.annualContinuation))?readerFlowStyle:'')+(mbtiFreeMonthTarget?'.mbti-free-month-original{margin:12px 0;overflow-wrap:anywhere}.mbti-free-month-original summary{font-size:15px;line-height:1.6;min-height:44px;cursor:pointer;padding:10px 0}.mbti-free-month-original summary:focus-visible,.mbti-free-month-link:focus-visible{outline:2px solid currentColor;outline-offset:3px}@media print{details.mbti-free-month-original::details-content{content-visibility:visible!important;display:block!important;height:auto!important;block-size:auto!important;overflow:visible!important}.mbti-free-month-original{break-inside:auto}.mbti-free-month-original summary{min-height:0}}':'')+'</style></head><body><main>'+
  '<header><div class="eyebrow">'+(hasMbti?'사주 × MBTI':'사주')+' · 개인 보관용</div>'+
  '<h1>'+nameText+'님의 '+esc(title)+'</h1>'+
  '<p class="subtle">완성된 보고서를 읽고 인쇄할 수 있도록 저장한 문서입니다. 인터넷 연결이 필요하지 않습니다.'+
  (mbti==='모름'?'':' · 직접 입력한 MBTI: '+esc(mbti))+'</p>'+
  (cover.headline?'<h2>'+esc(cover.headline)+'</h2>':'')+
  (cover.description?'<p>'+esc(moneyFlow?.coverDescription||genericLearningScopeProjection(report,headingGate)?.coverDescription||cover.description)+'</p>':'')+
  '<div class="scope">실제로 작성된 내용: '+summary+'</div>'+
  (scopeReader||((actualTopics===null?'':'<p class="subtle">위 숫자는 전체 풀이 항목 수입니다. 무료 풀이와 일부 내용이 겹치므로 모두 새로운 유료 해석이라는 뜻은 아닙니다.</p>')+
  (disclosure?'<p class="subtle report-value-disclosure">'+esc(disclosure)+'</p>':'')))+
  (keys.length?'<div class="keywords">'+keys.map(k=>'<span>#'+esc(k.replace(/^#+/,''))+'</span>').join('')+'</div>':'')+
  table+'</header>'+choiceShortcuts+
  '<nav aria-label="실제 작성된 장 목록"><strong id="report-saved-contents" tabindex="-1">내 보고서 목차</strong><ol>'+
  sections.map(s=>'<li><a href="#part-'+s.position+'">'+esc(chapterLabel(s.id))+'</a> <small>('+
   s.body.length+'개 작성'+
   (s.body.some((_,i)=>freeMonthRecap(s,i))?' · 출생월 복습 1개':'')+')</small></li>').join('')+
  (finalContent?'<li><a href="#final">총평</a></li>':'')+
  '</ol></nav>'+body+finalContent+(finalContent?returnContents:'')+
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
root.REPORT_READER_EXPORT={build,save,relationshipPromiseProjection,promiseSummaryProjection,mbtiFreeMonthRepeatProjection,mbtiFreeMonthRepeatHtml,q1SummaryAllocationProjection,q1SummaryAllocationHtml,annualRepeatFamilyProjection,careerDecadeProjection,careerWorkstyleProjection,answeredWorkCoreProjection,balancedRecapProjection,balancedRecapHtml,annualContinuationProjection,moneyQuestionFlowProjection,annualContinuationHtml,moneyQuestionFlowHtml,valueDisclosureText,verifiedScopeDisclosureHtml,annualRepeatNote,coreReaderProjection,annualDayReaderProjection,mbtiReaderProjections,readerParagraphHtml,verifiedTopicHeadingHtml,verifiedChapterSubtitle,verifiedConditionalRecapLabels,genericLearningScopeProjection,genericLearningCoreProjection,genericLearningFollowthrough,genericLearningFinalReader,mbtiMoneyContextProjection,natalClashReaderProjection,relationshipExpressionFamilyProjection,nativeMbtiRoleFamilyProjection,nativeHourRoleFamilyProjection,unlinkedQuestionNoticeHtml};
})(window);
