'use strict';
// Separate, source-bound editorial edition. No adaptive-v1 delivery, API,
// checkout, product scope, save/export, or payment path.
const {topics}=require('./report-outline');
const classical=require('./qa-v4-classical-wealth-bridge');
const integrated=require('./report-v4-integrated-judgment');
const labels={
 saju_core:'사주로 읽는 나의 기질',mbti_contradiction:'성격 유형과 사주 비교',decision:'선택과 결정',money:'돈과 경제생활',career:'일과 직업',relationship:'관계와 소통',stress:'압박과 대처',integrated_judgment:'종합 판단',year_2027:'2027년 흐름',year_2027_money:'2027년 재물',year_2027_career:'2027년 일',year_2027_relationship:'2027년 관계'
};
const readerQuestions={
 saju_core:['기본 성향을 읽는 출발점은?','두 가지 조건이 만날 때 어떤 선택 장면이 달라지나?'],
 mbti_contradiction:['두 관점에서 닿는 질문은?','서로 다른 질문은?','자료를 읽을 때 무엇부터 살피나?','판단의 기준은?','생각을 정리하는 환경은?','결정을 마무리하는 방식은?'],
 decision:['내 선택 조건 두 가지는?','어떤 새로운 사실이 확인되면 재검토할까?'],
 money:['수입 활동의 전통적 관점은?','유지·사용 조건을 어떻게 구분할까?','출생 위치의 충과 겉글자 노출을 어디까지 읽나?'],
 career:['작업을 시작하고 끝낼 때 어떤 조건을 살필까?','협업 시 역할·의견 조건은?','배우고 평가받는 과정의 조건은?','원국과 현재 장기 흐름의 직업 관련 의미는 어떻게 다른가?'],
 relationship:['관계를 이어갈 때 무엇을 살피나?','마음을 전달할 때 어떤 질문이 필요하나?','요구가 맞설 때 어떤 장면을 검토할까?','확인된 결합 관계를 어떤 상황으로 읽나?'],
 stress:['부담이 느껴지는 조건은?','내가 직접 확인할 대처 선호는?'],
 integrated_judgment:['나의 실제 관찰과 풀이가 겹치거나 다른 지점은?','실행을 가로막는 구체 제한은?'],
 year_2027:['평소와 달라지는 계산상 상징은?','어디까지 읽을 수 있나?','새로 성립한 세 위치 관계가 있나?','두 뿌리 중 연간 관계가 다른 위치가 있나?'],
 year_2027_money:['평소와 올해의 금전 상징 차이는?','장기·연도 차이와 별개 실제 확인 조건은?'],
 year_2027_career:['원국·장기·연도 직업 상징의 차이는?','역할과 업무 범위를 확인할 조건은?'],
 year_2027_relationship:['올해와 장기 관계 상징 차이는?','동의·관계 조정의 현실 확인 조건은?']
};
function catalogue(chapters){
 return Object.entries(topics).map(([id,t])=>({
  id,label:labels[id],status:chapters.some(c=>c.id===id)?'editorial-candidate':'omitted-unverified',
  topics:Object.keys(t).map((key,i)=>({id:key,label:readerQuestions[id][i],status:chapters.some(c=>c.id===id&&c.topics.some(x=>x.id===key))?'editorial-candidate':'omitted-unverified'}))
 }));
}
const COMMON_BASIS='태어난 달에서 몫을 나누는 뜻과 외부 자원을 활용하는 뜻이 서로 제약하며, 자원을 활용한다는 뜻은 태어난 해에서도 확인됩니다.';
const COMMON_LIMIT='이는 전통 해석의 비교이고 실제 성격이나 성과 예측이 아닙니다. 다른 출생 자리 관계가 남으므로 전체 강약이나 우선순위를 확정하지 않습니다.';
const CORE={
 'expression-mediation':{
 title:'함께 쓸 여유를 만드는 조건',
 conclusion:'같은 기회에 여러 사람이 몰렸을 때, 이 사주에서 눈여겨볼 연결은 각자의 몫을 정하는 문제를 실제로 쓸 수 있는 결과물과 연결해 보는 관점입니다.',
 narrative:['예를 들어 작업대 하나에 여러 사람이 몰려 매번 장비를 다시 맞춰야 한다고 생각해 보세요. 각자 한 시간씩 쓰기로 정해도 준비 시간이 그대로라면 모두의 몫이 넉넉해지지는 않습니다.','이 풀이에서는 공용 작업 순서표나 기준 견본을 만들어 반복되는 준비를 줄일 수 있는지가 관심사입니다.'],
 strength:'실제로 똑같은 작업을 더 빠르게 마칠 수 있다면 각자에게 돌아갈 시간이 늘 수 있습니다.',
 caution:'다만 만드는 데 드는 시간과 재료가 오히려 더 크다면 여유를 확보하지 못합니다.',
 scenario:'추가로 만들 결과물이 모두가 사용할 수 있는 자원을 실제로 늘리는가?',
 basis:'태어난 시간은 표현·생산을 뜻합니다. 몫에서 생산으로, 생산에서 자원으로 이어지는 관계입니다.'
 },
 'role-constraint':{
 title:'한정된 기회를 나누는 조건',
 conclusion:'같은 기회에 여러 사람이 몰렸을 때, 이 사주에서 눈여겨볼 연결은 사용 조건과 담당 범위를 세워 각자의 몫이 겹치지 않게 하는 관점입니다.',
 narrative:['똑같은 작업대에 여러 사람이 몰렸다고 생각해 보세요. 작업 시간이 충분해도 누가 먼저 사용할지, 누가 끝난 뒤 정리할지 정해져 있지 않으면 서로의 작업이 겹칠 수 있습니다.','이 풀이에서는 각자 사용 가능한 시간과 장비를 넘기는 기준, 변경을 승인할 사람이 분명한지가 관심사입니다.'],
 strength:'모두가 그 기준에 동의한다면 한 사람이 다른 사람의 몫을 침범하지 않았는지 구별하기 쉬워집니다.',
 caution:'다만 바꿀 권한도 없고 관련자의 동의도 없다면 규칙만 적어 두는 것으로는 부족합니다.',
 scenario:'이용 시간과 책임 범위를 실행할 권한과 합의가 있는가?',
 basis:'태어난 시간은 역할·규칙을 뜻합니다. 자원에서 규칙으로 이어지고 규칙은 각자의 몫에 제약을 주는 관계입니다.'
 }
};
function compose(packet,raw){
 const exact=integrated.compose(packet,raw),base=classical.compose(packet);
 if(!exact||!base||!CORE[base.proof.structure])return null;
 const core=CORE[base.proof.structure], t=exact.chapters[1].topics;
 const splitBody=text=>{const sentences=text.match(/[^.]+\.(?:[”]?)(?:\s*|$)|[^.]+$/g)||[text];const cut=Math.ceil(sentences.length/2);return [sentences.slice(0,cut).join('').trim(),sentences.slice(cut).join('').trim()].filter(Boolean)};
 const chapters=[
  {id:'saju_core',title:core.title,conclusion:core.conclusion,topics:[
   {id:'temperament',title:'해석의 초점',paragraphs:core.narrative},
   {id:'strength',title:'가능한 조건과 살펴볼 문제',paragraphs:[core.strength,core.caution],question:core.scenario}
  ],basis:[COMMON_BASIS,core.basis,COMMON_LIMIT]},
  {id:'integrated_judgment',title:'입력한 경험과 현실의 조건',conclusion:'전통 풀이에서 던지는 질문과 스스로 기록한 경험·실행 조건을 따로 비교합니다.',topics:t.map(x=>({id:x.id,title:x.title,paragraphs:splitBody(x.body)})),basis:['경험과 변화, 시간·재료 및 권한·동의는 본인이 입력한 내용이며 실제로 확인한 사실은 아닙니다. 전통적 계산이나 성격 유형이 그 행동의 원인이라는 증거는 아닙니다.']}
 ];
 return {kind:'v5-reader-editorial-draft',verifiedDelivery:false,saleApproved:false,additionalPaidTopicCount:0,independentPaidValueApproved:false,binding:exact.binding,proof:base.proof,profile:{birthDate:packet.calculationInput.birthDate,birthTime:packet.calculationInput.birthTime,mbti:/^[IE][NS][TF][JP]$/.test(packet.person.mbti)?packet.person.mbti:null},summary:[core.conclusion,core.strength,core.caution],summarySources:['전통 해석의 조건부 비교','사용자가 직접 적은 경험과 실행 조건은 종합 판단에 따로 제시'],chapters,catalogue:catalogue(chapters),omittedChapters:exact.omittedChapters};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(packet,raw){
 const d=compose(packet,raw);if(!d)return null;
 const sectionAnchor=c=>'chapter-'+Object.keys(topics).indexOf(c.id);
 const nav=d.catalogue.map(c=>'<li>'+ (c.status==='editorial-candidate'?'<a href="#'+sectionAnchor(c)+'">'+esc(c.label)+'</a>':'<span>'+esc(c.label)+'</span>')+' <small>'+ (c.status==='editorial-candidate'?'검토 원고':'미작성')+'</small><ul>'+c.topics.map(t=>'<li>'+esc(t.label)+' <small>'+(t.status==='editorial-candidate'?'검토':'미작성')+'</small></li>').join('')+'</ul></li>').join('');
 const sections=d.chapters.map(c=>'<section id="'+sectionAnchor(c)+'"><h2>'+esc(c.title)+'</h2><p class="lead">'+esc(c.conclusion)+'</p>'+c.topics.map(t=>'<article><h3>'+esc(t.title)+'</h3>'+t.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+(t.question?'<aside><strong>내 상황에 대입해 볼 질문</strong><p>'+esc(t.question)+'</p></aside>':'')+'</article>').join('')+'<details><summary>해석 근거와 한계</summary>'+c.basis.map(b=>'<p>'+esc(b)+'</p>').join('')+'</details></section>').join('');
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>사주와 경험 비교 원고</title><style>body{margin:0;background:#f5f2eb;color:#252a30;font:16px/1.8 system-ui,sans-serif}main{max-width:680px;margin:auto;padding:16px}h1,h2,h3{line-height:1.4}section,nav,header{padding:20px;background:white;border-radius:12px;margin:16px 0}small{color:#656565}a{color:#235e70}ul{padding-left:22px}.lead{font-size:1.1rem;font-weight:600}article+article{border-top:1px solid #ddd;padding-top:12px}aside{background:#eeeee8;padding:14px;border-radius:8px}details{border-top:1px solid #ddd;padding-top:12px}summary{cursor:pointer;font-weight:600}p{overflow-wrap:anywhere}</style></head><body><main><header><h1>사주와 입력 경험 비교 검토본</h1><p><strong>판매 승인 전 개발 원고</strong> · 전체 유료 보고서가 아닙니다. 아래 두 장은 검토용 후보이며, 나머지는 미작성입니다.</p><p>출생일 '+esc(d.profile.birthDate)+' · 출생시각 '+esc(d.profile.birthTime)+' · 입력 성격 유형 '+esc(d.profile.mbti||'미입력')+'</p><h2>한눈에 보는 이번 원고</h2>'+d.summary.map(p=>'<p>'+esc(p)+'</p>').join('')+'<small>'+esc(d.summarySources.join(' · '))+'</small></header><nav aria-label="보고서 목차"><h2>전체 12장 목차와 작성 상태</h2><p>35개 목표 항목의 작성 상태입니다. 미작성은 제공되지 않습니다.</p><ol>'+nav+'</ol></nav>'+sections+'<footer>독립 유료 가치 검증과 출시 승인 전의 개발 원고입니다.</footer></main></body></html>';
}
module.exports={compose,render};
