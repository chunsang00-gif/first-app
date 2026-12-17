'use strict';
// The first chapter's single-sentence, source-grounded interpretive thesis
// is an OUTPUT CONTRACT, not a request for the model to improvise a summary.
// The provider may expand the prose, but may not silently add generic
// disclaimers or restate the chart dictionary as the main interpretation.
// All phrases are explicitly traditional readings, NOT observed personality.
// Crucially: no paid retry, no text replacement after receiving paid output.
const contrast=require('./report-chart-contrast');
const actions={
 비견:{first:'스스로 맡을 일을 정하고',last:'스스로 맡을 일을 정하려는',title:'스스로 맡는 일'},
 겁재:{first:'공동 자원과 자기 몫을 구분하고',last:'공동 자원과 자기 몫을 구분하려는',title:'함께 쓰는 자원과 자기 몫'},
 식신:{first:'생각을 차근차근 결과물로 만들고',last:'생각을 차근차근 결과물로 만들려는',title:'생각을 결과물로 만드는 방식'},
 상관:{first:'익숙한 방식에 다른 방법을 제안하고',last:'익숙한 방식에 다른 방법을 제안하려는',title:'익숙한 방법과 새로운 제안'},
 정재:{first:'반복되는 비용과 일을 꾸준히 관리하고',last:'반복되는 비용과 일을 꾸준히 관리하려는',title:'꾸준한 비용과 일의 관리'},
 편재:{first:'필요한 자원을 여러 곳에서 찾아 활용하고',last:'필요한 자원을 여러 곳에서 찾아 활용하려는',title:'필요한 자원을 찾아 활용하는 방식'},
 정관:{first:'규칙과 맡은 역할을 기준으로 판단하고',last:'규칙과 맡은 역할을 기준으로 판단하려는',title:'규칙과 맡은 역할의 기준'},
 편관:{first:'갑작스러운 요구에서 책임 범위를 살피고',last:'갑작스러운 요구에서 책임 범위를 살피려는',title:'갑작스러운 요구와 책임 범위'},
 정인:{first:'배운 내용과 주변 조언을 참고해 이해하고',last:'배운 내용과 주변 조언을 참고해 이해하려는',title:'배움과 주변의 조언'},
 편인:{first:'낯선 내용을 자기 방식으로 이해하고',last:'낯선 내용을 자기 방식으로 이해하려는',title:'낯선 정보를 이해하는 방식'}
};
const shortTitle={
 비견:'스스로 맡는 일',겁재:'자원과 자기 몫',
 식신:'생각의 결과물',상관:'새로운 제안',
 정재:'꾸준한 관리',편재:'필요한 자원 활용',
 정관:'규칙과 역할',편관:'요구와 책임',
 정인:'배움과 조언',편인:'낯선 정보 이해'
};
// Short reader-facing meanings, never a second ten-god dictionary in prose.
const readerNoun={
 비견:'자기 몫',겁재:'공동 자원',식신:'결과물',상관:'새 방식',
 정재:'지속 관리',편재:'자원 활용',정관:'규칙과 역할',
 편관:'요구와 책임',정인:'배움과 조언',편인:'정보 이해'
};
function josa(s,final,open){
 const v=s.charCodeAt(s.length-1);
 if(v<0xAC00||v>0xD7A3)throw Error('CORE_READER_NON_KOREAN_NOUN');
 return (v-0xAC00)%28?final:open;
}
// The calculated month-hidden -> month-visible five-element link belongs to
// these two source positions only. It does not prove anyone's behavior.
function relationReaderLine(kind,visible,hidden){
 if(!readerNoun[visible]||!readerNoun[hidden])
  throw Error('CORE_READER_UNKNOWN_CALCULATED_MEANING');
 const a=readerNoun[visible],b=readerNoun[hidden];
 const from=kind==='hidden-generates-visible'||kind==='hidden-controls-visible'?b:a;
 const to=from===b?a:b;
 const verb=kind==='hidden-generates-visible'||kind==='visible-generates-hidden'?
  '뒷받침하는':kind==='hidden-controls-visible'||kind==='visible-controls-hidden'?
  '제약하는':null;
 if(kind==='same-element')
  return a+josa(a,'과','와')+' '+b+'의 서로 다른 뜻';
 if(!verb)throw Error('CORE_READER_UNKNOWN_ELEMENT_DIRECTION');
 return from+josa(from,'이','가')+' '+to+josa(to,'을','를')+' '+verb+' 관계';
}
// Explain the REAL direction between the two calculated positions in
// ordinary Korean. In particular, "the inner role restricts the outer"
 // must not be flattened into two unlocated dictionary labels.
function locatedReaderJudgment(kind,visible,hidden){
 const a=readerNoun[visible],b=readerNoun[hidden];
 if(!a||!b)throw Error('CORE_READER_UNKNOWN_CALCULATED_MEANING');
 if(kind==='same-element')
  return '사주에서는 태어난 달의 겉에서 읽는 '+a+
   josa(a,'과','와')+' 안쪽에서 읽는 '+b+
   josa(b,'이','가')+' 같은 기운에 속하지만 서로 다른 질문으로 풀이합니다.';
 const hiddenFirst=kind==='hidden-generates-visible'||kind==='hidden-controls-visible';
 const visibleFirst=kind==='visible-generates-hidden'||kind==='visible-controls-hidden';
 if(!hiddenFirst&&!visibleFirst)throw Error('CORE_READER_UNKNOWN_ELEMENT_DIRECTION');
 const from=hiddenFirst?b:a,to=hiddenFirst?a:b;
 const fromPosition=hiddenFirst?'안쪽':'겉',toPosition=hiddenFirst?'겉':'안쪽';
 const verb=kind.endsWith('generates-visible')||kind.endsWith('generates-hidden')?
  '뒷받침하는':'제약하는';
 return '사주에서는 태어난 달의 '+fromPosition+'에서 읽는 '+from+
  josa(from,'이','가')+' '+toPosition+'에서 읽는 '+to+
  josa(to,'을','를')+' '+verb+' 전통적 관계로 풀이합니다.';
}
// Work93: the first PAID hour-qualified chapter cannot lead with the
// already-free birth-MONTH thesis. Lock its title/judgment to the actual two
// verified birth-HOUR positions and their calculated relationship instead.
// The buyer's question is reader context, not natal evidence. Never use
// this for historical frozen QA, unqualified or unapproved chart sources.
function qualifiedHourThesis(prompt){
 const frozen=prompt?.qaNatalDepthPreview===true||
  prompt?.qaAdditiveDepthPreview===true||
  prompt?.qaOfflineEditorialResearchPreview===true||
  prompt?.paidCoreDepthV2===true;
 if(frozen||!prompt?.facts?.person?.readerDecision||
    prompt?.stage!=='body'||!prompt.requestedSections?.includes('saju_core'))
  return null;
 const rows=require('./report-fact-bindings').build(prompt.facts);
 const source=Object.fromEntries(rows.map(x=>[x.id,x]));
 const hour=require('./report-paid-core-hour-extension').build(prompt.facts,source);
 if(!hour||hour.wholeNatalCategoryDistinct!==true||
    hour.repeatedExactStemNatalRefs?.length!==0)return null;
 const pair=require('./report-paid-core-hour-pair-meaning')
  .build(prompt.facts,source,hour);
 if(!pair||pair.sourceRefs.length!==2||pair.saleApproved!==false||
    pair.independentClassicalMethodChosen!==false||
    JSON.stringify(pair.sourceRefs)!==JSON.stringify(hour.sourceRefs))
  throw Error('CORE_PAID_TITLE_HOUR_SOURCE_DRIFT');
 const outer=readerNoun[hour.hourVisibleRole],inner=readerNoun[hour.hourHiddenRole];
 const outward=shortTitle[hour.hourVisibleRole],inward=shortTitle[hour.hourHiddenRole];
 if(!outer||!inner||!outward||!inward)
  throw Error('CORE_PAID_TITLE_HOUR_MEANING_MISSING');
 const relation=pair.elementDirection;
 const direction=(relation==='resource'||relation==='control-on-day')?
  [inner,outer,'안쪽','겉']: [outer,inner,'겉','안쪽'];
 let judgement;
 if(relation==='same-element')
  judgement='사주에서는 태어난 시간의 겉에서 읽는 '+outer+
   josa(outer,'과','와')+' 안쪽에서 읽는 '+inner+
   josa(inner,'이','가')+' 같은 성질이지만 서로 다른 질문으로 풀이합니다.';
 else {
  const [from,to,fromPosition,toPosition]=direction;
  const verb=relation==='resource'||relation==='output'?'뒷받침하는':
   relation==='control-on-day'||relation==='day-controls'?'제약하는':null;
  if(!verb)throw Error('CORE_PAID_TITLE_HOUR_RELATION_UNSUPPORTED');
  judgement='사주에서는 태어난 시간의 '+fromPosition+'에서 읽는 '+from+
   josa(from,'이','가')+' '+toPosition+'에서 읽는 '+to+
   josa(to,'을','를')+' '+verb+' 전통적 관계로 풀이합니다.';
 }
 const title='출생시간: '+outward+' · '+inward;
 if(title.length>45||judgement.length>130||
    !judgement.endsWith('풀이합니다.')||
    !judgement.startsWith('사주에서는 태어난 시간의 '))
  throw Error('CORE_PAID_TITLE_HOUR_READER_OUTPUT_INVALID');
 return {title,keyJudgment:judgement,
  sourceIds:hour.sourceRefs.slice(),categories:[
   hour.hourVisibleRole,hour.hourHiddenRole],
  status:'traditional-reading-not-observed-trait',
  buyerDomain:hour.readerDomain,sourcePosition:'hour',
  classicalMethodApproved:false,premiumManuscriptQualityApproved:false};
}

// This heading compares two verified positions. It does not infer
// dominance from either the buyer's question or a single hour pair.
function wholeNatalThesis(packet){
 const context=require('./report-core-evidence-graph').forPaidFirstChapter(packet);
 const month=context.visibleRoles.find(row=>row.position==='month');
 const year=context.visibleRoles.find(row=>row.position==='year');
 const a=readerNoun[month?.tenGod],b=readerNoun[year?.tenGod];
 if(!a||!b)throw Error('WHOLE_NATAL_THESIS_SOURCE_MISSING');
 const same=month.tenGod===year.tenGod;
 return {
  title:same?'해와 달에 겹치는 '+a:a+josa(a,'과','와')+' '+b,
  keyJudgment:same?
   '태어난 해와 달에서 '+a+'의 뜻이 함께 확인됩니다.':
   '태어난 달에서는 '+a+josa(a,'을','를')+', 태어난 해에서는 '+b+josa(b,'을','를')+' 살피는 뜻이 확인됩니다.',
  sourceIds:[month.id,year.id],categories:[month.tenGod,year.tenGod],
  status:'traditional-reading-not-observed-trait',sourcePosition:'whole-natal'
 };
}

function forPrompt(prompt){
 if(prompt?.stage!=='body'||!prompt.requestedSections?.includes('saju_core'))return null;
 if(prompt.paidWholeNatalContext===true){
  const whole=wholeNatalThesis(prompt.facts);
  const pair=contrast.build(prompt.facts)?.monthTenGodContext;
  if(prompt.separateReaderQuestionFromCore===true&&
     pair?.monthStem?.tenGod==='정인'&&pair?.monthMainHidden?.tenGod==='정재'&&
     pair.elementLink?.kind==='hidden-controls-visible'){
   return {...whole,title:'배움을 이어가는 조건',
    keyJudgment:'태어난 달의 두 글자는 전통 풀이에서 배움을 돕는 조건과 그 배움을 제약하는 자원 관리로 읽습니다.',
    sourceIds:[pair.monthStem.sourceId,pair.monthMainHidden.sourceId],
    categories:[pair.monthStem.tenGod,pair.monthMainHidden.tenGod]};
  }
  return whole;
 }
 const paidHour=qualifiedHourThesis(prompt);
 if(paidHour)return paidHour;
 const calculated=contrast.build(prompt.facts)?.monthTenGodContext;
 if(!calculated?.monthStem?.tenGod||!calculated?.monthMainHidden?.tenGod)
  throw Error('NO_VERIFIED_MONTH_PAIR_FOR_CORE_THESIS');
 const first=calculated.monthStem,second=calculated.monthMainHidden;
 if(first.sourceId!=='natal.month.stem'||!second.sourceId?.startsWith('natal.month.hidden.'))
  throw Error('WRONG_MONTH_PROVENANCE_FOR_CORE_THESIS');
 const a=actions[first.tenGod],b=actions[second.tenGod];
 if(!a||!b)throw Error('UNKNOWN_MONTH_TEN_GOD_FOR_CORE_THESIS');
 const same=first.tenGod===second.tenGod;
 const direction=calculated.elementLink;
 if(direction?.visibleSourceId!==first.sourceId||
    direction?.hiddenSourceId!==second.sourceId)
  throw Error('CORE_READER_ELEMENT_PROVENANCE_DRIFT');
 const historicalPinnedQA=prompt.qaNatalDepthPreview===true||
  prompt.qaAdditiveDepthPreview===true||
  prompt.qaOfflineEditorialResearchPreview===true||
  prompt.paidCoreDepthV2===true;
 // Approved historical QA envelopes must stay byte-identical and unbillable
 // if somebody reuses their consumed run code. Only the normal live core
 // chapter receives the more informative source-direction headline.
 const relationalTitle=relationReaderLine(direction.kind,first.tenGod,second.tenGod);
 // The detailed judgment already names which month role affects the other.
 // Use the shorter subject label to avoid repeating that arrow twice.
 // Reader-facing titles use ordinary Korean conjunctions, not an
 // enumeration of two symbolic categories. Frozen paid QA stays unchanged.
 const title=same?a.title:historicalPinnedQA?
  shortTitle[first.tenGod]+' · '+shortTitle[second.tenGod]:
  shortTitle[first.tenGod]+josa(shortTitle[first.tenGod],'과','와')+
  ' '+shortTitle[second.tenGod];
 const original='사주에서는 '+(same?a.last:a.first+' '+b.last)+' 기질로 풀이합니다.';
 // Preserve frozen historical paid QA. Normal first chapters cannot
 // claim an observed disposition from the two symbolic month sources.
 const keyJudgment=historicalPinnedQA?original:same?
  '사주에서는 태어난 달의 서로 다른 두 위치에서 '+readerNoun[first.tenGod]+
  '의 한 가지 전통적 뜻을 확인하며, 이를 두 가지 성격으로 나누지 않고 풀이합니다.':
  locatedReaderJudgment(direction.kind,first.tenGod,second.tenGod);
 if(!title||title.length>30||
    keyJudgment.split(/(?<=[.!?。！？])\\s+|\\n+/).filter(Boolean).length!==1||
    !keyJudgment.endsWith('풀이합니다.'))
  throw Error('INVALID_CORE_THESIS_CONTRACT');
 return {title,keyJudgment,sourceIds:[first.sourceId,second.sourceId],
  categories:[first.tenGod,second.tenGod],status:'traditional-reading-not-observed-trait'};
}
function assertDecoded(chapter,prompt){
 const expected=forPrompt(prompt);
 if(!expected)return;
 if(chapter?.title!==expected.title||chapter?.keyJudgment!==expected.keyJudgment)
  throw Error('AI report service violated grounded first-chapter title/judgment contract');
}
const readerNounFor=kind=>readerNoun[kind]||null;
module.exports={forPrompt,assertDecoded,readerNounFor};
