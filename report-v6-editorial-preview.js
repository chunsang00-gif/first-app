'use strict';
// Operator-only, keyless editorial preview. No payment, provider, job,
// persistence, publication, production report, or customer entitlement.
const registry=require('./report-v6-typed-writer-task');
const {topics}=require('./report-outline');
const chapterNames={
 saju_core:'기본 기질',mbti_contradiction:'성격 유형과 사주',decision:'선택과 결정',
 money:'돈과 생활',career:'일과 직업',relationship:'사람들과의 관계',stress:'부담과 대처',
 integrated_judgment:'종합 판단',year_2027:'2027년 전체 흐름',year_2027_money:'2027년 돈',
 year_2027_career:'2027년 일',year_2027_relationship:'2027년 관계'
};
const labels={
 temperament:'기본 기질',strength:'강점과 주의점',agreement:'성격 유형과 사주',difference:'풀이의 차이',
 information:'정보를 살피는 방식',judgment:'판단하는 기준',energy:'생각을 정리하는 방식',planning:'계획과 진행',
 approach:'결정을 내리는 과정',followthrough:'결정을 이어 가는 과정',
 earning:'수입과 일의 결과',spending:'돈의 관리와 쓰임',risk:'재정의 주의점',
 workstyle:'일하는 방식',teamwork:'함께 일하는 방식',growth:'배우고 성장하는 방식',change:'변화의 의미',
 closeness:'가까워지는 방식',expression:'감정을 표현하는 방식',conflict:'갈등의 이해',coordination:'관계를 조율하는 방식',
 trigger:'부담의 원인',response:'어려움에 대처하는 방식',insight:'종합 해석',tradeoff:'선택의 득실',
 impact:'변화가 뜻하는 바',new_triad:'새로 연결되는 관계',root_contrast:'서로 다른 위치의 변화',action:'살펴볼 조건'
};
const statusNames={
 'authored-pending':'초안 작성 · 편집 검수 대기',
 'supported-unwritten':'풀이 근거 확인 · 원고 미작성',
 'normal-state-limits':'일반 생성 범위 제한',
 'normal-topic-without-two-source-thesis':'일반 후보 · 두 출처 원고 대상 아님',
 'outside-v6-domain-registry':'이번 원고 작업 범위 밖',
 'unsupported-normal-mode':'이번 원고 방식 미지원',
 'normal-chapter-not-selected':'일반 보고서에서 선택되지 않음'
};
const expectedFields=['chapter','topic','taskBinding','authored'];
const authorFields=['title','paragraphs','question','readerLimit'];
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
const exactKeys=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const within=(s,max)=>typeof s==='string'&&s.trim().length>0&&Buffer.byteLength(s,'utf8')<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s);
const noInternalRefs=s=>!/(?:natal\.|fortune\.|facts\.|person\.mbti|sourceOwned[A-Za-z]*|sourceElementRelation|sourceDecisionContrast|sourceRefs|taskBinding|proofBinding|sourceProofSha256|bodySha256|proofKind|profileBinding)/i.test(s);
function authoredShape(x){
 return exactKeys(x,authorFields)&&within(x.title,360)&&Array.isArray(x.paragraphs)&&x.paragraphs.length>=1&&x.paragraphs.length<=8&&
   x.paragraphs.every(v=>within(v,7200))&&within(x.question,2400)&&within(x.readerLimit,2400)&&
   [x.title,...x.paragraphs,x.question,x.readerLimit].every(noInternalRefs);
}
function compose(packet,authors,buyerContext){
 try{
  if(!Array.isArray(authors)||authors.length>35)return null;
  if(!authors.every(a=>exactKeys(a,expectedFields)&&within(a.chapter,80)&&within(a.topic,80)&&
    typeof a.taskBinding==='string'&&/^[a-f0-9]{64}$/.test(a.taskBinding)&&authoredShape(a.authored)))return null;
  if(Buffer.byteLength(JSON.stringify(authors),'utf8')>200000)return null;
  const built=registry.build(packet);if(!built)return null;
  const buyerComparison=buyerContext===undefined?undefined:require('./report-v6-buyer-pressure-context').build(packet,buyerContext);
  if(buyerContext!==undefined&&!buyerComparison)return null;
  const authoredByKey=new Map(),taskByKey=new Map(built.tasks.map(t=>[t.chapter+'.'+t.topic,t]));
  for(const a of authors){
   const key=a.chapter+'.'+a.topic;
   if(authoredByKey.has(key))return null;
   const task=taskByKey.get(key);
   if(!task||task.taskBinding!==a.taskBinding)return null;
   const candidate=registry.validateCandidate(packet,registry.candidateFor(task,a.authored));
   if(!candidate||candidate.editorialStatus!=='awaiting-independent-semantic-language-review'||candidate.saleApproved!==false)return null;
   authoredByKey.set(key,candidate);
  }
  const omissions=new Map(built.omitted.map(t=>[t.chapter+'.'+t.topic,t]));
  const chapters=Object.entries(topics).map(([chapter,ts])=>{
   const normalSelected=built.normalSelection.plannedIds.includes(chapter);
   const rows=Object.keys(ts).map(topic=>{
    const key=chapter+'.'+topic,candidate=authoredByKey.get(key),task=taskByKey.get(key),omission=omissions.get(key);
    const status=candidate?'authored-pending':task?'supported-unwritten':
     !normalSelected?'normal-chapter-not-selected':omission?.reason??'outside-v6-domain-registry';
    const row={chapter,topic,title:labels[topic],status,reason:statusNames[status],
      coverageClaim:false,completedNormalTopic:false};
    if(omission)row.normalMode=omission.normalMode;
    if(task)row.taskBinding=task.taskBinding;
    if(candidate){
     row.authored=structuredClone(candidate.authored);
     row.candidateBinding=candidate.candidateBinding;
     const proof=candidate.task.proof;
     row.sourceNotes=candidate.task.sourceNotes?structuredClone(candidate.task.sourceNotes):{sources:proof.sourceRoles.map(s=>({position:locations[s.position]??'출생 위치',
      meaning:roleMeaning(s.traditionalMeaning)})),relationship:directionNames[proof.relation.elementalDirection],
      priorityAssessed:false,strengthAssessed:false,observedBehavior:false,realizedOutcome:false};
     row.editorialStatus=candidate.editorialStatus;
    }
    return row;
   });
   return {chapter,title:chapterNames[chapter],normalSelected,rows};
  });
  const rows=chapters.flatMap(c=>c.rows);
  const countStatus=s=>rows.filter(r=>r.status===s).length;
  const counts={catalogChapters:chapters.length,catalogTopics:rows.length,normalSelectedChapters:chapters.filter(c=>c.normalSelected).length,
   supportedTasks:built.tasks.length,authoredChapters:chapters.filter(c=>c.rows.some(r=>r.status==='authored-pending')).length,
   authoredTopics:countStatus('authored-pending'),pendingTopics:countStatus('authored-pending'),
   supportedUnwrittenTopics:countStatus('supported-unwritten'),notAuthoredTopics:rows.length-countStatus('authored-pending'),
   statusCounts:Object.fromEntries(Object.keys(statusNames).map(s=>[s,countStatus(s)])),completedNormalTopics:0,approvedTopics:0};
  return {kind:'v6-editorial-preview',profileBinding:built.profileBinding,chapters,counts,
    editorialStatus:'awaiting-independent-semantic-language-review',saleApproved:false,verifiedDelivery:false,
    completedNormalReport:false,additionalPaidTopicCount:0,...(buyerComparison?{buyerComparison}:{})};
 }catch{return null;}
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locations={연간:'태어난 해의 겉글자',연지:'태어난 해의 안쪽 글자',월간:'태어난 달의 겉글자',월지:'태어난 달의 안쪽 글자',일간:'태어난 날의 겉글자',일지:'태어난 날의 안쪽 글자',시간:'태어난 시간의 겉글자',시지:'태어난 시간의 안쪽 글자'};
const directionNames={'same-element':'같은 성질이며 방향은 없음',resource:'첫째가 둘째를 뒷받침하는 전통 관계',output:'둘째가 첫째를 뒷받침하는 전통 관계','control-on-day':'첫째가 둘째를 제약하는 전통 관계','day-controls':'둘째가 첫째를 제약하는 전통 관계'};
const roleMeaning=s=>s.split('전통적으로 ').at(-1).replace(/을 살피는 항목$|를 살피는 항목$/,'');
function render(packet,authors,buyerContext){
 const preview=compose(packet,authors,buyerContext);if(!preview)return null;
 const {counts,chapters}=preview;
 const written=chapters.filter(c=>c.rows.some(r=>r.authored));
 const roleNote=s=>escape(s.position)+': '+escape(s.meaning);
 const renderRow=r=>{
  const status='<p class="state">'+escape(r.reason)+'</p>';
  if(!r.authored)return '<article><h3>'+escape(r.title)+'</h3>'+status+'</article>';
  return '<article class="draft"><h3>'+escape(r.authored.title)+'</h3>'+status+
   r.authored.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+
   '<h4>스스로 확인해 볼 질문</h4><p>'+escape(r.authored.question)+'</p><h4>풀이의 한계</h4><p>'+escape(r.authored.readerLimit)+'</p>'+
   '<details><summary>풀이 근거와 해석 범위</summary><ol>'+r.sourceNotes.sources.map(s=>'<li>'+roleNote(s)+'</li>').join('')+
   '</ol><p>'+escape(r.sourceNotes.relationship)+'</p><p>강약·우선순위·실제 경험과 결과는 확인하지 않았습니다.</p></details></article>';
 };
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; base-uri &apos;none&apos;; form-action &apos;none&apos;"><meta name="viewport" content="width=device-width, initial-scale=1"><title>사주 × MBTI 원고 검수용</title>'+
 '<style>*{box-sizing:border-box}body{margin:0;background:#f5f2ed;color:#292520;font:16px/1.75 system-ui,sans-serif}main{max-width:760px;margin:auto;padding:20px 14px}header,section,nav{background:#fff;border:1px solid #ded7cc;border-radius:12px;padding:16px;margin:0 0 16px}h1{font-size:1.65rem}h2{font-size:1.35rem}h3{font-size:1.1rem}h4{margin-bottom:4px}p{margin:.65rem 0;overflow-wrap:anywhere}article{padding:12px 0;border-top:1px solid #e4ded4}.state{color:#6d5141;font-size:.9rem}nav ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));padding:0;list-style:none;gap:6px}a{color:#57452d}nav a{display:block;min-height:44px;padding:4px 0}details{background:#f7f5f1;padding:10px;border-radius:6px}summary{cursor:pointer;min-height:44px;padding:4px 0}.draft{border-left:3px solid #997b50;padding-left:12px}.coverage{font-weight:600}</style></head><body><main>'+
 '<header><h1>사주 × MBTI 원고 검수용</h1><p>고객용 완성본이 아닙니다. 모든 초안은 독립 편집 검수를 기다리고 있으며 결제와 판매는 승인되지 않았습니다.</p>'+
 '<p class="coverage">검수용 초안 '+counts.authoredChapters+'장 · '+counts.authoredTopics+'항목 / 전체 구성 목표 '+counts.catalogChapters+'장 · '+counts.catalogTopics+'항목</p>'+
 '<p>작성 가능한 근거 확인 '+counts.supportedTasks+'항목 · 원고 미작성 '+counts.notAuthoredTopics+'항목 · 편집 합격 '+counts.approvedTopics+'항목</p></header>'+
 (written.length?'<nav aria-label="작성된 초안 목차"><h2>작성된 초안 목차</h2><ul>'+written.map(c=>'<li><a href="#reader-'+escape(c.chapter)+'">'+escape(c.title)+'</a></li>').join('')+'</ul></nav>':'<p>작성된 초안이 없습니다.</p>')+
 written.map(c=>'<section id="reader-'+escape(c.chapter)+'"><h2>'+escape(c.title)+'</h2>'+c.rows.filter(r=>r.authored).map(renderRow).join('')+'</section>').join('')+
 (preview.buyerComparison?'<section id="buyer-pressure-comparison"><h2>'+escape(preview.buyerComparison.title)+'</h2>'+preview.buyerComparison.sections.map(s=>'<article><h3>'+escape(s.title)+'</h3>'+s.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'</article>').join('')+'</section>':'')+
 '<details id="catalog-status"><summary>전체 구성과 작성 상태 '+counts.catalogChapters+'장 · '+counts.catalogTopics+'항목</summary>'+
 chapters.map(c=>'<section><h2>'+escape(c.title)+'</h2>'+c.rows.map(r=>'<article><h3>'+escape(r.title)+'</h3><p class="state">'+escape(r.reason)+'</p></article>').join('')+'</section>').join('')+'</details>'+
 '</main></body></html>';
}
module.exports={compose,render};
