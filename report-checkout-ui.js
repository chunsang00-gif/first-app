'use strict';
// Adaptive buyer checkout UI, disabled by default. All price/eligibility,
// ownership and payment finality come from the server, never a browser flag.
// No automatic duplicate confirmation, charge, or paid report retry.
(()=>{
const KEY='sajuAdaptiveCheckoutPendingV1';
const RECOVERY_PREFIX='SMB1';
const ORDER_ID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const OWNER_SECRET=/^[a-f0-9]{64}$/;
const SDK='https://js.tosspayments.com/v2/standard';
let loadingSDK=null,opening=false,ownerOperationEpoch=0;
const find=id=>document.getElementById(id);
const read=()=>{try{return JSON.parse(sessionStorage.getItem(KEY)||'null')}catch{return null}};
const save=v=>sessionStorage.setItem(KEY,JSON.stringify(v));
// Late owner-status/confirmation replies cannot replace a newer deliberate
// recovery selection. Also check durable browser state in case another
// synchronous workflow changed the pending order during the request.
function beginOwnerOperation(){
 const epoch=++ownerOperationEpoch;
 let expected=sessionStorage.getItem(KEY);
 const current=()=>epoch===ownerOperationEpoch&&sessionStorage.getItem(KEY)===expected;
 return {current,write(p){
  if(!current())return false;
  save(p);expected=sessionStorage.getItem(KEY);return true;
 }};
}
function clearPreviousOwnerResult(p,prior){
 if((prior&&prior.orderId!==p.orderId)||sessionStorage.getItem('reportJobAccessToken')!==p.ownerToken){
  // Stop old loading/free-view callbacks immediately as the buyer switches.
  window.LIVE_REPORT_UI?.invalidateFreeView?.();
  for(const key of ['reportJobId','reportJobAccessToken','reportCompleted','reportQualityDraft','reportPendingRequest'])
   sessionStorage.removeItem(key);
 }
}
const safeText=(node,message)=>{if(node)node.textContent=String(message)};
function validSupportEmail(email){
 return typeof email==='string'&&email.length<=254&&
  /^[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(email)&&
  !/[\r\n]/.test(email);
}
// Contact comes only from a successful, exact-order status response.
function verifiedSupport(info,orderId){
 return info?.status==='ready'&&info.orderId===orderId&&
  validSupportEmail(info.supportEmail)?info.supportEmail:null;
}
function supportNotice(email){
 if(!validSupportEmail(email))return null;
 const p=document.createElement('p');p.className='meta';
 p.textContent='고객 문의 이메일: '+email+' (주문 번호만 알려 주세요. 복구 코드는 보내지 마세요.)';
 return p;
}

// A buyer must see the same chapters the server later reserves. Counts
// alone are not a binding description of a chart-scoped paid product.
const CHAPTER_LABELS=Object.freeze({
 saju_core:'사주 기본 풀이',mbti_contradiction:'사주와 MBTI 비교',
 decision:'선택과 결정',money:'금전',career:'직업과 일',
 relationship:'인간관계',stress:'압박과 대처',
 integrated_judgment:'종합 풀이',year_2027:'2027년 기본 해석',
 year_2027_money:'2027년 금전',year_2027_career:'2027년 직업',
 year_2027_relationship:'2027년 관계'
});
const CANONICAL_IDS=Object.freeze(Object.keys(CHAPTER_LABELS));
function displayedChapterIds(proposal){
 const main=proposal?.mainChapterIds,extra=proposal?.conditional2027ChapterIds;
 if(!Array.isArray(main)||!Array.isArray(extra)||
    !Number.isInteger(proposal.plannedChapterCount)||
    !Number.isInteger(proposal.topicCandidateUpperBound)||
    proposal.freeBaselineTopicCount!==1||
    !Number.isInteger(proposal.additionalTopicCandidateUpperBound)||
    proposal.additionalTopicCandidateUpperBound+proposal.freeBaselineTopicCount!==proposal.topicCandidateUpperBound||
    main.length!==proposal.mainChapterCount||
    extra.length!==proposal.conditionalChapterCount)return null;
 const ids=[...main,...extra];
 if(ids.length!==proposal.plannedChapterCount||
    ids.length<3||!main.includes('saju_core')||
    !main.includes('year_2027')||
    new Set(ids).size!==ids.length||
    main.some(id=>!Object.hasOwn(CHAPTER_LABELS,id)||id.startsWith('year_2027_'))||
    extra.some(id=>!Object.hasOwn(CHAPTER_LABELS,id)||!id.startsWith('year_2027_'))||
    JSON.stringify(ids)!==JSON.stringify(CANONICAL_IDS.filter(id=>ids.includes(id))))
  return null;
 return ids;
}

const cleanupUrl=()=>{
 const u=new URL(window.location.href);
 for(const p of ['checkout','paymentKey','orderId','amount','paymentType','code','message'])
  u.searchParams.delete(p);
 window.history.replaceState(null,'',u.pathname+u.search+u.hash);
};
async function json(path,body){
 const r=await fetch(path,{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify(body),cache:'no-store'
 });
 const out=await r.json().catch(()=>null);
 return {ok:r.ok,status:r.status,data:out};
}
async function sdk(){
 if(window.TossPayments)return window.TossPayments;
 if(loadingSDK)return loadingSDK;
 loadingSDK=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=SDK;script.async=true;
  script.onload=()=>window.TossPayments?resolve(window.TossPayments):
   reject(Error('결제 SDK를 확인하지 못했습니다.'));
  script.onerror=()=>reject(Error('결제창을 불러오지 못했습니다.'));
  document.head.appendChild(script);
 });
 return loadingSDK;
}
async function config(){
 const r=await fetch('/api/checkout/config',{cache:'no-store'});
 const x=await r.json().catch(()=>null);
 if(!r.ok||x?.enabled!==true||x?.productMode!=='adaptive-v1'||
    !/^(test|live)_gck_[A-Za-z0-9_-]{8,}$/.test(x?.clientKey||'')||
    !Number.isSafeInteger(x?.amount)||x.amount<=0||
    x.currency!=='KRW'||x.scopeMustMatchOrder!==true||
    x.fixed12x35Promised!==false||!validSupportEmail(x.supportEmail))return null;
 return x;
}
// Recover an existing OWNER-BOUND order from server state, never from a URL.
// Browser storage loss must not require a second payment or AI generation.
function restoreOwnerJob(p,info){
 if(info?.state!=='delivery-bound'||!p?.confirmed||
    !/^[a-f0-9]{64}$/.test(p.ownerToken||'')||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(info.jobId||''))
  return false;
 const id=info.jobId;
 if(sessionStorage.getItem('reportJobId')!==id||
    sessionStorage.getItem('reportJobAccessToken')!==p.ownerToken){
  sessionStorage.removeItem('reportCompleted');
  sessionStorage.removeItem('reportQualityDraft');
 }
 sessionStorage.setItem('reportJobAccessToken',p.ownerToken);
 sessionStorage.setItem('reportJobId',id);
 return true;
}
// A recovery code is the same bearer credential as the order owner token.
// It is shown ONLY in the buyer's browser. Never put it in a URL, report,
// server log, telemetry or a public share action.
function recoveryCode(p){
 if(!ORDER_ID.test(p?.orderId||'')||!OWNER_SECRET.test(p?.ownerToken||''))
  throw Error('ORDER_RECOVERY_SOURCE_INVALID');
 return RECOVERY_PREFIX+':'+p.orderId+':'+p.ownerToken;
}
function recoveryDetails(p){
 const box=document.createElement('details');
 const heading=document.createElement('summary');
 heading.textContent='기존 보고서 복구 코드 확인';
 const warning=document.createElement('p');
 warning.textContent='이 코드는 주문과 보고서를 조회하는 비밀 정보입니다. 본인만 안전하게 보관하고 다른 사람에게 보내지 마세요.';
 const value=document.createElement('textarea');
 value.readOnly=true;value.rows=3;value.value=recoveryCode(p);
 const copy=document.createElement('button');copy.type='button';
 copy.className='btn ghost';copy.textContent='복구 코드 복사';
 const feedback=document.createElement('p');feedback.className='meta';
 feedback.setAttribute('aria-live','polite');
 copy.addEventListener('click',async()=>{
  if(copy.disabled)return;
  copy.disabled=true;
  try{
   if(!navigator.clipboard?.writeText)throw Error('COPY_UNAVAILABLE');
   await navigator.clipboard.writeText(value.value);
   safeText(feedback,'복구 코드를 복사했습니다. 본인만 안전하게 보관하세요.');
  }catch{
   safeText(feedback,'자동 복사를 사용할 수 없습니다. 위 코드를 직접 선택해 복사하세요.');
  }finally{copy.disabled=false}
 });
 box.append(heading,warning,value,copy,feedback);
 return box;
}
function parseRecoveryCode(code){
 const parts=String(code||'').trim().split(':');
 if(parts.length!==3||parts[0]!==RECOVERY_PREFIX||
    !ORDER_ID.test(parts[1])||!OWNER_SECRET.test(parts[2]))
  return null;
 return {orderId:parts[1],ownerToken:parts[2]};
}
async function recoverWithCode(code){
 const secret=parseRecoveryCode(code);
 if(!secret)return {ok:false,reason:'invalid-code'};
 const prior=read(),operation=beginOwnerOperation();
 // A successful owner-only server lookup is required BEFORE persisting any
 // session entitlement. No payment confirm, new order, or report generate.
 const response=await status(secret).catch(()=>null);
 if(!operation.current())return {ok:false,reason:'superseded'};
 if(!response?.ok||response.data?.status!=='ready'||
    response.data.orderId!==secret.orderId)
  return {ok:false,reason:'verification-failed'};
 const info=response.data;
 const email=verifiedSupport(info,secret.orderId);
 // Return only the non-secret order number and validated public contact.
 // No token, new entitlement or original input leaves this path.
 const contact={orderId:secret.orderId,...(email?{supportEmail:email}:{})};
 if(info.state!=='delivery-bound'){
  return {ok:false,reason:info.state==='refunded'?'refunded':
    'no-existing-report',...contact};
 }
 if(!ORDER_ID.test(info.jobId||''))
  return {ok:false,reason:'missing-server-job',...contact};
 const p={...secret,amount:info.amount,
  // Original birth input deliberately does not travel in the recovery code.
  analysisInput:null,confirmed:true,confirmAttempted:true,
  generationStarted:true};
 if(!operation.write(p))return {ok:false,reason:'superseded'};
 // Stop old in-flight report polling/cache from rendering another purchase
 // when the newly recovered order is terminal rather than report-ready.
 clearPreviousOwnerResult(p,prior);
 showOrderState(p,response);
 return {ok:true,state:info.state};
}
function renderRecoveryEntry(){
 const home=document.querySelector?.('.screen[data-step="1"]');
 if(!home||document.getElementById('reportOrderRecovery'))return;
 const panel=document.createElement('section');
 panel.className='section';panel.id='reportOrderRecovery';
 const button=document.createElement('button');button.type='button';
 button.className='btn ghost';button.textContent='기존 유료 보고서 복구';
 const form=document.createElement('div');form.hidden=true;
 const instruction=document.createElement('p');
 instruction.textContent='결제 과정에서 보관한 복구 코드를 입력하세요. 이 코드는 보고서 조회 권한이 있으므로 다른 사람에게 알려주지 마세요.';
 const secret=document.createElement('input');secret.type='password';
 secret.autocomplete='off';secret.placeholder='복구 코드 입력';
 const findOrder=document.createElement('button');findOrder.type='button';
 findOrder.className='btn primary';findOrder.textContent='기존 주문 조회';
 const notice=document.createElement('p');notice.className='meta';
 notice.setAttribute('aria-live','polite');
 findOrder.addEventListener('click',async()=>{
  if(findOrder.disabled)return;
  findOrder.disabled=true;
  try{
   const result=await recoverWithCode(secret.value);
   if(result.reason==='superseded')return;
   secret.value='';
   if(result.ok){form.hidden=true;return}
   const message=result.reason==='refunded'?
    '해당 주문은 환불 처리됐습니다. 새 보고서를 생성할 수 없습니다.':
    result.reason==='no-existing-report'||result.reason==='missing-server-job'?
    '주문은 확인했지만 연결된 보고서 작업을 찾지 못했습니다. 다시 결제하지 말고 운영자에게 문의해 주세요.':
    '주문 조회에 실패했습니다. 복구 코드가 정확한지 확인하고, 반복 결제하지 마세요.';
   const order=ORDER_ID.test(result.orderId||'')?' 주문 번호: '+result.orderId+'.':'';
   const contact=order&&validSupportEmail(result.supportEmail)?
    ' 고객 문의 이메일: '+result.supportEmail+' (주문 번호만 알려 주세요. 복구 코드는 보내지 마세요.)':'';
   safeText(notice,message+order+contact);
  }finally{findOrder.disabled=false}
 });
 button.addEventListener('click',()=>{form.hidden=!form.hidden});
 form.append(instruction,secret,findOrder,notice);
 panel.append(button,form);
 home.append(panel);
}
function showPaidState(p,info){
 if(!p||!p.confirmed||!p.orderId||!p.ownerToken||
   (!p.analysisInput&&info?.state!=='delivery-bound'))return;
 window.LIVE_REPORT_UI?.openResult?.();
 const body=find('reportBody');if(!body)return;
 body.replaceChildren();
 const section=document.createElement('section');section.className='section';
 const title=document.createElement('h2');title.textContent='결제가 확인됐습니다';
 const text=document.createElement('p');
 text.textContent='주문에 연결된 출생정보로 보고서를 한 번만 작성할 수 있습니다. 작성이 실패하거나 중단되면 자동으로 재결제·재생성하지 않으며 주문 상태를 확인해야 합니다.';
 const status=document.createElement('p');status.className='meta';
 status.textContent='주문 번호: '+p.orderId+
  ' · 결제 금액: '+Number(p.amount).toLocaleString('ko-KR')+'원';
 section.append(title,text,status,recoveryDetails(p));
 if(info?.state==='delivery-bound'){
  if(restoreOwnerJob(p,info)){
   const report=document.createElement('p');
   report.textContent='이미 연결된 보고서가 있습니다. 중복 생성하지 않고 기존 작업을 조회합니다.';
   section.append(report);
   const resume=document.createElement('button');
   resume.className='btn primary';resume.textContent='기존 보고서 조회';
   resume.addEventListener('click',()=>window.LIVE_REPORT_UI?.resume?.());
   section.append(resume);
  }else{
   const notice=document.createElement('p');
   notice.textContent='결제된 주문의 기존 작업 번호를 확인하지 못했습니다. 재결제하거나 재생성하지 말고 주문 번호로 운영자에게 문의해 주세요.';
   section.append(notice);
   const support=supportNotice(verifiedSupport(info,p.orderId));if(support)section.append(support);
  }
 }else if(p.generationStarted){
  const notice=document.createElement('p');
  notice.textContent='보고서 생성 요청의 완료 여부가 불확실합니다. 중복 생성하지 말고 주문 번호로 운영자에게 확인해 주세요.';
  section.append(notice);
  const support=supportNotice(verifiedSupport(info,p.orderId));if(support)section.append(support);
 }else{
  const button=document.createElement('button');
  button.className='btn primary';button.textContent='내 유료 보고서 작성 시작';
  button.addEventListener('click',async()=>{
   if(button.disabled)return;
   button.disabled=true;p.generationStarted=true;save(p);
   try{
    await window.LIVE_REPORT_UI.generatePurchased(p.analysisInput,
      {orderId:p.orderId,ownerToken:p.ownerToken});
   }catch{
    safeText(text,'보고서 생성 결과를 확인하지 못했습니다. 결제를 반복하지 말고 주문 상태를 확인해 주세요.');
   }
  });
  section.append(button);
 }
 body.append(section);
}
function showIssue(message,p,email){
 window.LIVE_REPORT_UI?.openResult?.();
 const body=find('reportBody');if(!body)return;
 body.replaceChildren();
 const section=document.createElement('section');section.className='section analysis-error';
 const title=document.createElement('h2');title.textContent='결제 상태 확인이 필요합니다';
 const paragraph=document.createElement('p');paragraph.textContent=message;
 section.append(title,paragraph);
 if(p?.orderId){
  const order=document.createElement('p');order.className='meta';
  order.textContent='주문 번호: '+p.orderId;
  section.append(order);
 }
 const support=supportNotice(email);if(support)section.append(support);
 body.append(section);
}
async function status(p){
 return json('/api/checkout/status',{orderId:p.orderId,ownerToken:p.ownerToken});
}
function showOrderState(p,response){
 const verified=response?.ok&&response.data?.status==='ready'&&response.data.orderId===p?.orderId;
 const state=verified?response.data.state:null;
 const delivery=verified?response.data.deliveryStatus:null;
 const email=verified?verifiedSupport(response.data,p?.orderId):null;
 if(state==='delivery-bound'&&
    ['failed','rejected','interrupted','missing','review-required'].includes(delivery)){
  if(!p.confirmed){p.confirmed=true;save(p)}
  // Never imply an automatic refund or offer a fresh charge/retry.
  const explanation=delivery==='rejected'?
   '보고서가 품질 검증을 통과하지 못했습니다.':
   delivery==='interrupted'?
   '보고서 작성이 중단되어 완료 여부를 다시 확인해야 합니다.':
   delivery==='missing'?
   '주문에 연결된 보고서 기록을 확인할 수 없습니다.':
   delivery==='review-required'?
   '보고서의 완료 검증이 확인되지 않았습니다.':
   '보고서 작성에 실패했습니다.';
  showIssue(explanation+
   ' 결제는 자동 환불된 상태가 아닙니다. 다시 결제하거나 자동 재생성하지 마세요. 주문 번호를 보관하고 운영자에게 확인 및 환불 처리를 요청해 주세요.',p,email);
 }else if(state==='verified-paid'||state==='delivery-bound'){
  if(!p.confirmed){p.confirmed=true;save(p)}
  showPaidState(p,response.data);
 }else if(state==='refunded'){
  showIssue('해당 주문은 환불 처리되었습니다. 이 결제로 보고서를 새로 생성할 수 없습니다.',p,email);
 }else if(state==='confirmation-uncertain'){
  showIssue('결제 승인 결과가 아직 확인되지 않았습니다. 자동 재승인이나 재결제를 진행하지 말고 주문 번호로 상태를 확인해 주세요.',p,email);
 }else if(state==='awaiting-provider-confirmation'){
  showIssue('이 주문에 대한 결제 승인이 아직 요청되지 않았습니다. 중복 결제에 주의해 주세요.',p,email);
 }else{
  showIssue('주문 상태를 확인할 수 없습니다. 새로운 결제를 진행하지 말고 주문 번호로 문의해 주세요.',p,email);
 }
}
async function restore(){
 const u=new URL(window.location.href),result=u.searchParams.get('checkout');
 const key=u.searchParams.get('paymentKey');
 const amount=u.searchParams.get('amount');
 const returnedOrder=u.searchParams.get('orderId');
 const errorCode=u.searchParams.get('code');
 if(result)cleanupUrl();
 const p=read(),operation=beginOwnerOperation();
 if(result==='failed'){
  if(p&&!p.confirmed&&!p.confirmAttempted)sessionStorage.removeItem(KEY);
  showIssue('결제 인증이 취소되거나 실패했습니다 ('+
   String(errorCode||'사용자 취소').slice(0,80)+'). 결제 승인은 요청하지 않았습니다.',p);
  return true;
 }
 if(result==='success'){
  if(!p||p.orderId!==returnedOrder||
     !Number.isSafeInteger(Number(amount))||Number(amount)!==p.amount||
     !key||key.length>200){
   showIssue('이 브라우저에 보관된 주문과 결제 인증 정보가 다릅니다. 결제를 다시 시도하지 말고 주문을 확인해 주세요.',p);
   return true;
  }
  if(p.confirmed||p.confirmAttempted){
   // Query only: a previous unknown outcome must NEVER repeat confirmation.
   const response=await status(p).catch(()=>null);
   if(operation.current())showOrderState(p,response);
   return true;
  }
  // Save BEFORE the network request; after an unknown response never
  // send a second confirmation, even after browser refresh.
  p.confirmAttempted=true;if(!operation.write(p))return true;
  const result=await json('/api/checkout/confirm',{
   orderId:p.orderId,ownerToken:p.ownerToken,paymentKey:key,amount:p.amount
  }).catch(()=>null);
  if(!operation.current())return true;
  if(result?.ok&&result.data?.status==='verified-paid'){
   p.confirmed=true;if(operation.write(p))showPaidState(p);
  }else{
   // A lost confirmation response may still be a successful payment.
   // Query the stored result without a second provider confirmation.
   const response=await status(p).catch(()=>null);
   if(operation.current())showOrderState(p,response);
  }
  return true;
 }
 if(p?.orderId){
  // Refresh or network loss must not silently hide an unresolved order.
  const response=await status(p).catch(()=>null);
  if(operation.current())showOrderState(p,response);
  return true;
 }
 return false;
}
async function mount({container,analysisInput,proposal,isCurrent,valueDisclosure,allowedTopicIds}={}){
 if(!container||!analysisInput?.calculationInput||
    proposal?.status!=='draft-not-for-sale')return;
 const state=read();
 if(state?.confirmed||state?.confirmAttempted||state?.orderId)return;
 const displayedIds=displayedChapterIds(proposal);
 if(!displayedIds)return;
 const cfg=await config().catch(()=>null);
 if(!cfg||!container.isConnected||
    (typeof isCurrent==='function'&&!isCurrent()))return;
 const notice=find('coverageSalesNotice');
 if(notice)notice.textContent='이 출생정보로 작성 가능한 후보 구성입니다. 기본 풀이 초안과 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다. 실제 완성 문단 수는 아닙니다.';
 const panel=document.createElement('section');panel.className='section report-checkout';
 panel.id='reportCheckoutSection';
 const heading=document.createElement('h2');
 heading.textContent='맞춤형 유료 보고서 결제';
 const description=document.createElement('p');
 description.textContent=proposal.plannedChapterCount+'개 장 · 작성 후보 최대 '+
  proposal.topicCandidateUpperBound+'개 항목입니다. '+
  (window.REPORT_READER_EXPORT?.valueDisclosureText?.(valueDisclosure,'candidate',
   proposal.topicCandidateUpperBound,allowedTopicIds)||'기본 풀이 초안과 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.')+
  ' 실제 새 유료 풀이의 완성이나 검수 승인을 의미하지 않으며 12장·35항목 고정 제공 상품이 아닙니다.';
 const chapterTitle=document.createElement('p');
 chapterTitle.textContent='결제 전에 확인할 실제 작성 후보 장 목록';
 const chapterList=document.createElement('ul');
 for(const id of displayedIds){
  const item=document.createElement('li');
  item.textContent=CHAPTER_LABELS[id]+
   (id.startsWith('year_2027_')?' (별도 근거가 있을 때만)':'');
  chapterList.append(item);
 }
 const price=document.createElement('p');price.className='meta';
 price.textContent='결제 금액: '+cfg.amount.toLocaleString('ko-KR')+
  '원 · 실제 생성 후 보고서가 기대에 미달하면 별도 검토가 필요합니다.';
 const ack=document.createElement('label');ack.className='meta';
 const checked=document.createElement('input');
 checked.type='checkbox';checked.id='adaptiveScopeAcknowledged';
 ack.append(checked,document.createTextNode(
  ' 실제 보고서 장 수와 항목 수는 출생정보 및 근거에 따라 달라지고, 결제 후 작성 실패 시 자동 재결제·재생성이 없음을 확인했습니다.'));
 const start=document.createElement('button');start.className='btn primary';
 start.textContent='결제수단 확인하기';
 const message=document.createElement('p');message.className='meta';
 message.setAttribute('aria-live','polite');
 panel.append(heading,description,chapterTitle,chapterList,price,supportNotice(cfg.supportEmail),ack,start,message);
 container.append(panel);
 start.addEventListener('click',async()=>{
  if(opening)return;
  if(!checked.checked){
   safeText(message,'맞춤형 제공 범위와 생성 실패 시 처리 방식을 확인해 주세요.');
   return;
  }
  opening=true;start.disabled=true;
  try{
   const order=await json('/api/checkout/start',{analysisInput});
   const data=order.data;
   // A source-correct natal chart can still have a buyer question our
   // first-chapter reader gate cannot interpret without inventing content.
   // This is a PRE-ORDER refusal, not a payment failure or price mismatch.
   if(!order.ok&&data?.code==='FIRST_CHAPTER_VALUE_NOT_READY')
    throw Error(typeof data.message==='string'&&data.message.length<250?
     data.message:'유료 첫 장의 독립적인 해석을 검증할 수 없어 주문을 만들지 않았습니다.');
   if(!order.ok||data?.status!=='pending'||!data.orderId||
      !/^[a-f0-9]{64}$/.test(data.ownerToken||'')||
      data.amount!==cfg.amount||data.currency!=='KRW'||
      data.scope?.productMode!=='adaptive-v1'||
      data.scope?.plannedChapters!==proposal.plannedChapterCount||
      data.scope?.candidateTopicUpperBound!==proposal.topicCandidateUpperBound||
      data.scope?.freeBaselineTopicCount!==proposal.freeBaselineTopicCount||
      data.scope?.additionalTopicCandidateUpperBound!==proposal.additionalTopicCandidateUpperBound||
       data.scope?.countsAreUpperBounds!==true||
       data.scope?.fixed12ChaptersPromised!==false||
       data.scope?.fixed35TopicsPromised!==false||
       JSON.stringify(data.scope?.plannedChapterIds)!==JSON.stringify(displayedIds))
    throw Error('서버가 확인한 상품 범위 또는 가격과 화면의 정보가 일치하지 않습니다.');
   const pending={orderId:data.orderId,ownerToken:data.ownerToken,
    amount:data.amount,analysisInput,confirmed:false,
    confirmAttempted:false,generationStarted:false};
   save(pending);
   // Show a user-controlled backup BEFORE invoking any payment provider.
   // This contains the secret owner token: no analytics or sharing.
   panel.append(recoveryDetails(pending));
   const toss=(await sdk())(cfg.clientKey);
   const widgets=toss.widgets({customerKey:'ANONYMOUS'});
   await widgets.setAmount({currency:'KRW',value:data.amount});
   start.hidden=true;
   const methods=document.createElement('div');methods.id='reportPaymentMethods';
   const agreements=document.createElement('div');agreements.id='reportPaymentAgreements';
   const pay=document.createElement('button');pay.className='btn primary';
   pay.textContent=data.amount.toLocaleString('ko-KR')+'원 결제하기';
   panel.append(methods,agreements,pay);
   await widgets.renderPaymentMethods({selector:'#reportPaymentMethods',variantKey:'DEFAULT'});
   await widgets.renderAgreement({selector:'#reportPaymentAgreements',variantKey:'DEFAULT'});
   pay.addEventListener('click',async()=>{
    if(pay.disabled)return;pay.disabled=true;
    try{
     await widgets.requestPayment({
      orderId:data.orderId,orderName:'사주 × MBTI 맞춤형 심화 보고서',
      successUrl:window.location.origin+'/?checkout=success',
      failUrl:window.location.origin+'/?checkout=failed'
     });
    }catch{
     pay.disabled=false;
     safeText(message,'결제 요청에 문제가 있었습니다. 결제 승인 여부를 확인하세요.');
    }
   });
   safeText(message,'결제 인증 후 서버가 금액과 주문 소유권을 다시 확인합니다.');
  }catch(e){
   safeText(message,e?.message||'결제 준비를 완료하지 못했습니다.');
   // A reserved order is never silently retried with a different scope.
  }finally{opening=false}
 });
}
window.REPORT_CHECKOUT_UI={mount,restore,recoverWithCode};
if(typeof document.addEventListener==='function')
 document.addEventListener('DOMContentLoaded',renderRecoveryEntry);
})();
