'use strict';
// Local-only, explicit opt-in transport demonstration. Not part of wizard
// submission, paid report, checkout or storage, even when locally enabled.
(function(){
 const path='/api/internal/reader-reflection-preview-config',url=new URL(location.href);
 if(url.search!=='?readerReflectionPreview=1'||!['127.0.0.1','localhost','[::1]'].includes(url.hostname))return;
 const doc=document,$=id=>doc.getElementById(id),context=window.REPORT_READER_REFLECTION_CONTEXT;
 if(!context)return;
 let enabled=false,epoch=0,controller=null;
 const groups=[['rrMbtiOpt','rrMbtiFields'],['rrDecisionOpt','rrDecisionFields'],['rrAnnualOpt','rrAnnualFields']];
 const pane=()=>$('readerReflectionPreview'),status=()=> $('rrStatus');
 const value=id=>$(id).value;
 const clearFieldset=id=>{
  const s=$(id);for(const node of s.querySelectorAll('input,select')){if(node.type==='checkbox')node.checked=false;else node.value='';}
 };
 function cancel(){epoch++;controller?.abort();controller=null;if($('rrPreview'))$('rrPreview').disabled=false;if(status())status().textContent='';}
 function reset(close=false){
  cancel();for(const [opt,fields] of groups){$(opt).checked=false;clearFieldset(fields);$(fields).disabled=true;}
  $('rrConsent').checked=false;$('rrObserved').disabled=true;if(close&&pane())pane().open=false;
 }
 function number(id){const el=$(id),v=el.value;return /^\d+$/.test(v)&&!el.validity.badInput?Number(v):NaN;}
 function envelope(){
  const data={kind:context.KIND};
  if($('rrMbtiOpt').checked)data.mbtiTraining={commonTiming:value('rrTiming'),first:{procedure:value('rrFirstProcedure'),understanding:value('rrFirstUnderstanding')},second:{procedure:value('rrSecondProcedure'),understanding:value('rrSecondUnderstanding')}};
  if($('rrDecisionOpt').checked){
   const o=value('rrObservation');
   data.decisionFollowthrough={chosen:value('rrChosen'),metric:'reviewable-practice-items',total:number('rrTotal'),threshold:number('rrThreshold'),observed:o==='unknown'?null:o==='known'?number('rrObserved'):NaN,criterionSetBeforeObservation:$('rrCriterion').checked};
  }
  if($('rrAnnualOpt').checked)data.annualGoal={kind:'annual-career-instruction-clarification-v1',goal:'work-instruction-clarification',guidanceStatus:value('rrGuidance')};
  return data;
 }
 function submission(){
  if(!enabled||!$('rrConsent').checked)throw Error('동의 항목을 선택해 주세요.');
  const old=window.LIVE_REPORT_UI?.input?.(),reflection=envelope();
  if(!old||old.birthCountry!=='KR')throw Error('국내 출생 정보를 먼저 입력해 주세요.');
  // Exact necessary chart fields only. No name, raw city, arbitrary
  // buyer question or work/skill free text moves to this preview request.
  if(!old.birthDate||(!old.unknownBirthTime&&!old.birthTime))throw Error('생년월일과 출생시간을 먼저 확인해 주세요.');
  const input={calendar:old.calendar,gender:old.gender,birthDate:old.birthDate,birthTime:old.unknownBirthTime?'12:00':old.birthTime,
   birthCountry:'KR',birthplace:'대한민국',unknownBirthTime:old.unknownBirthTime,leapMonth:old.leapMonth,name:'',mbti:old.mbti,
   ...(reflection.decisionFollowthrough?{readerDecision:old.readerDecision}:{}),readerReflection:reflection};
  context.fromInput(input);return input;
 }
 async function post(endpoint,input,signal){
  const result=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},cache:'no-store',credentials:'same-origin',redirect:'error',signal,body:JSON.stringify(input)});
  if(!result.ok)throw Error('입력 정보를 확인해 주세요.');
  return result.json();
 }
 async function run(){
  cancel();let input;
  try{input=submission();}catch(e){status().textContent=String(e.message).startsWith('READER_REFLECTION_')?'선택한 항목의 모든 답변과 입력 범위를 확인해 주세요. 답하지 않으려면 항목을 해제해 주세요.':e.message;status().focus();return;}
  const stamp=epoch,signalController=new AbortController();controller=signalController;$('rrPreview').disabled=true;
  status().textContent='입력 확인 중입니다.';
  try{
   const calculated=await post('/api/calculate',input,signalController.signal);
   if(stamp!==epoch)return;
   if(!window.FREE_CALCULATION_STATE?.matchesReady(calculated,input))throw Error('입력 정보를 확인해 주세요.');
   const coverage=await post('/api/report-coverage',input,signalController.signal);
   if(stamp!==epoch)return;
   if(coverage?.status!=='ready'||coverage.purchaseEnabled!==false||coverage.estimate?.canAttemptGeneration!==false||
    coverage.readerReflectionPreview?.additionalPaidTopicCount!==0||coverage.readerReflectionPreview?.saleApproved!==false)throw Error('미리보기를 확인할 수 없습니다.');
   status().textContent='직접 선택한 답변을 확인했습니다. 이 항목은 아직 유료 보고서에 제공하지 않으며 결제도 하지 않습니다.';
  }catch{if(stamp===epoch)status().textContent='입력 정보를 확인하지 못했습니다. 다시 확인해 주세요.';}
  finally{if(stamp===epoch){$('rrPreview').disabled=false;controller=null;status().focus();}}
 }
 function boot(){
  const panel=pane();if(!panel)return;
  fetch(path,{method:'GET',cache:'no-store',credentials:'same-origin',redirect:'error'}).then(async r=>r.ok?await r.json():null).then(config=>{
   if(config?.status!=='ready'||config.previewOnly!==true||config.purchaseEnabled!==false)return;
   enabled=true;reset(true);panel.hidden=false;
   for(const [opt,fields] of groups)$(opt).addEventListener('change',()=>{cancel();clearFieldset(fields);$(fields).disabled=!$(opt).checked;if(opt==='rrDecisionOpt')$('rrObserved').disabled=true;$('rrConsent').checked=false;});
   $('rrObservation').addEventListener('change',()=>{$('rrObserved').value='';$('rrObserved').disabled=value('rrObservation')!=='known';});
   panel.addEventListener('input',cancel);panel.addEventListener('change',cancel);
   $('rrPreview').addEventListener('click',run);$('rrReset').addEventListener('click',()=>reset(false));
   panel.addEventListener('toggle',()=>{if(!panel.open)reset(false);});
   // All ordinary profile changes revoke any stored-in-DOM opt-in.
   for(const event of ['input','change'])doc.addEventListener(event,e=>{if(e.target?.closest?.('.screen[data-step="1"]')&&!panel.contains(e.target))reset(true);});
   doc.addEventListener('click',e=>{if(e.target?.closest?.('[data-choice]')&&!panel.contains(e.target))reset(true);});
   const step=doc.querySelector('.screen[data-step="1"]');
   if(step)new MutationObserver(()=>{if(!step.classList.contains('active'))reset(true);}).observe(step,{attributes:true,attributeFilter:['class']});
   window.addEventListener('pagehide',()=>reset(true));window.addEventListener('pageshow',()=>reset(true));
  }).catch(()=>{});
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
