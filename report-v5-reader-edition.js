'use strict';
// Separate, source-bound editorial edition. No adaptive-v1 delivery, API,
// checkout, product scope, save/export, or payment path.
const {topics}=require('./report-outline');
const classical=require('./qa-v4-classical-wealth-bridge');
const integrated=require('./report-v4-integrated-judgment');
const sourceCatalog=require('./report-v5-source-owned-catalog');
const annual=require('./report-v4-annual-action');
const career=require('./report-v5-career-authored');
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
 title:'함께 쓸 시간을 늘리는 방법',
 conclusion:'여러 사람이 한 공간을 함께 쓸 때, 준비 시간을 아껴 실제 작업 시간을 늘리는 데 주목합니다.',
 narrative:['여럿이 작업대 하나를 쓰며 매번 장비를 다시 맞추는 모습을 떠올려 보세요. 한 사람씩 사용 시간을 정해도 준비에 시간이 오래 걸리면 정작 일할 시간은 부족하겠지요.','공용 작업 순서표나 기준 견본을 만들어 준비 시간을 줄일 수 있는지 살펴보세요.'],
 strength:'준비와 작업이 빨라지면 모두에게 돌아가는 시간이 늘어날 수 있습니다.',
 caution:'자료를 만드는 시간이 아끼는 시간보다 길거나 재료비 부담이 크다면 실제로 도움이 되지 않을 수 있습니다.',
 scenario:'만드는 데 드는 시간과 아낄 수 있는 시간은 각각 얼마나 될까요?',
 basis:'태어난 시간은 표현·생산을 뜻합니다. 몫에서 생산으로, 생산에서 자원으로 이어지는 관계입니다.'
 },
 'role-constraint':{
 title:'함께 쓰는 장비, 역할은 분명하게',
 conclusion:'이 풀이에서는 여럿이 같은 기회를 쓸 때 사용 시간과 역할을 분명히 나누는 방법에 주목합니다.',
 narrative:['작업대 하나를 여럿이 쓴다고 생각해 보세요. 시간은 충분해도 누가 장비를 쓰고 정리할지 명확하지 않으면 일이 겹칠 수 있지요.','각자 쓸 시간, 다음 사람에게 장비를 넘기는 시점, 변경을 승인할 담당자를 함께 살펴보세요.'],
 strength:'모두가 합의한 기준이 있으면 누가 얼마나 쓸 수 있는지 명확해집니다.',
 caution:'사용 방식을 바꿀 권한이나 참여자의 동의가 없다면 규칙을 적어 두는 것만으로는 충분하지 않습니다.',
 scenario:'작업 시간을 정하거나 바꿀 권한이 있는 사람은 누구이며, 함께 쓰는 사람들의 동의는 받았나요?',
 basis:'태어난 시간은 역할·규칙을 뜻합니다. 자원에서 규칙으로 이어지고 규칙은 각자의 몫에 제약을 주는 관계입니다.'
 }
};
// Exact approved-for-review presentation keyed to canonical body digest.
// The unmodified canonical record remains in each topic's original field.
const EDITED={
 'ea92e2f34f068ed902d8ed2f5d09212fc3b31094319556128923e9c2b93d96fc':{title:'확인한 사실부터 살펴보기',paragraphs:['직접 선택하신 ISFP 유형은 정보를 살필 때 구체적인 사실과 경험을 중시하는 선호를 나타냅니다. 가령 처음 가는 장소의 주소와 문 여는 시간은 안내되어 있는데, 쉬는 날은 적혀 있지 않다고 생각해 보세요.','전에 비슷한 장소를 방문했던 경험이 있어도 이번 휴무일은 다를 수 있습니다. 이미 아는 내용과 아직 확인해야 할 내용을 나누어 보면 어떨까요?'],limit:'직접 선택한 성격 유형의 정보 선호를 다룹니다. 기억력이나 판단 정확도를 측정한 것은 아닙니다.'},
 '6c1717979e169ead1ac7d323d9efae0681b3b88a1a12c3a47fb6edb5c5c25b14':{title:'선택이 다른 사람에게 미치는 영향',paragraphs:['판단에서는 중요하게 여기는 가치와 사람에게 미칠 영향을 살펴보는 선호를 뜻합니다. 모임 공지를 종이로 전할지 화면으로 전할지 고민하는 상황에 빗대 볼게요.','화면의 작은 글씨를 읽기 어려운 사람도 있고, 종이 안내를 받을 수 없는 사람도 있겠지요. 누구도 필요한 소식을 놓치지 않는 것이 중요하다면 두 방법을 그 기준으로 비교해 볼 수 있습니다.'],limit:'본인이 선택한 판단 선호이며 친절함·공감 능력·논리력을 증명하지 않습니다.'},
 'b20a2a452c3c538b50af82e5137d1b85bdac796060783562b208888376f9be02':{title:'서로 원하는 것이 다를 때',paragraphs:['함께 쓰는 물건을 한 사람은 보관하고 싶고, 다른 사람은 처분하고 싶은 상황을 생각해 보세요. 두 요청을 동시에 들어주기는 어렵습니다.','이럴 때에는 누가 물건을 결정할 권한이 있는지, 두 사람이 각각 무엇을 원하는지 살펴볼 필요가 있습니다.'],limit:'출생일 개와 출생시각 용의 전통상 맞서는 배치 한 쌍을 비유했습니다. 관계가 끝나거나 실제 다툼이 생긴다고 보지 않습니다. 다른 배치와 강약을 비교하지 않았습니다.'},
 '96eb7856ddaf1b4fc404507462df399ec5c3e6c36452d0c2ee0977829e4c340a':{title:'2027년, 어디까지 읽을 수 있을까요?',paragraphs:['태어난 날의 글자는 개, 2027년의 글자는 양에 해당합니다. 전통 풀이에서는 두 글자 사이에 두 가지 관계가 표시됩니다. 하지만 서로 정면으로 맞서거나 짝을 이룬다고 보는 배치는 확인되지 않습니다.','출생시각과 태어난 날 사이에도 별도의 관계가 남아 있습니다. 어느 관계가 더 강한지는 알 수 없으니 이 표만 보고 2027년에 만남이나 갈등이 생긴다고 단정할 수는 없습니다.'],limit:'계산 관계의 설명에 한정합니다. 별도의 실천 방향이나 유료 가치는 검증되지 않았습니다.'},
 '4cbf282ac69368ba0a33ea4aea92124e9267d0c7c99dcf39e28a6345e57a13ae':{title:'새로 마련할 것과 계속 지출할 비용',paragraphs:['태어난 해의 전통 해석은 외부에서 필요한 것을 확보해 쓰는 문제, 2027년의 해석은 반복되는 비용을 관리하는 문제에 주목합니다. 둘 다 출생 사주에도 나타나는 주제지만 2027년에는 비용 관리가 다시 등장합니다.','예를 들어 재료를 사들일 때는 어디에서 어떻게 구할지 확인하게 되겠지요. 반면 매달 드는 자재비는 꾸준히 감당할 금액을 살피는 문제입니다. 새로 들여오는 것과 계속 유지해야 할 비용은 서로 다른 목록으로 정리해 보세요.'],limit:'태어난 해와 2027년의 서로 다른 금전 관련 글자 비교로 실제 소득·손실·거래 성사 예측이 아닙니다.'}
};
function catalogPresentation(row){
 const type=row.proofKind==='sourceOwnedMbtiDimension'?'직접 선택한 성격 유형':'전통 사주 해석';
 const matched=require('node:crypto').createHash('sha256').update(row.text).digest('hex')===row.bodySha256&&EDITED[row.bodySha256];
 const chunks=row.text.match(/[^.]+\.(?:[”]?)(?:\s*|$)|[^.]+$/g)||[row.text];
 const paragraphs=[];for(let i=0;i<chunks.length;i+=2)paragraphs.push(chunks.slice(i,i+2).join('').trim());
 return {id:row.topicId,title:matched?matched.title:row.label,paragraphs:matched?matched.paragraphs:paragraphs,sourceType:type,original:row,presentationEdited:Boolean(matched),readerLimit:matched?matched.limit:row.limit,completedNormalSection:false};
}
function synthesisPresentation(t,raw,structure){
 const isOutput=structure==='expression-mediation';
 const symbolic=isOutput?'앞의 풀이는 함께 쓸 시간이나 물건을 늘릴 방법에 주목했습니다.':'앞의 풀이는 함께 쓰는 시간과 담당을 분명히 하는 데 주목했습니다.';
 const approach={'made-extra-output':'직접 적어 주신 경험에서는 결과물을 만들어 함께 쓰는 자원에 보태려고 하셨습니다.','agreed-roles-times':'직접 적어 주신 경험에서는 작업 시간과 담당 역할을 합의하려고 하셨습니다.',both:'직접 적어 주신 경험에서는 두 가지 방법을 모두 시도하셨습니다.',unknown:'어떤 방법을 시도했는지는 아직 알 수 없습니다.'}[raw.observedApproach];
 const compare=raw.observedApproach==='unknown'?'실제 경험과 풀이의 비교는 보류하겠습니다.':raw.observedApproach==='both'?'두 방법 중 하나가 앞의 풀이와 맞닿습니다.':raw.observedApproach===(isOutput?'made-extra-output':'agreed-roles-times')?'이 풀이가 다룬 문제와 실제로 시도하신 방법이 겹칩니다.':'풀이가 다루는 방향과 실제 해 보신 방법은 다르네요. 실제 경험을 우선해서 보세요.';
 const effect={'usable-capacity-increased':'함께 쓸 수 있는 것이 늘었다고 기록해 주셨습니다.','allocation-clearer':'각자가 쓸 수 있는 몫이 더 분명해졌다고 기록해 주셨습니다.','neither-observed':'공동 자원이 늘거나 각자의 몫이 분명해지는 변화는 아직 보지 못했다고 하셨습니다.',unknown:'어떤 변화가 있었는지는 알 수 없습니다.'}[raw.observedEffect];
 const capacity={available:'새 결과물을 만들 시간과 재료가 있다는 답변입니다. 실제 얼마나 쓸 수 있는지 구체화해 보세요.',unavailable:'시간이나 재료가 부족하다고 하셨습니다. 쓸 수 있는 양을 확인하기 전에는 추가 작업이 가능하다고 보기 어렵습니다.',unknown:'필요한 시간과 재료는 아직 알 수 없습니다.'}[raw.capacity];
 const permission={confirmed:'사용 시간과 역할을 바꿀 권한과 참여자의 동의는 확보했다고 하셨습니다.',unconfirmed:'장비 사용 시간이나 담당을 바꿀 권한·동의는 아직 확인되지 않았습니다. 관련된 분과 조정할 수 있는지 살펴보세요.',unknown:'변경 권한과 참여자의 동의는 아직 알 수 없습니다.'}[raw.permission];
 return t.map(x=>({id:x.id,title:x.id==='insight'?'실제로 해 본 방법':'지금 가능한 방법은?',paragraphs:x.id==='insight'?[symbolic+' '+approach,compare+' '+effect]:[capacity,permission],original:x,sourceType:'직접 남긴 경험과 답변'}));
}
function compose(packet,raw,annualRaw){
 const exact=integrated.compose(packet,raw),base=classical.compose(packet);
 if(!exact||!base||!CORE[base.proof.structure])return null;
 const catalog=sourceCatalog.extract(packet);if(!catalog)return null;
 const annualEdition=annualRaw===undefined?null:annual.compose(packet,annualRaw);
 if(annualRaw!==undefined&&!annualEdition)return null;
 const core=CORE[base.proof.structure], t=exact.chapters[1].topics;

 const chapters=[
  {id:'saju_core',title:core.title,conclusion:core.conclusion,topics:[
   {id:'temperament',title:'해석의 초점',paragraphs:core.narrative},
   {id:'strength',title:'가능한 조건과 살펴볼 문제',paragraphs:[core.strength,core.caution],question:core.scenario}
  ],basis:[COMMON_BASIS,core.basis,COMMON_LIMIT]},
  {id:'integrated_judgment',title:'내 경험으로 다시 살펴보기',conclusion:'사주 풀이가 던지는 질문과 직접 겪은 일은 구분해서 읽어 보세요.',topics:synthesisPresentation(t,raw,base.proof.structure),basis:['경험과 관찰 내용은 직접 작성하신 답변입니다. 사주나 MBTI가 행동의 원인이었다고 판단하지 않으며, 기록된 변화 역시 해당 방법으로 생겼다고 단정할 수 없습니다.','시간·재료와 권한·동의는 본인의 별개 답변이며 어느 쪽이 효과적일지는 확인되지 않았습니다.']}
 ];
 for(const row of catalog.topics){
  let ch=chapters.find(c=>c.id===row.chapterId);
  if(!ch){ch={id:row.chapterId,title:row.chapterId==='mbti_contradiction'?'내가 선택한 성격 유형':labels[row.chapterId],conclusion:'',topics:[],basis:[]};chapters.push(ch);}
  if(ch.topics.some(t=>t.id===row.topicId))continue;
  const presented=catalogPresentation(row);ch.topics.push(presented);ch.basis.push(presented.readerLimit);
 }
 const careerEdition=career.compose(packet);
 // Optional offline authored topics: only a whole exact-profile normal-decoder
 // proof can accompany the reader edition. Never copy a different profile.
 if(careerEdition){
  if(chapters.some(c=>c.id===careerEdition.id)||careerEdition.saleApproved||careerEdition.verifiedDelivery||careerEdition.additionalPaidTopicCount!==0)return null;
  chapters.push({id:careerEdition.id,title:careerEdition.title,conclusion:'',topics:careerEdition.topics,basis:careerEdition.topics.map(t=>t.readerLimit)});
 }
 if(annualEdition){
  const ch=chapters.find(c=>c.id===annualEdition.chapter.id);
  if(ch){const locked=ch.topics.find(t=>t.id==='change');if(!locked||locked.original.text!==annualEdition.chapter.topics.find(t=>t.id==='change').paragraphs[0])return null;
   const act=annualEdition.chapter.topics.find(t=>t.id==='action');if(!act)return null;
   ch.topics.push({...act,sourceType:'본인이 기록한 계획과 실제 계산'});
   ch.basis.push(...annualEdition.chapter.basis);
  }else return null;
 }
 chapters.sort((a,b)=>Object.keys(topics).indexOf(a.id)-Object.keys(topics).indexOf(b.id));
 const actualTopics=chapters.reduce((n,c)=>n+c.topics.length,0);
 return {kind:'v5-reader-editorial-draft',actualTopics,actualChapters:chapters.length,sourceCatalog:catalog,annualEvidence:annualEdition?.proof??null,careerEvidence:careerEdition,verifiedDelivery:false,saleApproved:false,additionalPaidTopicCount:0,independentPaidValueApproved:false,binding:exact.binding,proof:base.proof,profile:{birthDate:packet.calculationInput.birthDate,birthTime:packet.calculationInput.birthTime,mbti:/^[IE][NS][TF][JP]$/.test(packet.person.mbti)?packet.person.mbti:null},summary:base.proof.structure==='expression-mediation'?['함께 쓰는 작업 시간이 부족하다면, 반복 준비를 줄일 수 있는지 살펴보세요.','현실 점검: 새 결과물에 드는 시간과 재료도 함께 비교하세요.']:['여러 사람이 같은 기회를 쓰며 일이 겹친다면, 사용 시간과 역할을 살펴보세요.','현실 점검: 참여자의 동의와 조정 권한이 있어야 합니다.'],summarySources:['전통 해석의 조건부 비교','사용자가 직접 적은 경험과 실행 조건은 종합 판단에 따로 제시'],chapters,catalogue:catalogue(chapters),omittedChapters:Object.keys(topics).filter(k=>!chapters.some(c=>c.id===k))};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(packet,raw,annualRaw){
 const d=compose(packet,raw,annualRaw);if(!d)return null;
 const sectionAnchor=c=>'chapter-'+Object.keys(topics).indexOf(c.id);
 const nav=d.chapters.map(c=>'<li><a href="#'+sectionAnchor(c)+'">'+esc(c.title)+'</a></li>').join('');
 const status=d.catalogue.map(c=>'<li><strong>'+esc(c.label)+'</strong> <small>'+ (c.status==='editorial-candidate'?'검토 중':'미작성')+'</small><ul>'+c.topics.map(t=>'<li>'+esc(t.label)+' <small>'+(t.status==='editorial-candidate'?'검토':'미작성')+'</small></li>').join('')+'</ul></li>').join('');
 const sections=d.chapters.map((c,i)=>'<section id="'+sectionAnchor(c)+'"><small class="number">제 '+(i+1)+'장</small><h2>'+esc(c.title)+'</h2>'+(c.conclusion?'<p class="lead">'+esc(c.conclusion)+'</p>':'')+c.topics.map(t=>'<article><h3>'+esc(t.title)+'</h3>'+(t.sourceType?'<small class="source">'+esc(t.sourceType)+'</small>':'')+t.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+(t.question?'<aside><strong>내 상황에 대입해 볼 질문</strong><p>'+esc(t.question)+'</p></aside>':'')+'</article>').join('')+(c.basis.length?'<details><summary>해석 근거와 한계</summary>'+c.basis.map(b=>'<p>'+esc(b)+'</p>').join('')+'</details>':'')+'</section>').join('');
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>사주와 나의 이야기</title><style>body{margin:0;background:#f5f2eb;color:#252a30;font:17px/1.85 system-ui,sans-serif}main{max-width:680px;margin:auto;padding:16px}h1,h2,h3{line-height:1.35;word-break:keep-all}h1{font-size:29px;margin:10px 0}h2{font-size:24px;margin:9px 0 20px}h3{font-size:19px;margin:10px 0 6px}section,nav,header{padding:22px;background:white;border-radius:14px;margin:16px 0}p{margin:12px 0;overflow-wrap:anywhere}small{color:#545b5c;font-size:13px}a{color:#235e70;text-decoration:underline}ul,ol{padding-left:22px}nav ol{margin-bottom:0}nav li{margin:5px 0}nav a{display:block;min-height:32px;padding:4px 0}.lead{font-size:1.05rem;font-weight:600}article+article{border-top:1px solid #ddd;padding-top:20px;margin-top:20px}aside{background:#eef0e8;padding:14px;border-radius:8px;margin-top:18px}aside p{margin-bottom:8px}details{border-top:1px solid #ddd;padding-top:12px;margin-top:22px}summary{min-height:32px;cursor:pointer;font-weight:600;color:#235e70}.number,.source{color:#476a62}.meta{font-size:14px;color:#555}footer{font-size:14px;color:#555}@media(max-width:360px){main{padding:12px}section,nav,header{padding:18px}h1{font-size:25px}}</style></head><body><main><header><small>판매 승인 전 개발 원고 · '+d.actualChapters+'장 '+d.actualTopics+'개 검토 항목</small><h1>사주와 나의 이야기</h1><p class="meta">출생일 '+esc(d.profile.birthDate)+' · '+esc(d.profile.birthTime)+' · 입력 성격 유형 '+esc(d.profile.mbti||'미입력')+'</p><h2>한눈에 보기</h2><p class="lead">'+esc(d.summary[0])+'</p><p>'+esc(d.summary[1])+'</p></header><nav aria-label="보고서 목차"><h2>이 원고에서 읽을 수 있는 내용</h2><ol>'+nav+'</ol></nav>'+sections+'<section><details><summary>전체 목표 12장 35항목 · 작성 상태 확인</summary><p>'+d.actualTopics+'개 검토 원고와 '+(35-d.actualTopics)+'개 미작성 항목입니다. 아직 완성된 유료 보고서가 아닙니다.</p><ol>'+status+'</ol></details></section><footer>독립 유료 가치 검증과 출시 승인 전의 개발 원고입니다.</footer></main></body></html>';
}
module.exports={compose,render};
