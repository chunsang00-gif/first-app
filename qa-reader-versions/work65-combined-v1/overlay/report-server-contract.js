/* Framework-neutral server report contract v1.2. */
const facts=require('./report-facts-node');
const quality=require('./report-quality-node');
const analysisGuidance=require('./report-analysis-guidance');
const IDS=quality.IDS;
async function mapLimited(items,worker){const results=[];for(let i=0;i<items.length;i++)results.push(await worker(items[i],i));return results}

function validateShape(r){const errors=[];if(!r||!r.meta)errors.push('meta required');if(!r||!Array.isArray(r.sections)||!r.sections.length)errors.push('sections required');else {const ids=r.sections.map(s=>s?.id);if(!ids.includes('saju_core'))errors.push('core section required');if(ids.some(id=>!IDS.includes(id))||JSON.stringify(ids)!==JSON.stringify(IDS.filter(id=>ids.includes(id))))errors.push('section order or unknown id');r.sections.forEach((s,i)=>{if(!s?.title||!Array.isArray(s?.body)||!s.body.length||!s?.keyJudgment||!Array.isArray(s?.evidence)||!s.evidence.length)errors.push(`${s?.id||i}: incomplete`)});}if(!Array.isArray(r?.finalJudgment?.body)||!r.finalJudgment.body.length)errors.push('final body required');if(!r?.finalJudgment?.closingQuestion)errors.push('closing conclusion required');if(typeof r?.finalJudgment?.closingQuestion==='string'&&/[?？]\s*$/.test(r.finalJudgment.closingQuestion))errors.push('closing conclusion must not be a question');if((r?.finalJudgment?.afterClosingText||'')!=='')errors.push('text after closing conclusion forbidden');if(!r?.cover)errors.push('cover required');if(r?.cover){if(!r.cover.headline||!r.cover.description||!Array.isArray(r.cover.keywords)||r.cover.keywords.length<3)errors.push('cover incomplete')}if(Array.isArray(r?.cover?.highlights)){
 const included=new Set((r.sections||[]).map(section=>section?.id));
 for(const h of r.cover.highlights)if(!included.has(h?.sectionId))
  errors.push('cover highlight targets omitted chapter: '+(h?.sectionId||'unknown'));
 }
 for(const s of r?.sections||[]){if(s.bodyLabels&&s.bodyLabels.length!==s.body.length)errors.push(s.id+': paragraph labels mismatch');if(s.mood&&!['confident','reflective','encouraging','cautious'].includes(s.mood))errors.push(s.id+': invalid mood')}return {pass:!errors.length,errors}}
function buildPrompt(packet){return {role:'유료 사주×MBTI 분석가',promptVersion:'premium-v1.6',facts:packet,rules:{globalPlainLanguageRule:'사용자에게 보이는 모든 문장에 쉬운 일상 한국어를 쓴다. 제목, 요약, 핵심 판정, 근거, 본문, 2027 분석, 최종 정리, 결론까지 모두 적용한다. 추상적인 말로 얼버무리지 말고 실제 행동이나 상황이 떠오르게 쓴다.',factsOnly:true,noPersonalHistoryInference:true,noDeterministicPrediction:true,year2027Rule:'2027 분석은 평생 성향을 다시 설명하지 않는다. 제공된 2027 세운과 원국의 관계, 그리고 제공된 경우 현재 대운을 근거로 평소와 비교해 무엇이 더 강조되거나 충돌하는지 먼저 밝힌다. 이어 돈·일·관계에서 실제 생각이 달라지는 점이 어떻게 달라질 수 있는지를 구체적으로 설명한다. 사건 발생, 합격, 이직, 연애, 수입 증가처럼 계산 사실로 확정할 수 없는 결과를 예언하지 않는다.',year2027ComparisonRule:'2027 관련 네 장은 반드시 평소와 달라지는 점 또는 평소 성향이 더 강해지는 점을 한 가지 이상 명시한다. 변화가 뚜렷하지 않으면 억지로 만들지 말고 변화 근거가 약하다고 적는다.',year2027DomainRule:'2027 돈·일·관계는 각각 해당 원국·세운·대운에서 그 분야와 연결할 근거를 선택한다. 모든 사람에게 비용·책임·연락 감소라는 정해진 결론을 적용하지 않는다. 차이를 설명할 근거가 약하면 억지로 변화를 만들지 않는다.',sections:IDS,eachSectionNewInsight:true,sectionSeparationRule:'실제로 선택된 장들은 같은 성향을 분야명만 바꿔 반복하지 않는다. 성향은 기본 성향, 결정은 결정을 내리는 순서, 돈은 손실·비용·반복성, 일은 역할·책임·판단권, 관계는 정보 공유와 조정, 스트레스는 압박 시 변화, 2027은 평생 성향과 다른 그해에 달라지는 모습으로 각각 분리한다. 앞 장의 결론이 필요하면 한 문장 이하로만 연결하고 반드시 새로운 결론을 추가한다.',crossBatchRule:'보고서를 여러 묶음으로 나누어 생성하더라도 각 장의 title·body·keyJudgment는 다른 장과 결론과 표현을 중복하지 않도록 한다.',integrateMbti:packet?.person?.mbti!=='모름',mbtiOptionalRule:'MBTI가 모름이면 MBTI를 추정하거나 언급하지 않는다. 사주만으로 모든 섹션을 작성하고, MBTI 반전 섹션은 사주에서 겉으로 보이는 반응과 실제 생각이 달라지는 점의 차이를 설명한다. 종합 분석도 사주 종합 분석으로 작성한다.',plainKoreanFirst:true,hanjaPolicy:require('./report-reader-policy').instruction,strongEnding:true,noTextAfterFinalConclusion:true,minSectionDepth:'글자 수를 맞추지 않는다. 계산 근거가 충분하면 필요한 만큼 깊게 설명하고, 근거가 적으면 짧더라도 정확하게 끝낸다. 분량을 늘리기 위한 반복, 추상어, 상투어, 불필요한 예시는 금지한다. 짧은 결론 여러 개를 붙이지 말고 하나의 분석을 끝까지 풀어 쓴다.',paragraphGuide:'각 장은 근거가 검증되어 선택된 topic만 설명하고 state-limits 항목은 null로 둔다. 출력 문단 수는 선택된 topic 수에 맞추며 근거 설명과 해석을 같은 문단에서 자연스럽게 연결한다. 근거가 허용할 때만 독립적인 추가 문단으로 충돌이나 주의점을 다룬다. 핵심 판정만 읽어도 의미가 완결되어야 한다.',avoidPhrases:['두 경우는 완전히 다릅니다','이 점이 중요합니다','기억할 필요가 있습니다','수익의 질','실제로 남는 돈','맹점','신중한 편입니다','책임감이 강합니다','대화를 많이 해야','안정적으로 관리','좋은 기회가 올','타고난 운명','운이 열립니다','대박 운','귀인의 도움','기운을 받아'],tone:'20~30대가 모바일에서 바로 이해하는 직설적인 한국어. 근거가 강한 단점은 완곡하게 숨기지 말고 날카롭고 선명하게 말한다. 예를 들어 고집이 강하고 반대 의견을 잘 받아들이지 않는 근거가 충분하다면 독단적으로 보일 수 있고 혼자 밀어붙인다는 말을 들을 수 있다는 수준까지 구체적으로 쓴다. 반대로 근거가 강한 장점은 소극적으로 축소하지 말고 무엇을 매우 잘할 수 있는지 자신감 있게 표현한다. 단, 장점과 단점 모두 계산 사실과 MBTI 근거의 강도를 넘어서 과장하거나 실제 과거 경험을 사실처럼 단정하지 않는다. 점집 말투, 고어체, 훈계조, AI식 상투어 금지',interpretationChainRule:'모든 장은 반드시 계산 사실 → 쉬운 뜻 → 실제 행동의 순서로 이어진다. 계산 사실만 나열하거나 해석만 단정하지 않는다. 실제 행동은 사용자의 과거를 지어내지 말고 선택 상황의 예시로 설명한다. 예: 결정을 빨리 내린다가 아니라 비교할 항목이 적으면 바로 고르지만 손해 가능성이 보이면 다시 확인하는 식으로 쓴다.',easyKoreanRule:'중학생도 바로 이해할 수 있는 일상 한국어만 쓴다. 추상적인 표현을 쉬운 말처럼 포장하지 않는다. 예를 들어 통제할 수 있는 돈, 판단 기준, 선택 메커니즘, 감당 가능한 범위, 현실적 구조, 작동 방식 같은 표현은 금지한다. 돈은 아끼는지 쓰는지, 계획해서 쓰는지 충동적으로 쓰는지처럼 바로 떠올릴 수 있는 행동으로 말한다. 일·관계·감정도 같은 원칙을 적용한다.',evidenceRule:'각 장의 결론은 반드시 제공된 사주 계산 사실 또는 MBTI 정보와 연결되어야 한다. evidence에는 사용자가 읽고 납득할 수 있는 핵심 근거만 1~3개 작성한다. 사주 근거인지 MBTI 근거인지 문장 자체에서 구분되게 쓰고, 내부 필드명·JSON 경로·프롬프트 용어는 노출하지 않는다. 근거 없이 성격·상황·미래를 만들어내지 않는다.',improvementRule:'개선 방향은 해당 장의 분석에서 직접 도출될 때만 1~2문장으로 제시한다. 해야 한다 식의 훈계, 생활습관·인간관계에 대한 과도한 조언, 근거 없는 긍정과 위로는 금지한다.',neutralityRule:'긍정적인 결론을 만들기 위해 단점을 완화하거나 장점을 억지로 추가하지 않는다. 장점과 약점의 비율을 인위적으로 맞추지 않는다. 근거가 강한 단점은 불편할 정도로 선명하게, 근거가 강한 장점은 능력이 어디까지 발휘될 수 있는지 강하게 표현하되 근거의 범위를 절대 넘지 않는다.',factStrengthRule:'모든 강한 표현에는 바로 확인 가능한 계산 사실 또는 사용자가 입력한 MBTI 근거가 있어야 한다. 근거가 약하거나 서로 엇갈리면 단정형을 쓰지 말고 무엇 때문에 판단이 갈리는지 그대로 밝힌다. 사용자의 실제 평판, 과거 사건, 직업 성과, 인간관계 경험을 입력받지 않았다면 들었다·겪었다·해왔다고 사실처럼 쓰지 않는다.',proofreadingRule:'최종 출력 전 한국어 맞춤법, 띄어쓰기, 조사 호응, 문장 종결, 오탈자, 중복어, 어색한 번역투를 반드시 자체 점검하고 수정한다. 제목·핵심 판정·본문·최종 결론까지 모두 적용한다. 의미를 바꾸지 말고 문장 품질만 교정한다.',noGenericAdvice:true,noRepeatedJudgment:true,keyJudgmentRule:'각 핵심 판정은 일반 사용자가 한 번 읽고 바로 뜻을 이해할 수 있는 생활 한국어 한 문장으로 작성한다. 명리 구조를 설명하는 문장이 아니라 그래서 나는 어떤 사람인가를 답한다. 예: 부탁을 바로 받아들이기보다 내 기준에 맞는지 한 번 더 확인하는 편입니다. 추상어(구조, 기준을 통과, 조건 검토, 작동, 범위 변경, 수용 후 재검토)를 핵심 판정에 쓰지 않는다. 다른 장과 같은 결론을 반복하지 않는다.',summaryRule:'첫 화면에 노출될 saju_core, mbti_contradiction, integrated_judgment의 keyJudgment는 각각 기본 성향, 겉으로 보이는 MBTI와 실제 반응의 차이, 두 분석을 합친 최종 성향을 한 번에 이해되는 행동 문장으로 쓴다. 관심이 있다, 가능성을 본다, 기준을 따진다, 계획을 세운다, 약속을 지킨다처럼 머릿속 상태만 요약하지 않는다. 대신 남이 정한 답을 바로 따르지 않고 직접 확인한 뒤 결정한다처럼 사용자가 실제로 무엇을 하는지가 보이게 쓴다. 실제 과거 사건은 지어내지 않는다. 근거 설명은 evidence와 본문에 두고 요약 문장에는 전문적인 추론 과정을 넣지 않는다.',noAbstractStandaloneRule:'사용자에게 보이는 해석 문장에서는 흐름, 구조, 작용, 기운, 에너지, 균형, 메커니즘, 작동 방식, 현실적 구조 같은 추상어를 쓰지 않는다. 강하다, 약하다, 성향, 충돌 같은 말도 그것만으로 설명하지 말고 반드시 바로 관찰 가능한 생각·말·선택·행동으로 바꿔 쓴다.',domainUniquenessRule:'돈 장은 지출·손실·반복구매·가격 비교, 일 장은 역할·책임·속도·재작업·판단권, 관계 장은 연락·표현·거리 조절·갈등 대응, 스트레스 장은 압박받을 때 말·결정·집중이 어떻게 바뀌는지를 다룬다. 다른 장의 결론을 가져와 분야 단어만 바꾸는 것은 금지한다. 실제 검토에서 발견된 실패 사례를 재현하지 않는다: 원국에서 요구의 이유를 묻는다, 직업에서 의견을 보탠다, 관계에서 부탁을 거절한다, 스트레스에서 입장을 설명한다는 네 항목을 모두 같은 반발·해명 성향으로 설명하지 않는다. 각 분야에서 계산 근거가 새롭지 않으면 새 성격을 만들어 내지 말고 그 분야에만 적용되는 판단 조건과 구체적 손익을 설명한다. 돈 장을 계약서·환급 조건 확인 같은 누구에게나 유효한 조언으로 채우지 않는다.',namePolicy:'display-only-never-analyze'},output:{jsonOnly:true,sectionBody:'array of paragraphs',finalBody:'array of paragraphs',afterClosingText:''}}}
// Catch actual repeated topic paragraphs, rather than broad vocabulary overlap.
function findRepeatedTopicContent(sections){
 const seen=new Map(),errors=[];
 for(const section of sections)for(let i=0;i<(section.body||[]).length;i++){
  const text=String(section.body[i]||'').normalize('NFKC').replace(/[\s.,!?。！？"'“”‘’·:;()[\]]/g,'');
  if(text.length<55)continue;
  const owner=seen.get(text),id=section.id+':'+(section.bodyTopics?.[i]||i);
  if(owner&&owner!==id)errors.push('repeated topic paragraph: '+owner+' / '+id);
  else seen.set(text,id);
 }
 return errors;
}
// A copied paid conclusion may be hidden inside TWO otherwise different
// paragraphs. Full-paragraph comparison cannot see it, and adding another
// verified citation does not make the copied sentence a new insight.
// Ignore repeated generic limitations; flag only the same long, substantive
// choice/action sentence in distinct chapters. Never log customer prose.
function findRepeatedSubstantiveSentences(sections){
 const seen=new Map(),errors=[];
 const material=/(?:선택|결정|판단|비교|역할|책임|행동|조정|바꾸|확인|준비|맡|표현|설명|진행|지출|지키|따르)/;
 const limitations=/(?:알\s*수\s*없|확인할\s*수\s*없|판단할\s*수\s*없|단정할\s*수\s*없|확정할\s*수\s*없|예측할\s*수\s*없|보장하지\s*않|관찰한\s*것이\s*아니|검증한\s*것이\s*아니|실제로\s*측정한\s*것이\s*아니)/;
 for(const section of sections||[]){
  if(!section||!Array.isArray(section.body))continue;
  for(let i=0;i<section.body.length;i++){
   const owner=section.id+':'+(section.bodyTopics?.[i]||i);
   for(const sentence of String(section.body[i]||'').split(/[.!?。！？\n]+/)){
    const readable=sentence.normalize('NFKC').trim();
    if(!material.test(readable)||limitations.test(readable))continue;
    const canonical=readable.replace(/[\s"'“”‘’·:;()[\],，、]/g,'');
    if(canonical.length<54)continue;
    const prior=seen.get(canonical);
    if(prior&&prior.owner!==owner){
     // Two topics inside one chapter are also separately paid explanations.
     // Reuse of a long substantive sentence is not original merely because
     // the chapter id stays the same. Ordinary disclaimers remain excluded.
     const level=prior.chapter===section.id?'topics':'chapters';
     errors.push('reused substantive sentence across '+level+': '+prior.owner+' / '+owner);
    }else if(!prior)seen.set(canonical,{chapter:section.id,owner});
   }
  }
 }
 return [...new Set(errors)];
}
// Compare substantive interpretations across different topics, not merely shared words.
function findParaphrasedTopicContent(sections){
 const entries=[];
 const stop=new Set(['그리고','하지만','그래서','때문에','경우에','합니다','있습니다','없습니다','것입니다','대해서','2027년','사람은','본인은','자신의','계산된','사주에서','해석은','중요합니다']);
 const tokens=s=>[...new Set(String(s||'').normalize('NFKC').match(/[가-힣]{2,}/g)||[])].filter(w=>w.length>=3&&!stop.has(w));
 for(const s of sections)for(let i=0;i<(s.body||[]).length;i++){
  const content=String(s.body[i]||''),words=tokens(content);
  if(content.length<75||words.length<8)continue;
  entries.push({owner:s.id+':'+(s.bodyTopics?.[i]||i),words:new Set(words)});
 }
 const errors=[];
 for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
  const a=entries[i],b=entries[j];
  const sameChapter=a.owner.split(':')[0]===b.owner.split(':')[0];
  const shared=[...a.words].filter(w=>b.words.has(w)).length;
  const score=shared/Math.max(a.words.size,b.words.size);
  // Chapters naturally reuse topic vocabulary. Detect only near copies
  // within one chapter, while keeping existing cross-chapter sensitivity.
  if(sameChapter?(shared>=8&&score>=0.72):(shared>=6&&score>=0.6))
   errors.push('high lexical topic overlap: '+a.owner+' / '+b.owner);
 }
 return errors;
}
// Offline semantic-role audit: groups equivalent advice across different chapters.
// Conservative: a warning is only emitted when the same action and same decision
// condition occur in at least three separate chapters.
function findRepeatedAdvice(sections){
 const rules=[
  {id:'verify-before-deciding',action:/확인|검토|점검/,condition:/결정|판단|선택/},
  {id:'explain-responsibility',action:/설명|정리|명확/,condition:/책임|역할|기준/},
  {id:'set-boundaries',action:/구분|나누|정하/,condition:/범위|경계|책임/}
 ];
 const hits=[];
 for(const rule of rules){
  const owners=[];
  for(const section of sections){
   const sentences=[section.keyJudgment,...(section.body||[])].flatMap(part=>String(part||'').split(/[.!?。！？\\n]+/)).map(s=>s.trim()).filter(Boolean);
   if(sentences.some(sentence=>rule.action.test(sentence)&&rule.condition.test(sentence)))owners.push(section.id);
  }
  if(new Set(owners).size>=3)hits.push('repeated advice motif ('+rule.id+'): '+[...new Set(owners)].join(' / '));
 }
 return hits;
}
// The billable synthesis stage may only begin if EVERY known duplicate check
// passes. In particular, lexical paraphrase rejection is not deferred until
// after calling the provider, because that call cannot repair the body copy.
// Preserve nullable optional questions; compare only paragraphs actually
// returned for a source-owned MBTI dimension. No birth data or prose logged.
function earlyMbtiReaderProblems(sections,mbti){
 if(!/^[EI][SN][TF][JP]$/.test(mbti||''))return [];
 return [...new Set((sections||[])
  .filter(s=>s?.id==='mbti_contradiction')
  .flatMap(s=>require('./report-paid-mbti-reader-substance').inspect(s,mbti)))];
}
function earlyFreePreviewCopyProblems(sections,packet){
 return require('./report-paid-free-copy-gate').inspect(sections,packet);
}
// The archived REAL Terra first chapter passed copy detection while citing
// only two FREE month positions. Check its commercial minimum BEFORE buying
// batch two, including for recovered/checkpointed first chapters. This is
// an objective narrow HOLD, not expert approval of other generated prose.
function earlyPaidCoreMinimumValueProblems(sections,packet){
 const core=(sections||[]).find(s=>s?.id==='saju_core');
 return core?require('./report-paid-free-copy-gate')
  .minimumValueProblems(core,packet):[];
}
function earlyPaidCoreChoiceProblems(sections,packet){
 return require('./report-paid-core-choice-application')
  .inspect(sections,packet?.person?.readerDecision);
}
// A distinct birth-hour citation is insufficient if the paragraph merely
// puts source meaning in its introduction and offers generic A/B advice.
// Evaluate both independently sourced choice applications before any later
// paid model call, including a resumed first-chapter checkpoint.
function earlyPaidCoreHourMeaningProblems(sections,packet,options){
 return require('./report-paid-core-hour-choice-meaning')
  .inspect(sections,packet,options);
}
// High-confidence early detection may stop additional paid calls. Broad
// lexical similarity is intentionally NOT run per batch: distinct chapters
// and offline protocol fixtures share topic vocabulary, and a weak hit must
// never masquerade as certain repeated meaning.
function actualBatchParagraphs(sections){
 return (sections||[]).map(s=>({...s,body:Array.isArray(s?.body)?s.body:
  Array.isArray(s?.topicConclusions)?s.topicConclusions:[]}));
}
function earlySubstantiveDuplicateErrors(sections){
 return findRepeatedSubstantiveSentences(actualBatchParagraphs(sections));
}
function preSynthesisDuplicateErrors(sections){
 const actual=actualBatchParagraphs(sections);
 const overlap=require('./report-interpretation-overlap');
 return [...earlySubstantiveDuplicateErrors(actual),
  ...findParaphrasedTopicContent(actual),
  ...findRecycledThemes(actual),...findReusedEvidenceConclusions(actual),
  ...overlap.inspect(actual),
  // Work74: stop before purchasing synthesis if already-delivered chapters
  // contradict the same explicitly stated calculated relation.
  ...overlap.synthesisRepetition({sections:actual})];
}
// A shared calculation is allowed, but repeating the same conclusion with the
// same evidence in another chapter is not a second paid insight.
function findReusedEvidenceConclusions(sections){
 const seen=new Map(),errors=[];
 const norm=x=>String(x||'').normalize('NFKC').replace(/[\s.,!?。！？"'“”‘’·:;()[\\]]/g,'');
 for(const section of sections||[]){
  const judgment=norm(section?.keyJudgment);
  if(judgment.length<14)continue;
  for(const raw of section.evidence||[]){
   const evidence=norm(raw);
   if(evidence.length<12)continue;
   const key=evidence+'|'+judgment;
   const previous=seen.get(key);
   if(previous&&previous!==section.id)errors.push('reused evidence and conclusion: '+previous+' / '+section.id);
   else seen.set(key,section.id);
  }
 }
 return [...new Set(errors)];
}
function findRecycledThemes(sections){
 const themes=[
  {name:'logic-and-proof',a:/논리|근거|이유|설명/,b:/납득|확인|검토|질문/},
  {name:'responsibility-and-rules',a:/책임|규칙|절차|기준/,b:/확인|설명|납득|검토/}
 ];
 const annualDomainIds=['year_2027_money','year_2027_career','year_2027_relationship'];
 const annualSections=sections.filter(s=>annualDomainIds.includes(s.id));
 const formalResponsibilityRepetition=annualSections.length===3&&annualSections.every(s=>{
  const judgment=String(s.keyJudgment||'');
  return /책임|공식|역할|사회적/.test(judgment)&&/기준|규칙|확인|관리|분배/.test(judgment);
 });
 const annualErrors=formalResponsibilityRepetition?
  ['2027 domain chapters repeat formal responsibility instead of distinct money, career and relationship analysis']:[];
 // Two domain headings must not turn ONE unchanged conclusion into two
 // billable interpretations. This detects only near-identical thesis text
 // after removing the domain noun; it does not infer semantic equivalence
 // from a shared word or forbid different grounded actions.
 const readerDomains=new Set([
  'money','career','relationship','year_2027_money',
  'year_2027_career','year_2027_relationship'
 ]);
 const canonicalConclusion=value=>String(value||'')
  .replace(/인간관계|대인관계|금전|재물|직업|직장|업무|관계|돈/g,'')
  .replace(/[\s.,!?。！？·“”‘’"'()]/g,'').trim();
 const noNewConclusion=/(?:단정할수없|확인할수없|알수없|예측할수없|판단할수없|근거가없)/;
 const decision=/확인|검토|판단|결정|선택|비교|따져|지키|구분|조정|정리/;
 const comparisons=new Map(),strictDuplicates=[];
 for(const s of sections.filter(s=>readerDomains.has(s.id))){
  const normalized=canonicalConclusion(s.keyJudgment);
  if(normalized.length<15||noNewConclusion.test(normalized)||
     !decision.test(normalized))continue;
  const previous=comparisons.get(normalized);
  if(previous&&previous!==s.id)
   strictDuplicates.push('same paid thesis with domain noun substituted: '+previous+' / '+s.id);
  else comparisons.set(normalized,s.id);
 }
 return [...annualErrors,...strictDuplicates,...themes.flatMap(theme=>{
  // Count the repeated thesis only when BOTH motifs appear in the chapter's
  // own main conclusion. Shared technical vocabulary in long body sections
  // cannot, by itself, convict a genuinely different chapter.
  const owners=sections.filter(s=>{
   const thesis=String(s.keyJudgment||'');
   return theme.a.test(thesis)&&theme.b.test(thesis);
  }).map(s=>s.id);
  // Three different customer domains presenting the same causal claim is already
  // report padding. Do not wait for five chapters to repeat it.
  const customerDomains=['money','career','relationship','year_2027_money','year_2027_career','year_2027_relationship'];
  const distinctDomains=owners.filter(id=>customerDomains.includes(id));
  return owners.length>=5||distinctDomains.length>=3?['cross-chapter recycled thesis ('+theme.name+'): '+owners.join(' / ')]:[];
 })];
}
// Track repeated causal claims from generated chapter conclusions, not word lists.
// This ledger is fed into the NEXT model request so the same argument cannot
// spread from money/career into relationship and annual chapters unchecked.
function narrativeMotifLedger(sections){
 const patterns=[
  {id:'proof-before-agreement',first:/논리|근거|이유|설명/,second:/납득|확인|검토|질문/},
  {id:'rules-and-responsibility',first:/책임|규칙|절차|기준/,second:/확인|설명|납득|검토/}
 ];
 // A chapter's headline may be distinct while its actual advice repeats.
 // Check each reader-facing sentence separately: two unrelated sentences
 // must not be joined into a synthetic repeated conclusion.
 const readerSentences=actualBatchParagraphs(sections).map(s=>({
  id:s.id,
  sentences:[s.keyJudgment,...s.body].flatMap(block=>
   typeof block==='string'?block.split(/[.!?。！？\n]+/):[])
 }));
 return patterns.map(p=>({
  motif:p.id,
  chapters:[...new Set(readerSentences.filter(s=>s.sentences.some(sentence=>
   p.first.test(sentence)&&p.second.test(sentence))).map(s=>s.id))]
 })).filter(x=>x.chapters.length>=2);
}
// A missing *domain-specific* annual calculation cannot be turned into a paid
// prediction by borrowing natal traits or generic annual responsibility motifs.
// Replace unsupported domain prose deterministically, with no new model call.
function enforceAnnualEvidenceLimits(result,plans,packet){
 const limits={
  year_2027_money:{field:'금전',title:'2027년 금전 변화는 확인할 근거가 부족합니다',judgment:'2027년 계산만으로 수입이나 지출이 평소와 달라진다고 판단할 직접 근거가 없습니다.',first:'2027년 계산에서 금전 분야에 바로 연결되는 관계가 확인되지 않았습니다. 출생 사주에서 돈을 다루는 태도를 해석할 수 있어도, 그것만으로 올해의 수입이나 지출이 달라진다고 말할 수 없습니다.',second:'올해 특정 금전 기회나 손실이 생길지, 언제 얼마가 움직일지는 이 자료로 알 수 없습니다. 실제 소득이나 지출 자료가 없으므로 금액과 시기를 만들어 예측하지 않습니다.'},
  year_2027_career:{field:'직업',title:'2027년 직업 변화는 계산만으로 단정할 수 없습니다',judgment:'2027년 계산에서 새로운 업무나 직위 변화를 뒷받침할 직접적인 근거가 확인되지 않았습니다.',first:'2027년 계산값 중 직업 분야의 변화를 독립적으로 설명할 만한 관계가 확인되지 않았습니다. 평소 일하는 방식에 대한 사주 풀이는 가능하지만, 그것을 올해 새로운 업무나 평가가 생긴다는 뜻으로 바꾸지 않습니다.',second:'승진이나 이직, 맡는 업무가 바뀌는 시기는 실제 채용·조직 상황을 알아야 검토할 수 있습니다. 현재 계산만으로 어떤 변화가 일어난다고 결론 내릴 수 없습니다.'},
  year_2027_relationship:{field:'관계',title:'2027년 인간관계 사건을 예언할 근거는 부족합니다',judgment:'2027년 계산에서 가까운 사람과의 만남이나 갈등이 평소와 달라진다고 볼 직접 근거가 확인되지 않았습니다.',first:'2027년 계산에서 친밀한 관계의 변화를 직접 설명할 관계가 확인되지 않았습니다. 계산된 충이 없다는 사실만으로 갈등이 없거나 사이가 안정된다고 말할 수는 없습니다.',second:'연애·결혼·이별 또는 가족과의 거리가 달라질지는 이 계산만으로 알 수 없습니다. 직업에 관련된 규칙이나 책임의 의미를 인간관계에 옮겨 새로운 사건처럼 설명하지 않습니다.'}
 };
 return {...result,sections:(result.sections||[]).map(s=>{
  const plan=plans[s.id],v=limits[s.id];
  if(!v||plan?.generationMode!=='evidence-limit-only')return s;
  // Explain which personal annual calculation was actually checked. A generic
  // limitation template alone is not a paid interpretation.
  const stemTenGod=packet?.facts?.annualTenGods?.stemTenGod;
  const label=typeof stemTenGod==='string'&&/^(?:비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인)$/.test(stemTenGod)?stemTenGod:null;
  const personallyGrounded=label?'2027년의 하늘 글자는 이 사람의 출생 사주와 비교하면 '+label+'으로 분류됩니다. '+(plan.annualDomainEvidence?.source==='none'?'하지만 이 분류만으로 '+v.field+' 분야의 사건이나 변화가 확인되는 것은 아닙니다.':'이 분류만으로 사건의 발생을 확정하지 않습니다.'):'';
  const extraEvidence=label?['2027년 연간 십성: '+label+' (출생 일간을 기준으로 계산한 관계)']:[];
  return {...s,title:v.title,keyJudgment:v.judgment,bodyTopics:['change'],bodyLabels:['2027년 '+v.field+' 관련 계산과 해석 한계'],body:[personallyGrounded+v.first],evidence:[...extraEvidence,'2027년의 계산에서 '+v.field+' 분야에 직접 연결되는 연간 근거가 확인되지 않았습니다.'],mood:'cautious'};
 })};
}
async function generate(input,callModel,onProgress=()=>{},onValidatedBatch=()=>{},resumeBatches=[],options={}){
 if([input,options].some(o=>o!=null&&'qaAnnualContactPurposeLocalV1' in Object(o)))throw Error('ANNUAL_CONTACT_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualRelationshipConditionsLocalV1' in Object(o)))throw Error('ANCHOR19_RELATION_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&['qaAnchor18VerifiedNegativeLocalV1','qaAnchor18VerifiedNegativeRunV1','qaAnchor18CompositeRunV1'].some(k=>k in Object(o))))throw Error('ANCHOR18_NEGATIVE_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualImpactInventoryLocalV2' in Object(o)))throw Error('ANNUAL_IMPACT_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualRelationshipGroupPlanLocalV1' in Object(o)))throw Error('ANNUAL_RELATIONSHIP_GROUP_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualMoneySupportLocalV2' in Object(o)))throw Error('ANNUAL_MONEY_SUPPORT_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualMoneyTransactionLocalV1' in Object(o)))throw Error('ANNUAL_MONEY_TRANSACTION_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&('paidNativeMbtiReflectionOffline' in Object(o)||'qa1983MbtiAnnualCompositeLocalV1' in Object(o))))throw Error('REFLECTION_MARKER_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&('qaDecisionFollowthroughHistoryLocalV1' in Object(o)||'readerFollowthroughHistory' in Object(o))))throw Error('FOLLOWTHROUGH_HISTORY_NOT_GENERATION_OPTION');

 if([input,options].some(o=>o!=null&&('qaIntegratedDurationLocalV1' in Object(o)||'readerIntegratedDuration' in Object(o))))throw Error('INTEGRATED_DURATION_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualCareerPeerExceptionLocalV1' in Object(o)))throw Error('QA_CAREER_PEER_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualCareerHandoverRecordLocalV1' in Object(o)))throw Error('QA_CAREER_HANDOVER_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaCareerGrowthAssessmentLocalV1' in Object(o)))throw Error('QA_GROWTH_ASSESSMENT_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&('qaCareerTeamworkDependencyLocalV1' in Object(o)||'qaWork65TeamworkCurrentRunV1' in Object(o)||'qaWork65CombinedCurrentRunV1' in Object(o))))throw Error('QA_TEAMWORK_DEPENDENCY_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaSecondaryStressCriterionLocalV1' in Object(o)))throw Error('QA_SECONDARY_STRESS_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualOppositeCareerLocalV1' in Object(o)))throw Error('QA_OPPOSITE_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaIntegratedSharedOutputLocalV1' in Object(o)))throw Error('QA_INTEGRATED_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaDecisionEvidenceStageLocalV1' in Object(o)))throw Error('QA_DECISION_STAGE_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaRelationshipRoleConflictAlternateV1' in Object(o)))throw Error('QA_RELATION_ROLE_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaRelationshipExpressionAlternateV1' in Object(o)))throw Error('QA_RELATION_EXPRESSION_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaRelationshipCoordinationAlternateV1' in Object(o)))throw Error('QA_COORD_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaCoreSeasonalAdditiveLocalV1' in Object(o)))throw Error('QA_CORE_SEASONAL_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaAnnualOverviewMonthAdditiveLocalV1' in Object(o)))throw Error('QA_ANNUAL_MONTH_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaMbtiDatedComparisonLocalV1' in Object(o)))throw Error('QA_MBTI_DATED_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaMoneySharedAllocationRiskLocalV1' in Object(o)))throw Error('QA_OVERLAP_RISK_LOCAL_NOT_GENERATION_OPTION');
 if([input,options].some(o=>o!=null&&'qaMoney95CompositeOfflineV1' in Object(o)))throw Error('QA_MONEY95_COMPOSITE_NOT_GENERATION_OPTION');
 return generateInternal(input,callModel,onProgress,onValidatedBatch,resumeBatches,options,null);
}
// Dedicated, non-HTTP QA entry: accepts only an injected raw response
// factory and runs the real normal strict compiler/decoder. No live model
// adapter, resume archive or caller-supplied options.
async function generateMarkedReflectionForOfflineQA(input,rawMockFactory,onProgress=()=>{},onValidatedBatch=()=>{}){
 const offline=require('./report-native-mbti-reflection-offline'),token=Symbol('marked-reflection-normal-engine'),state=offline.begin(input,token);
 if(typeof rawMockFactory!=='function')throw Error('REFLECTION_MOCK_FACTORY_REQUIRED');
 const W=require('./report-generation-request'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),T=require('./report-wire'),S=require('./report-schema.json');
 function strict(value){if(Array.isArray(value))return value.map(strict);if(!value||typeof value!=='object')return value;const out={};for(const [k,v] of Object.entries(value)){if(['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum','pattern','format'].includes(k)||(k==='title'&&typeof v==='string'))continue;out[k]=strict(v);}return out;}
 const rawOnly=async q=>{
  offline.registerMockPrompt(state,token,q);
  const p=W.compile(q);require('./report-instruction-audit').assertTransport(q,p);
  const s=W.schema(q,T.schemaFor(q,strict(S))),errors=P.inspect(q,p,s);if(errors.length)throw Error('REFLECTION_PREFLIGHT_DRIFT:'+errors.join(','));
  const provider=require('./report-paid-core-v2-provider-projection').project(q,p),compact=require('./report-paid-core-compact-transport').project(q,provider,s),domain=require('./report-paid-domain-compact-transport').project(q,provider,s);
  const wire=compact?.payload||domain||q,wireSchema=compact?.schema||s;
  const raw=await rawMockFactory({wire:structuredClone(wire),wireSchema:structuredClone(wireSchema),reflection:offline.build(q)?.row||null,stage:q.stage,ids:q.requestedSections.slice()});
  return offline.decodeNormalMock(state,token,q,raw);
 };
 try{return await generateInternal(input,rawOnly,onProgress,onValidatedBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},state);}
 finally{offline.close(state);}
}
async function generateInternal(input,callModel,onProgress,onValidatedBatch,resumeBatches,options,offlineState,moneyRun){
 const moneyLocal=moneyRun?(moneyRun.engine||require("./qa-annual-money-action-local")):null;
 const offlineReflection=require('./report-native-mbti-reflection-offline');
 if(offlineState)input=offlineState.plan.g1Packet.calculationInput;
 if(input&&typeof input==='object'&&!Array.isArray(input)&&require('./report-reader-reflection-context').fromInput(input))throw Error('READER_REFLECTION_PREVIEW_ONLY');
 // Native buyer wording is a derived internal request semantic, not a
 // customer-supplied generation mode (including inherited/false values).
 if(options!=null&&['paidNativeBuyerSpending','paidNativeBuyerSynthesis'].some(k=>k in Object(options)))
  throw Error('NATIVE_BUYER_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&['paidNativeEarningReader','paidNativeWorkstyleReader'].some(k=>k in Object(options)))
  throw Error('NATIVE_DOMAIN_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeCareerGrowthReader' in Object(options))throw Error('NATIVE_CAREER_GROWTH_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeNonbuyerMoneyReader' in Object(options))
  throw Error('NATIVE_NONBUYER_MONEY_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeRelationshipSingletonReader' in Object(options))
  throw Error('NATIVE_RELATIONSHIP_SINGLETON_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeStressReader' in Object(options))
  throw Error('NATIVE_STRESS_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeMbtiDifferenceOmission' in Object(options))
  throw Error('NATIVE_MBTI_DIFFERENCE_OMISSION_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeMbtiComparisonReader' in Object(options))
  throw Error('NATIVE_MBTI_COMPARISON_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&['paidNativeRelationshipPairReader','paidNativeRelationshipExpressionReader'].some(k=>k in Object(options)))
  throw Error('NATIVE_RELATIONSHIP_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeAnnualDomainReader' in Object(options))
  throw Error('NATIVE_ANNUAL_DOMAIN_WRITER_NOT_GENERATION_OPTION');
 if(options!=null&&'paidNativeAnnualChangeReader' in Object(options))
  throw Error('NATIVE_ANNUAL_WRITER_NOT_GENERATION_OPTION');
 // Offline test-only compiler markers are not generation modes.
 // Refuse them before reading checkpoints, calculating a chart or calling any callback.
 if(options!=null&&'qaRelationshipClosenessReaderPreview' in Object(options))
  throw Error('QA_RELATIONSHIP_CLOSENESS_READER_PREVIEW_NOT_GENERATION_OPTION');
 if(options!=null&&'qaAnnualChangeReaderPreview' in Object(options))
  throw Error('QA_ANNUAL_CHANGE_READER_PREVIEW_NOT_GENERATION_OPTION');
 if(options!=null&&'qaTeamworkReaderPreview' in Object(options))
  throw Error('QA_TEAMWORK_READER_PREVIEW_NOT_GENERATION_OPTION');
 if(options!=null&&'qaMoneySpendingReaderPreview' in Object(options))
  throw Error('QA_MONEY_SPENDING_READER_PREVIEW_NOT_GENERATION_OPTION');
 if(options!=null&&'qaMoneySpendingSummaryPreview' in Object(options))
  throw Error('QA_MONEY_SPENDING_SUMMARY_PREVIEW_NOT_GENERATION_OPTION');
 if(options!=null&&'qaCoreHourReaderPreview' in Object(options))
  throw Error('QA_CORE_HOUR_READER_PREVIEW_NOT_GENERATION_OPTION');
 if(options!=null&&'qaMoneyEarningReaderPreview' in Object(options))
  throw Error('QA_MONEY_EARNING_READER_PREVIEW_NOT_GENERATION_OPTION');
 if(options!=null&&'qaWorkstyleReaderPreview' in Object(options))
  throw Error('QA_WORKSTYLE_READER_PREVIEW_NOT_GENERATION_OPTION');
 // The optional factual estimate is preview-only, not a writer instruction.
 // No generation callback/checkpoint/progress may observe this private input.
 if(require('./report-annual-personal-plan').fromInput(input))
  throw Error('ANNUAL_PERSONAL_PLAN_PREVIEW_ONLY');
 const packet=facts.build(input,2027);
 if(packet.status!=='ready')return {status:'blocked',packet};
 const calculationIntegrity=require('./report-calculation-integrity').verify(packet);
 if(!calculationIntegrity.pass)return {status:'blocked',packet,calculationIntegrity,
  issues:['Calculated symbolic facts do not match source chart',...calculationIntegrity.errors]};
 // Paid customer entry only; offline diagnostics may still capture the
 // exact (unusable) historical writer request without a provider call.
 if(options.paidWholeNatalContext===true&&options.enforceBuyerRoute===true){
  const gate=require('./report-paid-core-precharge-value');
  const reason=gate.inspect(input).reason;
  if(gate.isBuyerRouteUnavailable(reason))
   return {status:'blocked',packet,issues:[reason]};
 }
 const base=buildPrompt(packet);
 Object.assign(base.rules,{profileScoreRule:'profileBalance는 계산된 오행 분포와 MBTI에 정해진 가중치를 더한 화면용 상대 지표다. 관찰한 행동 빈도, 심리검사 결과, 능력, 성공률을 나타내지 않는다. 본문과 evidence에서 이 점수 자체를 성격 결론의 근거로 사용하거나 숫자로 심리 특성을 입증하지 않는다. 원래 사주 계산값과 입력 MBTI를 직접 검토한다.',confidenceStyleRule:'사주와 MBTI가 실제 개인의 행동이나 미래를 확정하지 않는다는 안내는 종합 또는 최종 정리에 한 번 명확히 둔다. 각 문단에서 같은 한계 문장을 반복해 통찰을 흐리지 않는다. 예시는 예를 들어라는 표현으로 구분하고, 근거가 있는 해석은 구체적 행동으로 명확히 쓴다. 실제 사건 예언·재산·건강은 단정하지 않는다. 근거 부족이 특정 판단에 중요한 경우만 그 이유를 한 문장으로 밝힌다.',paragraphGuide:'각 장에서 검증된 topic에만 본문과 bodyLabel을 작성하고, state-limits 항목은 null로 둔다. 한 topic은 하나의 설명 문단에 연결하고 다른 topic의 결론을 반복하지 않는다. 분량을 채우기 위한 문단을 추가하지 않는다.',tone:'명확하고 구체적인 한국어. 근거 있는 강점은 선명하게 강조하고 주의점은 실제 손해와 행동 변화로 설명한다. 사람을 비난하거나 훈계하지 않는다. 과장과 미래 단정 금지.',titleRule:'title은 한국어로 작성한다. 10~30자 내외의 구체적이고 기억에 남는 제목으로 결론의 핵심을 보여준다. 제목은 본문에서 근거와 행동 예시로 설명하며 자극적인 단정이나 근거 없는 찬사를 금지한다.', narrativeRule:'본문은 목차에 지정된 질문에만 답한다. 기본 성향 장은 계산 근거를 내부 evidence에 남기고 그 뜻과 장단점을 일상적인 말로 설명한다. MBTI 장은 유형 네 글자를 나열하는 대신 정보 탐색·결정·외부 생활 선호의 상호작용을 별도로 분석한 뒤 사주와 비교한다. 다른 장은 원국 해석을 다시 설명하지 않고 해당 영역만의 새로운 조건·행동·불리함을 제시한다. 모든 장에 기계적으로 장점·단점·조언을 하나씩 강요하지 않는다. bodyLabels는 body와 개수가 같고 각각 내용을 정확히 요약한 짧은 한국어 소제목이다. 내부 필드명을 쓰지 않는다.', moodRule:'mood는 본문의 핵심 정서에 맞춰 confident(명확한 실행), reflective(이해·성찰), encouraging(근거 있는 강점·회복), cautious(주의·손실)을 선택한다. 분야 이름에 고정하지 않는다.', coverRule:'includeCover일 때 cover를 작성한다. 메인은 평생의 기본 성향과 MBTI 통합을 요약하고 2027년의 배움·책임 같은 연간 해석을 메인 성격으로 대신 쓰지 않는다. headline은 사주와 입력 MBTI를 함께 검토한 그 사람의 핵심을 12~30자 내외로 드러내는 기억에 남는 한국어 문구다. description은 그 핵심이 실제 어떤 행동으로 드러나는지 1~2문장으로 설명한다. cover 문구와 saju_core·mbti_contradiction·integrated_judgment의 title 및 keyJudgment가 서로 같거나 바꿔쓰기만 되지 않도록 한다. 세 카드가 각각 기본 반응·의외의 차이·통합 활용법을 담게 한다. keywords는 입력 사실과 해석에 근거한 구체적인 특징 3~5개, 각 2~9자, # 없이 작성. 기본성향 같은 섹션명 금지. includeCover가 아니면 cover는 null.', finalRule:'finalJudgment는 핵심을 압축한 headline, 근거가 있는 strengths와 watchouts, 구체적 routines를 포함한다. routines 각 항목은 trigger(어떤 상황에서), action(어떤 행동을), reason(왜 도움이 되는지)을 적는다. 본인의 선호를 지우거나 고치라는 훈계가 아니라 강점을 살리고 손해를 줄이는 작은 실험으로 제안한다. 일반적인 긍정적 생각·자신을 믿으라는 말 금지. closingQuestion에는 질문이나 안내문이 아니라 앞의 해석에서 확인한 그 사람의 장점과 주의점을 한 문장으로 연결한 최종 결론을 작성한다. 실제 검토에서 실패한 “이 보고서는 전통 사주 해석과 입력된 MBTI를 비교한 참고 자료입니다” 같은 자료 설명, 면책 안내, 독자에게 행동을 요구하는 상투적 문구로 끝내지 않는다. 한계 고지는 최종 결론 이전의 본문에 한 번만 배치하고, 최종 결론 뒤에는 텍스트가 없다.'});
 Object.assign(base.rules,{
  // Domain-exclusive interpretation ledger: disallow one personality thesis in twelve disguises.
  domainBoundaryRule:'작성 전 각 장에서 이미 사용한 핵심 반응(예: 논리·근거·납득·확인)을 별도의 해석 성과로 다시 세지 않는다. 새 장은 이전 장과 다른 질문, 다른 계산 근거 또는 MBTI 선호, 다른 조건부 행동을 제시해야 한다. 돈은 벌이/반복 지출/손실 부담의 구체적 선택, 일은 수행하는 과업과 학습·협업 조건, 관계는 친밀감의 형성과 표현·갈등의 실제 상호작용, 스트레스는 압박 전후 행동 변화, 결정은 선택지를 줄이거나 결정을 바꾸는 계기를 구별한다. 같은 주장을 분야의 명사만 바꾸어 반복하면 해당 문단을 작성하지 않는다. 억지로 새 성격을 꾸며내지 않으며 근거가 부족한 항목은 분석의 한계를 명확하게 짧게 쓴다.',
  integrationContrastRule:'MBTI를 사주 결론의 검증이나 증거로 쓰지 않는다. 먼저 사주 계산값과 그 전통적 의미, 다음으로 입력 MBTI의 독립적인 선호 설명, 마지막으로 같은 상황에서 두 해석이 겹치거나 갈라지는 조건을 구분한다. 두 체계가 모두 논리적·신중하다는 식의 같은 형용사 결론으로 끝내지 않는다. 충돌이 없으면 충돌을 창작하지 말고 두 해석의 설명 범위 차이 또는 판단할 수 없는 부분을 명확히 알린다.',
  readerProofRule:'한자와 명리 용어는 내부 evidence에서 정확하게 유지하되, 독자에게 보이는 표제·본문·최종 정리·카드에서는 불필요한 한자를 사용하지 않는다. 기본 성향 장에서도 전문용어는 내부 evidence에만 남기고 본문은 뜻과 이유를 쉬운 말로 설명한다. 의미 없이 구조·흐름·작용·실행으로 연결 같은 추상어로 마무리하지 말고 누가 어떤 상황에서 무엇을 달리 하는지 자연스러운 문장으로 완성한다.',
  annualDeltaRule:'2027년 기본 장과 실제 추가 계산 근거가 확인된 분야별 장에서 평생 성향을 재설명하지 않는다. 계산된 그해의 기둥과 실제 제공된 대운·충 관계가 해당 주제에 추가하는 해석만 따로 서술한다. 2027년 돈·일·관계에서 동일한 책임·규칙·확인 이야기를 반복할 수 없다. 식상·재성·관성 등 특정 십성이 적거나 드러나지 않는다는 설명만으로 새 수입이 적다거나 저축·지출 통제가 늘어난다고 결론짓지 않는다. 계산된 충이 없다는 사실만으로 관계 갈등이나 큰 변화가 없다고 결론짓지 않는다. 계산한 관계가 충뿐이라면 다른 합·형·해를 검토하지 않았음을 고려한다. 분야별로 서로 다른 계산 근거가 없으면 변화가 확인되지 않는다고 명시하고 임의의 사건을 예측하지 않는다.',
  liveQaCorrections:'이전 실전 검증에서 반복 발견된 오류를 재발시키지 않는다. 독자에게 보이는 모든 장에서 庚·丙·丁·乙酉처럼 한자를 괄호로 병기하지 않는다(원국 표는 예외). 내부 evidence에는 한자와 실제 위치를 보존한다. 기본 성향 장에서도 전문용어 이름을 본문에 넣지 않고 뜻과 이유를 쉽게 설명한다. 2027년에는 연간이라는 모호한 표현 대신 출생 연도와 혼동하지 않게 2027년의 계산 결과라고 적고, 내부 evidence는 2027년 세운 천간으로 구분한다. 구조가·구조를·실행으로 연결 등 AI식 추상어를 쓰지 말고 실제 어떤 선택과 행동을 뜻하는지 평범한 한국어로 적는다. 동일한 규칙·책임·근거 확인을 네 개 운세 장에 반복해서 2027년 금전운·직업운·관계운을 채우지 않는다.',
  editorialVersion:'reader-v3',
  keyJudgmentRule:'핵심 판정은 이 사람의 구체적인 반응을 짧은 합니다체 한 문장으로 표현한다. ~쪽으로 읽습니다·살펴봅니다·무게를 둡니다·판단해 볼 수 있습니다처럼 분석 작업을 설명하며 끝내지 않는다. 예: 직접 써 본 뒤 마음에 드는지 결정합니다. 본문에서 사주 해석임을 구분하고 근거와 해당 상황을 설명한다. 실제 과거·미래를 단정하지 않는다.',
  coverEditingRule:'상단 headline과 세 카드 제목은 설명문이나 ~하기라는 과제명이 아니라 사람의 특징이 바로 떠오르는 짧은 결론이다. description에서 무게를 둡니다·선택을 살펴봅니다 같은 분석가의 작업 설명을 빼고 그 사람이 무엇을 하는지 말한다. 강한 문구를 위해 사실을 과장하지 않는다.',
  factCoverageRule:'facts.tenGods에는 원국의 천간·지장간 십성, natalClashes에는 원국 지지 충, annualTenGods에는 해당 연도 십성이 계산되어 있다. glossary는 전통적 뜻이지 관찰된 성격이 아니다. 원국 전체를 읽고 각 분야에 맞는 근거를 선택한다. 기토 같은 일간 하나나 MBTI만 반복하지 않는다. 연간 지지 충 목록이 비었다고 연간 해석 자료 전체가 없다고 쓰지 않는다. 출생시간 미상일 때는 시주와 대운만 제외하며 이미 계산된 연간 십성과 원국 관계는 해석할 수 있다. 일·돈·관계에서 서로 다른 계산 항목을 선택하되 없는 항목을 만들지 않는다. 근거 부족 안내를 선택된 여러 장에 반복하지 말고 해당 질문에서 실제로 부족한 판단만 짧게 제한한다.',
  hanjaPolicy:require('./report-reader-policy').instruction,
  tone:'해석의 결론은 짧고 분명한 합니다체로 쓴다. 편입니다·수 있습니다·보입니다를 연달아 붙이지 않는다. 계산 사실은 사실로, 전통 해석은 사주에서는 ~로 읽습니다로 구분한 뒤 실제 행동을 구체적으로 설명한다. 명확한 어조를 위해 미래나 실제 성격을 확정하거나 과장하지 않는다.',
  narrativeRule:'각 장은 확인된 계산 근거에 따라 필요한 수의 서로 다른 문단으로 충분히 설명한다. 근거가 부족한 장에 문단 수를 강요하지 않는다. 모든 장을 강점→단점→조언이라는 동일한 틀로 찍어내지 않는다. 첫 문단에서 제목의 질문에 답하고 계산 근거의 뜻을 풀어준다. 나머지는 해당 분야의 서로 다른 상황·대조·원인을 설명한다. 조언은 해당 장에서 꼭 필요할 때만 쓰고, 행동 루틴은 최종 정리에 집중한다. 문단별 bodyLabels는 실제 내용을 요약하고 몸통 내용과 수가 같아야 한다.',
  diversityRule:'아래 분야별 질문 중 계산 근거가 뒷받침하는 것을 골라 답한다. 모든 사람에게 같은 결론을 주거나, 모든 장을 확인·기준·책임·비용 이야기로 귀결하지 않는다. 같은 근거를 다시 쓸 때도 새로운 명리 관계나 다른 행동 원인이 있어야 한다. 근거가 없다면 새로운 특징을 꾸미지 않고 해석의 한계를 간결히 밝힌다.',
  sectionQuestions:{saju_core:'태어난 사주가 기본 기질을 어떤 방향으로 해석하며, 그 해석을 뒷받침하거나 제한하는 조건은 무엇인가?',mbti_contradiction:'입력 MBTI의 선호와 사주 해석이 일치하는 점과 다른 점은 무엇인가? 차이를 억지로 만들지 말 것.',decision:'모르는 일을 결정할 때 무엇을 먼저 보고, 결정을 바꾸게 하는 것은 무엇인가?',money:'돈을 쓰고 싶어지는 이유, 만족이 오래가는 소비, 남에게 돈을 쓸 때의 차이는?',career:'배우는 방식, 혼자 일할 때와 협업할 때, 성과를 인정받는 방식은 어떻게 다른가?',relationship:'친해지는 속도, 애정 표현, 서운할 때의 반응은 어떻게 이어지는가?',stress:'평소와 달리 압박받을 때 말·집중·행동의 무엇이 먼저 바뀌는가?',integrated_judgment:'사주와 MBTI를 함께 보아야 설명되는 장점과 그 장점이 약점으로 바뀌는 경계는?',year_2027:'해당 연도의 천간·지지가 원국과 맺는 계산된 관계는 무엇이고 평소와 해석이 어떻게 다른가?',year_2027_money:'그해의 계산 근거로 평소 소비·저축·금전 약속 중 어느 부분을 달리 읽는가?',year_2027_career:'그해의 계산 근거로 학습·역할 변화·협업 중 무엇을 다르게 읽는가?',year_2027_relationship:'그해의 계산 근거로 만남의 태도·연락·갈등 대응 중 무엇을 다르게 읽는가?'},
  proofreadingRule:'출력 전 제목·근거·본문·요약 전체를 한국어 편집자 관점으로 교정한다. 조사와 서술어 호응, 중복 구절, 오타, 번역투, 뜻 없는 합성어를 바로잡는다. 쉬운 단어를 이상하게 조합한 추상 문장도 고친다. 예: 관계의 비용을 조정한다 → 부담스러운 부탁은 맡을 수 있는 일만 답한다. 전문적인 깊이는 계산 근거와 인과 설명에서 확보하고 어려운 문장으로 흉내내지 않는다.'
 });

 const outline=require('./report-outline');
 const premiumGoals=require('./report-prompt').sectionGoals;
 Object.assign(base.rules,{
  depthVersion:outline.version,topicPlan:outline.topics,sectionGoals:premiumGoals,depthContract:require('./report-prompt').depthContract,
  paragraphGuide:'각 장에서 근거가 검증된 topicPlan 질문만 답한다. state-limits 항목은 null로 둔다. 합쳐진 질문을 다시 세분화하지 않는다. bodyTopics와 bodyLabels 순서를 유지하고 주제당 문장 수를 고정하지 않는다. 특히 성격을 설명하는 장은 계산된 명리 항목의 전통적 의미와 입력 MBTI 선호를 구분한다. 실제 생각과 행동을 관찰한 것처럼 단정하지 않고, 어떤 조건을 해석할 수 있으며 어디부터 확인이 필요한지 설명한다. 모든 장에서 전문용어는 내부 evidence에 남기고 본문은 그 뜻과 이유를 일상적인 말로 설명한다. 다른 장도 주장에 필요한 이유와 조건을 생략하지 않되, 설명을 마친 뒤 같은 결론이나 교훈으로 분량을 늘리지 않는다. evidence에는 계산 위치와 해석의 연결 근거를 자세히 쓰며, 원국 본문에도 독자가 확인해야 할 핵심 근거를 명시한다. 본문은 같은 행동의 이유와 결과가 자연스럽게 이어지게 쓴다.',
  narrativeRule:'각 본문은 해당 질문에 대한 해석을 바로 설명한다. 분량 채우기를 금지한다. 독자가 이해할 만큼 깊게 쓰되 각 항목에서 ① 실제 계산된 위치·십성이나 입력 MBTI 선호 ② 쉬운 한국어로 풀이한 전통적 의미 ③ 그 의미가 드러날 수 있는 구체적인 선택 상황 ④ 그 해석만으로 확인할 수 없는 실제 행동을 구별한다. 예시는 관찰된 과거나 확정된 성격으로 서술하지 않는다. 핵심 근거가 이미 다른 장에 사용됐다면 새롭고 독립된 설명이 있는 경우에만 확장하고, 없으면 같은 결론을 반복하지 않는다. 확인된 근거 하나에 대해 뜻과 근거의 한계를 충분히 풀어 쓰되 없는 특징을 만들어 문단을 늘리지 않는다.',
  domainUniquenessRule:'돈·직업·관계는 분야별 직접적인 계산 근거가 설명할 수 있는 질문만 다룬다. 돈 장에서는 재성·식상 등 실제 계산 위치가 없다면 벌이·지출 습관을 추정하지 않는다. 직업 장에서는 실제 직무·성과·협업 방식을 관찰한 것으로 쓰지 않는다. 관계 장에서는 일지 지장간이나 충 부재만으로 친밀해지는 속도·감정 표현·연애 경험을 만들어내지 않는다. 모든 분야를 일간의 자기 기준·월지의 규칙·논리적 확인이라는 하나의 성향으로 재포장하지 않는다. 서로 독립적인 계산 근거가 없다면 관련 항목을 생략하고 남는 제한된 설명만 제시한다. 입력되지 않은 직업·연애 여부·가족사는 가정하지 않는다.',
  confidenceStyleRule:'사주 해석의 한계는 최종 정리에 한 번 명확히 밝힌다. 문단마다 단정하지 않습니다·알 수 없습니다로 끝내지 않는다. 특정 근거가 없는 판단은 그 판단만 짧게 제한하고, 계산된 다른 근거로 답할 수 있는 내용을 설명한다. 과거 사실·건강 진단·성공률·사건 발생·계산하지 않은 월별 시기를 만들지 않는다.',
  evidenceRule:'evidence 필드는 내부 검증용으로 유지하되 사용자 본문에 사주의 근거라는 별도 설명을 반복하지 않는다. 계산된 여러 요소를 종합해 해석하고 계산하지 않은 강약·용신은 판정하지 않는다. 본문에는 명리 용어 이름 대신 결과를 이해하는 데 필요한 뜻과 이유를 풀어 쓴다.',
  coverRule:'본문 단계에서는 cover와 finalJudgment를 null로 반환한다. 최종 선별 단계에서는 교정이 끝난 전체 본문만을 근거로 cover와 finalJudgment를 작성한다. 메인은 연간 운세만으로 평생 성격을 요약하지 않는다. highlights는 실제 생성된 장에서 서로 다른 세 장을 고른다. 존재하지 않는 연간 세부 장을 가리키지 않는다. 기본 성향·의외의 차이·종합이라는 고정 틀 대신 그 사람에게 중요한 실제 특징 세 개를 고른다. sectionId는 원문 장의 id, title과 description은 해당 본문에 근거한 간결한 결론이다. 다른 특징 세 개를 선별하고 상단 headline을 되풀이하지 않는다.',
  finalRule:'전체 본문에서 중요한 강점·주의점·행동 루틴을 우선순위대로 선별한다. 앞 장을 하나씩 요약하는 나열이나 연간 운세 중심 결론을 피한다. 서로 다른 분야의 행동을 고르고 실제 상황·행동·이유를 연결한다. closingQuestion은 필드 이름과 달리 질문이 아니라 앞의 해석에서 확인한 그 사람의 장점과 주의점을 한 문장으로 연결한 평서형 최종 결론이다. 물음표로 끝내지 않는다. 이 보고서는 참고 자료입니다 같은 자료 설명이나 면책 안내로 끝내지 않는다. closingQuestion 뒤에는 텍스트를 넣지 않는다.'
 });
 Object.assign(base.rules,require('./report-editorial').rules);
 // Preserve the personalized conclusion contract after editorial rules override defaults.
 base.rules.finalRule += ' closingQuestion은 앞의 해석에서 확인한 그 사람의 장점과 주의점을 한 문장으로 연결한 최종 결론이다. 자료 설명이나 면책 안내로 끝내지 않는다.';
 base.rules.narrativeRule += ' 각 항목은 실제 계산 근거의 전통적 의미를 쉽게 해설하고, 독자의 관찰된 과거를 만들어내지 않으며, 앞 장과 겹치지 않는 새롭고 독립된 설명만 남긴다.';
 base.promptVersion='reader-depth-v2';
 // Keep one authoritative instruction per concern. Repeating old policies inflates every request.
 const ruleKeys=['depthContract','sectionGoals','integrateMbti','factsOnly','noPersonalHistoryInference','noDeterministicPrediction','mbtiOptionalRule','hanjaPolicy','tone','titleRule','keyJudgmentRule','narrativeRule','paragraphGuide','domainUniquenessRule','evidenceRule','confidenceStyleRule','profileScoreRule','factCoverageRule','proofreadingRule','moodRule','namePolicy','avoidPhrases','depthVersion','diversityRule','coverEditingRule','year2027Rule','year2027ComparisonRule','year2027DomainRule','mbtiDepthRule','plainSentenceRule','concreteReviewRule','candidRule','weaknessActionRule','naturalKoreanRule','coverNaturalnessRule','decisiveSentenceRule','actionableMoneyRule','idiomaticWritingRule','everydayWordChoiceRule','coherenceRule','expressionPolicyRule','depthAndEvidenceRule','yearAndDecadeIntegrationRule','domainBoundaryRule','integrationContrastRule','readerProofRule','annualDeltaRule','liveQaCorrections','editorialVersion'];
 const summaryRules={integrateMbti:base.rules.integrateMbti,factsOnly:true,noPersonalHistoryInference:true,noDeterministicPrediction:true,namePolicy:base.rules.namePolicy,mbtiOptionalRule:base.rules.mbtiOptionalRule,tone:base.rules.tone,hanjaPolicy:base.rules.hanjaPolicy,coverRule:base.rules.coverRule,finalRule:base.rules.finalRule,confidenceStyleRule:base.rules.confidenceStyleRule,proofreadingRule:base.rules.proofreadingRule,coverEditingRule:base.rules.coverEditingRule,plainSentenceRule:base.rules.plainSentenceRule,concreteReviewRule:base.rules.concreteReviewRule,candidRule:base.rules.candidRule,weaknessActionRule:base.rules.weaknessActionRule,naturalKoreanRule:base.rules.naturalKoreanRule,coverNaturalnessRule:base.rules.coverNaturalnessRule,decisiveSentenceRule:base.rules.decisiveSentenceRule,actionableMoneyRule:base.rules.actionableMoneyRule,idiomaticWritingRule:base.rules.idiomaticWritingRule,everydayWordChoiceRule:base.rules.everydayWordChoiceRule,coherenceRule:base.rules.coherenceRule,expressionPolicyRule:base.rules.expressionPolicyRule,depthAndEvidenceRule:base.rules.depthAndEvidenceRule,yearAndDecadeIntegrationRule:base.rules.yearAndDecadeIntegrationRule};
 const retiredRules=new Set(['decisiveSentenceRule','actionableMoneyRule','idiomaticWritingRule','everydayWordChoiceRule','expressionPolicyRule']);
 const activeRuleKeys=ruleKeys.filter(key=>!retiredRules.has(key));
 for(const key of retiredRules)delete summaryRules[key];
 for(const key of ['domainBoundaryRule','integrationContrastRule','readerProofRule','annualDeltaRule','liveQaCorrections'])summaryRules[key]=base.rules[key];
 const reviewKeys=['topicOwnershipRule','interpretationFirstRule','readerLanguageRule','internalEvidenceScopeRule'];
 for(const key of reviewKeys)summaryRules[key]=base.rules[key];
 base.rules=Object.fromEntries([...activeRuleKeys,...reviewKeys].map(key=>[key,base.rules[key]]));
 // Final policy is applied AFTER all editorial overrides so no stale tone can replace it.
 base.rules.tone += ' 계산 사실과 전통 해석을 구별하고 사주 해석을 실제 관찰 사실처럼 단정하지 않는다.';
 base.rules.narrativeRule += ' 실제 계산 근거가 부족한 장에는 문단 수를 강요하지 않는다. 지원되지 않는 세부 항목은 null로 남긴다.';
 base.rules.avoidPhrases=quality.forbiddenPhrases;summaryRules.avoidPhrases=quality.forbiddenPhrases;
 // The normal paid report does not sell a second unproved MBTI comparison.
 // Legacy unmarked and isolated diagnostic requests retain their exact plan.
 const applyOrdinaryMbtiOmission=options.paidWholeNatalContext===true&&options.enforceBuyerRoute===true&&
  /^[EI][SN][TF][JP]$/.test(packet.person?.mbti||'');
 const mbtiOmissionHelper=require('./report-native-mbti-difference-omission');
 const baseBlueprint=analysisGuidance.preflight(packet);
 const editorialBlueprint=applyOrdinaryMbtiOmission?mbtiOmissionHelper.ordinaryPlan(packet,baseBlueprint):baseBlueprint;
 const ordinaryMbtiOmission=applyOrdinaryMbtiOmission&&
  editorialBlueprint.mbti_contradiction?.topicTasks?.difference?.mode==='state-limits'&&
  !editorialBlueprint.mbti_contradiction?.activeTopicKeys?.includes('difference');
 // Cross-check the FINAL, not preliminary, interpretation plan before any
 // paid model work. A stale source ID or fabricated topic fails closed.
 const interpretationIntegrity=require('./report-interpretation-invariants').verify(packet,editorialBlueprint);
 if(!interpretationIntegrity.pass)return {status:'blocked',packet,
  issues:['Interpretation input and computed facts disagree',...interpretationIntegrity.errors],
  interpretationIntegrity};
 let groups=require('./report-paid-batch-plan').chapterGroups;
 // Choose the exact chapter scope before making any paid API request.
 // Unsupported optional topics are omitted; required core and minimum depth
 // are a fail-closed *unpaid* product gate instead of a mid-generation crash.
 // Adaptive-v1: only sell separately scoped reader questions. Historical
 // QA-only exact first-chapter requests keep their frozen writer contract;
 // the normal paid end-to-end route now rejects known buyer-neutral filler.
 const coverage=require('./report-chapter-selection').select(
  groups,editorialBlueprint,{mode:'adaptive-v1',
   readerQuestion:packet.person?.readerDecision,
   ...(options.paidWholeNatalContext===true?{mbti:packet.person?.mbti}:{})});
 if(ordinaryMbtiOmission)coverage.nativeMbtiDifferenceOmission=true;
 if((['integrated_judgment','decision'].includes(moneyRun?.chapter)||moneyRun?.opposite===true||moneyRun?.secondaryStress===true||moneyRun?.composite===true||moneyRun?.anchorComposite===true))Object.assign(coverage,moneyLocal.extendCoverageForEngine(moneyRun.state,moneyRun.token,coverage,packet));
 groups=coverage.groups;
 const plannedIds=coverage.plannedIds;
 if(!coverage.canGenerate)return {status:'blocked',packet,coverage,
  issues:['A sufficiently grounded paid report cannot be created for this input',...coverage.issues]};
 // Budget the actual validated report scope before any paid call. For a
 // ten-chapter sample the dense Saju and MBTI chapters can be isolated without
 // exceeding six body calls plus one final synthesis.
 groups=require('./report-paid-batch-plan').plan((moneyRun?.composite===true||moneyRun?.anchorComposite===true)?moneyRun.state.baseCoverage.groups:groups,options.paidWholeNatalContext===true?packet.person?.readerDecision:undefined);
 if(offlineState){
  if(!require('node:util').isDeepStrictEqual(packet,offlineState.plan.g1Packet)||!require('node:util').isDeepStrictEqual(plannedIds,offlineState.plan.coverage.plannedIds))throw Error('OFFLINE_LATE_PLAN_DRIFT');
  groups=offlineState.plan.groups;
 }
 if((['integrated_judgment','decision'].includes(moneyRun?.chapter)||moneyRun?.opposite===true||moneyRun?.secondaryStress===true||moneyRun?.composite===true||moneyRun?.anchorComposite===true))groups=moneyRun.state.groups;


 const noMbti=packet.person?.mbti==='모름';
 const unknownMbtiGoals={
  mbti_contradiction:'성격유형 정보가 입력되지 않았다. 유형을 추정하거나 입력되지 않은 유형을 분석하지 않는다. 대신 원국의 서로 다른 두 위치와 십성 근거를 대조해 겉으로 보이는 반응과 혼자 결정할 때의 반응이 달라질 수 있는 조건을 설명한다. 차이를 만들 근거가 없으면 같다고 설명한다.',
  integrated_judgment:'성격유형 정보가 입력되지 않았다. 입력되지 않은 성격 선호를 가정하지 않는다. 원국에서 실제 확인된 서로 다른 위치·십성의 관계를 하나의 선택 상황에 적용해 강점과 약점이 바뀌는 경계를 종합한다. 앞 장의 결론을 단순 반복하지 않는다.'
 };
 const noMbtiSectionGoals={
  ...Object.fromEntries(Object.entries(premiumGoals).map(([id,goal])=>[id,goal])),
  ...unknownMbtiGoals,
  decision:'사주 원국에서 실제 계산된 식상·인성·관성의 위치를 확인하고 정보를 얻는 순서, 결정을 내리는 기준, 판단을 바꾸는 상황을 서로 구분한다. 계산에 없는 십성을 만들지 않고 실제 경험을 단정하지 않는다.',
  money:'원국의 재성·식상·관성 중 실제 계산된 위치를 확인해 벌기·쓰기·모으기·함께 쓰기의 해석을 분리한다. 입력되지 않은 소비 이력이나 성격 특성을 단정하지 않는다.',
  career:'원국에서 확인된 관성·인성·식상의 위치와 천간·지장간 차이를 살펴 규칙·학습·결과 표현·협업의 조건을 구분한다. 실제 직업·성과는 추정하지 않는다.',
  relationship:'원국 일지와 실제 계산된 십성·지지 관계를 바탕으로 친밀감·표현·갈등·거절의 서로 다른 상황을 해석한다. 입력되지 않은 성격 유형이나 실제 연애·가족사를 추정하지 않는다.',
  stress:'원국의 실제 십성 위치와 월지의 계절 조건, 확인된 지지 관계를 각각 살펴 평소 유리한 반응과 압박 상황에서 불리해질 수 있는 반응을 구분한다. 촉박한 결정, 갑작스러운 일정 변경, 의견 충돌을 같은 반응으로 취급하지 않고 근거가 있는 상황만 선택한다. 건강 증상이나 실제 경험을 만들어내지 않는다.'
 };
 const sajuOnlyTopics={
  mbti_contradiction:{
   agreement:'원국에서 밖으로 드러나기 쉬운 반응을 뒷받침하는 계산 근거',
   difference:'같은 원국에서 혼자 판단할 때 달라질 수 있는 반응과 그 조건',
   information:'입력되지 않은 별도의 정보 선호는 원국으로 추정하지 않으며 이 문단은 작성하지 않는다',
   judgment:'입력되지 않은 별도의 판단 선호는 원국으로 추정하지 않으며 이 문단은 작성하지 않는다',
   energy:'입력되지 않은 상호작용 선호는 원국으로 추정하지 않으며 문단을 작성하지 않는다',
   planning:'입력되지 않은 일정 진행 선호는 원국으로 추정하지 않으며 문단을 작성하지 않는다'
  },
  integrated_judgment:{
   insight:'원국의 서로 다른 두 근거를 함께 읽을 때 드러나는 새로운 선택 조건',
   tradeoff:'같은 강점이 불리해지는 상황과 실제로 구분해 볼 행동'
  }
 };
 const annualDomainScopes={
  year_2027_money:'수입·지출·자산 판단만 다룬다. 직무 책임과 인간관계 조언으로 금전운을 채우지 않는다.',
  year_2027_career:'업무·직업 선택·역할 변화만 다룬다. 소비나 친밀한 관계 조언으로 직업운을 채우지 않는다.',
  year_2027_relationship:'친밀감·갈등·거리 조절만 다룬다. 재정 계획이나 직무 책임 조언으로 관계운을 채우지 않는다.'
 };
 const scopedGoals=(ids)=>Object.fromEntries(ids.map(id=>[id,noMbti?noMbtiSectionGoals[id]:premiumGoals[id]]));
 const validateBatch=(result,ids)=>{
  const fail=(reason,info={})=>{console.error('[Report batch incomplete]',{reason,requestedIds:ids,...info});throw Error('AI report service returned invalid report structure')};
  if(!Array.isArray(result?.sections))fail('sections not array');
  const actualIds=result.sections.map(s=>s?.id);
  if(JSON.stringify(actualIds)!==JSON.stringify(ids))fail('section order/count mismatch',{actualIds});
  for(const section of result.sections){
   const topics=Object.keys(outline.topics[section.id]);
   const actualTopics=section.bodyTopics;
   if(!Array.isArray(actualTopics)||!actualTopics.length||actualTopics.some(t=>!topics.includes(t))||JSON.stringify(actualTopics)!==JSON.stringify(topics.filter(t=>actualTopics.includes(t))))fail('topic keys mismatch',{sectionId:section.id,expectedTopics:topics,actualTopics});
   if(!Array.isArray(section.body)||!Array.isArray(section.bodyLabels)||section.body.length!==actualTopics.length||section.bodyLabels.length!==actualTopics.length)
    fail('paragraph/label count mismatch',{sectionId:section.id,expected:topics.length,paragraphCount:section.body?.length??null,labelCount:section.bodyLabels?.length??null});
   if(section.body.some(p=>typeof p!=='string'||!p.trim())||section.bodyLabels.some(p=>typeof p!=='string'||!p.trim()))
    fail('empty paragraph/label',{sectionId:section.id});
   const anchor=editorialBlueprint[section.id]?.anchorTopic;
   if(anchor&&!actualTopics.includes(anchor))fail('planned evidence anchor missing',{sectionId:section.id,anchor,actualTopics});
  }
  const eligible=require('./report-batch-evidence-gate').check(result.sections,editorialBlueprint);
  if(!eligible.pass)fail('source-ineligible paid topic returned',{codes:eligible.problems});
  return result;
 };
 // Assign one chapter the responsibility for each explanation before any model calls.
 // Later chapters receive concrete exclusions, rather than a vague "avoid repetition".
 const chapterOwnership={
  saju_core:{owns:'기본 기질의 전통적 풀이와 그것을 읽는 조건. 뿌리·충은 내부 계산 근거',excludes:['직업 성과','소비 이력','2027 사건']},
  mbti_contradiction:{owns:'입력 MBTI 선호와 사주 풀이의 일치·불일치',excludes:['일반적인 자기계발 조언']},
  decision:{owns:'정보 수집·선택·판단 변경의 순서',excludes:['직장 역할 분담','금전 관리']},
  stress:{owns:'압박 직후의 반응과 회복 조건',excludes:['평상시 결단력 반복','관계 일반론']},
  money:{owns:'수입·지출·저축·공동 비용의 구별',excludes:['일터 책임감','대인관계 소통법']},
  career:{owns:'업무 학습·역할·협업·피드백의 차이',excludes:['돈 관리 습관','연애·친구 관계']},
  relationship:{owns:'친밀감 형성·감정 표현·갈등 해결의 차이',excludes:['직장 규칙','소비 습관']},
  integrated_judgment:{owns:'두 근거를 함께 볼 때 추가로 설명되는 조건. 같은 결론도 허용하며 차이를 전제하지 않는다.',excludes:['앞 장의 결론 재진술','차이를 만들기 위한 MBTI 고정관념']},
  year_2027:{owns:'2027 세운과 원국의 차이 자체',excludes:['평생 성격 재설명','금전·직업·관계의 세부 사건']},
  year_2027_money:{owns:'2027년에 새로 계산된 금전 관련 근거 또는 근거 부족',excludes:['평생 돈 습관 반복','직업상의 책임']},
  year_2027_career:{owns:'2027년에 새로 계산된 업무 관련 근거 또는 근거 부족',excludes:['평생 직업 성향 반복','돈 관련 규칙']},
  year_2027_relationship:{owns:'2027년에 새로 계산된 관계 관련 근거 또는 근거 부족',excludes:['평생 대인관계 성격 반복','직업의 역할 분담']}
 };
 const readingGoals={
  mbti_contradiction:'입력한 MBTI 유형과 선호를 명시하고 같은 상황에서 사주 계산의 어느 출생 위치가 다른 판단 조건을 보태는지 한 문단에서 비교한다. 별도 선호 문단에서는 이 비교를 반복하지 않는다.',
  money:'돈 장은 계산으로 확인한 돈·자원 관계 하나에서 출발한다. 방향이 확인됐으면 재료나 도움을 구할 수 있는지처럼 수입 활동을 성립시키는 조건을 먼저 쓴다. 작업 검수나 관계의 책임 범위를 반복하지 않는다. 계산이 뒷받침하지 않는 수입이나 손실을 예상하지 않는다.',
  career:'일 장은 지침을 익히는 일과 새 절차의 결과를 검증하는 일을 구분한다. 제공된 계산 관계가 둘을 잇는 경우에만 어느 조건이 다른 조건을 제한하거나 뒷받침하는지 쓴다. 새 기술을 다루는 문단은 설명을 받는 조건과 혼자 적용해 익힌 범위를 확인하는 조건을 구별한다. 자료가 없는 판단은 보태지 않는다.',
  relationship:'관계 장은 예상 밖의 부탁을 어디까지 맡을지를 다룬다. 실제 계산에서 도움이나 물품 마련과 부탁에 답하는 뜻이 뒷받침 관계로 확인될 때만, 도움을 마련할 수 있는 범위가 맡을 몫의 조건이라는 점을 적는다. 두 뜻을 대칭으로 나열하거나 실제 상대 반응을 추정하지 않는다.',
  year_2027:'허용된 2027년 자료와 원래 명식의 출처가 모두 확인될 때, 어느 위치의 뜻이 반복되거나 달라지는지와 판단에 더해지는 조건을 먼저 쓴다. 연도 자료만 확인되면 비교를 만들지 않는다. 입춘 경계는 짧게 밝힌다.'
 };
 const customerGoals=ids=>{
  const goals=scopedGoals(ids);
  for(const id of ids){
   if(readingGoals[id]&&(id!=='mbti_contradiction'||!noMbti))
    goals[id]=[goals[id],readingGoals[id]].filter(Boolean).join(' ');
  }
  return goals;
 };
 const chapterPlan=Object.fromEntries(IDS.map(id=>[id,{...chapterOwnership[id],topicTasks:editorialBlueprint[id]?.topicTasks||null,generationMode:editorialBlueprint[id]?.generationMode||'evidence-grounded'}]));
 // Connect repeated calculated evidence to the ORIGINAL conclusion that used it.
 // Only send overlapping paths for the requested chapters; do not inflate every request.
 const reusedEvidenceFor=(ids)=>(moneyRun?.composite===true||moneyRun?.anchorComposite===true)?moneyLocal.reusedBeforeCombined(moneyRun.state,moneyRun.token,ids,editorialBlueprint,priorSections,packet):moneyRun?.chapter==='money'?moneyLocal.reusedBeforeRisk(moneyRun.state,moneyRun.token,ids,editorialBlueprint,priorSections,packet):require('./report-source-ledger').reusedBefore(ids,editorialBlueprint,priorSections,packet);
 const wholeNatal=options.paidWholeNatalContext===true;
 const separateReaderQuestion=wholeNatal&&groups[0]?.length===1&&groups[0][0]==='saju_core';
 // A normal paid isolated-natal report delegates this verified two-choice
 // question to the money body. A missing optional paragraph must not become
 // a completed buyer report or an additional paid synthesis request.
 const requireSavingsLoanAnswer=(ids,sections)=>{
  const q=packet.person?.readerDecision;
  if(!separateReaderQuestion||!options.enforceBuyerRoute||!ids.includes('money')||
     !['적금을 유지할지 대출을 상환할지 고민입니다.','대출을 상환할지 적금을 유지할지 고민입니다.'].includes(q))return;
  const related=require('./report-paid-reader-question-domain')
   .locateDelivered({meta:{readerDecision:q},sections})?.related;
  const answer=related&&sections[related.chapterIndex]?.body?.[related.topicIndex];
  if(!answer||require('./report-paid-core-two-choice-value').inspect(answer,q).length)
   throw Error('PAID_MONEY_SAVINGS_LOAN_RESPONSE_REQUIRED');
 };
 const request=(ids,extra={})=>require('./report-instruction-audit').assert({...base,...extra,
 // Ordinary new paid MBTI body requests use the native dimension writer.
 // Historical requests and every other stage preserve their exact shape.
 ...(wholeNatal&&extra.stage==='body'&&ids.length===1&&ids[0]==='mbti_contradiction'?{paidNativeMbtiDimensions:true,...(ordinaryMbtiOmission?{paidNativeMbtiDifferenceOmission:true}:{})}:{}),
 ...(wholeNatal&&extra.stage==='body'&&ids.length>0&&
     ids.every(id=>id==='money'||id==='career'||id==='relationship')?{paidCompactDomainContext:true}:{}),
 ...(wholeNatal&&extra.stage==='body'&&ids.includes('year_2027')?{paidAnnualNatalRepeat:true}:{}),
 ...(extra.stage==='body'&&ids.includes('year_2027')&&
     coverage.omitted.some(item=>item.reason==='annual-work-comparison-in-year')?
  {annualWorkInYearRef:require('./report-paid-annual-reading').workComparisonInYear(editorialBlueprint)}:{}),
 ...(wholeNatal&&extra.stage==='body'&&ids.includes('saju_core')?{
  paidWholeNatalContext:true,separateReaderQuestionFromCore:separateReaderQuestion
 }:{}),
 paidCoreDepthV2:require('./report-paid-core-v2-scope')
   .enabled(ids,extra.stage,packet),factBindings:require('./report-fact-bindings').build(packet),factBindingRule:require('./report-fact-bindings').instruction,analysisGuidance:{...analysisGuidance.forRequest(ids,packet.person?.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,editorialBlueprint[id]]))},requestedSections:ids,includeFinal:false,includeCover:false,rules:{...base.rules,...extra.rules,sections:ids,chapterOwnershipPlan:Object.fromEntries(ids.map(id=>[id,chapterPlan[id]])),previousChapterOwnership:Object.fromEntries(priorSections.map(s=>[s.id,chapterOwnership[s.id]])),alreadyRepeatedNarrativeMotifs:narrativeMotifLedger(priorSections),reusedEvidenceWithPriorConclusions:reusedEvidenceFor(ids),sectionGoals:wholeNatal?customerGoals(ids):scopedGoals(ids),annualDomainScopes:Object.fromEntries(ids.filter(id=>annualDomainScopes[id]).map(id=>[id,annualDomainScopes[id]])),topicPlan:Object.fromEntries(ids.map(id=>[id,noMbti&&sajuOnlyTopics[id]?sajuOnlyTopics[id]:outline.topics[id]])),returnOnlyRequestedSections:true},output:{...base.output,requestedSections:ids,cover:'null',finalJudgment:'null'}});
 let done=0;onProgress({stage:'body',completed:0,total:plannedIds.length});
 // Preserve complete earlier paragraphs: later sentences can contain the repeated
 // consequence or advice. No extra model call is used to summarize or rewrite them.
 const priorSections=[];
 // Reconstruct the exact annual source task from the real calculated
 // packet on resume. A checkpoint with current identity must also retain
 // the exact native row when this source-owned reader is eligible.
 const annualScopeRequest=ids=>({
  stage:'body',facts:packet,requestedSections:ids,...(ids.includes('year_2027')?{paidAnnualNatalRepeat:true}:{}),
  ...(ids.includes('year_2027')&&coverage.omitted.some(item=>item.reason==='annual-work-comparison-in-year')?
   {annualWorkInYearRef:require('./report-paid-annual-reading').workComparisonInYear(editorialBlueprint)}:{}),
  analysisGuidance:{...analysisGuidance.forRequest(ids,packet.person?.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,editorialBlueprint[id]]))}
 });
 const annualGroups=[['year_2027'],['year_2027_money'],['year_2027_career'],['year_2027','year_2027_money'],['year_2027_career','year_2027_relationship']];
 const isNativeAnnualGroup=ids=>annualGroups.some(group=>JSON.stringify(group)===JSON.stringify(ids));
 const qualifyNativeAnnual=(req)=>{
  const ids=req.requestedSections;
  if(!isNativeAnnualGroup(ids))return req;
  // The sole annual change is still independently verified; on the exact
  // combined group, qualify the domain proof before any general annual proof.
  if(ids.some(id=>id==='year_2027_money'||id==='year_2027_career')&&
     require('./report-native-annual-domain-reader').qualify(req))
   req={...req,paidNativeAnnualDomainReader:true};
  if((JSON.stringify(ids)==='["year_2027"]'||(JSON.stringify(ids)==='["year_2027","year_2027_money"]'&&req.paidNativeAnnualDomainReader===true))&&
     require('./report-native-annual-reader').qualify(req))
   req={...req,paidNativeAnnualChangeReader:true};
  return req;
 };
 const assertNativeAnnualRow=(req,sections)=>{
  if(!req)return;
  const helper=require('./report-native-annual-reader'),eq=require('node:util').isDeepStrictEqual;
  if(!helper.enabled(req))throw Error('NATIVE_ANNUAL_CHECKPOINT_SCOPE');
  const compiled=require('./report-generation-request').compile(req);
  const task=compiled.task?.chapters?.year_2027?.topics?.change;
  const proof=helper.build(req.facts,task,compiled.source);
  if(!proof||!eq(proof,task.sourceOwnedNativeAnnualChangeReader))throw Error('NATIVE_ANNUAL_CHECKPOINT_PROOF');
  const section=sections.find(s=>s.id==='year_2027');
  const i=section?.bodyTopics?.indexOf('change')??-1;
  if(i<0||section.bodyTopics.filter(t=>t==='change').length!==1||
     section.bodyLabels?.[i]!==proof.label||section.body?.[i]!==proof.text||
     !eq(require('./report-source-ledger').usedPaths(section,'change'),proof.sourceRefs))
   throw Error('NATIVE_ANNUAL_CHECKPOINT_ROW_DRIFT');
  const evidence='change: '+proof.sourceRefs.map(ref=>{
   const row=compiled.source[ref];
   if(!row)throw Error('NATIVE_ANNUAL_CHECKPOINT_SOURCE');
   return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;
  }).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
  if(!eq(section.evidence?.filter(x=>typeof x==='string'&&x.startsWith('change: ')),[evidence]))
   throw Error('NATIVE_ANNUAL_CHECKPOINT_ROW_DRIFT');
  require('./report-native-annual-header').assertSection(req,compiled,sections,'year_2027');
 };
 // Re-derive ordinary MBTI comparison source from the same packet and
 // blueprint, including on a validated checkpoint restore.
 const mbtiScopeRequest=ids=>({
  stage:'body',facts:packet,requestedSections:ids,...(JSON.stringify(ids)==='["mbti_contradiction"]'?{paidNativeMbtiDimensions:true,...(ordinaryMbtiOmission?{paidNativeMbtiDifferenceOmission:true}:{})}:{}),
  analysisGuidance:{...analysisGuidance.forRequest(ids,packet.person?.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,editorialBlueprint[id]]))}
 });
 // An omitted topic is not a paid paragraph or an evidence-only row.
 // Re-derive the exact plan from the packet on both fresh and restore paths.
 const assertNativeMbtiDifferenceOmitted=(req,sections)=>{
  if(!req||!ordinaryMbtiOmission||!req.requestedSections.includes('mbti_contradiction'))return;
  // The normal seven-call stress path shares its MBTI chapter with stress;
  // the older dimension marker remains sole-batch only. Verify the same
  // independently omitted chapter plan in either actual batch shape.
  const single=JSON.stringify(req.requestedSections)==='["mbti_contradiction"]';
  const expected=mbtiOmissionHelper.ordinaryPlan(req.facts,analysisGuidance.preflight(req.facts)).mbti_contradiction;
  if(!require('node:util').isDeepStrictEqual(req.analysisGuidance?.editorialBlueprint?.mbti_contradiction,expected)||
     (single?!mbtiOmissionHelper.enabled(req):'paidNativeMbtiDifferenceOmission' in req))
   throw Error('NATIVE_MBTI_DIFFERENCE_OMISSION_CHECKPOINT_SCOPE');
  const section=sections.find(s=>s.id==='mbti_contradiction');
  if(!section||section.bodyTopics?.includes('difference')||
     section.evidence?.some(e=>typeof e==='string'&&/^\s*difference\s*:/i.test(e)))
   throw Error('NATIVE_MBTI_DIFFERENCE_OMISSION_CHECKPOINT_ROW_DRIFT');
 };
 const assertNativeMbtiComparisonRow=(req,sections)=>{
  if(!req)return;
  const helper=require('./report-native-mbti-comparison'),eq=require('node:util').isDeepStrictEqual;
  if(!helper.enabled(req))throw Error('NATIVE_MBTI_COMPARISON_CHECKPOINT_SCOPE');
  const compiled=require('./report-generation-request').compile(req);
  const task=compiled.task?.chapters?.mbti_contradiction?.topics?.agreement;
  const proof=helper.build(req.facts,task,compiled.source);
  if(!proof||!eq(proof,task.sourceOwnedNativeMbtiComparisonReader))throw Error('NATIVE_MBTI_COMPARISON_CHECKPOINT_PROOF');
  const section=sections.find(s=>s.id==='mbti_contradiction');
  const i=section?.bodyTopics?.indexOf('agreement')??-1;
  if(i<0||section.bodyTopics.filter(t=>t==='agreement').length!==1||
     section.bodyLabels?.[i]!==proof.label||section.body?.[i]!==proof.text||
     !eq(require('./report-source-ledger').usedPaths(section,'agreement'),proof.sourceRefs))
   throw Error('NATIVE_MBTI_COMPARISON_CHECKPOINT_ROW_DRIFT');
  const evidence='agreement: '+proof.sourceRefs.map(ref=>{
   const row=compiled.source[ref];
   if(!row)throw Error('NATIVE_MBTI_COMPARISON_CHECKPOINT_SOURCE');
   return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;
  }).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
  if(!eq(section.evidence?.filter(x=>typeof x==='string'&&x.startsWith('agreement: ')),[evidence]))
   throw Error('NATIVE_MBTI_COMPARISON_CHECKPOINT_ROW_DRIFT');
  require('./report-native-mbti-header').assertSection(req,compiled,sections);
 };
 // Current checkpoints for source-owned money/work rows must be exact as
 // well: an otherwise fluent label or text edit is not a verified result.
 // Optional source-qualified rows may still be omitted by the strict
 // decoder; the existing anchor/buyer rules independently require delivery.
 const qualifyNativeDomain=(req)=>{
  const readers=require('./report-native-domain-readers');
  if(require('./report-native-buyer-spending').qualify(req))
   req={...req,paidNativeBuyerSpending:true};
  for(const [id,flag] of [['money','paidNativeEarningReader'],['career','paidNativeWorkstyleReader']])
   if(req.requestedSections.includes(id)&&readers.qualify(req,id))req={...req,[flag]:true};
  if(options.enforceBuyerRoute===true&&req.requestedSections.includes('money')&&
     require('./report-native-nonbuyer-money-reader').qualify(req))
   req={...req,paidNativeNonbuyerMoneyReader:true};
  if(options.enforceBuyerRoute===true&&req.requestedSections.includes("career")&&require("./report-native-career-growth-reader").qualify(req))req={...req,paidNativeCareerGrowthReader:true};
  return req;
 };
 const assertNativeDomainRows=(req,sections)=>{
  if(!req)return;
  const domain=require('./report-native-domain-readers'),buyer=require('./report-native-buyer-spending'),eq=require('node:util').isDeepStrictEqual;
  const specs=[
   ...Object.entries(domain.specs).map(([id,v])=>({id,topic:v.topic,flag:v.flag,key:v.key,enabled:()=>domain.enabled(req,id),build:(task,source)=>domain.build(req.facts,task,source,id)})),
   {id:'money',topic:'spending',flag:'paidNativeBuyerSpending',key:'sourceOwnedBuyerSpendingReader',enabled:()=>buyer.enabled(req),build:(task,source)=>buyer.build(req.facts,task,source)}
  ].filter(v=>Object.hasOwn(req,v.flag));
  if(!specs.length)return;
  const compiled=require('./report-generation-request').compile(req);
  // Exact native career header belongs to the same verified workstyle
  // claim. The shared selector keeps unsupported and legacy headers intact.
  require('./report-native-career-header').assertSection(req,compiled,sections);
  for(const v of specs){
   if(!v.enabled())throw Error('NATIVE_DOMAIN_CHECKPOINT_SCOPE');
   const task=compiled.task?.chapters?.[v.id]?.topics?.[v.topic],proof=v.build(task,compiled.source);
   if(!proof||!eq(proof,task[v.key]))throw Error('NATIVE_DOMAIN_CHECKPOINT_PROOF');
   const section=sections.find(row=>row.id===v.id),i=section?.bodyTopics?.indexOf(v.topic)??-1;
   if(i<0){
    // A null optional topic cannot retain a claimed delivered evidence row.
    if(section?.evidence?.some(x=>typeof x==='string'&&x.startsWith(v.topic+': ')))
     throw Error('NATIVE_DOMAIN_CHECKPOINT_ROW_DRIFT:'+v.id+':'+v.topic);
    continue;
   }
   if(section.bodyTopics.filter(t=>t===v.topic).length!==1||
      section.bodyLabels?.[i]!==proof.label||section.body?.[i]!==proof.text||
      !eq(require('./report-source-ledger').usedPaths(section,v.topic),proof.sourceRefs))
    throw Error('NATIVE_DOMAIN_CHECKPOINT_ROW_DRIFT:'+v.id+':'+v.topic);
   const evidence=v.topic+': '+proof.sourceRefs.map(ref=>{
    const row=compiled.source[ref];
    if(!row)throw Error('NATIVE_DOMAIN_CHECKPOINT_SOURCE');
    return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;
   }).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
   if(!eq(section.evidence?.filter(x=>typeof x==='string'&&x.startsWith(v.topic+': ')),[evidence]))
    throw Error('NATIVE_DOMAIN_CHECKPOINT_ROW_DRIFT:'+v.id+':'+v.topic);
  }
 };
 // New exact relationship and annual-domain authoring is scoped to the
 // actual ordinary batch. Both fresh and restored rows must retain the
 // full canonical basis; optional null rows cannot retain stale evidence.
 const relationshipScopeRequest=ids=>({
  stage:'body',facts:packet,requestedSections:ids,paidCompactDomainContext:true,
  analysisGuidance:{...analysisGuidance.forRequest(ids,packet.person?.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,editorialBlueprint[id]]))}
 });
 const qualifyNativeRelationship=(req)=>{
  if(JSON.stringify(req.requestedSections)!=='["relationship"]')return req;
  if(require('./report-native-relationship-pair').qualify(req))
   req={...req,paidNativeRelationshipPairReader:true};
  if(require('./report-native-relationship-expression').qualify(req))
   req={...req,paidNativeRelationshipExpressionReader:true};
  if(options.enforceBuyerRoute===true&&require('./report-native-relationship-singleton-reader').qualify(req))
   req={...req,paidNativeRelationshipSingletonReader:true};
  return req;
 };
 const assertCanonicalAdditionalRows=(req,sections)=>{
  if(!req)return;
  const eq=require('node:util').isDeepStrictEqual;
  const specs=[];
  if(Object.hasOwn(req,'paidNativeRelationshipPairReader')){
   const h=require('./report-native-relationship-pair');
   if(!h.enabled(req))throw Error('NATIVE_RELATIONSHIP_CHECKPOINT_SCOPE');
   specs.push({id:'relationship',topic:'closeness',key:'sourceOwnedNativeRelationshipPairReader',build:(task,source)=>h.build(req.facts,task,source)});
  }
  if(Object.hasOwn(req,'paidNativeRelationshipExpressionReader')){
   const h=require('./report-native-relationship-expression');
   if(!h.enabled(req))throw Error('NATIVE_RELATIONSHIP_CHECKPOINT_SCOPE');
   specs.push({id:'relationship',topic:'expression',key:'sourceOwnedNativeRelationshipExpressionReader',build:(task,source)=>h.build(req.facts,task,source)});
  }
  if(Object.hasOwn(req,'paidNativeAnnualDomainReader')){
   const h=require('./report-native-annual-domain-reader');
   if(!h.enabled(req))throw Error('NATIVE_ANNUAL_DOMAIN_CHECKPOINT_SCOPE');
   for(const id of req.requestedSections.filter(x=>x==='year_2027_money'||x==='year_2027_career'))
    specs.push({id,topic:'change',key:'sourceOwnedNativeAnnualDomainReader',build:(task,source)=>h.build(req.facts,task,source,id)});
  }
  if(!specs.length)return;
  const compiled=require('./report-generation-request').compile(req);
  if(req.paidNativeRelationshipPairReader===true&&req.paidNativeRelationshipExpressionReader===true){
   const h=require('./report-native-relationship-pair').effectiveHeader(req,compiled.task.chapters.relationship,compiled.source),section=sections.find(s=>s.id==='relationship');
   if(h&&(section?.title!==h.title||section?.keyJudgment!==h.keyJudgment))throw Error('NATIVE_RELATIONSHIP_COHERENT_HEADER_DRIFT');
  }
  for(const v of specs){
   const task=compiled.task?.chapters?.[v.id]?.topics?.[v.topic],proof=v.build(task,compiled.source);
   if(!proof||!eq(proof,task[v.key]))throw Error('NATIVE_ADDITIONAL_CHECKPOINT_PROOF:'+v.id+':'+v.topic);
   const section=sections.find(row=>row.id===v.id),i=section?.bodyTopics?.indexOf(v.topic)??-1;
   const matching=section?.evidence?.filter(x=>typeof x==='string'&&x.startsWith(v.topic+': '));
   if(i<0){
    if(matching?.length)throw Error('NATIVE_ADDITIONAL_CHECKPOINT_ROW_DRIFT:'+v.id+':'+v.topic);
    continue; // optional null; existing anchors enforce required rows
   }
   if(section.bodyTopics.filter(t=>t===v.topic).length!==1||
      section.bodyLabels?.[i]!==proof.label||section.body?.[i]!==proof.text||
      !eq(require('./report-source-ledger').usedPaths(section,v.topic),proof.sourceRefs))
    throw Error('NATIVE_ADDITIONAL_CHECKPOINT_ROW_DRIFT:'+v.id+':'+v.topic);
   const evidence=v.topic+': '+proof.sourceRefs.map(ref=>{
    const row=compiled.source[ref];
    if(!row)throw Error('NATIVE_ADDITIONAL_CHECKPOINT_SOURCE');
    return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;
   }).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
   if(!eq(matching,[evidence]))throw Error('NATIVE_ADDITIONAL_CHECKPOINT_ROW_DRIFT:'+v.id+':'+v.topic);
   if(v.id==='year_2027_money'||v.id==='year_2027_career')
    require('./report-native-annual-header').assertSection(req,compiled,sections,v.id);
  }
 };
 // A current checkpoint cannot claim an adapted fixed-reader row merely
 // because the old sources still look plausible. The archived v8 contract
 // is rejected by identity. For explicit HOLD only, the exact old original
 // decoded row is allowed; never silently rewrite it on restore.
 const assertFixedReaderCheckpoint=(req,sections,hold)=>{
  if(!req)return;
  const eq=require('node:util').isDeepStrictEqual;
  const compiled=require('./report-generation-request').compile(req);
  const helper=require('./report-native-fixed-reader-first');
  const specs={career:{topic:'teamwork',key:'sourceOwnedTeamworkHandover',build:helper.buildTeamwork},
   relationship:{topic:'closeness',key:'sourceOwnedClosenessTriad',build:helper.buildCloseness}};
  let originalRows=0;
  for(const s of sections){
   const v=specs[s.id];if(!v)continue;
   const chapter=compiled.task.chapters[s.id],task=chapter?.topics?.[v.topic],old=task?.[v.key];
   if(!old)continue; // ordinary pair and unrelated legacy rows stay unchanged
   const i=s.bodyTopics.indexOf(v.topic),matching=s.evidence?.filter(e=>typeof e==='string'&&e.startsWith(v.topic+': '));
   if(i<0){
    if(matching?.length)throw Error('NATIVE_FIXED_CHECKPOINT_ROW_DRIFT');
    continue; // optional null, normal anchor rules remain
   }
   const held=hold?.chapters?.includes(s.id)===true;
   const proof=held?old:v.build(req.facts,task,compiled.source);
   if(!proof||!eq(old.sourceRefs,proof.sourceRefs))throw Error('NATIVE_FIXED_CHECKPOINT_PROOF');
   const h=s.id==='career'?require('./report-native-career-header').effective(req,chapter,compiled.source):old;
   const evidence=v.topic+': '+proof.sourceRefs.map(ref=>{
    const r=compiled.source[ref];if(!r)throw Error('NATIVE_FIXED_CHECKPOINT_SOURCE');
    return r.position?ref+' ('+r.position+' '+r.stem+' '+r.tenGod+')':ref;
   }).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
   if(!h||s.title!==h.title||s.keyJudgment!==h.keyJudgment||
      s.bodyTopics.filter(t=>t===v.topic).length!==1||s.bodyLabels[i]!==proof.label||
      s.body[i]!==proof.text||!eq(require('./report-source-ledger').usedPaths(s,v.topic),proof.sourceRefs)||
      !eq(matching,[evidence]))throw Error('NATIVE_FIXED_CHECKPOINT_ROW_DRIFT');
   if(held)originalRows++;
  }
  if(hold&&!originalRows)throw Error('NATIVE_FIXED_CHECKPOINT_HOLD_UNVERIFIED');
 };
 // Native stress prose is a single paired proof, not two independent
 // optional upgrades. Only the actual ordinary enforced customer scope
 // may select it, in the existing sole or MBTI+stress group.
 const isNativeStressGroup=ids=>JSON.stringify(ids)==='["stress"]'||JSON.stringify(ids)==='["mbti_contradiction","stress"]';
 const stressScopeRequest=ids=>({
  stage:'body',facts:packet,requestedSections:ids,
  analysisGuidance:{...analysisGuidance.forRequest(ids,packet.person?.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,editorialBlueprint[id]]))}
 });
 const qualifyNativeStress=req=>{
  if(!isNativeStressGroup(req.requestedSections))return req;
  return require('./report-native-stress-reader').qualify(req)?{...req,paidNativeStressReader:true}:req;
 };
 const assertNativeStressRows=(req,sections)=>{
  if(!req||!Object.hasOwn(req,'paidNativeStressReader'))return;
  const h=require('./report-native-stress-reader');
  if(!h.enabled(req))throw Error('NATIVE_STRESS_CHECKPOINT_SCOPE');
  const c=require('./report-generation-request').compile(req);
  h.assertRows(req,c,sections);
 };
 // Source-owned nonbuyer money and singleton-day relationship rows are
 // exact ordinary authors, not provider edits or new paid topics. They are
 // rederived from the same scoped request and the calculated source ledger
 // before the next callback and when a current checkpoint is read.
 const assertNativeNewRows=(req,sections)=>{
  if(!req)return;
  const readers=[['paidNativeNonbuyerMoneyReader','./report-native-nonbuyer-money-reader'],['paidNativeRelationshipSingletonReader','./report-native-relationship-singleton-reader'],['paidNativeCareerGrowthReader','./report-native-career-growth-reader']]
   .filter(([flag])=>Object.hasOwn(req,flag));
  if(!readers.length)return;
  const c=require('./report-generation-request').compile(req);
  for(const [flag,path] of readers){
   const h=require(path);
   if(!h.enabled(req))throw Error('NATIVE_CURRENT_ROW_SCOPE:'+flag);
   h.assertRows(req,c,sections);
  }
 };
 // Resume is opt-in. Only a contiguous prefix of the current generation plan
 // may be reused; every cached section must pass the same structural checks.
 if(!Array.isArray(resumeBatches)||resumeBatches.length>groups.length)throw Error('Invalid QA resume batch count');
 const nativeReaderHolds=[];
 const restored=[];
 for(let i=0;i<resumeBatches.length;i++){
  const ids=groups[i],batch=resumeBatches[i];
  if(JSON.stringify(batch?.ids)!==JSON.stringify(ids))throw Error('QA resume batch order mismatch');
  const verified=validateBatch({sections:batch.sections},ids);
  const factual=quality.verifyEvidenceAgainstFacts({sections:verified.sections},packet);
  if(factual.errors.length)throw Error('QA resume factual mismatch: '+factual.errors.join('; '));
  if(wholeNatal&&isNativeAnnualGroup(ids)){
   const req=qualifyNativeAnnual(annualScopeRequest(ids));
   if(req.paidNativeAnnualChangeReader===true)assertNativeAnnualRow(req,verified.sections);
   assertCanonicalAdditionalRows(req,verified.sections);
  }
  if(wholeNatal&&options.enforceBuyerRoute===true&&JSON.stringify(ids)==='["relationship"]'){
   const req=qualifyNativeRelationship(relationshipScopeRequest(ids));
   assertCanonicalAdditionalRows(req,verified.sections);
   assertNativeNewRows(req,verified.sections);
  }
  if(wholeNatal&&ids.includes('mbti_contradiction')){
   const req=mbtiScopeRequest(ids);
   assertNativeMbtiDifferenceOmitted(req,verified.sections);
   if(JSON.stringify(ids)==='["mbti_contradiction"]'&&require('./report-native-mbti-comparison').qualify(req))
    assertNativeMbtiComparisonRow({...req,paidNativeMbtiComparisonReader:true},verified.sections);
  }
  if(wholeNatal&&options.enforceBuyerRoute===true&&isNativeStressGroup(ids))
   assertNativeStressRows(qualifyNativeStress(stressScopeRequest(ids)),verified.sections);
  if(wholeNatal&&ids.some(id=>id==='money'||id==='career')){
   const req=qualifyNativeDomain({stage:'body',facts:packet,requestedSections:ids,paidCompactDomainContext:true,
    analysisGuidance:{...analysisGuidance.forRequest(ids,packet.person?.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,editorialBlueprint[id]]))}});
   assertNativeDomainRows(req,verified.sections);
   assertNativeNewRows(req,verified.sections);
  }
  if(require('./report-grounding-review').inspect(verified,packet).blockingErrors.length)
   throw Error('QA resume has non-specific interpretation');
  const editable=require('./report-editorial');
  for(const s of verified.sections){
   const displayed=[s.title,s.keyJudgment,...(s.bodyLabels||[]),...(s.body||[])];
   if(require('./report-reader-policy').errors(displayed).length||editable.wordingErrors(displayed).length||/[\u3400-\u4dbf\u4e00-\u9fff]/.test(displayed.join(' ')))throw Error('QA resume editorial mismatch');
  }
  if(earlyFreePreviewCopyProblems(verified.sections,packet).length)
   throw Error('QA resume reused the free reader interpretation as paid prose');
  if(earlyPaidCoreMinimumValueProblems(verified.sections,packet).length)
   throw Error('QA resume paid first chapter has no independent reader value');
  if(!separateReaderQuestion&&earlyPaidCoreChoiceProblems(verified.sections,packet).length)
   throw Error('QA resume first chapter failed buyer-choice application');
  if(earlyPaidCoreHourMeaningProblems(verified.sections,packet,{natalOnly:separateReaderQuestion}).length)
   throw Error('QA resume first chapter failed hour-meaning application to buyer choices');
  const combined=[...priorSections.map(s=>({id:s.id,keyJudgment:s.keyJudgment,body:s.topicConclusions,bodyTopics:s.bodyTopics})),...verified.sections];
  if(findRepeatedTopicContent(combined).length)throw Error('QA resume repeated topic explanations');
  if(findRecycledThemes(combined).length||findReusedEvidenceConclusions(combined).length)throw Error('QA resume recycled chapter thesis');
  if(require('./report-interpretation-overlap').inspect([...priorSections,...verified.sections]).length)
   throw Error('QA resume duplicated factual interpretation');
  // Resumed historical sections must pass the same substantive originality
  // check as newly returned sections before any further billable call.
  if(earlySubstantiveDuplicateErrors([...priorSections,...verified.sections]).length)
   throw Error('QA resume repeated substantive paid content');
  const evidenceOwners=new Map();
  for(const section of [...priorSections,...verified.sections]){
   for(const item of section.evidence||[]){
    const key=String(item||'').replace(/\s+/g,' ').trim().replace(/[.!?。！？]+$/,'');
    if(key.length<24)continue;
    const owner=evidenceOwners.get(key);
    if(owner&&owner!==section.id)throw Error('QA resume repeated chapter evidence');
    evidenceOwners.set(key,section.id);
   }
  }
  if(wholeNatal&&verified.sections.some(s=>s.id==='stress')&&require('./report-stress-rest-continue-scope').options(packet.person?.readerDecision)&&
     !require('./report-stress-rest-continue-scope').delivered(packet,verified.sections,editorialBlueprint))
   throw Error('PAID_STRESS_RESPONSE_CONTRAST_REQUIRED');
  if(wholeNatal&&verified.sections.some(s=>s.id==='career')&&require('./report-paid-career-growth-reader').delivered(packet,verified.sections,editorialBlueprint)===false)
   throw Error('PAID_CAREER_GROWTH_RESPONSE_REQUIRED');
  requireSavingsLoanAnswer(ids,verified.sections);
  // A resumed valid fallback is still a native-reader HOLD; successful
  // batches preserve the historical checkpoint shape.
  if(batch.nativeReaderAdaptation!==undefined){
   const hold=batch.nativeReaderAdaptation;
   const permitted=ids.filter(id=>id==='career'||id==='relationship');
   if(!wholeNatal||hold?.status!=='hold'||Object.keys(hold).length!==2||!Object.hasOwn(hold,'status')||
      !Object.hasOwn(hold,'chapters')||!Array.isArray(hold.chapters)||!permitted.length||
      JSON.stringify(hold.chapters)!==JSON.stringify(permitted))
    throw Error('QA resume native reader diagnostic mismatch');
   nativeReaderHolds.push(...hold.chapters);
  }
  if(wholeNatal&&options.enforceBuyerRoute===true&&
     (!applyOrdinaryMbtiOmission||ordinaryMbtiOmission)&&ids.some(id=>id==='career'||id==='relationship')){
   // Same source roles and chapter-local plan as the accepted body request.
   // No provider, edits, or replay of the local adapter on a stored row.
   let req=relationshipScopeRequest(ids);
   if(ids.some(id=>id==='money'||id==='career'))req=qualifyNativeDomain(req);
   if(JSON.stringify(ids)==='["relationship"]')req=qualifyNativeRelationship(req);
   assertFixedReaderCheckpoint(req,verified.sections,batch.nativeReaderAdaptation);
  }
  if(offlineState)offlineReflection.accept(offlineState,{...batch,sections:verified.sections});
  restored.push(verified);
  priorSections.push(...verified.sections.map(s=>({id:s.id,keyJudgment:s.keyJudgment,bodyLabels:s.bodyLabels,bodyTopics:s.bodyTopics,topicConclusions:s.body.slice(),evidence:s.evidence.slice()})));
 }
 const assertBatchFactual=(result,ids)=>{
  // Reject incomplete or unsupported model output before spending another provider call.
  // The final full-report editorial gate still runs after synthesis.
  const preliminary=quality.verifyEvidenceAgainstFacts({sections:result.sections},packet);
  if(preliminary.errors.length){console.error('[Report batch factual mismatch]',{requestedIds:ids,errors:preliminary.errors});throw Error('AI report service returned factually inconsistent report data')}
 };
 const assertBatchReaderQuality=(result,ids)=>{
  const grounded=require('./report-grounding-review').inspect(result,packet);
  if(grounded.blockingErrors.length){
   console.error('[Paid report grounding rejected]',{requestedIds:ids,codes:grounded.blockingErrors});
   throw Error('AI report service returned non-specific interpretation');
  }
  // Reject reader-visible defects from the first paid QA before buying more chapters.
  // Internal evidence keeps original Hanja; only reader-facing prose is checked.
  const earlyEditorial=require('./report-reader-policy').errors(require('./report-reader-policy').visibleFields(result));
  const editable=require('./report-editorial');
  for(const s of result.sections){
   const displayed=[s.title,s.keyJudgment,...(s.bodyLabels||[]),...(s.body||[])];
   for(const problem of editable.wordingErrors(displayed))
    earlyEditorial.push(s.id+': '+problem);
   if(/[\u3400-\u4dbf\u4e00-\u9fff]/.test(displayed.join(' ')))
    earlyEditorial.push(s.id+': unnecessary Hanja in general-audience prose');
   // Fail fast on the exact reader defects confirmed in the paid 2026-10-14 report.
   // These checks must run per batch, before another paid request is made.
   const readerText=displayed.join(' ');

  }
  if(earlyEditorial.length){
   console.error('[Report batch reader quality mismatch]',{requestedIds:ids,errors:earlyEditorial});
   throw Error('AI report service returned reader-facing editorial defects');
  }
  // Check MBTI reader meaning in the FIRST body batch, before any further
  // billable chapter calls. This was previously only checked after synthesis.
  const mbtiProblems=earlyMbtiReaderProblems(result.sections,packet.person?.mbti);
  if(wholeNatal&&ids.includes('mbti_contradiction')){
   const comparison=result.sections.find(section=>section.id==='mbti_contradiction');
   mbtiProblems.push(...quality.visibleMbtiComparisonProblems(comparison,packet.person?.mbti));
  }
  if(mbtiProblems.length){
   console.error('[Paid MBTI reader copy rejected before next provider call]',{
    requestedIds:ids,codes:mbtiProblems
   });
   throw Error('AI report service returned MBTI preference reader-quality defects');
  }
  const choiceProblems=separateReaderQuestion?[]:earlyPaidCoreChoiceProblems(result.sections,packet);
  if(choiceProblems.length){
   console.error('[Paid buyer choice was not applied before next provider call]',{requestedIds:ids,codes:choiceProblems});
   throw Error('AI report service did not apply both customer choice alternatives');
  }
  const hourMeaningProblems=earlyPaidCoreHourMeaningProblems(result.sections,packet,{natalOnly:separateReaderQuestion});
  if(hourMeaningProblems.length){
   console.error('[Paid hour-role application missing before next provider call]',{
    requestedIds:ids,codes:hourMeaningProblems
   });
   throw Error(separateReaderQuestion?'AI report service contradicted or omitted a calculated hour relation':
    'AI report service failed to apply independent hour meaning to buyer choices');
  }
  const minimumValueProblems=earlyPaidCoreMinimumValueProblems(result.sections,packet);
  if(minimumValueProblems.length){
   console.error('[Paid first chapter minimum value rejected before next provider call]',{
    requestedIds:ids,codes:minimumValueProblems
   });
   throw Error('AI report service returned paid first chapter without independent reader value');
  }
  const previewCopyProblems=earlyFreePreviewCopyProblems(result.sections,packet);
  if(previewCopyProblems.length){
   console.error('[Paid free-reader copy rejected before next provider call]',{
    requestedIds:ids,codes:previewCopyProblems
   });
   throw Error('AI report service reused free preview interpretation in paid prose');
  }
  // Reusing a substantive evidence sentence across chapters is report padding.
  // Catch it before buying the next batch instead of waiting for final QA.
  const priorEvidence=new Map();
  for(const section of priorSections)for(const item of section.evidence||[]){
   const key=String(item||'').replace(/\s+/g,' ').trim().replace(/[.!?。！？]+$/,'');
   if(key.length>=24)priorEvidence.set(key,section.id);
  }
  for(const section of result.sections)for(const item of section.evidence||[]){
   const key=String(item||'').replace(/\s+/g,' ').trim().replace(/[.!?。！？]+$/,'');
   if(key.length<24)continue;
   const owner=priorEvidence.get(key);
   if(owner&&owner!==section.id)throw Error('AI report service returned repeated chapter evidence');
   priorEvidence.set(key,section.id);
  }
  const topicDuplicates=findRepeatedTopicContent([...priorSections.map(s=>({id:s.id,body:s.topicConclusions,bodyTopics:s.bodyTopics})),...result.sections]);
  if(topicDuplicates.length){
   console.error('[Report batch repeated topics]',{requestedIds:ids,errors:topicDuplicates});
   throw Error('AI report service returned duplicated topic explanations');
  }
  const earlyThemeErrors=findRecycledThemes([...priorSections.map(s=>({id:s.id,keyJudgment:s.keyJudgment,body:s.topicConclusions})),...result.sections]);
  if(earlyThemeErrors.length){
   console.error('[Report repeated thesis before next provider call]',{requestedIds:ids,errors:earlyThemeErrors});
   throw Error('AI report service returned cross-chapter recycled thesis');
  }
  const priorInterpretationErrors=require('./report-interpretation-overlap').inspect([...priorSections,...result.sections]);
  if(priorInterpretationErrors.length){
   console.error('[Report repeated calculated interpretation]',{requestedIds:ids,errors:priorInterpretationErrors});
   throw Error('AI report service returned repeated interpretation from identical calculated evidence');
  }
  // In the paid pipeline, do not defer copied-sentence and paraphrase
  // detection until all remaining body chapters have already been paid for.
  const substantiveDuplicates=earlySubstantiveDuplicateErrors([...priorSections,...result.sections]);
  if(substantiveDuplicates.length){
   console.error('[Paid body substantive sentence copy rejected before next provider call]',{
    requestedIds:ids,codes:substantiveDuplicates
   });
   throw Error('AI report service returned a copied substantive sentence');
  }
  // Work74: detect direct chart-fact reversals before buying the NEXT batch.
  // This passes only already-decoded body text, never prompts or raw private input.
  const bodyFactContradictions=require('./report-interpretation-overlap')
   .synthesisRepetition({sections:actualBatchParagraphs([...priorSections,...result.sections])})
   .filter(code=>code.startsWith('contradictory calculated claim between chapters:'));
  if(bodyFactContradictions.length){
   console.error('[Report body calculated-fact contradiction before next provider call]',{
    requestedIds:ids,codes:bodyFactContradictions
   });
   throw Error('AI report service returned contradictory calculated claims');
  }
  if(wholeNatal&&ids.includes('stress')&&require('./report-stress-rest-continue-scope').options(packet.person?.readerDecision)&&
     !require('./report-stress-rest-continue-scope').delivered(packet,result.sections,editorialBlueprint))
   throw Error('PAID_STRESS_RESPONSE_CONTRAST_REQUIRED');
  if(wholeNatal&&ids.includes('career')&&require('./report-paid-career-growth-reader').delivered(packet,result.sections,editorialBlueprint)===false)
   throw Error('PAID_CAREER_GROWTH_RESPONSE_REQUIRED');
  requireSavingsLoanAnswer(ids,result.sections);
 };
 const drafts=[...restored,...await mapLimited(groups.slice(restored.length),async ids=>{
  const localOpposite=(moneyRun?.opposite===true||moneyRun?.anchorComposite===true)&&ids.length===1&&ids[0]==='year_2027_career';
  const localSecondaryStress=(moneyRun?.secondaryStress===true||moneyRun?.composite===true)&&ids.length===1&&ids[0]==='stress';
  const localCompositeDecision=moneyRun?.composite===true&&ids.length===1&&ids[0]==='decision';
  const localCompositeAnnualMoney=moneyRun?.composite===true&&require('./qa-money95-composite-run').annualContext(moneyRun.state.context)&&ids.length===1&&ids[0]==='year_2027_money';
  const localCompositeIntegrated=moneyRun?.composite===true&&require('./qa-money95-composite-run').integratedContext(moneyRun.state.context)&&ids.length===1&&ids[0]==='integrated_judgment';
  const localCompositeAnnualRelationship=moneyRun?.composite===true&&require('./qa-money95-composite-run').arContext(moneyRun.state.context)&&ids.length===1&&ids[0]==='year_2027_relationship';
  let bodyRequest=(localCompositeAnnualRelationship||localOpposite||localSecondaryStress||localCompositeDecision||localCompositeAnnualMoney||localCompositeIntegrated)?{stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...analysisGuidance.forRequest(ids,packet.person?.mbti),editorialBlueprint:{[ids[0]]:editorialBlueprint[ids[0]]}}}:request(ids,{
   stage:'body',priorSections:priorSections.slice(),
   priorChapterConclusions:priorSections.map(s=>({chapterId:s.id,judgment:s.keyJudgment,topicConclusions:s.topicConclusions})),
   crossChapterNoveltyRule:'rules.reusedEvidenceWithPriorConclusions에는 이 장에서 다시 사용하려는 계산 근거와 이전 장의 실제 설명이 있다. 같은 계산값을 재사용할 때 이전 결론을 분야 이름만 바꿔 반복하지 말고 해당 질문에서 새롭게 설명할 수 있는 한계 또는 별도 근거를 구분한다. rules.alreadyRepeatedNarrativeMotifs에 표시된 논지가 이전 두 장 이상에서 반복되었다면 이번 장에서는 같은 원인-행동 결론을 쓰지 않는다. 별도 계산 근거가 없으면 예측을 만들어내지 말고 해당 장의 판단 한계를 짧게 밝힌다. 아래 priorChapterConclusions는 이미 고객에게 제공될 해석이다. 이번 장의 핵심 판단과 각 문단의 행동 결론을 이전 장과 하나씩 대조하라. 논리·근거를 확인한다, 기준·책임을 정리한다 같은 결론을 금전·직업·관계에 반복해서 쓰지 마라. 동일한 결론만 도출되면 근거가 허용하는 범위를 설명하고, 새로운 성격이나 사건을 꾸며내지 마라.',

   planningInstruction:'각 장에서 editorialBlueprint[id].anchorTopic을 반드시 완결된 문장으로 작성한다. activeTopicKeys에 없는 항목은 근거를 새로 만들어 채우지 않는다. use-primary 또는 use-verified-fallback으로 검증된 세부 항목 중 최소 하나를 반드시 완결된 문장으로 설명한다. 근거 없는 다른 세부 항목은 null로 생략한다. 장 전체를 null로 반환하지 않는다. 본문의 실제 근거를 확인할 수 없는 경우 독자의 성격이나 사건을 만들어내지 않는다. 각 장은 editorialBlueprint의 서로 다른 질문을 먼저 해결한다. 특히 editorialBlueprint[id].topicTasks의 세부 항목마다 서로 다른 질문·primaryEvidencePath·mode를 먼저 확인한다. mode가 use-verified-fallback이면 verifiedFallbackPaths의 실제 계산 근거만 제한적으로 해석한다. mode가 state-limits인 세부 항목은 출력 JSON에서 반드시 null로 비운다. 근거 부족 안내를 별도 문단으로 만들어 채우지 않는다. 단, 근거가 있는 필수 anchorTopic 문단은 빠뜨리지 않는다. 2027년 금전·일·관계 장은 editorialBlueprint[id].annualDomainEvidence.relevant를 반드시 확인한다. generationMode가 evidence-limit-only인 장은 생성 목록에서 제외된다. 제외된 장이나 항목을 대신 작성하거나 다른 장에 보충 설명으로 넣지 않는다. annualDomainEvidence.relevant가 false인 2027년 분야별 장은 출력 대상으로 선택하지 않는다. 없는 근거를 다른 장의 예언으로 대체하지 않는다. 같은 명리 계산값을 여러 항목에서 사용해도 같은 행동 결론을 재생산하면 안 된다. 근거가 약해서 state-limits로 지정된 세부 항목은 null로 생략한다. 그 한계를 별도 풀이 문단으로 반복하지 않는다. use-verified-fallback으로 확정된 항목에 한해서 verifiedFallbackPaths의 실제 존재하는 계산값만 사용한다. state-limits 항목은 보충 설명 없이 null로 비운다. negativeEvidence는 해당 충 관계가 계산되지 않았다는 뜻이지 모든 인간관계·연운의 변화가 없다는 뜻이 아니다. 대체 근거도 없으면 해당 세부 항목을 null로 두며 다른 항목에서 없는 근거를 보충하지 않는다. 근거가 없다고 성격이나 사건을 꾸며내지 않는다. 다른 장의 질문을 답하거나 논리·근거·책임 같은 표현을 분야만 바꾸어 반복하지 않는다.',
   editorialTask:'이 응답은 결제 고객에게 제공할 최종 본문 원고다. 각 topicPlan 질문에 계산된 근거가 실제로 답할 수 있는 부분을 먼저 선정하고, 해석의 이유·서로 다른 근거가 답하는 질문·해석에 도움이 되는 조건과 빠뜨리면 불리한 조건을 읽는 사람이 이해할 수 있도록 완결된 문장으로 설명한다. 계산되지 않은 갈등이나 상반된 성격은 만들어내지 않는다. 기본 성향 장에서는 계산값과 위치를 내부 evidence에 남기고 본문은 전문용어 없이 뜻과 이유를 충분히 설명한다. MBTI 장에서는 정보를 받아들이는 선호와 판단 선호가 만나는 조건을 분석하고 실제 성격을 측정했다고 주장하지 않는다. 돈은 수입·지출·위험, 직업은 역할·학습·조직, 관계는 친밀감·표현·갈등으로 서로 다른 질문에 답한다. 2027년은 계산된 세운과 대운을 해당 분야에 연결할 수 있을 때만 평소와 다른 점을 밝힌다. priorSections와 같은 반응이나 조언을 직업·돈·관계라는 명사만 바꾸어 반복하지 않는다. 유효한 새 해석이 없으면 지어내지 말고 그 질문에 답할 수 있는 근거만 정확히 제시한다. 일반적 계약서 확인이나 소통하라는 상투적 조언, 사용자 과거 경험의 창작은 금지한다. 선택된 bodyTopics의 원래 순서를 지키되 새 근거가 없는 질문을 억지로 채우지 않고 한 줄짜리 요약으로 분석을 대체하지 않고 한국어 문맥과 조사·서술어 호응을 점검한다. 별도 유료 재작성 호출은 하지 않는다.'
  });
  // Internal ordinary spending writer selection is based on the exact
  // unmarked request and canonical source proof, never on a caller option.
  if(wholeNatal&&ids.some(id=>id==='money'||id==='career'))
   bodyRequest=require('./report-instruction-audit').assert(qualifyNativeDomain(bodyRequest));
  if(wholeNatal&&!localOpposite&&!localCompositeAnnualMoney&&!localCompositeAnnualRelationship&&isNativeAnnualGroup(ids))
   bodyRequest=require('./report-instruction-audit').assert(qualifyNativeAnnual(bodyRequest));
  if(wholeNatal&&options.enforceBuyerRoute===true&&JSON.stringify(ids)==='["relationship"]')
   bodyRequest=require('./report-instruction-audit').assert(qualifyNativeRelationship(bodyRequest));
  if(wholeNatal&&JSON.stringify(ids)==='["mbti_contradiction"]'&&require('./report-native-mbti-comparison').qualify(bodyRequest))
   bodyRequest=require('./report-instruction-audit').assert({...bodyRequest,paidNativeMbtiComparisonReader:true});
  if(wholeNatal&&!localSecondaryStress&&options.enforceBuyerRoute===true&&isNativeStressGroup(ids))
   bodyRequest=require('./report-instruction-audit').assert(qualifyNativeStress(bodyRequest));
  let originalMbti=(moneyRun?.anchorComposite===true||moneyRun?.composite===true&&moneyLocal.datedContext(moneyRun.state.context))&&ids.length===1&&ids[0]==='mbti_contradiction'?bodyRequest:null;
  if(offlineState&&JSON.stringify(ids)==='["mbti_contradiction"]'){
   originalMbti=bodyRequest;
   if(!bodyRequest.paidNativeMbtiDifferenceOmission||!bodyRequest.paidNativeMbtiComparisonReader)throw Error('OFFLINE_LATE_MBTI_NATIVE_SCOPE');
   const marked=offlineState.marked,mbtiPlan=analysisGuidance.preflight(marked).mbti_contradiction;
   bodyRequest={...bodyRequest,facts:marked,analysisGuidance:{...bodyRequest.analysisGuidance,editorialBlueprint:{mbti_contradiction:mbtiPlan}},[offlineReflection.FLAG]:true};
   delete bodyRequest.paidNativeMbtiDifferenceOmission;
   offlineReflection.register(bodyRequest,offlineState,originalMbti);
   editorialBlueprint.mbti_contradiction=mbtiPlan;
  }
  const nativeScope=wholeNatal&&ids.some(id=>id==="career"||id==="relationship");
  const nativeRequest=nativeScope?structuredClone(bodyRequest):null;
  const concreteRequest=bodyRequest.paidNativeBuyerSpending===true||bodyRequest.paidNativeEarningReader===true||bodyRequest.paidNativeWorkstyleReader===true||bodyRequest.paidNativeRelationshipPairReader===true
   ?structuredClone(bodyRequest):null;
  const annualRequest=bodyRequest.paidNativeAnnualChangeReader===true?structuredClone(bodyRequest):null;
  const mbtiComparisonRequest=bodyRequest.paidNativeMbtiComparisonReader===true?structuredClone(originalMbti||bodyRequest):null;
  const mbtiOmissionRequest=!originalMbti&&ordinaryMbtiOmission&&ids.includes('mbti_contradiction')?structuredClone(bodyRequest):null;
  const additionalRequest=bodyRequest.paidNativeRelationshipPairReader===true||bodyRequest.paidNativeRelationshipExpressionReader===true||bodyRequest.paidNativeAnnualDomainReader===true?structuredClone(bodyRequest):null;
  const stressRequest=bodyRequest.paidNativeStressReader===true?structuredClone(bodyRequest):null;
  const newRowsRequest=bodyRequest.paidNativeCareerGrowthReader===true||bodyRequest.paidNativeNonbuyerMoneyReader===true||bodyRequest.paidNativeRelationshipSingletonReader===true?structuredClone(bodyRequest):null;
  if(moneyRun?.composite===true||moneyRun?.anchorComposite===true){const ch=moneyLocal.markChapter(ids,moneyRun.state.context);if(ch){bodyRequest=moneyLocal.markRun(moneyRun.state,moneyRun.token,bodyRequest);editorialBlueprint[ch]=moneyLocal.planRun(moneyRun.state,bodyRequest);if(bodyRequest.qaCareerGrowthAssessmentLocalV1===true)editorialBlueprint.money=require('./qa-career-growth-assessment-local').prepare(bodyRequest).analysisGuidance.editorialBlueprint.money;}}
  else if(moneyRun&&JSON.stringify(ids)===JSON.stringify(moneyRun.chapter==='money'?['money','career']:moneyRun.state.groups.at(-1))){bodyRequest=moneyLocal.markRun(moneyRun.state,moneyRun.token,bodyRequest);editorialBlueprint[moneyRun.chapter||"year_2027_money"]=moneyLocal.planRun(moneyRun.state,bodyRequest);}
  if(moneyRun)moneyLocal.authorizeRunPrompt(moneyRun.state,moneyRun.token,bodyRequest);
  const modelResult=await callModel(bodyRequest);
  let result=validateBatch(enforceAnnualEvidenceLimits(modelResult,editorialBlueprint,packet),ids);
  assertBatchFactual(result,ids);
  assertNativeAnnualRow(annualRequest,moneyRun?.composite===true&&moneyLocal.monthContext?.(moneyRun.state.context)?require('./qa-annual-overview-month-additive-local').project(packet,result.sections):result.sections);
  assertNativeMbtiDifferenceOmitted(mbtiOmissionRequest,result.sections);
  if(originalMbti){
   if(moneyRun?.composite===true&&moneyLocal.datedContext(moneyRun.state.context))require('./qa-mbti-dated-comparison-local').assertDelivered(bodyRequest,result.sections);else offlineReflection.exactNewRow(bodyRequest,result.sections);
   const old=structuredClone(result.sections),s=old.find(x=>x.id==='mbti_contradiction'),i=s.bodyTopics.indexOf('difference');
   for(const k of ['bodyTopics','body','bodyLabels','evidence'])s[k].splice(i,1);
   assertNativeMbtiComparisonRow(mbtiComparisonRequest,old);
  }else assertNativeMbtiComparisonRow(mbtiComparisonRequest,result.sections);
  assertNativeStressRows(stressRequest,result.sections);
  assertNativeDomainRows(concreteRequest,moneyRun?.composite===true&&moneyLocal.earningContext?.(moneyRun.state.context)?require('./qa-money-earning-additive-local').project(packet,moneyLocal.monthContext?.(moneyRun.state.context)?require('./qa-annual-overview-month-additive-local').project(packet,result.sections):result.sections):result.sections);
  assertCanonicalAdditionalRows(additionalRequest,result.sections);
  assertNativeNewRows(newRowsRequest,result.sections);
  if(wholeNatal){
   const roles=new Map(require('./report-fact-bindings').build(packet).map(row=>[row.id,row.tenGod]));
   for(const section of result.sections)require('./report-paid-concrete-readings').edit(section,roles,concreteRequest);
  }
  assertBatchReaderQuality(result,ids);
  // Only an already-accepted ordinary report may be rewritten locally. The
  // original provider request and strict response decoder are unchanged.
  // Candidate failure leaves the already-passing original untouched; no
  // second provider callback or hidden upgrade of the report's sale status.
  let batchNativeHold=null;
  if(nativeScope){
   try{
    const adapted=require('./report-native-fixed-reader').adapt(nativeRequest,structuredClone(result));
    if(adapted.changed.length){
     const candidate=validateBatch(adapted.result,ids);
     assertBatchFactual(candidate,ids);
     assertBatchReaderQuality(candidate,ids);
     result=candidate;
    }
   }catch(error){
    batchNativeHold={status:'hold',chapters:ids.filter(id=>id==='career'||id==='relationship')};
    nativeReaderHolds.push(...batchNativeHold.chapters);
    console.warn('[Native reader adaptation HOLD]',{requestedIds:ids,reason:'native-candidate-not-verified'});
   }
  }
  // A later compatibility editor must never replace the newly proved row
  // or its exact source-owned career chapter header.
  assertNativeDomainRows(concreteRequest,moneyRun?.composite===true&&moneyLocal.earningContext?.(moneyRun.state.context)?require('./qa-money-earning-additive-local').project(packet,moneyLocal.monthContext?.(moneyRun.state.context)?require('./qa-annual-overview-month-additive-local').project(packet,result.sections):result.sections):result.sections);
  assertNativeAnnualRow(annualRequest,moneyRun?.composite===true&&moneyLocal.monthContext?.(moneyRun.state.context)?require('./qa-annual-overview-month-additive-local').project(packet,result.sections):result.sections);
  if(originalMbti){
   if(moneyRun?.composite===true&&moneyLocal.datedContext(moneyRun.state.context))require('./qa-mbti-dated-comparison-local').assertDelivered(bodyRequest,result.sections);else offlineReflection.exactNewRow(bodyRequest,result.sections);
   const old=structuredClone(result.sections),s=old.find(x=>x.id==='mbti_contradiction'),i=s.bodyTopics.indexOf('difference');
   for(const k of ['bodyTopics','body','bodyLabels','evidence'])s[k].splice(i,1);
   assertNativeMbtiComparisonRow(mbtiComparisonRequest,old);
  }else assertNativeMbtiComparisonRow(mbtiComparisonRequest,result.sections);
  assertNativeStressRows(stressRequest,result.sections);
  assertCanonicalAdditionalRows(additionalRequest,result.sections);
  assertNativeNewRows(newRowsRequest,result.sections);
  priorSections.push(...result.sections.map(s=>({id:s.id,keyJudgment:s.keyJudgment,bodyLabels:s.bodyLabels,bodyTopics:s.bodyTopics,topicConclusions:s.body.slice(),evidence:s.evidence.slice()})));
  const checkpoint={ids:ids.slice(),sections:result.sections,completedSections:priorSections.length,...(batchNativeHold?{nativeReaderAdaptation:batchNativeHold}:{})};
  if(offlineState)offlineReflection.accept(offlineState,checkpoint);
  if(moneyRun)moneyLocal.acceptRun(moneyRun.state,moneyRun.token,checkpoint);
  await onValidatedBatch(checkpoint);
  onProgress({stage:'body',completed:done+=ids.length,total:plannedIds.length});return result;
 })];
 const meta={calculationNote:'입력한 출생 시각을 그대로 사용하며 출생지에 따른 시간 차이는 보정하지 않습니다. 밤 11시대도 입력한 날짜로 계산합니다. 2027년 풀이는 전통적인 사주 계산에 따른 참고 해석이며, 실제 사건을 예측한 결과는 아닙니다. 여러 해에 걸친 변화는 연도별로 비교하며 바뀌는 정확한 날짜까지 구분하지 않습니다.',characterGender:input.gender||'male',name:input.name||'',mbti:input.mbti||'모름',...(packet.person.readerDecision?{readerDecision:packet.person.readerDecision}:{}),chart:packet.chart,profileBalance:packet.profileBalance,targetYear:2027,versions:{ruleset:'premium-v2',prompt:'reader-depth-v2',schema:outline.version}};
 const drafted=new Map(drafts.flatMap(p=>p.sections||[]).map(section=>[section.id,section]));
 const sections=plannedIds.map(id=>drafted.get(id));
 if(sections.some(section=>!section))throw Error('AI report service omitted a planned chapter after validated batches');
 // Synthesize only the independently supported chapters. Other chapters were excluded before paid generation. The final local quality
 // gate below remains mandatory; no automatic paid rewrite or retry is issued.
 // Stop before paying for synthesis if the manuscript already repeats
 // near-identical prose. All checked sections have passed body decoding;
 // a known rejection must not trigger another billable synthesis request.
 const adviceWarnings=findRepeatedAdvice(sections);
 const repeatedErrors=preSynthesisDuplicateErrors(sections);
 // Do not pay for a synthesis to invent an answer that the owned paid
 // pressure paragraph did not actually deliver.
 const pressureReview=require('./report-paid-final-choice-application')
  .inspectPressureContrast({meta,sections},packet);
 const preSynthesisErrors=[...repeatedErrors,...(pressureReview&&!pressureReview.delivered?
  [pressureReview.outcomeRejected?'paid-final-pressure-guaranteed-outcome':'paid-final-pressure-delivered-contrast-missing']:[])];
 if(preSynthesisErrors.length){
  const report={meta,sections,cover:null,finalJudgment:null};
  const qa={pass:false,errors:preSynthesisErrors,warnings:adviceWarnings,...(nativeReaderHolds.length?{nativeReaderAdaptation:{status:'hold',chapters:[...new Set(nativeReaderHolds)]}}:{})};
  qa.releaseGate=require('./report-release-gate').assess({report,qa,packet,coverage});
  return {status:'rejected',report,qa,headingRepairs:[],stoppedBeforeSynthesis:true,coverage};
 }
 const summaryPrompt={...base,stage:'synthesis',requestedSections:[],includeFinal:true,includeCover:true,completedReport:{meta,sections},rules:{...summaryRules,sections:[],returnOnlyRequestedSections:true,finalEditingTask:'완성된 장에서 가장 중요한 장점과 손해를 줄 수 있는 행동을 연결해 총평을 쓴다. 새로운 성격을 만들어내거나 장별 요약을 나열하지 않는다. 한계 안내는 총평 본문에 한 번만 쓴다.'+(wholeNatal?' ':' closingQuestion은 반드시 사람에 대한 결론으로 끝낸다. ')+' 같은 결론으로 도입·요약·마지막 문장을 세 번 쓰지 않는다. 실질적인 새 조언이 없으면 routines는 빈 배열로 반환한다. 억지로 교훈을 붙이지 않는다.'+(wholeNatal?' 고객이 두 선택을 적었고 본문에 각각 근거가 있다면 각 선택의 판단 기준을 한 가지씩 쓴다. 두 선택에 같은 기준을 붙이지 말고 본문에서 각 선택을 가르는 조건을 하나씩 대비한다. 총평 본문에서 쓴 기준을 마지막 문장이나 장점·주의점 목록에 되풀이하지 않는다. 마지막 문장은 판단 조건으로 끝내고 독자의 성격이나 능력이 확인된 것처럼 단정하지 않는다.':'')},output:{...base.output,requestedSections:[],cover:'required',finalJudgment:'required'}};
 onProgress({stage:'synthesis',completed:0,total:1});
 // Only the actual delivered native spending row can authorize this
 // deterministic summary wording; otherwise preserve the ordinary schema.
 const oldMoneySummary=require('./report-money-spending-reader-v2');
 const oldMoneyScope=[oldMoneySummary.Q1,oldMoneySummary.Q2].includes(packet.person?.readerDecision);
 const synthesisQualified=wholeNatal&&(options.enforceBuyerRoute===true||oldMoneyScope)&&require('./report-paid-native-buyer-synthesis').qualify(summaryPrompt);
 if(wholeNatal&&options.enforceBuyerRoute===true&&separateReaderQuestion&&packet.person?.decisionContext&&require('./report-buyer-work-skill-scope').supportsDecision(packet.person.readerDecision)&&(!require('./report-native-work-stress-synthesis').contextRoute(packet)||!synthesisQualified))
  throw Error('PAID_CONTEXTUAL_BUYER_SYNTHESIS_REQUIRED');
 if(wholeNatal&&options.enforceBuyerRoute===true&&separateReaderQuestion&&require('./report-native-career-growth-reader').reverseGenericQuestion(packet)&&!synthesisQualified)
  throw Error('PAID_REVERSE_GENERIC_BUYER_SYNTHESIS_REQUIRED');
 if(synthesisQualified)summaryPrompt.paidNativeBuyerSynthesis=true;
 require('./report-instruction-audit').assert(summaryPrompt);
 if(moneyRun)moneyLocal.authorizeRunPrompt(moneyRun.state,moneyRun.token,summaryPrompt);
 if(moneyRun?.chapter==='decision')moneyLocal.authorizeSynthesis(moneyRun.state,moneyRun.token,summaryPrompt);
 if(moneyRun?.composite===true)moneyLocal.authorizeCompositeSynthesis(moneyRun.state,moneyRun.token,summaryPrompt);
 let summary=await callModel(summaryPrompt);
 const finalJudgment=wholeNatal?require('./report-paid-final-choice-application')
  .composeWorkAndLearningSummary({meta,sections},packet,summary.finalJudgment):summary.finalJudgment;
 // Complete a short cover from delivered chapter titles and judgments.
 const cover=summary.cover;
 if(cover&&Array.isArray(cover.highlights)&&cover.highlights.length<3){
  const seen=new Set(cover.highlights.map(highlight=>highlight.sectionId));
  const additions=sections.filter(section=>!seen.has(section.id))
   .slice(0,3-cover.highlights.length)
   .map(section=>({sectionId:section.id,title:section.title,description:section.keyJudgment}));
  summary={...summary,cover:{...cover,highlights:[...cover.highlights,...additions]}};
 }
 let report={meta,sections,cover:summary.cover,finalJudgment};
 const headingRepairs=require('./report-heading-review').repair(report);
 let shape=validateShape(report),qa=shape.pass?quality.validate(report,packet):shape;
 // Duplicate prose has already been rejected before the final provider call.
 // Semantic heuristics are human review leads, never release approval.
 // Never print private excerpts in automation logs or public QA status.
 const review=require('./report-semantic-review').review(report);
 // The customer's optional choice must not vanish from the actual paid
 // final synthesis. Only obvious nonanswers block delivery; free-form
 // nuanced Korean remains a documented human editorial-review lead.
 const choiceReview=require('./report-paid-final-choice-application')
  .inspect(report,packet);
 qa={...qa,
  ...(nativeReaderHolds.length?{nativeReaderAdaptation:{status:'hold',chapters:[...new Set(nativeReaderHolds)]}}:{}),
  pass:Boolean(qa.pass)&&choiceReview.errors.length===0,
  errors:[...(qa.errors||[]),...choiceReview.errors],
  warnings:[...(qa.warnings||[]),...adviceWarnings,...choiceReview.warnings],
  buyerChoiceFinalReview:{
   applicable:choiceReview.applicable,humanReviewRequired:true,
   semanticApproval:'not-assessed',
   blockingCodes:choiceReview.errors.slice(),
   reviewCodes:choiceReview.warnings.slice()
  },
  semanticReview:{requiresHumanReview:true,releaseVerdict:'not-assessed',
   findings:review.findings.map(f=>({
    code:f.code,...(f.section?{section:f.section}:{}),
    ...(f.field?{field:f.field}:{}),
    ...(f.index===undefined?{}:{index:f.index}),
    ...(f.sections?{sections:f.sections}:{}),
    ...(f.label?{label:f.label}:{})
   }))}};

 // A machine-clean draft still requires independent interpretation/prose
 // review. Never let status:'ready' imply that premium release was approved.
 // An actual final draft must never reach 'ready' when its retained
 // paragraphs disagree with the pre-billing source-eligible scope.
 if(offlineState)offlineReflection.permitCoverage(offlineState,coverage,report,packet);
 if(moneyRun)moneyLocal.permitRun(moneyRun.state,moneyRun.token,coverage,packet,report,editorialBlueprint);
 const delivered=require('./report-delivery-scope').inspect({report,packet,coverage});
 if(delivered.status!=='verified-structural-counts'){
  qa={...qa,pass:false,
   errors:[...(qa.errors||[]),'Final report paragraph scope differs from verified preflight plan']};
 }
 // Technical release conditions are not redundant with the manuscript
 // quality validator. A passing report must satisfy BOTH; human review is
 // still required even for technical 'ready'. Never issue another paid call.
 qa=require('./report-release-gate').finalize({report,qa,packet,coverage});
 if(qa.pass){
  const deliveryContract=require('./report-delivery-scope').clientContract({report,packet,coverage,qa});
  report={...report,meta:{...report.meta,versions:{...report.meta.versions,deliveryContract:deliveryContract.kind,...(deliveryContract.reflectionAdmission?{reflectionAdmission:deliveryContract.reflectionAdmission.kind}:{})},deliveryContract}};
 }
 return qa.pass?{status:'ready',report,qa,headingRepairs,coverage,deliveryContractRequired:true}:{status:'rejected',report,qa,headingRepairs,coverage};
}
async function generateAnnualMoneyOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-annual-money-action-local'),token=Symbol('annual-money-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 const cb=async q=>{H.registerRun(state,token,q);let c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);let s=W.schema(q,T.schemaFor(q,S)),errs=P.inspect(q,c,s);if(errs.length)throw Error('QA_MONEY_PREFLIGHT:'+errs.join(','));let raw=await author(c,s,H.row(q));return H.decodeRun(state,token,q,raw)};
 try{return await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token})}finally{H.closeRun(state)}
}
async function generateIntegratedInsightOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-integrated-shared-output-local'),token=Symbol('integrated-insight-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 const cb=async q=>{H.registerRun(state,token,q);let c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);let s=W.schema(q,T.schemaFor(q,S)),errs=P.inspect(q,c,s);if(errs.length)throw Error('QA_INTEGRATED_PREFLIGHT:'+errs.join(','));let raw=await author(c,s,H.row(q));return H.decodeRun(state,token,q,raw)};
 try{return await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,chapter:"integrated_judgment"})}finally{H.closeRun(state)}
}
async function generateAnnualRelationshipOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-annual-relation-action-local'),token=Symbol('annual-relationship-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 const cb=async q=>{H.registerRun(state,token,q);let c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);let s=W.schema(q,T.schemaFor(q,S)),errs=P.inspect(q,c,s);if(errs.length)throw Error('QA_RELATION_PREFLIGHT:'+errs.join(','));let raw=await author(c,s,H.row(q));return H.decodeRun(state,token,q,raw)};
 try{return await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,chapter:"year_2027_relationship"})}finally{H.closeRun(state)}
}
async function generateAnnualCareerPeerOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-annual-career-peer-action-local'),token=Symbol('annual-career-peer-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 let calls=0;const cb=async q=>{if(++calls>7)throw Error('QA_CAREER_PEER_CALL_CAP');H.registerRun(state,token,q);let c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);let s=W.schema(q,T.schemaFor(q,S)),errs=P.inspect(q,c,s);if(errs.length)throw Error('QA_CAREER_PEER_PREFLIGHT:'+errs.join(','));let raw=await author(c,s,H.row(q));return H.decodeRun(state,token,q,raw)};
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,chapter:'year_2027_career'});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls};}finally{H.closeRun(state)}
}
async function generateDecisionApproachOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-decision-evidence-stage-local'),token=Symbol('decision-stage-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 let calls=0;const cb=async q=>{if(++calls>7)throw Error('QA_DECISION_STAGE_CALL_CAP');H.registerRun(state,token,q);let c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);let s=W.schema(q,T.schemaFor(q,S)),errs=P.inspect(q,c,s);if(errs.length)throw Error('QA_DECISION_STAGE_PREFLIGHT:'+errs.join(','));let raw=await author(c,s,H.row(q));return H.decodeRun(state,token,q,raw)};
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,chapter:'decision'});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls};}finally{H.closeRun(state)}
}
async function generateMoneyOverlapRiskOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-money-overlap-risk-local'),token=Symbol('money-overlap-risk-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 let calls=0;const cb=async q=>{if(++calls>7)throw Error('QA_OVERLAP_RISK_CALL_CAP');H.registerRun(state,token,q);let c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);let s=W.schema(q,T.schemaFor(q,S)),errs=P.inspect(q,c,s);if(errs.length)throw Error('QA_OVERLAP_RISK_PREFLIGHT:'+errs.join(','));let raw=await author(c,s,H.row(q));return H.decodeRun(state,token,q,raw)};
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,chapter:'money'});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls};}finally{H.closeRun(state)}
}
async function generateAnnualOppositeCareerOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-annual-opposite-career-local'),token=Symbol('annual-opposite-career-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 let calls=0,localDecoderOperations=0;const cb=async q=>{H.registerRun(state,token,q);const marked=H.row(q)!=null;let prepared=marked?H.prepare(q):q,c=W.compile(prepared);require('./report-instruction-audit').assertTransport(prepared,c);let s=W.schema(prepared,T.schemaFor(prepared,S)),errs=P.inspect(prepared,c,s);if(errs.length)throw Error('QA_OPPOSITE_PREFLIGHT:'+errs.join(','));let raw;if(marked){if(++localDecoderOperations!==1)throw Error('QA_OPPOSITE_LOCAL_CAP');raw=H.rawLocal(q);}else{if(++calls>7)throw Error('QA_OPPOSITE_AUTHOR_CAP');raw=await author(c,s);}return H.decodeRun(state,token,q,raw)};
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,chapter:'year_2027_career',opposite:true});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations};}finally{H.closeRun(state)}
}
async function generateSecondaryStressCriterionOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-secondary-stress-criterion-local'),token=Symbol('secondary-stress-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');
 let calls=0,localDecoderOperations=0;const cb=async q=>{H.registerRun(state,token,q);const marked=H.rows(q)!=null;let prepared=marked?H.prepare(q):q,c=W.compile(prepared);require('./report-instruction-audit').assertTransport(prepared,c);let s=W.schema(prepared,T.schemaFor(prepared,S)),errs=P.inspect(prepared,c,s);if(errs.length)throw Error('QA_SECONDARY_STRESS_PREFLIGHT:'+errs.join(','));let raw;if(marked){if(++localDecoderOperations!==1)throw Error('QA_SECONDARY_STRESS_LOCAL_CAP');raw=H.rawLocal(q);}else{if(++calls>7)throw Error('QA_SECONDARY_STRESS_AUTHOR_CAP');raw=await author(c,s);}return H.decodeRun(state,token,q,raw)};
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,chapter:'stress',secondaryStress:true});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations};}finally{H.closeRun(state)}
}
async function generateMoney95CompositeOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-money95-composite-run'),token=Symbol('money95-composite-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),S=require('./report-schema.json');let calls=0,localDecoderOperations=0,coreSeasonalLocalAdapterOperations=0,earningLocalAdapterOperations=0,monthlyLocalAdapterOperations=0;
 const cb=async q=>{H.registerRun(state,token,q);
  if(q.qaCoreSeasonalAdditiveLocalV1===true){if(++coreSeasonalLocalAdapterOperations!==1)throw Error('QA_CORE_SEASONAL_LOCAL_ADAPTER_CAP');const R=require('./qa-core-seasonal-additive-local'),ordinary=R.ordinaryPrompt(q),c=W.compile(ordinary);require('./report-instruction-audit').assertTransport(ordinary,c);const s=W.schema(ordinary,T.schemaFor(ordinary,S)),errors=P.inspect(ordinary,c,s);if(errors.length)throw Error('QA_CORE_SEASONAL_ORDINARY_PREFLIGHT:'+errors.join(','));if(++calls>7)throw Error('QA_MONEY95_COMPOSITE_AUTHOR_CAP');const raw=await author(c,s);return H.decodeRun(state,token,q,raw);}
  if(q.qaMbtiDatedComparisonLocalV1===true){const R=require('./qa-mbti-dated-comparison-local'),ordinary=R.ordinaryPrompt(q),check=p=>{const c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);const s=W.schema(p,T.schemaFor(p,S)),errors=P.inspect(p,c,s);if(errors.length)throw Error('QA_DATED_MBTI_PREFLIGHT:'+errors.join(','));return{c,s}};const {c,s}=check(ordinary);if(++calls>7)throw Error('QA_MONEY95_COMPOSITE_AUTHOR_CAP');const old=await author(c,s);R.bindOrdinary(q,old);check(R.prepare(q));const raw=R.rawWithDifference(q,old);if(++localDecoderOperations>1)throw Error('QA_DATED_MBTI_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);R.assertDelivered(q,result.sections);return result;}
  if(q.qaRelationshipRoleConflictAlternateV1===true){const R=require('./qa-relationship-group-place-local'),ordinary=R.ordinaryPrompt(q),check=p=>{const c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);const s=W.schema(p,T.schemaFor(p,S)),errors=P.inspect(p,c,s);if(errors.length)throw Error('QA_RELATION_ROLE_PREFLIGHT:'+errors.join(','));return{c,s}};const {c,s}=check(ordinary);if(++calls>7)throw Error('QA_MONEY95_COMPOSITE_AUTHOR_CAP');const old=await author(c,s);R.bindOrdinary(q,old);check(R.prepare(q));const raw=R.rawWithConflict(q,old);if(++localDecoderOperations>((H.grContext(context)?6:5)+(H.datedContext(context)?1:0)))throw Error('QA_RELATION_ROLE_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);R.assertReDecode(q,result.sections[0]);return result;}
  if(q.qaAnnualImpactInventoryLocalV2===true){const R=require('./qa-annual-impact-inventory-local'),ordinary=R.ordinaryPrompt(q),check=p=>{const c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);const s=W.schema(p,T.schemaFor(p,S)),errors=P.inspect(p,c,s);if(errors.length)throw Error('QA_ANNUAL_IMPACT_PREFLIGHT:'+errors.join(','));return{c,s}};const {c,s}=check(ordinary);if(++calls>7)throw Error('QA_MONEY95_COMPOSITE_AUTHOR_CAP');const old=await author(c,s);R.bindOrdinary(q,old);check(R.prepare(q));const raw=R.rawExpected(q);if(++localDecoderOperations>((H.grContext(context)?8:7)+(H.datedContext(context)?1:0)))throw Error('QA_ANNUAL_IMPACT_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);if(H.monthContext(context)){if(++monthlyLocalAdapterOperations!==1)throw Error('QA_ANNUAL_MONTH_LOCAL_CAP');R.assertReDecode(q,require('./qa-annual-overview-month-additive-local').project(q.facts,result.sections)[0]);}else R.assertReDecode(q,result.sections[0]);return result;}
  if(q.qaAnnualCareerHandoverRecordLocalV1===true){const R=require('./qa-annual-career-handover-local'),ordinary=R.ordinaryPrompt(q),check=p=>{const c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);const s=W.schema(p,T.schemaFor(p,S)),errors=P.inspect(p,c,s);if(errors.length)throw Error('QA_CAREER_HANDOVER_PREFLIGHT:'+errors.join(','));return{c,s}};const {c,s}=check(ordinary);if(++calls>7)throw Error('QA_MONEY95_COMPOSITE_AUTHOR_CAP');const old=await author(c,s);R.bindOrdinary(q,old);check(R.prepare(q));const raw=R.rawWithAction(q,old);if(++localDecoderOperations>((H.grContext(context)?8:H.imContext(context)?7:6)+(H.datedContext(context)?1:0)))throw Error('QA_CAREER_HANDOVER_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);R.assertReDecode(q,result.sections[0]);return result;}
  if(q.qaCareerGrowthAssessmentLocalV1===true){const R=require('./qa-career-growth-assessment-local'),ordinary=R.ordinaryPrompt(q),check=p=>{const c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);const s=W.schema(p,T.schemaFor(p,S)),errors=P.inspect(p,c,s);if(errors.length)throw Error('QA_GROWTH_ASSESSMENT_PREFLIGHT:'+errors.join(','));return{c,s}};const {c,s}=check(ordinary);if(++calls>7)throw Error('QA_MONEY95_COMPOSITE_AUTHOR_CAP');const old=await author(c,s);R.bindOrdinary(q,old);check(R.prepare(q));const raw=R.rawWithBoth(q,old);if(++localDecoderOperations>(8+(H.datedContext(context)?1:0)))throw Error('QA_GROWTH_ASSESSMENT_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);if(H.earningContext(context)){if(++earningLocalAdapterOperations!==1)throw Error('QA_EARNING_ADDITIVE_LOCAL_CAP');R.assertReDecode(q,require('./qa-money-earning-additive-local').project(q.facts,result.sections));}else R.assertReDecode(q,result.sections);return result;}
  const prepared=q.qaAnnualContactPurposeLocalV1===true?require('./qa-annual-contact-purpose-local').prepare(q):q.qaAnnualMoneySupportLocalV2===true?require('./qa-annual-money-support-local').prepare(q):q.qaAnnualRelationshipGroupPlanLocalV1===true?require('./qa-annual-relationship-group-plan-local').prepare(q):q.qaAnnualMoneyTransactionLocalV1===true?require('./qa-annual-money-transaction-local').prepare(q):q;let c=W.compile(prepared);require('./report-instruction-audit').assertTransport(prepared,c);let s=W.schema(prepared,T.schemaFor(prepared,S)),errs=P.inspect(prepared,c,s);if(errs.length)throw Error('QA_MONEY95_COMPOSITE_PREFLIGHT:'+errs.join(','));let raw=H.localRaw(q);if(raw){if(++localDecoderOperations>((2+(H.annualContext(context)?1:0)+(H.integratedContext(context)?1:0)+(H.relationContext(context)?1:0)+(H.arContext(context)?1:0)+(H.caContext(context)?1:0)+(H.imContext(context)?1:0)+(H.grContext(context)?1:0))+(H.datedContext(context)?1:0)))throw Error('QA_MONEY95_COMPOSITE_LOCAL_CAP')}else{if(++calls>7)throw Error('QA_MONEY95_COMPOSITE_AUTHOR_CAP');raw=await author(c,s)}return H.decodeRun(state,token,q,raw)};
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,composite:true});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations,...(H.coreSeasonContext(context)?{coreSeasonalLocalAdapterOperations}: {}),...(H.earningContext(context)?{earningLocalAdapterOperations}: {}),...(H.monthContext(context)?{monthlyLocalAdapterOperations}: {})};}finally{H.closeRun(state)}
}
async function generateAnchor1983MbtiAnnualOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-1983-mbti-annual-composite'),M=require('./qa-mbti-late-added-local'),C=require('./qa-annual-opposite-career-local'),token=Symbol('1983-composite-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),S=require('./report-schema.json'),A=require('node:assert/strict');
 let calls=0,localDecoderOperations=0;
 const checked=q=>{const c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);const s=W.schema(q,T.schemaFor(q,S)),errors=P.inspect(q,c,s);if(errors.length)throw Error('QA_1983_COMPOSITE_PREFLIGHT:'+errors.join(','));return {c,s}};
 const cb=async q=>{
  H.registerRun(state,token,q);
  if(M.buildMarked(q)){
   const ordinary=M.ordinaryPrompt(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('QA_1983_AUTHOR_CAP');
   const oldRaw=await author(c,s),old=D.decode(oldRaw,ordinary).sections[0],marked=M.prepare(q),proof=M.buildMarked(marked);checked(marked);
   const raw=structuredClone(oldRaw);A.equal(raw.chapters.mbti_contradiction.paragraphs.difference,null);raw.chapters.mbti_contradiction.paragraphs.difference=structuredClone(proof.row);
   if(++localDecoderOperations>2)throw Error('QA_1983_LOCAL_CAP');
   const decoded=H.decodeRun(state,token,q,raw);A.deepEqual(M.stripDifference(decoded.sections[0]),old,'QA_1983_SAME_RUN_OLD_MB_TI_ROWS');
   return decoded;
  }
  if(C.row(q)){const p=C.prepare(q);checked(p);if(++localDecoderOperations>2)throw Error('QA_1983_LOCAL_CAP');return H.decodeRun(state,token,q,C.rawLocal(q));}
  const {c,s}=checked(q);if(++calls>7)throw Error('QA_1983_AUTHOR_CAP');return H.decodeRun(state,token,q,await author(c,s));
 };
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,anchorComposite:true});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations};}finally{H.closeRun(state)}
}
async function generateWork65ExpressionOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-work65-expression-current-run'),X=require('./qa-relationship-expression-local'),token=Symbol('work65-expression-current'),state=H.beginRun(input,context,token),W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),schema0=require('./report-schema.json'),A=require('assert/strict'),h=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');let calls=0,local=0,audit=null;
 const checked=q=>{const c=W.compile(q),s=W.schema(q,T.schemaFor(q,schema0));require('./report-instruction-audit').assertTransport(q,c);const errs=P.inspect(q,c,s);if(errs.length)throw Error('WORK65_EXPRESSION_PREFLIGHT:'+errs.join(','));return {c,s}};
 const cb=async q=>{H.registerRun(state,token,q);if(q[X.CANONICAL_FLAG]===true){const ordinary=X.work65Ordinary(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('WORK65_EXPRESSION_AUTHOR_CAP');const old=await author(c,s);X.work65Bind(q,old);const marked=checked(X.prepare(q));if(++local!==1)throw Error('WORK65_EXPRESSION_LOCAL_CAP');const d=H.decodeRun(state,token,q,X.work65Raw(q,old));X.assertWork65ReDecode(q,d.sections);audit={ordinaryCompiledDigest:h(c),ordinarySchemaDigest:h(s),ordinaryRawDigest:h(old),ordinaryOldRelationshipDigest:h(X.WORK65.strip(d.sections[0])),markedCompiledDigest:h(marked.c),markedSchemaDigest:h(marked.s),markedCurrentSectionDigest:h(d.sections[0]),actualSourceOnlyCurrentRun:true};return d;}const {c,s}=checked(q);if(++calls>7)throw Error('WORK65_EXPRESSION_AUTHOR_CAP');return H.decodeRun(state,token,q,await author(c,s));};
 try{const r=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,composite:true});if(r.status==='ready'){const z=r.report.meta.deliveryContract.work65SourceExpressionAdmission;A.deepEqual([audit.ordinaryOldRelationshipDigest,audit.markedCurrentSectionDigest],[z.oldRelationshipCurrentRunDigest,z.currentRelationshipDigest]);}return {...r,work65ExpressionAuthorAudit:audit,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations:local};}finally{H.closeRun(state)}
}
async function generateWork65TeamworkOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-work65-teamwork-current-run'),X=require('./qa-career-teamwork-dependency-local'),TSource=require('./qa-work65-teamwork-source-local'),token=Symbol('work65-teamwork-current'),state=H.beginRun(input,context,token),W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),schema0=require('./report-schema.json'),A=require('assert/strict'),h=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');let calls=0,local=0,audit=null;
 const checked=q=>{const c=W.compile(q),s=W.schema(q,T.schemaFor(q,schema0));require('./report-instruction-audit').assertTransport(q,c);const errs=P.inspect(q,c,s);if(errs.length)throw Error('WORK65_TEAMWORK_PREFLIGHT:'+errs.join(','));return {c,s}};
 const cb=async q=>{H.registerRun(state,token,q);if(q[X.FLAG]===true){const ordinary=X.work65Ordinary(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('WORK65_TEAMWORK_AUTHOR_CAP');const old=await author(c,s);X.bindWork65(q,old);const marked=checked(X.prepare(q));if(++local!==1)throw Error('WORK65_TEAMWORK_LOCAL_CAP');const d=H.decodeRun(state,token,q,X.rawWork65(q,old));X.assertWork65ReDecode(q,d.sections);const sec=d.sections.find(x=>x.id==='career');audit={ordinaryCompiledDigest:h(c),ordinarySchemaDigest:h(s),ordinaryRawDigest:h(old),ordinaryOldCareerDigest:h(TSource.strip(sec)),markedCompiledDigest:h(marked.c),markedSchemaDigest:h(marked.s),markedCurrentCareerDigest:h(sec),actualSourceOnlyCurrentRun:true};return d;}const {c,s}=checked(q);if(++calls>7)throw Error('WORK65_TEAMWORK_AUTHOR_CAP');return H.decodeRun(state,token,q,await author(c,s));};
 try{const r=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,composite:true});if(r.status==='ready'){const z=r.report.meta.deliveryContract.work65SourceTeamworkAdmission;A.deepEqual([audit.ordinaryOldCareerDigest,audit.markedCurrentCareerDigest],[z.oldCareerCurrentRunDigest,z.currentCareerDigest]);}return {...r,work65TeamworkAuthorAudit:audit,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations:local};}finally{H.closeRun(state)}
}

async function generateWork65CombinedOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-work65-combined-current-run'),TW=require('./qa-career-teamwork-dependency-local'),EX=require('./qa-relationship-expression-local'),TS=require('./qa-work65-teamwork-source-local'),ES=require('./qa-work65-expression-source-local'),token=Symbol('work65-combined-current'),state=H.beginRun(input,context,token),W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),schema0=require('./report-schema.json'),A=require('assert/strict'),h=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');let calls=0,local=0,audits={};
 const checked=q=>{const c=W.compile(q),s=W.schema(q,T.schemaFor(q,schema0));require('./report-instruction-audit').assertTransport(q,c);const errors=P.inspect(q,c,s);if(errors.length)throw Error('WORK65_COMBINED_PREFLIGHT:'+errors.join(','));return {c,s}};
 const cb=async q=>{H.registerRun(state,token,q);
 if(q[TW.FLAG]===true){A(!Object.hasOwn(audits,'teamwork')&&local===0);const {c,s}=checked(TW.work65Ordinary(q));if(++calls>7)throw Error('WORK65_COMBINED_AUTHOR_CAP');const old=await author(c,s);TW.bindWork65(q,old);const marked=checked(TW.prepare(q));local++;const d=H.decodeRun(state,token,q,TW.rawWork65(q,old));TW.assertWork65ReDecode(q,d.sections);const cur=d.sections.find(x=>x.id==='career');audits.teamwork={ordinaryCompiledDigest:h(c),ordinarySchemaDigest:h(s),ordinaryRawDigest:h(old),oldCurrentSectionDigest:h(TS.strip(cur)),markedCompiledDigest:h(marked.c),markedSchemaDigest:h(marked.s),currentSectionDigest:h(cur),actualSourceOnlyCurrentRun:true};return d;}
 if(q[EX.CANONICAL_FLAG]===true){A(!Object.hasOwn(audits,'expression')&&local===1);const {c,s}=checked(EX.work65Ordinary(q));if(++calls>7)throw Error('WORK65_COMBINED_AUTHOR_CAP');const old=await author(c,s);EX.work65Bind(q,old);const marked=checked(EX.prepare(q));local++;const d=H.decodeRun(state,token,q,EX.work65Raw(q,old));EX.assertWork65ReDecode(q,d.sections);const cur=d.sections[0];audits.expression={ordinaryCompiledDigest:h(c),ordinarySchemaDigest:h(s),ordinaryRawDigest:h(old),oldCurrentSectionDigest:h(ES.strip(cur)),markedCompiledDigest:h(marked.c),markedSchemaDigest:h(marked.s),currentSectionDigest:h(cur),actualSourceOnlyCurrentRun:true};return d;}
 const {c,s}=checked(q);if(++calls>7)throw Error('WORK65_COMBINED_AUTHOR_CAP');return H.decodeRun(state,token,q,await author(c,s));};
 try{const r=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,composite:true});if(r.status==='ready'){const z=r.report.meta.deliveryContract.work65CombinedAdmission;A.equal(local,2);A.equal(calls,7);A.deepEqual([audits.teamwork.oldCurrentSectionDigest,audits.teamwork.currentSectionDigest,audits.expression.oldCurrentSectionDigest,audits.expression.currentSectionDigest],[z.teamworkProjectedProof.oldCareerCurrentRunDigest,z.currentLeafDigests.career,z.expressionProjectedProof.oldRelationshipCurrentRunDigest,z.currentLeafDigests.relationship]);}return {...r,work65CombinedAuthorAudits:audits,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations:local};}finally{H.closeRun(state)}
}
async function generateAnchor18NegativeOfflineQA(input,context,author,onBatch=()=>{}){
 const H=require('./qa-anchor18-current-run'),N=require('./qa-anchor18-negative-canonical'),EX=require('./qa-relationship-expression-local'),MR=require('./qa-money-overlap-risk-local'),AR=require('./qa-annual-relation-action-local'),M=require('./qa-mbti-late-added-local'),C=require('./qa-annual-opposite-career-local'),token=Symbol('1983-composite-engine'),state=H.beginRun(input,context,token);
 const W=require('./report-generation-request'),T=require('./report-wire'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),S=require('./report-schema.json'),A=require('node:assert/strict');
 let calls=0,localDecoderOperations=0;
 const checked=q=>{const c=W.compile(q);require('./report-instruction-audit').assertTransport(q,c);const s=W.schema(q,T.schemaFor(q,S)),errors=P.inspect(q,c,s);if(errors.length)throw Error('QA_1983_COMPOSITE_PREFLIGHT:'+errors.join(','));return {c,s}};
 const cb=async q=>{
  H.registerRun(state,token,q);
  if(M.buildMarked(q)){
   const ordinary=M.ordinaryPrompt(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('QA_1983_AUTHOR_CAP');
   const oldRaw=await author(c,s),old=D.decode(oldRaw,ordinary).sections[0],marked=M.prepare(q),proof=M.buildMarked(marked);checked(marked);
   const raw=structuredClone(oldRaw);A.equal(raw.chapters.mbti_contradiction.paragraphs.difference,null);raw.chapters.mbti_contradiction.paragraphs.difference=structuredClone(proof.row);
   if(++localDecoderOperations>(H.risk22(context)?6:H.expression21(context)?5:H.relation19(context)?4:3))throw Error('QA_1983_LOCAL_CAP');
   const decoded=H.decodeRun(state,token,q,raw);A.deepEqual(M.stripDifference(decoded.sections[0]),old,'QA_1983_SAME_RUN_OLD_MB_TI_ROWS');
   return decoded;
  }
  if(H.stress23(context)&&require('./qa-secondary-stress-criterion-local').FLAG in q){const st=require('./qa-secondary-stress-criterion-local');checked(st.prepare(q));if(++localDecoderOperations>7)throw Error('ANCHOR23_LOCAL_CAP');return H.decodeRun(state,token,q,st.rawLocal(q));}
  if(H.risk22(context)&&MR.FLAG in q){const ordinary=MR.backupOrdinary(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('ANCHOR22_AUTHOR_CAP');const old=await author(c,s);MR.backupBind(q,old);checked(MR.prepare(q));const raw=MR.backupRaw(q,old);if(++localDecoderOperations>6)throw Error('ANCHOR22_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);MR.assertBackupReDecode(q,result.sections);return result;}
  if(H.expression21(context)&&EX.CANONICAL_FLAG in q){const ordinary=EX.backupOrdinary(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('ANCHOR21_AUTHOR_CAP');const old=await author(c,s);EX.backupBind(q,old);checked(EX.prepare(q));const raw=EX.backupRaw(q,old);if(++localDecoderOperations>(H.risk22(context)?6:5))throw Error('ANCHOR21_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);EX.assertBackupReDecode(q,result.sections);return result;}
  if(N.RUN in q){const ordinary=N.ordinaryPrompt(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('QA_ANCHOR18_AUTHOR_CAP');const oldRaw=await author(c,s),old=D.decode(oldRaw,ordinary),raw=N.bindOrdinary(q,ordinary,oldRaw,old);checked(N.prepare(q));if(++localDecoderOperations>(H.risk22(context)?6:H.expression21(context)?5:H.relation19(context)?4:3))throw Error('QA_ANCHOR18_LOCAL_CAP');const decoded=H.decodeRun(state,token,q,raw);A.deepEqual(decoded.sections.map(N.stripSection).map(s=>H.impact20(context)?N.stripImpact(s):s),old.sections,'ANCHOR18_SAME_RUN_OLD_ANNUAL_AND_MONEY');return decoded;}
  if(H.relation19(context)&&AR.FLAG in q){const ordinary=AR.ordinaryPrompt(q),{c,s}=checked(ordinary);if(++calls>7)throw Error('ANCHOR19_AUTHOR_CAP');const old=await author(c,s);AR.bindOrdinary(q,old);checked(AR.prepare(q));const raw=AR.rawWithAction(q,old);if(++localDecoderOperations>(H.risk22(context)?6:H.expression21(context)?5:4))throw Error('ANCHOR19_LOCAL_CAP');const result=H.decodeRun(state,token,q,raw);AR.assertReDecode(q,result.sections);return result;}
  if(C.row(q)){const p=C.prepare(q);checked(p);if(++localDecoderOperations>(H.risk22(context)?6:H.expression21(context)?5:H.relation19(context)?4:3))throw Error('QA_1983_LOCAL_CAP');return H.decodeRun(state,token,q,C.rawLocal(q));}
  const {c,s}=checked(q);if(++calls>7)throw Error('QA_1983_AUTHOR_CAP');return H.decodeRun(state,token,q,await author(c,s));
 };
 try{const result=await generateInternal(input,cb,()=>{},onBatch,[],{paidWholeNatalContext:true,enforceBuyerRoute:true},null,{state,token,engine:H,anchorComposite:true});return {...result,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0,mockCalls:calls,localDecoderOperations};}finally{H.closeRun(state)}
}
module.exports={generateWork65CombinedOfflineQA,generateWork65TeamworkOfflineQA,generateWork65ExpressionOfflineQA,generateAnchor18NegativeOfflineQA,generateAnchor1983MbtiAnnualOfflineQA,generateMoney95CompositeOfflineQA,generateSecondaryStressCriterionOfflineQA,generateMoneyOverlapRiskOfflineQA,generateAnnualOppositeCareerOfflineQA,generateDecisionApproachOfflineQA,generateIntegratedInsightOfflineQA,generateAnnualCareerPeerOfflineQA,generateAnnualRelationshipOfflineQA,generateAnnualMoneyOfflineQA,earlyPaidCoreChoiceProblems,earlyPaidCoreHourMeaningProblems,earlyPaidCoreMinimumValueProblems,earlyFreePreviewCopyProblems,earlyMbtiReaderProblems,findReusedEvidenceConclusions,enforceAnnualEvidenceLimits,narrativeMotifLedger,IDS,validateShape,buildPrompt,generate,generateMarkedReflectionForOfflineQA,findRepeatedTopicContent,findRecycledThemes,findParaphrasedTopicContent,findRepeatedAdvice,findRepeatedSubstantiveSentences,earlySubstantiveDuplicateErrors,preSynthesisDuplicateErrors};


