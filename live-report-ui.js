/* Live report UI v1.3 */
(()=>{const $=s=>document.querySelector(s);let lastAnalysis=null,timer=null,freeViewEpoch=0;function value(id){return document.getElementById(id)?.value||''}function choice(name){return document.querySelector(`[data-choice="${name}"] .chip.on`)?.dataset.v||''}function input(){const gender=choice('gender'),calendar=choice('calendar');const y=value('birthYear'),m=value('birthMonth'),d=value('birthDay');const birthDate=y&&m&&d?`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:value('birth');const annualPersonalPlan=FREE_CALCULATION_STATE.readAnnualPlan(document);return {...(annualPersonalPlan===undefined?{}:{annualPersonalPlan}),gender:gender==='female'||gender==='여성'?'female':'male',calendar:calendar==='lunar'||calendar==='음력'?'lunar':'solar',birthDate,birthTime:value('time'),birthplace:value('city').trim(),...(value('birthCountry')?{birthCountry:value('birthCountry')}:{}),unknownBirthTime:Boolean($('#unknownTime')?.checked),leapMonth:Boolean($('#leapMonth')?.checked),name:value('name').trim(),mbti:value('mbti')||'모름',...(value('readerDecision').trim()?{readerDecision:value('readerDecision').trim()}:{}),...((window.REPORT_BUYER_WORK_SKILL_SCOPE?.supportsDecision(value('readerDecision'))&&(value('currentWork').trim()||value('targetSkill').trim()))?{decisionContext:{currentWork:value('currentWork').trim(),targetSkill:value('targetSkill').trim()}}:{})}}async function message(res,fallback){let detail='';try{const x=await res.json();detail=x?.errors?.join(' / ')||x?.error||x?.status||''}catch{}return detail?`${fallback} (${detail})`:fallback}function esc(s){return String(s??'').replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))}function openResult(){document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.dataset.step==='3'));$('#actions')?.classList.add('hidden');const bar=$('#bar');if(bar)bar.style.width='100%'}
function showReview(out){const body=$('#reportBody');openResult();const issues=out.qa?.issues||[];const items=issues.length?issues.map(x=>`<li><strong>${esc(x.path)}</strong><p>${esc(x.text)}</p></li>`).join(''):(out.qa?.errors||[]).map(x=>`<li>${esc(x)}</li>`).join('');body.innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>풀이에서 수정할 문장이 발견됐습니다.</h2><p>원문은 이 탭에 임시 보관합니다. 탭을 닫기 전에 아래 파일을 저장해 주세요. 저장에는 추가 생성 비용이 들지 않습니다.</p><details><summary>검사에 걸린 문구 확인</summary><ul>${items}</ul></details><button class="btn primary" id="saveReviewDraft">검토용 원문과 오류 저장</button><p class="meta">검사를 통과한 최종 결과가 아닙니다. 파일에는 입력 정보와 풀이가 포함됩니다.</p></section>`;$('#saveReviewDraft')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({status:'needs_review',report:out.report,qa:out.qa,headingRepairs:out.headingRepairs||[],...(typeof out.rawCache==='string'?{rawCache:out.rawCache}:{})},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='saju-report-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});}
function loading(sec=0,mode='scope'){
 sec=window.REPORT_API?.elapsedSeconds?.(sec)??sec;
 const average=window.REPORT_API?.timingText?.()||'평균 소요시간을 확인하고 있습니다.';
 openResult();
 const body=$('#reportBody'),activeJob=mode==='paid'||Boolean(sessionStorage.getItem('reportJobId'));
 const progress=activeJob?window.REPORT_API?.progress:null;
 const stages={body:'세부 풀이 작성 중',edit:'내용 중복·문장 교정 중',synthesis:'메인 핵심·최종 정리 선별 중'};
 const stage=activeJob?(stages[progress?.stage]||'기존 보고서 작업 상태 확인 중'):'보고서 제공 범위 확인 중';
 const notice=activeJob?(progress?.total>0?`전체 ${progress.total}개 장 중 ${Math.max(0,progress.completed||0)}개 완료.`:progress?.stage==='synthesis'?'완성된 본문을 바탕으로 핵심 내용을 정리합니다.':'저장된 보고서의 실제 진행 상태를 확인하고 있습니다.'):'출생정보를 계산해 분석 가능한 장과 항목을 확인합니다. 이 단계에서는 결제하거나 유료 보고서를 생성하지 않습니다.';
 if(body.querySelector('.analysis-loading')){
  body.querySelector('h2').textContent=stage;
  body.querySelector('.analysis-notice').textContent=notice;
  body.querySelector('.analysis-average').textContent=average;
  body.querySelector('.status strong').textContent=sec+'초';
  return;
 }
 body.innerHTML=`<section class="section analysis-loading">${window.CHARACTER_ASSETS.state('loading')}<div class="num">ANALYSIS</div><h2>${esc(stage)}</h2><p class="analysis-notice">${esc(notice)}</p><p class="analysis-average">${esc(average)}</p><p class="meta">${activeJob?'이전 보고서 작업의 완료 여부를 확인하고 있습니다. 서버 재시작 또는 만료 시 작업이 사라질 수 있습니다.':'조회가 실패하면 입력 화면에서 확인 후 재시도할 수 있습니다.'}</p><div class="status">경과 시간 <strong>${sec}초</strong></div></section>`;
}
function renderFallback(report){const body=$('#reportBody');const sections=Array.isArray(report?.sections)?report.sections:[];body.innerHTML=sections.map(s=>`<section class="section"><h2>${esc(s.title||'분석 결과')}</h2>${(Array.isArray(s.body)?s.body:[]).map(p=>`<p>${esc(p)}</p>`).join('')}</section>`).join('')+(report?.finalJudgment?`<section class="section"><h2>최종 정리</h2>${(report.finalJudgment.body||[]).map(p=>`<p>${esc(p)}</p>`).join('')}<p class="quote">${esc(report.finalJudgment.closingQuestion||'')}</p></section>`:'')}async function generate(analysisInput,purchase=null){if(sessionStorage.getItem('reportJobId'))return resume();window.REPORT_API.progress=null;const checkoutSnapshot=purchase?sessionStorage.getItem('sajuAdaptiveCheckoutPendingV1'):null;const currentOwner=()=>!purchase||sessionStorage.getItem('sajuAdaptiveCheckoutPendingV1')===checkoutSnapshot;let sec=0;loading(sec,'paid');clearInterval(timer);timer=setInterval(()=>{if(!currentOwner()){clearInterval(pollTimer);return}loading(++sec,'paid')},1000);const pollTimer=timer;try{const out=await REPORT_API.generate({analysisInput,purchase});clearInterval(pollTimer);if(!currentOwner()||out?.status==='superseded')return;if(showPaidMissing(out)||showPaidUnavailable(out))return;if(out.status==='rejected'){showReview(out);return}if(showExistingRetry(out))return;if(out.status!=='ready')throw Error(out?.errors?.join(' / ')||out?.message||'분석 결과를 만드는 중 문제가 생겼습니다. 다시 시도해 주세요.');window.REPORT_RENDERER?.render ? window.REPORT_RENDERER.render(out.report,$('#reportBody')) : renderFallback(out.report)}catch(e){clearInterval(pollTimer);if(!currentOwner())return;$('#reportBody').innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>분석을 완료하지 못했습니다.</h2><p>${esc(e.message||e)}</p>${purchase?'':`<button class="btn primary" id="retryReport" style="width:100%;margin-top:12px">입력 정보 그대로 다시 생성</button>`}</section>`;if(!purchase)$('#retryReport')?.addEventListener('click',()=>generate(lastAnalysis))}}function backToInput(){
 const navigate=window.REPORT_STEP_NAVIGATION?.returnToInput;
 if(typeof navigate==='function'){navigate();return}
 // The older host fallback must still invalidate outstanding free requests.
 freeViewEpoch++;
 clearInterval(timer);
 // Older host pages without the step controller retain the visual fallback.
 document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.dataset.step==='1'));
 $('#actions')?.classList.remove('hidden');
 if($('#bar'))$('#bar').style.width='33.333%';
}
function showScopeError(e){
 openResult();
 const body=$('#reportBody');
 body.innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>제공 가능 범위를 확인하지 못했습니다.</h2><p>${esc(e?.message||String(e))}</p><button class="btn primary" type="button" id="returnFromCoverageError">입력 화면으로 돌아가기</button></section>`;
 $('#returnFromCoverageError')?.addEventListener('click',backToInput);
}
async function showCoverage(validatedInput,isCurrent=()=>true){
 const out=await window.REPORT_API.coverage(validatedInput);
 // Even a successful old response can arrive AFTER the buyer returned
 // to the form or started a different query. Never render stale data.
 if(!isCurrent())return;
 if(out?.status!=='ready')throw Error(out?.errors?.join(' / ')||'제공 가능 범위를 확인하지 못했습니다.');
 clearInterval(timer);openResult();
 const body=$('#reportBody'),estimate=out.estimate,catalog=out.catalog;
 if(!Array.isArray(estimate?.chapters)||!catalog||!Number.isInteger(catalog.chapterDefinitions)||!Number.isInteger(catalog.topicDefinitions))throw Error('제공 범위 데이터가 완전하지 않습니다.');
 if(estimate.chapters.some(chapter=>!Array.isArray(chapter.eligibleTopics)||
    chapter.eligibleTopics.length!==chapter.eligibleTopicUpperBound||
    chapter.eligibleTopics.some(topic=>typeof topic.title!=='string'||!topic.title.trim()))||
    estimate.chapters.reduce((n,chapter)=>n+chapter.eligibleTopics.length,0)!==estimate.evidenceEligibleTopicUpperBound)
  throw Error('작성 가능 항목 목록과 계산된 제공 범위가 일치하지 않습니다.');
 // The mandatory birth-month strength topic has already been delivered
 // for free. Require an explicit independent count before showing a
 // prospective paid quantity. Never silently fall back to all topics.
 const freeRecaps=estimate.chapters.reduce((n,c)=>n+(c.freeBaselineTopicCount||0),0);
 const addedUpper=estimate.chapters.reduce((n,c)=>n+(c.additionalTopicCandidateUpperBound||0),0);
 if(estimate.freeBaselineTopicCount!==freeRecaps||
    estimate.additionalTopicCandidateUpperBound!==addedUpper||
    addedUpper+freeRecaps!==estimate.evidenceEligibleTopicUpperBound||
    freeRecaps!==1||estimate.chapters.some(c=>
     !Number.isInteger(c.freeBaselineTopicCount)||
     !Number.isInteger(c.additionalTopicCandidateUpperBound)||
     c.freeBaselineTopicCount+c.additionalTopicCandidateUpperBound!==c.eligibleTopicUpperBound||
     c.eligibleTopics.some(t=>t.alreadyFreeBaseline!==(c.id==='saju_core'&&t.id==='strength'))||
     c.eligibleTopics.filter(t=>t.alreadyFreeBaseline).length!==c.freeBaselineTopicCount))
  throw Error('보고서 구성 항목 수가 일치하지 않습니다.');
 const selected=estimate.chapters.filter(x=>x.includedInPlan);
 const proposal=out.productProposal;
 if(proposal?.kind!=='chart-specific-evidence-scoped-product-proposal-v1'||
    proposal.status!=='draft-not-for-sale'||proposal.paymentEnabled!==false||
    proposal.humanEditorialApproved!==false||proposal.fixed12ChaptersPromised!==false||
    proposal.fixed35TopicsPromised!==false||
    !Array.isArray(proposal.mainChapterIds)||
    !Array.isArray(proposal.conditional2027ChapterIds)||
    proposal.plannedChapterCount!==estimate.plannedChapters||
    proposal.topicCandidateUpperBound!==estimate.evidenceEligibleTopicUpperBound||
    proposal.freeBaselineTopicCount!==estimate.freeBaselineTopicCount||
    proposal.additionalTopicCandidateUpperBound!==estimate.additionalTopicCandidateUpperBound||
    proposal.mainChapterCount!==proposal.mainChapterIds.length||
    proposal.conditionalChapterCount!==proposal.conditional2027ChapterIds.length||
    JSON.stringify([...proposal.mainChapterIds,...proposal.conditional2027ChapterIds].sort())!==
     JSON.stringify(selected.map(x=>x.id).sort()))
   throw Error('맞춤형 상품 초안과 실제 계산 근거가 일치하지 않습니다.');
 // The planned chapter count alone cannot establish premium value.
 // Show the exact server-side first-chapter differentiation result,
 // never imply an unreviewed candidate is already a saleable manuscript.
 // Older saved calculation envelopes may omit the new qualification.
 // Never treat an absent status as paid eligibility; render a safe hold.
 const firstChapter=out.firstChapterFeasibility??{
  kind:'prepurchase-first-chapter-differentiation-v1',
  status:'not-qualified',
  message:'이전 계산 결과에서는 유료 첫 장의 차별화 근거를 확인하지 못했습니다. 새 계산이 필요합니다.',
  modelGeneratedPremiumTextVerified:false,
  customerSaleApproved:false,newPaymentEnabled:false,additionalModelCalls:0
 };
 if(firstChapter?.kind!=='prepurchase-first-chapter-differentiation-v1'||
    !['source-candidate-not-validated','not-qualified'].includes(firstChapter.status)||
    typeof firstChapter.message!=='string'||!firstChapter.message.trim()||
    firstChapter.modelGeneratedPremiumTextVerified!==false||
    firstChapter.customerSaleApproved!==false||
    firstChapter.newPaymentEnabled!==false||
    firstChapter.additionalModelCalls!==0)
  throw Error('유료 보고서의 제공 가능 여부를 확인하지 못했습니다.');
 const firstChapterHtml=
  '<section class="section report-first-chapter-status">'+
  '<h2>유료 보고서 제공 여부</h2>'+
  '<p><strong>'+esc(firstChapter.buyerQuestionRouteAvailable===false?
   '입력한 고민의 답변 미검증 · 유료 판매 불가':
   firstChapter.status==='source-candidate-not-validated'?
   '계산 근거 후보만 확인 · 현재 유료 판매 불가':
   '별도 해석 근거 미확인 · 유료 판매 불가')+'</strong></p>'+
  '<p>'+esc(firstChapter.message)+'</p>'+
  '<p class="meta">장 수와 세부 항목 수는 품질을 보증하지 않습니다. 실제 유료 원고 검증과 판매 승인이 완료되지 않아 결제할 수 없습니다.</p>'+
  '</section>';
 const allowedTopicIds=new Set(selected.flatMap(c=>c.eligibleTopics.map(t=>c.id+'.'+t.id)));
 const disclosureText=window.REPORT_READER_EXPORT?.valueDisclosureText?.(out.valueDisclosure,
  'candidate',proposal.topicCandidateUpperBound,allowedTopicIds)||
  '기본 풀이 초안과 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.';
 const annual=validatedInput.annualPersonalPlan===undefined?null:window.REPORT_ANNUAL_PERSONAL_PLAN?.readerTask(validatedInput.annualPersonalPlan);
 if(validatedInput.annualPersonalPlan!==undefined&&!annual)throw Error('2027년 계획의 입력값을 확인할 수 없습니다.');
 const annualHtml=annual?`<section class="section" id="annualPersonalPlanPreview"><h2>2027년 개인 계획 · 무료 비용 계산</h2><p>${esc(annual.projectLabel)} · 목표 날짜 ${esc(annual.context.targetDate)}</p><p>입력하신 예상 비용 합계: ${esc(annual.arithmetic.estimatedTotalWon.toLocaleString('ko-KR'))}원</p><p>전체 예산: ${esc(annual.context.budgetCapWon.toLocaleString('ko-KR'))}원</p><p>${annual.arithmetic.capMinusEstimatedTotalWon<0?'입력한 예산보다 예상 비용이 큰 금액: ':'입력한 예산에서 예상 비용을 빼고 남는 금액: '}${esc(Math.abs(annual.arithmetic.capMinusEstimatedTotalWon).toLocaleString('ko-KR'))}원</p><p class="meta">${esc(annual.interpretationLimits)}</p><p class="meta">무료 미리보기 전용이며 유료 풀이 항목 수에 포함하지 않습니다. 이 계획으로 결제하거나 유료 보고서를 만들 수 없습니다.</p></section>`:'';
 const primary=selected.filter(x=>proposal.mainChapterIds.includes(x.id));
 const conditional=selected.filter(x=>proposal.conditional2027ChapterIds.includes(x.id));
 body.innerHTML=`
 ${firstChapterHtml}
 ${annualHtml}
 <section class="section report-coverage">
 <h2>맞춤형 심화 풀이 구성안</h2>
 <p><strong>기본 해석 ${proposal.mainChapterCount}개 장 + 2027년 추가 분야 ${proposal.conditionalChapterCount}개 장</strong>을 계산 근거에 따라 선택했습니다.</p>
 <p><strong>${proposal.plannedChapterCount}개 장 · 작성 후보 최대 ${proposal.topicCandidateUpperBound}개 항목</strong>입니다. 지금은 구성안만 확인할 수 있습니다. 현재 화면에서는 풀이 본문을 제공하지 않습니다. 실제 원고 검증과 판매 승인이 완료되기 전에는 결제할 수 없습니다.</p>
 <p class="meta">장마다 펼쳐 볼 수 있는 세부 질문은 실제 계산에서 작성 후보로 선택된 항목만 보여 줍니다. 이것만으로 개인별 풀이가 완성됐다는 뜻은 아닙니다. 작성 후보 수만큼 기본 풀이 초안에 없던 새로운 유료 해석이 검증됐다는 뜻은 아닙니다.</p>
 <p class="meta report-value-disclosure">${esc(disclosureText)}</p>
 <h3>기본 해석 구성</h3>
 <ul>${primary.map(x=>`<li><strong>${esc(x.name)} · 최대 ${x.eligibleTopicUpperBound}개 항목</strong><details><summary>작성 후보 질문 보기</summary><ul>${x.eligibleTopics.map(t=>`<li>${esc(t.title)}</li>`).join('')}</ul></details></li>`).join('')}</ul>
 ${conditional.length?`<h3>별도 계산 근거가 있는 2027년 추가 분야</h3><ul>${conditional.map(x=>`<li><strong>${esc(x.name)} · 최대 ${x.eligibleTopicUpperBound}개 항목</strong><details><summary>작성 후보 질문 보기</summary><ul>${x.eligibleTopics.map(t=>`<li>${esc(t.title)}</li>`).join('')}</ul></details></li>`).join('')}</ul>`:'<p class="meta">별도로 추가할 수 있는 2027년 금전·직업·관계 풀이가 확인되지 않았습니다.</p>'}
 <p class="meta">실제 보고서 항목은 계산 근거와 원고 검증에 따라 달라집니다.</p>
 <p id="coverageSalesNotice"><strong>현재 유료 구매와 정식 보고서 생성은 준비 중입니다.</strong> 결제나 유료 AI 생성 요청은 진행하지 않습니다.</p>
 <button class="btn primary" type="button" id="coverageBackToInput">입력 화면으로 돌아가기</button>
 </section>`;
 $('#coverageBackToInput')?.addEventListener('click',backToInput);
 if(annual||firstChapter.buyerQuestionRouteAvailable===false)return;
 await window.REPORT_CHECKOUT_UI?.mount?.({
  container:body,analysisInput:{status:'ready',calculationInput:validatedInput},
  proposal:out.productProposal,valueDisclosure:out.valueDisclosure,allowedTopicIds,
  // The checkout config fetch is also asynchronous. Its result must not
  // attach an outdated purchase offer after the current view was left.
  isCurrent
 });
}
async function run(verifiedResult,verifiedInput){
 const body=$('#reportBody');if(!body)return;
 const visible=window.REPORT_STEP_NAVIGATION?.isResultVisible;
 if(typeof visible==='function'&&!visible())return;
 const epoch=++freeViewEpoch;
 const snapshot=verifiedInput||input();
 if(FREE_CALCULATION_STATE.key(snapshot)===null||FREE_CALCULATION_STATE.key(input())===null){showScopeError(Error('2027년 계획 입력을 확인해 주세요.'));return;}
 const isCurrent=()=>epoch===freeViewEpoch&&
  (typeof window.REPORT_STEP_NAVIGATION?.isResultVisible!=='function'||
   window.REPORT_STEP_NAVIGATION.isResultVisible())&&
  FREE_CALCULATION_STATE.sameInput(input(),snapshot);
 loading(0);try{
  if(verifiedResult!==undefined){
   // The wizard already called /api/calculate. A stale or different
   // receipt must NEVER enter the paid coverage or checkout path.
   if(!FREE_CALCULATION_STATE.matchesReady(verifiedResult,verifiedInput)||
      !FREE_CALCULATION_STATE.sameInput(input(),verifiedInput))
    throw Error('입력이 변경되어 이전 계산 결과를 사용할 수 없습니다. 다시 확인해 주세요.');
   lastAnalysis=verifiedResult;
  }else{
   // Preserve compatibility with a standalone older page calling run().
   const c=await fetch('/api/calculate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input())});
   if(!c.ok)throw Error(await message(c,'사주 계산을 완료하지 못했습니다.'));
   const fresh=await c.json();
   if(!isCurrent())return;
   if(!FREE_CALCULATION_STATE.matchesReady(fresh,snapshot))throw Error('검증된 계산값이 입력과 일치하지 않습니다.');
   lastAnalysis=fresh;
  }
  if(!isCurrent())return;
  await showCoverage(lastAnalysis.calculationInput,isCurrent);
 }catch(e){
  if(!isCurrent())return;
  clearInterval(timer);showScopeError(e);
 }}function paidSupportNotice(out){
 const email=out?.supportEmail,id=out?.orderId;
 if(typeof email!=='string'||email.length>254||
  !/^[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(email)||
  /[\r\n]/.test(email)||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id||''))return '';
 return '<p class="meta">고객 문의 이메일: '+esc(email)+' (주문 번호만 알려 주세요. 복구 코드는 보내지 마세요.)</p>';
}
function showPaidMissing(out){
 if(out?.status!=='paid-missing')return false;
 if(out.canRetryExisting!==true||
    out.jobId!==sessionStorage.getItem('reportJobId')||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(out.orderId||''))return true;
 let p;try{p=JSON.parse(sessionStorage.getItem('sajuAdaptiveCheckoutPendingV1')||'null')}catch{return true}
 if(p?.confirmed!==true||p.orderId!==out.orderId||p.ownerToken!==sessionStorage.getItem('reportJobAccessToken')||
    !/^[a-f0-9]{64}$/.test(p.ownerToken||''))return true;
 openResult();
 const body=$('#reportBody');
 body.innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>주문에 연결된 보고서를 찾을 수 없습니다.</h2><p>기존 주문은 확인했으나 보고서 기록이 없습니다. 결제는 자동 환불된 상태가 아닙니다. 다시 결제하거나 새 보고서를 생성하지 마세요.</p><p class="meta">주문 번호: ${esc(out.orderId)}</p><p>주문 번호를 보관하고 운영자에게 확인 및 환불 가능 여부를 문의해 주세요.</p>${paidSupportNotice(out)}<button class="btn primary" type="button" id="retryExistingReport">기존 보고서 다시 조회</button></section>`;
 $('#retryExistingReport')?.addEventListener('click',()=>resume(),{once:true});
 return true;
}
function showPaidUnavailable(out){
 const reasons={
  PAID_REPORT_QUALITY_UNAVAILABLE:'보고서의 품질 확인을 통과하지 못했습니다.',
  PAID_REPORT_STORED_UNAVAILABLE:'저장된 보고서를 확인하는 과정에서 문제가 발견됐습니다.',
  PAID_REPORT_GENERATION_UNAVAILABLE:'보고서 작성 과정에서 문제가 발생해 완료하지 못했습니다.'
 };
 if(out?.status!=='unavailable'||!Object.hasOwn(reasons,out.code)||
  out.canRetryExisting!==true||!out.jobId||out.jobId!==sessionStorage.getItem('reportJobId')||
  !/^[a-f0-9]{64}$/.test(sessionStorage.getItem('reportJobAccessToken')||''))return false;
 openResult();
 const body=$('#reportBody');
 body.innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>보고서를 아직 제공할 수 없습니다.</h2><p>${reasons[out.code]} 기존 결제 내역과 보고서 작업은 유지됩니다. 아래 버튼은 기존 보고서만 조회하며 추가 결제나 새 보고서 생성은 하지 않습니다.</p><p>수정 또는 환불 가능 여부는 기존 주문 번호로 운영자에게 확인해 주세요.</p>${out.supportEmail&&paidSupportNotice(out)?'<p class="meta">주문 번호: '+esc(out.orderId)+'</p>'+paidSupportNotice(out):''}<button class="btn primary" type="button" id="retryExistingReport">기존 보고서 다시 조회</button></section>`;
 $('#retryExistingReport')?.addEventListener('click',()=>resume(),{once:true});
 return true;
}
function showExistingRetry(out){
 if(out?.canRetryExisting!==true||!sessionStorage.getItem('reportJobId')||
  !/^[a-f0-9]{64}$/.test(sessionStorage.getItem('reportJobAccessToken')||''))return false;
 const body=$('#reportBody');
 body.innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>기존 보고서 상태를 확인하지 못했습니다.</h2><p>지금은 완료 여부를 확인할 수 없습니다. 다시 결제하거나 새 보고서를 생성하지 말고 기존 작업을 조회해 주세요.</p><button class="btn primary" type="button" id="retryExistingReport">기존 보고서 다시 조회</button></section>`;
 $('#retryExistingReport')?.addEventListener('click',()=>resume(),{once:true});
 return true;
}
async function resume(){const body=$('#reportBody');if(!body)return false;const id=sessionStorage.getItem('reportJobId');if(!id&&!sessionStorage.getItem('reportQualityDraft')&&!sessionStorage.getItem('reportCompleted'))return false;let sec=0;loading(sec,'paid');clearInterval(timer);timer=setInterval(()=>loading(++sec,'paid'),1000);const pollTimer=timer;let out;
 try{
  out=await REPORT_API.resume();
 }catch{
  body.replaceChildren();
  const message=document.createElement('p');
  message.textContent='보고서를 불러오지 못했습니다. 연결을 확인한 뒤 다시 조회해 주세요.';
  const retry=document.createElement('button');
  retry.type='button';retry.className='btn primary';retry.textContent='기존 보고서 다시 조회';
  retry.addEventListener('click',()=>resume(),{once:true});
  body.append(message,retry);
  return true;
 }finally{clearInterval(pollTimer)}
 if(out?.status==='superseded')return true;
 if(showPaidMissing(out)||showPaidUnavailable(out))return true;if(out?.status==='rejected'){showReview(out);return true}if(out?.status==='ready'){openResult();window.REPORT_RENDERER?.render?window.REPORT_RENDERER.render(out.report,body):renderFallback(out.report);return true}if(out?.status==='missing'){body.innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>이전 분석 작업이 만료됐습니다.</h2><p>입력 화면에서 정보를 확인한 뒤 다시 분석해주세요.</p><button class="btn primary" id="returnToInput" style="width:100%">입력 화면으로 돌아가기</button></section>`;$('#returnToInput').addEventListener('click',backToInput);return true}if(showExistingRetry(out))return true;
 body.innerHTML=`<section class="section analysis-error">${window.CHARACTER_ASSETS.state('error')}<h2>분석을 완료하지 못했습니다.</h2><p>${esc(out?.message||'분석 결과를 만드는 중 문제가 생겼습니다. 다시 시도해 주세요.')}</p></section>`;return true}
function updateGuides(){document.querySelectorAll('[data-character-guide]').forEach(el=>{el.innerHTML=window.CHARACTER_ASSETS.guide(input(),el.dataset.characterGuide==='confirm')})}
async function generatePurchased(analysisInput,purchase){
 if(!purchase||!purchase.orderId||!purchase.ownerToken)
  throw Error('PAYMENT_ORDER_OWNER_DENIED');
 // A detached old purchase action must not clear the newly selected
 // owner's cache before REPORT_API has a chance to reject it.
 const checkout=sessionStorage.getItem('sajuAdaptiveCheckoutPendingV1');
 if(checkout!==null){
  let selected;try{selected=JSON.parse(checkout)}catch{return {status:'superseded'}}
  if(selected?.orderId!==purchase.orderId||selected.ownerToken!==purchase.ownerToken)return {status:'superseded'};
 }
 // Only a job belonging to this purchase may be resumed here.
 if(sessionStorage.getItem('reportJobAccessToken')!==purchase.ownerToken){
  for(const key of ['reportJobId','reportJobAccessToken','reportCompleted','reportQualityDraft'])
   sessionStorage.removeItem(key);
 }
 freeViewEpoch++;
 openResult();
 return generate(analysisInput,purchase);
}
window.LIVE_REPORT_UI={input,run,resume,generatePurchased,openResult,
 invalidateFreeView:()=>{freeViewEpoch++;clearInterval(timer)}};document.addEventListener('click',e=>{if(e.target.closest('[data-choice="gender"]'))updateGuides()});document.addEventListener('DOMContentLoaded',updateGuides);document.addEventListener('DOMContentLoaded',()=>{
 Promise.resolve(window.REPORT_CHECKOUT_UI?.restore?.()).then(restored=>{
  if(!restored)return resume();
 }).catch(()=>{});
});})();

