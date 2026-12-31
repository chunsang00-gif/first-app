/* Structured paid-report renderer v1.2 */
const REPORT_RENDERER=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=x=>Array.isArray(x)?x:(x?[x]:[]);
const paragraph=x=>`<p>${esc(x)}</p>`;
// The mandatory month-only strength paragraph uses already-public FREE natal
// month evidence. Keep the full validated source/report, but distinguish
// this recap from genuinely additional reader material on every display.
const freeMonthRecap=(section,index)=>section?.id==='saju_core'&&
 Array.isArray(section.bodyTopics)&&section.bodyTopics[index]==='strength';
const branchInfo={子:['쥐띠','자','쥐','쥐'],丑:['소띠','축','소','소'],寅:['호랑이띠','인','호랑이','호랑이'],卯:['토끼띠','묘','토끼','토끼'],辰:['용띠','진','용','용'],巳:['뱀띠','사','뱀','뱀'],午:['말띠','오','말','말'],未:['양띠','미','양','양'],申:['원숭이띠','신','원숭이','원숭이'],酉:['닭띠','유','닭','닭'],戌:['개띠','술','개','개'],亥:['돼지띠','해','돼지','돼지']};
const stemInfo={甲:['갑','큰 나무'],乙:['을','풀과 덩굴'],丙:['병','큰 불'],丁:['정','작은 불'],戊:['무','큰 흙'],己:['기','부드러운 흙'],庚:['경','단단한 쇠'],辛:['신','정제된 쇠'],壬:['임','큰 물'],癸:['계','작은 물']};
function zodiacFor(report){const p=String(report?.meta?.chart?.year||'');return branchInfo[p.slice(-1)]||['띠 정보 없음','','','']}
function hanjaMeaning(ch){if(stemInfo[ch])return `${ch}(${stemInfo[ch][0]}: ${stemInfo[ch][1]})`;if(branchInfo[ch])return `${ch}(${branchInfo[ch][1]}: ${branchInfo[ch][2]}${(branchInfo[ch][2].charCodeAt(branchInfo[ch][2].length-1)-0xAC00)%28?'을':'를'} 뜻하는 글자)`;return ch}
function pillarLabel(p){return [...String(p||'')].map(hanjaMeaning).join(' · ')}
function sajuTable(report){const ch=report?.meta?.chart||{};const rows=[['연주',ch.year],['월주',ch.month],['일주',ch.day],['시주',ch.hour]];return `<div class="saju-table-wrap"><table class="saju-table"><thead><tr><th>구분</th><th>사주</th><th>뜻</th></tr></thead><tbody>${rows.filter(([,v])=>v).map(([k,v])=>`<tr><th>${k}</th><td>${esc(v)}</td><td>${esc(pillarLabel(v))}</td></tr>`).join('')}${!ch.hour?'<tr><th>시주</th><td>시간 모름</td><td>출생시간을 입력하지 않아 계산하지 않음</td></tr>':''}</tbody></table></div>`}
const themes={saju_core:['사주 기본','01','tone-saju'],mbti_contradiction:['사주와 MBTI','02','tone-mbti'],decision:['결정할 때','03','tone-decision'],money:['돈','04','tone-money'],career:['일','05','tone-career'],relationship:['관계','06','tone-relation'],stress:['압박받을 때','07','tone-stress'],integrated_judgment:['사주 × MBTI 종합','08','tone-integrated'],year_2027:['2027년 풀이','09','tone-year'],year_2027_money:['2027년 돈','10','tone-money'],year_2027_career:['2027년 일','11','tone-career'],year_2027_relationship:['2027년 관계','12','tone-relation']};
function readableChapterTitle(id,hasMbti){
 if(!hasMbti&&id==='mbti_contradiction')return '성격 풀이의 다른 관점';
 if(!hasMbti&&id==='integrated_judgment')return '사주 종합';
 return themes[id]?.[0]||'상세 해석';
}
function section(s,hasMbti,report,choiceLinks,gate,genericFinal){
 const projected=window.REPORT_READER_EXPORT?.coreReaderProjection?.(s,report)||s;
 const genericCore=window.REPORT_READER_EXPORT?.genericLearningCoreProjection?.(s,report,gate)||null;
 const nativeHourRoleFamily=window.REPORT_READER_EXPORT?.nativeHourRoleFamilyProjection?.(s,report,gate)||null;
 const genericFollowthrough=window.REPORT_READER_EXPORT?.genericLearningFollowthrough?.(s,report,gate)||null;
 const annualProjection=window.REPORT_READER_EXPORT?.annualDayReaderProjection?.(s,report);
 const annualRepeatFamily=window.REPORT_READER_EXPORT?.annualRepeatFamilyProjection?.(s,report,gate)||null;
 const careerDecade=window.REPORT_READER_EXPORT?.careerDecadeProjection?.(s,report,gate);
 const careerWorkstyle=window.REPORT_READER_EXPORT?.careerWorkstyleProjection?.(s,report,gate);
 const annualContinuation=window.REPORT_READER_EXPORT?.annualContinuationProjection?.(s,report,gate);
 const mbtiFreeMonthRepeat=window.REPORT_READER_EXPORT?.mbtiFreeMonthRepeatProjection?.(s,report,gate);
 const mbtiFreeMonthTarget=s.id==='saju_core'?window.REPORT_READER_EXPORT?.mbtiFreeMonthRepeatProjection?.(report.sections.find(x=>x.id==='mbti_contradiction'),report,gate):null;
 const mbtiProjections=window.REPORT_READER_EXPORT?.mbtiReaderProjections?.(s,report)||[];
 const mbtiMoneyContext=window.REPORT_READER_EXPORT?.mbtiMoneyContextProjection?.(s,report,gate)||null;
 const nativeMbtiRoleFamily=window.REPORT_READER_EXPORT?.nativeMbtiRoleFamilyProjection?.(s,report,gate)||null;
 const natalClash=window.REPORT_READER_EXPORT?.natalClashReaderProjection?.(s,report,gate)||null;
 const expressionFamily=window.REPORT_READER_EXPORT?.relationshipExpressionFamilyProjection?.(s,report,gate)||window.REPORT_READER_EXPORT?.relationshipPromiseProjection?.(s,report,gate)||null;
 const chapterSubtitle=genericFinal?.topics?.[s.id]?.subtitle?'<h3 class="report-chapter-subtitle">'+esc(genericFinal.topics[s.id].subtitle)+'</h3>':window.REPORT_READER_EXPORT?.verifiedChapterSubtitle?.(s,report,gate)||'';
 const readerProjected=projected!==s;s=projected;
 const topicParagraph=(text,index)=>{
  const projection=genericFinal?.topics?.[s.id]?.index===index?genericFinal.topics[s.id]:genericFollowthrough?.index===index?genericFollowthrough:genericCore?{text:genericCore.body[index],label:genericCore.bodyLabels[index]}:nativeHourRoleFamily?.index===index?nativeHourRoleFamily:nativeHourRoleFamily?.freeRecap?.index===index?nativeHourRoleFamily.freeRecap:careerDecade?.index===index?careerDecade:careerWorkstyle?.index===index?careerWorkstyle:annualProjection?.index===index?annualProjection:annualRepeatFamily?.index===index?annualRepeatFamily:mbtiMoneyContext?.projection?.index===index?mbtiMoneyContext.projection:nativeMbtiRoleFamily?.index===index?nativeMbtiRoleFamily:natalClash?.index===index?natalClash:expressionFamily?.index===index?expressionFamily:mbtiProjections.find(p=>p.index===index);
  if(mbtiFreeMonthRepeat?.index===index)return window.REPORT_READER_EXPORT.mbtiFreeMonthRepeatHtml(mbtiFreeMonthRepeat,false,projection&&!projection.formatOnly?window.REPORT_READER_EXPORT.readerParagraphHtml(projection.text,projection.label,true):'');
  if(projection?.formatOnly&&!readerProjected)return (window.REPORT_READER_EXPORT?.verifiedTopicHeadingHtml?.(s,index,report,gate)||'')+paragraph(projection.text);
  return projection?window.REPORT_READER_EXPORT.readerParagraphHtml(projection.text,projection.label,true):readerProjected?window.REPORT_READER_EXPORT.readerParagraphHtml(text,s.bodyLabels[index],true):
   (window.REPORT_READER_EXPORT?.verifiedTopicHeadingHtml?.(s,index,report,gate)||'')+paragraph(text);
 };
 const theme=themes[s.id]||['상세 분석','•',''];
 const blocks=list(s.body).map((text,index)=>({text,index,freeRecap:freeMonthRecap(s,index),repeat:window.REPORT_READER_EXPORT?.annualRepeatNote?.(report,s.id,s.bodyTopics?.[index])||''}))
  .filter(x=>typeof x.text==='string'&&x.text.trim());
 const withArt=new Set(['saju_core','money','career','relationship','stress','integrated_judgment','year_2027']);
 const character=withArt.has(s.id)?window.CHARACTER_ASSETS.detail(s.id,report,window.LIVE_REPORT_UI?.input?.()||{},s):'';
 const chapterTitle=readableChapterTitle(s.id,hasMbti);
 const judgment=String(genericFinal?.topics?.[s.id]?.keyJudgment||mbtiMoneyContext?.keyJudgment||nativeMbtiRoleFamily?.keyJudgment||nativeHourRoleFamily?.keyJudgment||mbtiProjections.find(p=>p.index===0)?.keyJudgment||careerWorkstyle?.keyJudgment||annualRepeatFamily?.keyJudgment||s.keyJudgment||'').trim();
 const questionOwner=s.id==='decision'||
  (choiceLinks?.decisionChapterId===null&&
   (choiceLinks?.related?.chapterId===s.id||
    (!choiceLinks?.related&&s.id==='saju_core'&&
     choiceLinks?.coreAnswer?.chapterId==='saju_core')));
 const selfReportedQuestion=questionOwner&&typeof report?.meta?.readerDecision==='string'
  ?report.meta.readerDecision.trim():'';
 const customerQuestionHtml=selfReportedQuestion?
  `<div class="reader-decision-note"><small>내가 직접 입력한 고민</small><p>${esc(selfReportedQuestion)}</p><small>직접 적어 주신 고민입니다. 사주로 알아낸 내용은 아닙니다.</small></div>`:'';

 return `<section class="section detail-section ${theme[2]}" id="detail-${esc(s.id)}" data-report-id="${esc(s.id)}"><header class="detail-head"><div><h2>${esc(chapterTitle)}</h2>${readerProjected?`<h3>${esc(s.title)}</h3>`:chapterSubtitle}</div>${character?`<div class="detail-symbol" aria-hidden="true">${character}</div>`:''}</header>${customerQuestionHtml}${judgment?paragraph(judgment):''}<div class="detail-copy">${blocks.map(({text,index,freeRecap,repeat})=>freeRecap?`<details class="copy-block free-month-recap" id="topic-${esc(s.id)}-${index}"${mbtiFreeMonthTarget?.target===index?' tabindex="-1"':''}><summary>기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음</summary>${topicParagraph(text,index)}</details>`:`<div class="copy-block" id="topic-${esc(s.id)}-${index}">${annualContinuation?.index===index?window.REPORT_READER_EXPORT.annualContinuationHtml(annualContinuation,false,repeat):`${repeat?`<small class="meta annual-repeat-note">${esc(repeat)}</small>`:''}${topicParagraph(text,index)}`}</div>`).join('')}</div></section>`;
}
function shareText(report,name,mbti,animal){const section=(report.sections||[]).find(s=>s.id==='saju_core');const core=(window.REPORT_READER_EXPORT?.coreReaderProjection?.(section,report)||section)?.keyJudgment||'';const hasMbti=mbti!=='모름';return `${name}님의 ${hasMbti?'사주 × MBTI':'사주'} 결과\n${hasMbti?mbti+' · ':''}${animal}\n${core}`}
function restart(){sessionStorage.removeItem('reportJobId');location.href=location.pathname}
function radarChart(rows){
 const center=160,radius=98;
 const point=(index,value)=>{const angle=(-90+index*72)*Math.PI/180;return [center+Math.cos(angle)*radius*value/100,center+Math.sin(angle)*radius*value/100]};
 const polygon=value=>rows.map((_,i)=>point(i,value).join(',')).join(' ');
 const points=rows.map(([,v],i)=>point(i,v));
 return `<svg class="radar-svg" viewBox="0 0 320 300" role="img" aria-label="${esc(rows.map(([l,v])=>l+' '+v+'점').join(', '))}"><defs><linearGradient id="radarFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#91b8ff" stop-opacity=".46"/><stop offset="100%" stop-color="#806bea" stop-opacity=".4"/></linearGradient></defs>${[100,75,50,25].map(v=>`<polygon points="${polygon(v)}" fill="${v===100?'#f5f8fd':'none'}" stroke="#dce4f0" stroke-dasharray="3 4"/>`).join('')}${rows.map((_,i)=>{const [x,y]=point(i,100);return `<line x1="160" y1="160" x2="${x}" y2="${y}" stroke="#e0e6ef"/>`}).join('')}<polygon class="radar-data" data-values="${rows.map(x=>x[1]).join(',')}" points="${points.map(p=>p.join(',')).join(' ')}" fill="url(#radarFill)" stroke="#3266fb" stroke-width="1.7"/>${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="#1b68fa" stroke="white"/>`).join('')}${rows.map(([label,v],i)=>{const [x,y]=[[160,29],[277,111],[251,256],[69,256],[43,111]][i];return `<text x="${x}" y="${y}" text-anchor="middle" class="radar-axis">${esc(label)}</text><text x="${x}" y="${y+22}" text-anchor="middle" class="radar-value">${v}</text>`}).join('')}</svg>`;
}
function render(report,target){
 window.REPORT_MONEY_DECISION_UI?.unmountReport?.();
 const gate=window.REPORT_VALIDATOR?.validate?window.REPORT_VALIDATOR.validate(report):{pass:true,errors:[]};
 if(!gate.pass)console.warn('[Client report quality warning]',gate.errors)
 const hasContract=report?.meta?.versions?.deliveryContract!==undefined||report?.meta?.deliveryContract!==undefined;
 if(gate.structuralPass===false||(hasContract&&(!gate.pass||gate.scopeVerification!=='verified-delivery-contract'))){
  target.innerHTML='<section class="section analysis-error"><h2>보고서의 제공 범위를 확인하지 못했습니다.</h2><p>기존 보고서를 다시 조회해 주세요. 새 유료 분석을 시작하지 않습니다.</p></section>';
  return gate;
 }
 const recapLabels=window.REPORT_READER_EXPORT?.verifiedConditionalRecapLabels?.(report,gate)||null;
 const genericFinal=window.REPORT_READER_EXPORT?.genericLearningFinalReader?.(report,gate)||null;
 const final=genericFinal?.final||window.REPORT_READER_EXPORT?.promiseSummaryProjection?.(report,gate)||report.finalJudgment;
 // The final summary is delivered separately from numbered chapters.
 // A validated completed summary gets its own unnumbered TOC shortcut.
 const hasFinalSummary=Array.isArray(final?.body)&&final.body.some(text=>typeof text==='string'&&text.trim())&&typeof final.closingQuestion==='string'&&Boolean(final.closingQuestion.trim());
 const balancedRecap=window.REPORT_READER_EXPORT?.balancedRecapProjection?.(report,gate)||null;
 const q1Summary=window.REPORT_READER_EXPORT?.q1SummaryAllocationProjection?.(report,gate)||null;
 const moneyFlow=window.REPORT_READER_EXPORT?.moneyQuestionFlowProjection?.(report,gate)||null;
 const input=window.LIVE_REPORT_UI?.input?.()||{};
 const [animal,,,animalName]=zodiacFor(report);
 const name=report?.meta?.name||input.name||'당신';
 const mbti=report?.meta?.mbti||input.mbti||'모름'; const hasMbti=mbti!=='모름'; const balance=report?.meta?.profileBalance; const axes=balance?.axes||{};
 const cover=report.cover||{}; const originalFirst=report.sections?.[0];
 const first=window.REPORT_READER_EXPORT?.coreReaderProjection?.(originalFirst,report)||originalFirst;
 const deliveredChapters=(report.sections||[]).length;
 const hasCountableTopics=deliveredChapters>0&&(report.sections||[]).every(s=>
  Array.isArray(s.bodyTopics)&&s.bodyTopics.length===s.body?.length&&
  s.body.every(text=>typeof text==='string'&&text.trim()));
 const deliveredTopics=hasCountableTopics?(report.sections||[])
  .reduce((count,section)=>count+section.bodyTopics.length,0):null;
 const alreadyFreeTopics=hasCountableTopics?(report.sections||[])
  .reduce((n,section)=>n+section.bodyTopics.filter((_,i)=>freeMonthRecap(section,i)).length,0):null;
 const disclosure=deliveredTopics===null?'':window.REPORT_READER_EXPORT?.valueDisclosureText?.(
  report?.meta?.deliveryContract?.valueDisclosure,'delivered',deliveredTopics,
  new Set(report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t))))||
  '무료 풀이와 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.';
 const scopeReader=deliveredTopics===null?'':window.REPORT_READER_EXPORT?.verifiedScopeDisclosureHtml?.(report,gate,deliveredTopics,new Set(report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t))))||'';
 // Index ONLY finished chapters. The paid source planner may legitimately
 // omit any annual domain, so a fixed 12-chapter navigation is misleading.
 const chapters=(report.sections||[]).filter(s=>s?.id&&Array.isArray(s.body)&&s.body.some(x=>typeof x==='string'&&x.trim()));
 // Return navigation is outside numbered chapters and excluded from full images.
 const returnContents='<div class="report-return-nav" data-share-exclude><a href="#report-reader-contents">목차로 돌아가기</a></div>';
 const choiceLinks=window.REPORT_BUYER_QUESTION_LINKS?.locateDelivered(report)||null;
 const showMoneyTool=typeof window.REPORT_MONEY_DECISION_UI?.mountReport==='function'&&
  gate.pass===true&&gate.structuralPass===true&&gate.scopeVerification==='verified-delivery-contract'&&
  report?.meta?.deliveryContract?.kind==='verified-adaptive-delivery-v1'&&
  ['적금을 유지할지 대출을 상환할지 고민입니다.','대출을 상환할지 적금을 유지할지 고민입니다.'].includes(report.meta.readerDecision)&&
  choiceLinks?.related?.chapterId==='money'&&choiceLinks.related.topicId==='spending';
 const moneyToolEntry=showMoneyTool?'<div class="report-money-tool-entry" data-share-exclude><p>이 도구는 한 번에 넣는 목돈 예금과 지금 갚을 대출 금액을 비교합니다. 매달 납입하는 적금은 계산하지 않습니다.</p><button type="button" class="money-local-button" id="openReportMoneyDecision" aria-haspopup="dialog" aria-controls="moneyDecisionDialog">목돈 예금과 대출 상환, 직접 계산하기 (사주와 별개)</button></div>':'';

 const choiceShortcut=choiceLinks?
  `<aside class="report-question-guide" data-share-exclude><strong>내 고민과 관련된 풀이</strong><p>아래에서 고민과 관련된 풀이를 바로 읽을 수 있습니다.</p><div class="report-question-guide-links">${choiceLinks.coreAnswer?`<a href="#topic-saju_core-${choiceLinks.coreAnswer.topicIndex}">태어난 시간으로 더 살펴본 선택</a>`:''}${choiceLinks.decisionChapterId?'<a href="#detail-decision">선택·결정 풀이</a>':''}${choiceLinks.related?`<a href="#topic-${esc(choiceLinks.related.chapterId)}-${choiceLinks.related.topicIndex}">고민에 대한 자세한 풀이</a>`:''}</div><small>직접 적어 주신 고민입니다. 사주만으로 어느 선택이 잘될지 알 수는 없습니다.</small>${moneyToolEntry}</aside>`:window.REPORT_READER_EXPORT?.unlinkedQuestionNoticeHtml?.(report,gate)||'';
 const quickLinks=[['saju_core','⌂','기본'],['mbti_contradiction','♙','성격'],['relationship','♡','관계'],['career','▣','일·직업'],['money','◎','재물'],['stress','◇','스트레스'],['year_2027','▥','2027년']]
  .filter(([id])=>chapters.some(s=>s.id===id));
 const integrated=(report.sections||[]).find(s=>s.id==='integrated_judgment');
 const pick=id=>{const s=(report.sections||[]).find(s=>s.id===id);return window.REPORT_READER_EXPORT?.coreReaderProjection?.(s,report)||s;}; const keyword=s=>{const t=String(s?.keyJudgment||'').replace(/[“”"'.,]/g,' ').replace(/\s+/g,' ').trim();const rules=[[/직접|확인|검증|시험/,'직접 확인'],[/결정|선택|판단/,'판단과 결정'],[/계획|준비|순서/,'계획과 실행'],[/책임|약속|원칙/,'책임과 원칙'],[/의견|표현|말하|설명/,'분명한 표현'],[/변화|새로운|새 방법|시도/,'변화 수용'],[/돈|수입|지출|재물/,'돈 관리'],[/일|업무|직업|성과/,'일과 성과'],[/관계|사람|상대|갈등/,'대인관계'],[/스트레스|압박|피로/,'압박 반응']];const found=rules.filter(([re])=>re.test(t)).map(([,label])=>label);return [...new Set(found)].slice(0,2).join(' · ')||'핵심 성향'}; const legacyTopInsights=(hasMbti?[['기본 성향',pick('saju_core')?.keyJudgment,'detail-saju_core'],['사주와 MBTI 비교',pick('mbti_contradiction')?.keyJudgment,'detail-mbti_contradiction'],['사주 × MBTI 최종 성향',pick('integrated_judgment')?.keyJudgment,'detail-integrated_judgment']]:[['기본 성향',pick('saju_core')?.keyJudgment,'detail-saju_core'],['사주의 다른 해석 관점',pick('mbti_contradiction')?.keyJudgment,'detail-mbti_contradiction'],['사주 최종 성향',pick('integrated_judgment')?.keyJudgment,'detail-integrated_judgment']]).filter(x=>x[1]); const topInsights=Array.isArray(cover.highlights)&&cover.highlights.length===3&&cover.highlights.every(h=>pick(h.sectionId))?cover.highlights.map(h=>[readableChapterTitle(h.sectionId,hasMbti),h.description,'detail-'+h.sectionId]):legacyTopInsights; const fallbackKeywords=[...new Set([pick('saju_core'),pick('mbti_contradiction'),pick('integrated_judgment'),pick('decision'),pick('relationship')].filter(Boolean).flatMap(s=>keyword(s).split(' · ')))].slice(0,5); const keywords=Array.isArray(cover.keywords)&&cover.keywords.length?cover.keywords.map(k=>String(k).replace(/^#+/,'')):fallbackKeywords; const balanceRows=[['사람/관계',axes.relationship],['일/성과',axes.achievement],['감정/마음',axes.emotion],['현실/계획',axes.planning],['독립/자유',axes.independence]].filter(x=>Number.isFinite(x[1])).map(([label,v])=>[label,Math.round(Math.max(0,Math.min(100,v)))]);
 document.body.classList.add('has-report');
 target.closest('.screen')?.classList.add('report-ready');
 target.innerHTML=`<section class="result-hero result-cover approved-cover">
<div class="hero-visual"><div class="hero-copy">
<div class="eyebrow">${hasMbti?'사주 × MBTI 분석 결과':'사주 분석 결과'}</div>
<h1 class="hero-name">${esc(name||'당신')}<small>님</small></h1>
<div class="hero-badges">${hasMbti?`<span class="mbti-badge">${esc(mbti)}</span>`:''}<span class="zodiac-badge">${window.CHARACTER_ASSETS.badge(report,input)}${esc(animal)}</span></div>
<h2 class="hero-quote">${esc(cover.headline||integrated?.title||first?.title||integrated?.keyJudgment||'')}</h2><p class="hero-description">${esc(moneyFlow?.coverDescription||window.REPORT_READER_EXPORT?.genericLearningScopeProjection?.(report,gate)?.coverDescription||cover.description||integrated?.keyJudgment||first?.keyJudgment||'')}</p>
${deliveredTopics===null?'':`<p class="meta report-delivered-scope">실제로 작성된 분석: ${deliveredChapters}개 장 · 세부 풀이 ${deliveredTopics}개${alreadyFreeTopics?' · 그중 출생월 복습 '+alreadyFreeTopics+'개':''}</p>${scopeReader||`<p class="meta">위 숫자는 전체 풀이 항목 수입니다. 무료 풀이와 일부 내용이 겹치므로 모두 새로운 유료 해석이라는 뜻은 아닙니다.</p><p class="meta report-value-disclosure">${esc(disclosure)}</p>`}`}
</div>
<div class="hero-character" aria-label="사주 결과 캐릭터">${window.CHARACTER_ASSETS.hero(report,input)}</div>
</div>
${choiceShortcut}
<div class="keyword-strip"><strong>💡 한눈에 보는 키워드</strong>${keywords.map(k=>`<span> #${esc(k)}</span>`).join('')}</div>
<div class="cover-insights">${topInsights.map(([label,value,targetId],i)=>`<button type="button" class="cover-insight insight-${i+1}" data-target="${targetId}"><span><em class="insight-icon" aria-hidden="true">${['🌱','💡','⭐'][i]}</em></span><strong>${esc(label)}</strong><p class="insight-description">${esc(value)}</p><img class="insight-art" src="/assets/result/insight-${i+1}.webp" alt="" width="200" height="150" loading="lazy"><small class="insight-arrow" aria-hidden="true">›</small></button>`).join('')}</div>

${balanceRows.length===5?`<div class="cover-dashboard"><p class="meta balance-source-note">다음 수치는 ${hasMbti?'사주 계산값과 직접 입력한 MBTI를':'사주 계산값을'} 정해진 규칙으로 표시한 참고 지표입니다. 실제 성격·능력이나 행동 빈도를 측정한 점수가 아닙니다.</p><div class="balance-mini"><div class="balance-title"><strong>성향 밸런스</strong><button type="button" class="chart-info" aria-controls="profileScoreNote" aria-label="성향 점수 설명" aria-expanded="false">i</button></div>${balanceRows.map(([label,v],i)=>`<div class="balance-row axis-${i}"><span><em aria-hidden="true">${['👥','📊','❤️','🎯','🌿'][i]}</em>${esc(label)}</span><i><b style="width:${v}%"></b></i><strong>${v}%</strong></div>`).join('')}</div><div class="trait-map"><div class="balance-title"><strong>${hasMbti?'사주 × MBTI':'사주'} 성향 지도</strong><button type="button" class="chart-info" aria-controls="profileScoreNote" aria-label="성향 점수 설명" aria-expanded="false">i</button></div>${radarChart(balanceRows)}</div><p id="profileScoreNote" class="chart-explanation" hidden>두 차트는 같은 다섯 가지 참고 지표를 보여줍니다. ${hasMbti?'사주 계산값과 MBTI를':'사주 계산값을'} 정해진 규칙으로 표시한 값입니다. 성격·능력·행동 빈도나 성공 확률을 측정한 점수가 아닙니다.</p></div>`:''}
<div class="share-actions" data-share-exclude><div><strong>내 결과, 한 장으로 공유하기</strong><small>지금 보이는 첫 페이지를 이미지로 담습니다</small></div><div class="share-buttons"><button type="button" id="shareReport">결과 공유</button><button type="button" id="saveReportImage">이미지 저장</button></div><p id="shareStatus" role="status" aria-live="polite"></p></div>
<button class="full-analysis-cta" id="viewFullReport" type="button"><strong>전체 분석 이어서 보기</strong><small>실제로 작성된 ${chapters.length}개 장의 해석을 확인합니다</small><b aria-hidden="true">›</b></button>
<nav class="result-nav" aria-label="분석 항목 바로가기">${quickLinks.map(([id,icon,label])=>`<button data-target="detail-${esc(id)}" ${id==='saju_core'?'class="nav-summary"':''}>${icon}<span>${esc(label)}</span></button>`).join('')}</nav>
<nav class="report-contents" aria-label="실제 작성된 보고서 목차" data-share-exclude><h3 id="report-reader-contents" tabindex="-1">내 보고서 목차</h3><p>생성된 분석만 표시합니다. 누르면 해당 장으로 이동합니다.</p><ol>${chapters.map((chapter,i)=>{const n=chapter.body.filter((x,i)=>typeof x==='string'&&x.trim()).length;const hasRecap=chapter.body.some((x,i)=>typeof x==='string'&&x.trim()&&freeMonthRecap(chapter,i));const title=readableChapterTitle(chapter.id,hasMbti);return `<li><a href="#detail-${esc(chapter.id)}"><span class="report-contents-number">${String(i+1).padStart(2,'0')}</span><span class="report-contents-name">${esc(title)}</span><small>작성 ${n}개${hasRecap?' · 출생월 복습 1개':''}</small></a></li>`}).join('')}</ol>${hasFinalSummary?'<a class="report-summary-shortcut" href="#report-final-summary"><span class="report-contents-name">총평 바로 보기</span><small>마지막 정리와 결론</small></a>':''}</nav>
${report.meta?.calculationNote?`<details class="chart-explanation"><summary>계산 기준과 해석 범위</summary><p>${esc(report.meta.calculationNote)}</p></details>`:''}</section>`+report.sections.map(s=>section(s,hasMbti,report,choiceLinks,gate,genericFinal)+returnContents).join('')+
 `<section class="section final-card"${hasFinalSummary?' id="report-final-summary" tabindex="-1"':''}><h2>총평</h2>${q1Summary?window.REPORT_READER_EXPORT.q1SummaryAllocationHtml(q1Summary,false):`${final?.headline?paragraph(final.headline):''}${moneyFlow?window.REPORT_READER_EXPORT.moneyQuestionFlowHtml(moneyFlow,false):list(final?.body).map(paragraph).join('')}${balancedRecap?window.REPORT_READER_EXPORT.balancedRecapHtml(balancedRecap,false):`${recapLabels?`<p class="conditional-recap-note">${esc(recapLabels.note)}</p>`:''}${list(final?.strengths).length?`<div class="final-strengths"><p><strong>${esc(recapLabels?.strengths||'강점')}</strong></p><ul>${list(final.strengths).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${list(final?.watchouts).length?`<div class="final-watchouts"><p><strong>${esc(recapLabels?.watchouts||'주의점')}</strong></p><ul>${list(final.watchouts).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}`}${list(final?.routines).length?`<div class="routine-list"><p><strong>실천 방법</strong></p>${list(final.routines).map((x,i)=>`<article class="routine"><span>0${i+1}</span><div><strong>${esc(x.trigger)}</strong><p>${esc(x.action)}</p><small>${esc(x.reason)}</small></div></article>`).join('')}</div>`:''}<div class="final-conclusion"><p class="quote">${esc(final.closingQuestion)}</p></div>`}</section>${hasFinalSummary?returnContents:''}<div class="share-actions full-report-share" data-share-exclude><div><strong>전체 사주 공유하기</strong><small>첫 페이지부터 최종 정리까지 모두 담습니다. 이름과 풀이 내용이 함께 공유됩니다.${report.meta?.readerDecision?' 직접 입력한 고민도 포함됩니다.':''}</small></div><div class="share-buttons"><button type="button" id="shareFullReport">전체 사주 공유하기</button><button type="button" id="saveFullReport">전체 사주 저장하기</button></div><p id="fullShareStatus" role="status" aria-live="polite">여러 장의 이미지로 공유 · 미지원 기기는 ZIP으로 저장</p></div><div class="report-end-actions"><button class="btn primary" id="saveReadableReport" type="button">읽기용 전체 보고서 저장</button><button class="btn ghost" id="saveReportForReview" type="button">보고서 원문 저장</button><button class="btn ghost" id="restartReport" type="button">처음부터 다시 하기</button><p class="meta">읽기용 저장은 인터넷 없이 열 수 있는 HTML 파일입니다. 개인 정보가 포함될 수 있으며 브라우저 인쇄로 PDF 저장도 가능합니다. JSON 원문은 검토용입니다.</p></div>`;
 window.REPORT_MONEY_DECISION_UI?.mountReport?.(target.querySelector('#openReportMoneyDecision'),report);
 target.querySelectorAll('.mbti-free-month-link').forEach(link=>link.addEventListener('click',()=>{const details=target.querySelector(link.getAttribute('href'));if(details)details.open=true;}));
 target.querySelectorAll('.chart-info').forEach(btn=>btn.addEventListener('click',()=>{const note=target.querySelector('.chart-explanation');note.hidden=!note.hidden;target.querySelectorAll('.chart-info').forEach(b=>b.setAttribute('aria-expanded',String(!note.hidden)))}));
 const navButtons=[...target.querySelectorAll('.result-nav button')]; const markNav=()=>{let active=navButtons[0];if(!active)return;navButtons.forEach(btn=>{const el=document.getElementById(btn.dataset.target);if(el&&el.getBoundingClientRect().top<=140)active=btn});navButtons.forEach(btn=>btn.classList.toggle('on',btn===active))}; markNav();window.addEventListener('scroll',markNav,{passive:true}); target.querySelectorAll('.cover-insight,.cover-more').forEach(btn=>btn.addEventListener('click',()=>document.getElementById(btn.dataset.target)?.scrollIntoView({behavior:'smooth',block:'start'})));
 target.querySelector('#viewFullReport')?.addEventListener('click',()=>target.querySelector('.detail-section')?.scrollIntoView({behavior:'smooth',block:'start'})); target.querySelectorAll('.result-nav button').forEach(btn=>btn.addEventListener('click',()=>document.getElementById(btn.dataset.target)?.scrollIntoView({behavior:'smooth',block:'start'}))); window.REPORT_SHARE?.mount(target.querySelector('.approved-cover'),shareText(report,name,mbti,animal));window.REPORT_SHARE?.mountFull?.(target); target.querySelector('#saveReadableReport')?.addEventListener('click',()=>window.REPORT_READER_EXPORT?.save(report)); target.querySelector('#saveReportForReview')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({status:'ready',report},null,2)],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='saju-mbti-report-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}); target.querySelector('#restartReport')?.addEventListener('click',restart);
 requestAnimationFrame(()=>{target.querySelectorAll('.cover-insight,.full-analysis-cta,.result-nav button,.detail-section').forEach(el=>el.classList.add('ui-ready'))});
 return gate
}
return {render};})();window.REPORT_RENDERER=REPORT_RENDERER;


