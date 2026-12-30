'use strict';
// Candidate composition only. Never passed to the normal delivery validator,
// sale/offer API, provider, save, or share path. Self-report isn't verified fact.
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {locateDelivered}=require('./report-paid-reader-question-domain');
const validatorContext={window:{}};
vm.runInNewContext(readFileSync(require.resolve('./report-validator.js'),'utf8'),validatorContext);
const validate=validatorContext.window.REPORT_VALIDATOR.validate;
const questions=new Set(['적금을 유지할지 대출을 상환할지 고민입니다.','대출을 상환할지 적금을 유지할지 고민입니다.']);
const criteria={essentials:'매달 꼭 필요한 생활비와 약정 납입금을 감당할 수 있느냐는 것',reserve:'긴급 지출에 대비해 정한 최소 현금을 남길 수 있느냐는 것'};
const triggers={'monthly-budget':'실제 월 수입·필수 지출·약정 납입액이 바뀌는 경우','loan-fee':'대출의 중도상환 수수료 견적이나 상환 조건이 바뀌는 경우'};
const statuses={meets:'충족',misses:'미충족',unknown:'아직 모름'};
const own=(x,k)=>Object.hasOwn(x,k);
function exact(raw,keys){
 if(!raw||typeof raw!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(raw))||Reflect.ownKeys(raw).length!==keys.length)return null;
 const out={};for(const k of keys){const d=Object.getOwnPropertyDescriptor(raw,k);if(!d||!own(d,'value')||!d.enumerable)return null;out[k]=d.value;}return out;
}
function binding(report){
 try{
  const gate=validate(report);
  if(!gate.pass||!gate.structuralPass||gate.scopeVerification!=='verified-delivery-contract'||!questions.has(report.meta.readerDecision))return null;
  const route=locateDelivered(report),r=route?.related;
  if(route?.decisionChapterId!==null||r?.chapterId!=='money'||r.topicId!=='spending'||report.sections.some(s=>s.id==='decision'))return null;
  return {reportSha256:createHash('sha256').update(JSON.stringify(report)).digest('hex'),question:report.meta.readerDecision,chapterId:r.chapterId,topicId:r.topicId};
 }catch{return null;}
}
function compose(report,raw){
 try{
  const bound=binding(report),data=exact(raw,['binding','criterion','savings','repayment','review']);if(!bound||!data)return null;
  const given=exact(data.binding,Object.keys(bound));
  if(!given||Object.keys(bound).some(k=>given[k]!==bound[k]))return null;
  if(typeof data.criterion!=='string'||!own(criteria,data.criterion)||typeof data.savings!=='string'||!own(statuses,data.savings)||typeof data.repayment!=='string'||!own(statuses,data.repayment))return null;
  const review=exact(data.review,['date','trigger']);if(!review||typeof review.date!=='string'||!/^2027-\d{2}-\d{2}$/.test(review.date)||typeof review.trigger!=='string'||!own(triggers,review.trigger))return null;
  const day=Date.parse(review.date+'T00:00:00Z');if(!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==review.date)return null;
  const criterion=criteria[data.criterion],s=data.savings,r=data.repayment;
  let judgment;
  if(s==='unknown'||r==='unknown')judgment='아직 확인하지 못한 조건이 있어 두 선택의 비교를 마칠 수 없습니다.';
  else if(s===r)judgment=s==='meets'?'입력한 기준을 두 선택 모두 충족합니다. 이 기준만으로 어느 쪽을 선택할지는 정할 수 없습니다.':'입력한 기준을 두 선택 모두 충족하지 못합니다. 이 기준으로는 둘 다 맞지 않습니다.';
  else judgment='입력한 조건에서는 '+(s==='meets'?'적금 유지':'대출 상환')+'만 해당 기준을 충족합니다.';
  const date=review.date.split('-').map(Number),trigger=triggers[review.trigger];
  const action=review.trigger==='loan-fee'?'금융기관에서 중도상환 수수료와 상환 조건을 다시 확인하고 바뀐 내용을 실제 예산에 반영합니다.':'최근 수입 내역, 필수 지출 명세와 약정 납입액을 다시 확인해 월 예산을 갱신합니다.';
  const chapter={id:'decision',title:'내가 정한 선택 기준과 재점검 계획',keyJudgment:judgment,mood:'reflective',
   bodyTopics:['approach','followthrough'],bodyLabels:['내 기준으로 두 선택 비교','내가 정한 날짜와 확인할 변화'],
   body:[`이번 선택의 기준은 ${criterion}입니다. 스스로 표시한 결과는 적금 유지: ${statuses[s]}, 대출 상환: ${statuses[r]}입니다. ${judgment} 전체 계약 조건까지 확인했거나 특정 선택을 권한다는 뜻은 아닙니다.`,
   `${date[0]}년 ${date[1]}월 ${date[2]}일에 다시 확인하기로 정했습니다. 그 전에 ${trigger}에도 조건을 다시 확인할 계획입니다. ${action} 두 선택을 같은 기준으로 점검하고, 확인되지 않은 조건은 판단을 보류합니다. 자동 알림이나 미래 예측은 아닙니다.`],
   evidence:['reader_context.decision.criterion','reader_context.decision.savings','reader_context.decision.repayment','reader_context.review.date','reader_context.review.trigger'],
   topicProvenance:[
    {topic:'approach',source:'reader-self-report',refs:['reader_context.decision.criterion','reader_context.decision.savings','reader_context.decision.repayment'],birthInference:false},
    {topic:'followthrough',source:'reader-self-report',refs:['reader_context.review.date','reader_context.review.trigger'],birthInference:false}
   ]};
  const original=structuredClone(report.sections),insertAt=original.findIndex(x=>x.id==='money');
  original.splice(insertAt,0,chapter);
  return {kind:'v4-dual-source-composition-candidate',saleApproved:false,independentPaidValueApproved:false,additionalPaidTopicCount:0,
   canonicalReportBinding:bound,canonicalDeliveredTopicCount:report.meta.deliveryContract.actualTopicCount,canonicalDeliveredChapterCount:report.sections.length,
   candidateReaderContextTopicCount:2,candidateChapterCount:original.length,sections:original};
 }catch{return null;}
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderCandidate(renderer,report,target,context){
 const gate=renderer.render(report,target);
 if(gate?.pass!==true||gate.structuralPass!==true||gate.scopeVerification!=='verified-delivery-contract')return {gate,candidate:null};
 const candidate=compose(report,context);if(!candidate)return {gate,candidate:null};
 const section=target.querySelector('#detail-money');if(!section||typeof section.insertAdjacentHTML!=='function')return {gate,candidate:null};
 const c=candidate.sections.find(x=>x.id==='decision');
 section.insertAdjacentHTML('beforebegin','<section class="section detail-section tone-decision" id="v4-detail-decision" data-report-id="decision" data-share-exclude><header class="detail-head"><div><h2>결정할 때</h2><h3>'+esc(c.title)+'</h3></div></header><p><strong>새 보고서 구조 검토본 · 판매 승인 전</strong></p><p>직접 입력한 조건을 점검하는 별도 장입니다. 사주나 MBTI가 알아낸 사실이나 유료 풀이로 계산하지 않으며 기존 보고서 원문과 저장·공유에는 포함되지 않습니다.</p><div class="detail-copy">'+c.body.map((p,i)=>'<div class="copy-block"><h4>'+esc(c.bodyLabels[i])+'</h4><p>'+esc(p)+'</p></div>').join('')+'</div></section>');
 return {gate,candidate};
}
module.exports={binding,compose,renderCandidate};
