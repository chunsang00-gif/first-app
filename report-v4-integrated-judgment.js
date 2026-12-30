'use strict';
// Separate editorial draft, never an adaptive-v1 delivery or purchase artifact.
const {createHash}=require('node:crypto');
const {isDeepStrictEqual:eq}=require('node:util');
const facts=require('./report-facts-node');
const classical=require('./qa-v4-classical-wealth-bridge');
const outline=require('./report-outline');
const own=(x,k)=>Object.hasOwn(x,k);
const APPROACH=Object.freeze({'made-extra-output':'추가로 결과물을 만들어 공동 자원에 보태려는 방식','agreed-roles-times':'사용 시간과 역할을 합의하는 방식',both:'결과물을 만드는 일과 사용 시간·역할의 합의 두 방식',unknown:'아직 확인하지 못함'});
const EFFECT=Object.freeze({'usable-capacity-increased':'쓸 수 있는 공동 자원이 늘었다','allocation-clearer':'각자가 쓸 수 있는 몫이 더 분명해졌다','neither-observed':'공동 자원이 늘거나 각자의 몫이 뚜렷해진 변화는 아직 보지 못했다',unknown:'관찰한 변화는 아직 확인되지 않았다'});
const CONDITIONS=new Set(['available','unavailable','unknown']);
const PERMISSIONS=new Set(['confirmed','unconfirmed','unknown']);
const KEYS=['binding','observedApproach','observedEffect','capacity','permission'];
function exact(raw,keys){
 if(!raw||typeof raw!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(raw))||Reflect.ownKeys(raw).length!==keys.length)return null;
 const data={};for(const k of keys){const d=Object.getOwnPropertyDescriptor(raw,k);if(!d||!own(d,'value')||!d.enumerable)return null;data[k]=d.value;}return data;
}
function validated(p){
 try {
  if(!p||p.targetYear?.year!==2027)return null;
  const q=facts.build(p.calculationInput,2027);
  if(!eq(q,p))return null;
  const draft=classical.compose(q);if(!draft)return null;
  const binding=createHash('sha256').update(JSON.stringify({calculationInput:q.calculationInput,person:q.person,chart:q.chart,facts:q.facts,structure:draft.proof.structure,sourceRefs:draft.proof.sourceRefs})).digest('hex');
  return {q,draft,binding};
 }catch{return null;}
}
function binding(packet){return validated(packet)?.binding??null;}
function compose(packet,raw){
 try {
  const checked=validated(packet),d=exact(raw,KEYS);
  if(!checked||!d||d.binding!==checked.binding||typeof d.observedApproach!=='string'||!own(APPROACH,d.observedApproach)||typeof d.observedEffect!=='string'||!own(EFFECT,d.observedEffect)||!CONDITIONS.has(d.capacity)||!PERMISSIONS.has(d.permission))return null;
  const {q,draft}=checked,proof=draft.proof;
  const output=proof.structure==='expression-mediation';
  const symbolic=output?'결과물을 만들어 공동 자원을 보완할 수 있는지':'사용 시간과 역할을 합의해 각자의 몫을 구분할 수 있는지';
  const aligns=output?'made-extra-output':'agreed-roles-times';
  const observed=d.observedApproach==='unknown'?'실제 어떤 방식을 시도했는지는 확인되지 않았습니다.':`공동 작업 공간 문제에 대해 ${APPROACH[d.observedApproach]}을 시도했다고 적었습니다.`;
  const comparison=d.observedApproach==='unknown'?'어떤 실제 경험과 전통 풀이가 맞닿는지는 판단을 보류합니다.':
   d.observedApproach==='both'?'입력한 두 방식 중 하나와 이 전통 질문이 겹칩니다. 어느 쪽이 유효했는지는 두 근거만으로 알 수 없습니다.':
   d.observedApproach===aligns?'기록한 경험과 전통 풀이에서 던지는 질문의 방향이 겹칩니다. 성격이 같다는 판단은 할 수 없습니다.':
    '기록한 경험에서 시도한 방식은 전통 풀이에서 던지는 질문의 방향과 다릅니다. 성격이 다르거나 선택이 잘못됐다는 판단은 할 수 없습니다.';
  const effect=d.observedEffect==='unknown'?'관찰한 변화는 확인되지 않았습니다.':`관찰한 변화에 대해서는 본인이 “${EFFECT[d.observedEffect]}”라고 입력했습니다.`;
  const capacity=d.capacity==='available'?'추가 결과물을 만들 시간과 재료가 있다고 입력했습니다. 생산 방식의 준비 조건을 갖췄다는 자기 평가입니다.':d.capacity==='unavailable'?'추가 결과물을 만들 시간이나 재료가 부족하다고 입력했습니다. 새로 만들어 낼 방법을 검토하려면 실제로 작업에 투입할 수 있는 시간과 재료를 먼저 확인해야 합니다.':'추가 생산에 필요한 시간과 재료는 확인되지 않았습니다. 그 방안을 실행할 수 있는지는 판단을 보류합니다.';
  const permission=d.permission==='confirmed'?'사용 시간과 담당 범위를 정할 권한과 관련 참여자의 동의를 확인했다고 입력했습니다.':d.permission==='unconfirmed'?'사용 시간이나 담당 범위를 바꿀 권한·동의가 확인되지 않았다고 입력했습니다. 기존 이용 시간을 바꾸려면 참여자의 동의와 조정 권한이 실제 있는지 먼저 확인해야 합니다.':'사용 시간과 역할을 바꿀 권한·동의는 확인되지 않았습니다. 합의 가능 여부의 판단을 보류합니다.';
  const mbti=/^[IE][NS][TF][JP]$/.test(q.person.mbti)?'선택한 성격 유형은 '+q.person.mbti+'입니다. 이 경험과 유형의 관계는 확인하지 않았습니다.':'성격 유형은 입력되지 않았습니다.';
  const chapter={id:'integrated_judgment',title:'통합 판단',topics:[
   {id:'insight',title:'전통 풀이와 실제 경험이 만나는 지점',body:`이 사주의 제한된 전통 풀이에서는 ${symbolic}에 주목합니다. ${observed} ${comparison} ${effect} 입력한 변화가 어떤 행동 때문인지는 확인할 수 없습니다. ${mbti}`,basis:{traditional:[...proof.sourceRefs],selfReport:['reader_context.observedApproach','reader_context.observedEffect','person.mbti'],actualBehaviorVerified:false}},
   {id:'tradeoff',title:'두 방안을 실행하려면 필요한 조건',body:`${capacity} ${permission} 두 조건은 별개입니다. 추가 생산에 필요한 자원과 역할 조정에 필요한 합의가 모두 확보됐는지는 각각의 입력으로만 판단합니다. 어느 방법이 더 낫거나 결과가 좋아진다는 결론은 아닙니다.`,basis:{traditional:[],selfReport:['reader_context.capacity','reader_context.permission'],actualBehaviorVerified:false}}
  ]};
  return {kind:'v4-integrated-judgment-editorial-draft',binding:checked.binding,verifiedDelivery:false,saleApproved:false,additionalPaidTopicCount:0,independentPaidValueApproved:false,chapters:[draft.chapter,chapter],omittedChapters:Object.keys(outline.topics).filter(k=>!['saju_core','integrated_judgment'].includes(k))};
 }catch{return null;}
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(packet,raw){
 const draft=compose(packet,raw);if(!draft)return null;
 const chapters=draft.chapters.map((ch,i)=>`<section><small>검토 장 ${i+1}</small><h2>${escape(ch.title)}</h2>${ch.body?ch.body.map(t=>`<p>${escape(t)}</p>`).join(''):ch.topics.map(t=>`<article><h3>${escape(t.title)}</h3><p>${escape(t.body)}</p></article>`).join('')}</section>`).join('');
 return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>사주와 입력 경험 비교 검토본</title><style>body{margin:0;background:#f5f2eb;color:#242a30;font:16px/1.85 system-ui,sans-serif}main{max-width:680px;margin:auto;padding:20px}h1,h2,h3{line-height:1.4}section{padding:20px;background:#fff;border-radius:12px;margin:20px 0}article+article{border-top:1px solid #ddd;padding-top:12px}</style></head><body><main><h1>사주와 입력 경험 비교 검토본</h1><p><strong>판매 승인 전 개발 원고</strong><br>실제 사주 계산과 본인이 입력한 경험·조건을 구별한 별도 검토본입니다. 전체 보고서가 아니며, 나머지 장은 작성하지 않았습니다.</p>${chapters}</main></body></html>`;
}
module.exports={binding,compose,render};
