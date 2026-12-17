/* Server/client report generation contract v1.2 */
const REPORT_API=(()=>{
let timing=null,timingReceivedAt=0;
function acceptTiming(value){if(!value||typeof value!=='object')return;timing=value;timingReceivedAt=Date.now();}
function timingText(){if(!timing||!Number.isFinite(timing.averageSeconds)||timing.sampleCount<1)return '평균 소요시간: 아직 완료된 분석 기록이 없습니다. 상세 분석에는 여러 분이 걸릴 수 있습니다.';const seconds=Math.max(1,Math.round(timing.averageSeconds));const minutes=Math.floor(seconds/60),rest=seconds%60;const duration=minutes?minutes+'분'+(rest?' '+rest+'초':''):seconds+'초';return '최근 분석 평균 약 '+duration+' · '+timing.sampleCount+'건 기준 (현재 서버 가동 이후, 최근 24시간). 대기 시간이 포함된 평균이며 실제 완료 시간은 달라질 수 있습니다.';}
function elapsedSeconds(fallback=0){return timing?Math.max(0,Number(timing.elapsedSeconds)||0)+Math.floor((Date.now()-timingReceivedAt)/1000):fallback;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function errorDetail(res){try{const x=await res.json();return x?.qa?.errors?.join(' / ')||x?.errors?.join(' / ')||x?.message||x?.error||x?.status||''}catch{return ''}}
async function poll(jobId){
 const token=sessionStorage.getItem('reportJobAccessToken');
 if(!/^[a-f0-9]{64}$/.test(token||''))
  return {status:'error',errors:['이전 보고서의 접근 확인 정보가 없어 결과를 조회할 수 없습니다.']};
 const deadline=Date.now()+1800000;while(Date.now()<deadline){await wait(2000);const s=await fetch(`/api/report-status?id=${encodeURIComponent(jobId)}`,{cache:'no-store',headers:{'x-report-access-token':token}});if(s.status===404){sessionStorage.removeItem('reportJobId');sessionStorage.removeItem('reportJobAccessToken');return {status:'missing'}}if(!s.ok){if(s.status===422){const rejected=await s.clone().json().catch(()=>null);if(rejected?.code==='REPORT_QUALITY_REJECTED'&&rejected.report){try{sessionStorage.setItem('reportQualityDraft',JSON.stringify(rejected))}catch{}sessionStorage.removeItem('reportJobId');return rejected;}}if(s.status===422)sessionStorage.removeItem('reportJobId');const detail=await errorDetail(s);return {status:'error',errors:[detail||`report status ${s.status}`]}}const x=await s.json();acceptTiming(x.timing);if(x.status==='processing'){window.REPORT_API.progress=x.progress;continue;}sessionStorage.removeItem('reportJobId');if(x.status==='ready'){try{sessionStorage.setItem('reportCompleted',JSON.stringify({status:'ready',report:x.report}))}catch{}const report=x.report,qa=window.REPORT_VALIDATOR?.validate?window.REPORT_VALIDATOR.validate(report):{pass:true,errors:[]};if(!qa.pass)console.warn('[Client report quality warning]',qa.errors);return {status:'ready',report,qa}}return {status:'error',errors:[x.message||'report generation failed']}}return {status:'error',errors:['분석이 아직 진행 중입니다. 잠시 후 이 페이지를 새로고침하면 기존 작업의 완료 여부를 확인합니다.']}}
async function resume(){timing=null;try{const completed=sessionStorage.getItem('reportCompleted');if(completed)return JSON.parse(completed)}catch{}try{const saved=sessionStorage.getItem('reportQualityDraft');if(saved)return JSON.parse(saved)}catch{}const id=sessionStorage.getItem('reportJobId');if(!id)return null;return poll(id)}
async function generate({endpoint='/api/report',analysisInput,purchase=null}){timing=null;if(!analysisInput||analysisInput.status!=='ready')return {status:'blocked',errors:['analysis input is not ready']};try{
 sessionStorage.removeItem('reportQualityDraft');sessionStorage.removeItem('reportCompleted');
 const inputKey=JSON.stringify(analysisInput.calculationInput||analysisInput);const orderId=purchase?.orderId||null;let requestId;try{const saved=JSON.parse(sessionStorage.getItem('reportPendingRequest')||'null');requestId=saved?.inputKey===inputKey&&(saved.orderId||null)===orderId?saved.requestId:null}catch{}if(!requestId){requestId=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);try{sessionStorage.setItem('reportPendingRequest',JSON.stringify({inputKey,orderId,requestId}))}catch{}}
 const heldToken=sessionStorage.getItem('reportJobAccessToken');
 const headers={'content-type':'application/json'};
 if(/^[a-f0-9]{64}$/.test(heldToken||''))headers['x-report-access-token']=heldToken;
 const res=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({requestId,schemaVersion:'report-v1',promptVersion:window.REPORT_PROMPT?.version||'premium-v1.2',analysisInput,...(purchase?{purchase}:{})})});
 if(!res.ok){const detail=await errorDetail(res);return {status:'error',errors:[detail||`report api ${res.status}`]}}
 const start=await res.json();
 if(start.status!=='processing'||!start.jobId)return {status:'error',errors:['report job was not started']};
 if(start.accessToken){
  if(!/^[a-f0-9]{64}$/.test(start.accessToken))
   return {status:'error',errors:['보고서 접근 정보의 형식이 올바르지 않습니다.']};
  sessionStorage.setItem('reportJobAccessToken',start.accessToken);
 }
 if(!/^[a-f0-9]{64}$/.test(sessionStorage.getItem('reportJobAccessToken')||''))
  return {status:'error',errors:['기존 보고서의 접근 정보가 없어 자동 재생성하지 않습니다.']};
 acceptTiming(start.timing);sessionStorage.setItem('reportJobId',start.jobId);sessionStorage.removeItem('reportPendingRequest');return poll(start.jobId)
 }catch(e){return {status:'error',errors:[e?.message||'network error']}}}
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

