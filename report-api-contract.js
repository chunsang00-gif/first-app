/* Server/client report generation contract v1.2 */
const REPORT_API=(()=>{
let timing=null,timingReceivedAt=0,paidStartEpoch=0;
function acceptTiming(value){if(!value||typeof value!=='object')return;timing=value;timingReceivedAt=Date.now();}
function timingText(){if(!timing||!Number.isFinite(timing.averageSeconds)||timing.sampleCount<1)return '평균 소요시간: 아직 완료된 분석 기록이 없습니다. 상세 분석에는 여러 분이 걸릴 수 있습니다.';const seconds=Math.max(1,Math.round(timing.averageSeconds));const minutes=Math.floor(seconds/60),rest=seconds%60;const duration=minutes?minutes+'분'+(rest?' '+rest+'초':''):seconds+'초';return '최근 분석 평균 약 '+duration+' · '+timing.sampleCount+'건 기준 (현재 서버 가동 이후, 최근 24시간). 대기 시간이 포함된 평균이며 실제 완료 시간은 달라질 수 있습니다.';}
function elapsedSeconds(fallback=0){return timing?Math.max(0,Number(timing.elapsedSeconds)||0)+Math.floor((Date.now()-timingReceivedAt)/1000):fallback;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function supportFields(email,orderId){
 return typeof email==='string'&&email.length<=254&&
  /^[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(email)&&
  !/[\r\n]/.test(email)&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(orderId||'')?
  {supportEmail:email,orderId}:{};
}
async function errorDetail(res){try{const x=await res.json();return x?.qa?.errors?.join(' / ')||x?.errors?.join(' / ')||x?.message||x?.error||x?.status||''}catch{return ''}}
// A completed result is never regenerated or cached as ready after a
// failed delivery-scope check. The original owner-only response is kept
// as a local diagnostic; storage failure keeps the original job retrievable.
function completedResult(value,jobId=null){
 const report=value?.report;
 const qa=window.REPORT_VALIDATOR?.validate?window.REPORT_VALIDATOR.validate(report):
  {pass:false,structuralPass:false,errors:['보고서 검사기를 불러오지 못했습니다.']};
 const required=value?.deliveryContractRequired===true||
  report?.meta?.versions?.deliveryContract!==undefined||report?.meta?.deliveryContract!==undefined;
 const qualified=qa.scopeVerification==='verified-delivery-contract';
 if((required&&(!qa.pass||!qualified))||qa.structuralPass===false){
  const rejected={status:'rejected',code:'CLIENT_REPORT_SCOPE_INVALID',report,
   qa:{...qa,pass:false,errors:qa.errors?.length?qa.errors:['검증된 보고서 제공 범위가 누락됐습니다.']},
   message:'저장된 보고서의 제공 범위를 확인하지 못했습니다. 자동 재생성하지 않습니다.'};
  try{
   sessionStorage.setItem('reportQualityDraft',JSON.stringify(rejected));
   sessionStorage.removeItem('reportCompleted');
   if(jobId)sessionStorage.removeItem('reportJobId');
  }catch{}
  return rejected;
 }
 if(!qa.pass)console.warn('[Client report quality warning]',qa.errors);
 const completed={status:'ready',report,...(required?{deliveryContractRequired:true}:{})};
 try{
  sessionStorage.setItem('reportCompleted',JSON.stringify(completed));
  if(jobId)sessionStorage.removeItem('reportJobId');
 }catch{}
 return {...completed,qa};
}
async function poll(jobId){
 const token=sessionStorage.getItem('reportJobAccessToken');
 const checkoutKey='sajuAdaptiveCheckoutPendingV1',checkoutSnapshot=sessionStorage.getItem(checkoutKey);
 if(!/^[a-f0-9]{64}$/.test(token||''))
  return {status:'error',errors:['이전 보고서의 접근 확인 정보가 없어 결과를 조회할 수 없습니다.']};
 const current=()=>sessionStorage.getItem('reportJobId')===jobId&&sessionStorage.getItem('reportJobAccessToken')===token;
 const superseded=()=>({status:'superseded'});
 // Only a previously established, unchanged owner job can be retried.
 // Never let stale results for an old owner change the active job or cache.
 const interrupted=()=>current()?{status:'error',errors:['기존 보고서 조회 중 연결이 끊겼습니다.'],
  canRetryExisting:true}:superseded();
 const deadline=Date.now()+1800000;while(Date.now()<deadline){
  await wait(2000);if(!current())return superseded();
  let s;
  try{s=await fetch(`/api/report-status?id=${encodeURIComponent(jobId)}`,{cache:'no-store',headers:{'x-report-access-token':token}})}
  catch{return interrupted()}
  if(!current())return superseded();
  if(s.status===404){
   // Report 404 alone proves neither payment nor ownership. A prior
   // confirmed local checkout is only a hint; use the read-only owner
   // status route and require exact order/job binding before claiming it.
   const sameCheckout=()=>current()&&sessionStorage.getItem(checkoutKey)===checkoutSnapshot;
   if(!sameCheckout())return superseded();
   let p=null;try{p=JSON.parse(checkoutSnapshot||'null')}catch{}
   if(p?.confirmed===true&&p.ownerToken===token&&
      /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(p.orderId||'')&&
      /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(jobId)){
    let lookup,info;
    try{
     lookup=await fetch('/api/checkout/status',{method:'POST',cache:'no-store',
      headers:{'content-type':'application/json'},body:JSON.stringify({orderId:p.orderId,ownerToken:token})});
     if(!sameCheckout())return superseded();
     if(lookup.ok)info=await lookup.json();
    }catch{return sameCheckout()?interrupted():superseded()}
    if(!sameCheckout())return superseded();
    if(lookup.ok&&info?.status==='ready'&&info.orderId===p.orderId&&info.jobId===jobId&&
       info.state==='delivery-bound'&&info.deliveryStatus==='missing'&&
       info.humanSupportRequired===true&&info.automaticRetryAllowed===false&&info.refundCompleted===false){
     sessionStorage.removeItem('reportQualityDraft');sessionStorage.removeItem('reportCompleted');
     return {status:'paid-missing',jobId,orderId:p.orderId,canRetryExisting:true,...supportFields(info.supportEmail,p.orderId)};
    }
    if(lookup.status===429||lookup.status>=500)return interrupted();
   }
   sessionStorage.removeItem('reportJobId');sessionStorage.removeItem('reportJobAccessToken');
   return {status:'missing'};
  }
  if(!s.ok){
   if(s.status===422){
    const rejected=await s.clone().json().catch(()=>null);
    if(!current())return superseded();
    if(['PAID_REPORT_QUALITY_UNAVAILABLE','PAID_REPORT_STORED_UNAVAILABLE','PAID_REPORT_GENERATION_UNAVAILABLE'].includes(rejected?.code)){
     // A terminal unavailable report in a verified paid job is not a transient
     // network failure, not a local review draft, and not permission to start over.
     // Keep only the current owner job for explicit status lookup.
     if(rejected.status!=='unavailable'||rejected.jobId!==jobId||rejected.canRetryExisting!==true)
      return {status:'error',errors:['기존 보고서의 응답 정보를 확인할 수 없습니다.']};
     sessionStorage.removeItem('reportQualityDraft');sessionStorage.removeItem('reportCompleted');
     return {status:'unavailable',code:rejected.code,jobId,canRetryExisting:true,...supportFields(rejected.supportEmail,rejected.orderId)};
    }
    if(rejected?.code==='REPORT_QUALITY_REJECTED'&&rejected.report){
     try{sessionStorage.setItem('reportQualityDraft',JSON.stringify(rejected))}catch{}
     sessionStorage.removeItem('reportJobId');return rejected;
    }
   }
   const detail=await errorDetail(s);
   if(!current())return superseded();
   if(s.status===422)sessionStorage.removeItem('reportJobId');
   return {status:'error',errors:[detail||`report status ${s.status}`],...((s.status===429||s.status>=500)?{canRetryExisting:true}:{})};
  }
  let x;
  try{x=await s.json()}catch(e){
   if(!current())return superseded();
   // A body stream can disconnect even after successful HTTP headers.
   if(e?.name==='TypeError'||e?.name==='AbortError')return interrupted();
   throw e; // malformed JSON or an unexpected client failure is not transient
  }
  if(!current())return superseded();
  acceptTiming(x.timing);
  if(x.status==='processing'){window.REPORT_API.progress=x.progress;continue;}
  if(x.status==='ready')return completedResult(x,jobId);
  sessionStorage.removeItem('reportJobId');return {status:'error',errors:[x.message||'report generation failed']};
 }
 return current()?{status:'error',errors:['분석이 아직 진행 중입니다. 잠시 후 기존 작업의 완료 여부를 다시 조회해 주세요.'],canRetryExisting:true}:superseded();
}
async function resume(){
 timing=null;
 const raw=sessionStorage.getItem('reportCompleted'),id=sessionStorage.getItem('reportJobId');
 // An established owner job is authoritative. Old diagnostic/cache data
 // cannot preempt its status lookup. Completed/review archives without any
 // active job remain available exactly as before.
 if(id)return poll(id);
 if(raw){
  let value;
  try{value=JSON.parse(raw)}catch{}
  if(value?.status==='ready')return completedResult(value);
  // Keep corrupt raw cache instead of removing the owner's only local copy.
  return {status:'rejected',code:'CLIENT_REPORT_CACHE_INVALID',report:null,rawCache:raw,
   qa:{pass:false,errors:['저장된 보고서 형식이 올바르지 않습니다. 원본을 보관하고 다시 생성하지 않습니다.']}};
 }
 try{const saved=sessionStorage.getItem('reportQualityDraft');if(saved){const v=JSON.parse(saved);if(v?.status==='rejected')return v}}catch{}
 return null;
}
async function generate({endpoint='/api/report',analysisInput,purchase=null}){
 if(!analysisInput||analysisInput.status!=='ready')return {status:'blocked',errors:['analysis input is not ready']};
 const superseded=()=>({status:'superseded'});
 const checkoutKey='sajuAdaptiveCheckoutPendingV1',requestKey='reportPendingRequest';
 let current=()=>true;
 // Paid entry belongs to one selected order and one exact request. The
 // explicit local/mock legacy path without a checkout snapshot is preserved.
 if(purchase){
  const checkout=sessionStorage.getItem(checkoutKey);
  if(checkout!==null){
   let selected;try{selected=JSON.parse(checkout)}catch{return superseded()}
   if(selected?.orderId!==purchase.orderId||selected.ownerToken!==purchase.ownerToken)return superseded();
  }
  const epoch=++paidStartEpoch,priorJob=sessionStorage.getItem('reportJobId'),priorToken=sessionStorage.getItem('reportJobAccessToken');
  current=()=>epoch===paidStartEpoch&&sessionStorage.getItem(checkoutKey)===checkout&&
   sessionStorage.getItem('reportJobId')===priorJob&&sessionStorage.getItem('reportJobAccessToken')===priorToken;
 }
 timing=null;
 try{
  sessionStorage.removeItem('reportQualityDraft');sessionStorage.removeItem('reportCompleted');
  const inputKey=JSON.stringify(analysisInput.calculationInput||analysisInput),orderId=purchase?.orderId||null;
  let requestId;
  try{
   const saved=JSON.parse(sessionStorage.getItem(requestKey)||'null');
   requestId=saved?.inputKey===inputKey&&(saved.orderId||null)===orderId?saved.requestId:null;
  }catch{}
  if(!requestId){
   requestId=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
   try{sessionStorage.setItem(requestKey,JSON.stringify({inputKey,orderId,requestId}))}catch{}
  }
  if(purchase){
   const ownerCurrent=current,requestSnapshot=sessionStorage.getItem(requestKey);
   current=()=>ownerCurrent()&&sessionStorage.getItem(requestKey)===requestSnapshot;
  }
  const heldToken=sessionStorage.getItem('reportJobAccessToken');
  const headers={'content-type':'application/json'};
  if(/^[a-f0-9]{64}$/.test(heldToken||''))headers['x-report-access-token']=heldToken;
  const res=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({requestId,schemaVersion:'report-v1',promptVersion:window.REPORT_PROMPT?.version||'premium-v1.2',analysisInput,...(purchase?{purchase}:{})})});
  if(!current())return superseded();
  if(!res.ok){
   const detail=await errorDetail(res);if(!current())return superseded();
   return {status:'error',errors:[detail||`report api ${res.status}`]};
  }
  const start=await res.json();
  // A paid start may have been accepted server-side, but a newer owner or
  // request was selected before its response arrived. Do not bind its
  // credentials, clear the newer request, poll the old job, or retry POST.
  // The original accepted order remains recoverable through its own code.
  if(!current())return superseded();
  if(start.status!=='processing'||!start.jobId)return {status:'error',errors:['report job was not started']};
  if(start.accessToken){
   if(!/^[a-f0-9]{64}$/.test(start.accessToken)||(purchase&&start.accessToken!==purchase.ownerToken))
    return {status:'error',errors:['보고서 접근 정보의 형식이 올바르지 않습니다.']};
   sessionStorage.setItem('reportJobAccessToken',start.accessToken);
  }
  const token=sessionStorage.getItem('reportJobAccessToken');
  if(!/^[a-f0-9]{64}$/.test(token||'')||(purchase&&token!==purchase.ownerToken))
   return {status:'error',errors:['기존 보고서의 접근 정보가 없어 자동 재생성하지 않습니다.']};
  acceptTiming(start.timing);sessionStorage.setItem('reportJobId',start.jobId);sessionStorage.removeItem(requestKey);return poll(start.jobId);
 }catch(e){return current()?{status:'error',errors:[e?.message||'network error']}:superseded()}
}
async function coverage(input){try{
 const res=await fetch('/api/report-coverage',{method:'POST',
  headers:{'content-type':'application/json'},
  body:JSON.stringify(input)});
 if(!res.ok)return {status:'blocked',
  errors:[await errorDetail(res)||'제공 가능 범위를 확인하지 못했습니다.']};
 return await res.json();
 }catch(e){return {status:'blocked',errors:[e?.message||'network error']}}
}
return {generate,resume,coverage,timingText,elapsedSeconds};})();window.REPORT_API=REPORT_API;

