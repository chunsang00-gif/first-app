'use strict';
// A separate career question: the real 10-year pillar in effect for the
// target year vs. a DIFFERENT natal subtype within the same career family.
// This compares two computed traditional labels. It does not predict an
// actual job change, promotion, independent business success, or personal
// aptitude. A natal role by itself never authorizes another paid paragraph.
const FAMILIES=Object.freeze({
 '정관':'role','편관':'role','정인':'learning','편인':'learning'
});
const MEANINGS=Object.freeze({
 '정관':'정해진 직무·역할의 기준',
 '편관':'예외 요구와 책임 범위',
 '정인':'배움과 지원의 전통적 질문',
 '편인':'낯선 과제를 이해할 때의 질문'
});
const POS=['year','month','day','hour'];
function candidate(packet){
 const d=packet?.fortune?.activeDecade,year=packet?.targetYear?.year;
 if(!d||!Number.isInteger(year)||!Number.isInteger(d.startYear)||
    !Number.isInteger(d.endYear)||d.startYear>year||d.endYear<year||
    typeof d.pillar!=='string'||d.pillar.length!==2||
    !FAMILIES[d.stemTenGod]||!packet?.chart||!packet?.facts?.tenGods)
  return null;
 const calendar=require('./report-seasonal-evidence');
 if(!calendar.ELEMENTS[d.pillar[0]])return null;
 // The active decade must be the exact original fortune row selected for
 // the target year; do not trust an independently injected activeDecade.
 const all=packet.fortune?.decades||[];
 if(!all.some(row=>row.pillar===d.pillar&&row.startYear===d.startYear&&
    row.endYear===d.endYear&&row.stemTenGod===d.stemTenGod))
  throw Error('PAID_CAREER_DECADE_ORIGINAL_ROW_MISMATCH');
 const exactKst=packet.fortune.source?.selectionPolicy==='kst-civil-sect1-full-ipchun-v1';
 if(exactKst&&(packet.fortune.activeDecadeStatus!=='full-season-contained'||
    !all.some(row=>JSON.stringify(row)===JSON.stringify(d))||
    !d.startLocal||!d.endLocalExclusive||
    d.startLocal>packet.fortune.source.targetSeasonStartLocal||
    d.endLocalExclusive<packet.fortune.source.targetSeasonEndLocalExclusive))
  throw Error('PAID_CAREER_KST_DECADE_FULL_SEASON_MISMATCH');
 const periodText=exactKst?d.startLocal.slice(0,16)+'부터 '+d.endLocalExclusive.slice(0,16)+' 직전까지의 대운 (해당 연도 입춘부터 다음 입춘 직전까지 포함)':String(d.startYear)+'~'+String(d.endYear)+'년 대운';
 const candidates=[];
 for(const position of POS){
  const row=packet.facts.tenGods[position];
  if(!row)continue;
  if(row.stem&&row.stemTenGod&&FAMILIES[row.stemTenGod]===FAMILIES[d.stemTenGod]&&
     row.stemTenGod!==d.stemTenGod&&packet.chart[position]?.[0]===row.stem)
   candidates.push({id:'natal.'+position+'.stem',position,layer:'천간',stem:row.stem,tenGod:row.stemTenGod});
  for(const hidden of row.hiddenStems||[]){
   if(!hidden?.stem||!FAMILIES[hidden.tenGod]||
      FAMILIES[hidden.tenGod]!==FAMILIES[d.stemTenGod]||
      hidden.tenGod===d.stemTenGod||
      !calendar.HIDDEN[packet.chart[position]?.[1]]?.includes(hidden.stem))continue;
   candidates.push({id:'natal.'+position+'.hidden.'+hidden.stem,
    position,layer:'지장간',stem:hidden.stem,tenGod:hidden.tenGod});
  }
 }
 // Prefer an explicitly visible source over a hidden stem for a conservative
 // reader comparison, but never fabricate one if it is absent.
 const source=candidates.find(x=>x.layer==='천간')||candidates[0];
 if(!source)return null;
 return Object.freeze({
  kind:'actual-decade-versus-natal-career-subtype-v1',
  sourceRefs:Object.freeze(['fortune.activeDecade',source.id]),
  targetYear:year,
  decadePillar:d.pillar,decadeStartYear:d.startYear,decadeEndYear:d.endYear,
  ...(exactKst?{decadeStartLocal:d.startLocal,decadeEndLocalExclusive:d.endLocalExclusive,selectionPolicy:packet.fortune.source.selectionPolicy}:{}),
  decadeSubtype:d.stemTenGod,decadeStem:d.pillar[0],
  natalSubtype:source.tenGod,natalStem:source.stem,
  natalPosition:source.position,natalLayer:source.layer,
  family:FAMILIES[d.stemTenGod],
  computedCondition:'출생 당시 '+source.position+'의 '+source.layer+' '+source.tenGod+
   '은 '+MEANINGS[source.tenGod]+'을 묻는 전통적 분류다. '+
   periodText+'의 겉글자 '+d.stemTenGod+
   '은 '+MEANINGS[d.stemTenGod]+'을 묻는다. '+
   '동일한 직업 관련 분류군 안에서 종류가 달라지지만 '+
   '직업을 바꾸거나 승진한다는 사건은 이 계산만으로 알 수 없다.',
  readerQuestion:'태어날 때 확인된 '+MEANINGS[source.tenGod]+
   '과 현재 대운에서 확인된 '+MEANINGS[d.stemTenGod]+
   '은 어떤 다른 점을 묻는가? 이 관계가 실제 직업 변화라는 뜻은 아닌 이유는?',
  predictedJobChange:false,chosenUsefulGod:false,
  relativeStrengthAssessed:false,realizedEffect:false
 });
}
// This KST-only source contract permits one server-owned date expression,
// not arbitrary calendar dates. Remove only the exact complete interval and
// the literal target-year inclusion phrase before scanning residual calendar
// tokens. Other numeric examples (amounts/counts) remain available.
function canonicalReaderPeriod(proof){
 const start=proof.decadeStartLocal,end=proof.decadeEndLocalExclusive;
 if(typeof start!=='string'||typeof end!=='string')return null;
 const civil=s=>s.endsWith(':00')?s.slice(0,16):s;
 return civil(start)+'부터 '+civil(end)+' 직전까지';
}
function readerPeriodMatches(paragraph,proof){
 if(proof?.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1')return true;
 const period=canonicalReaderPeriod(proof);
 if(!period)return false;
 for(const text of [paragraph?.label,paragraph?.text,paragraph?.basis?.interpretation,paragraph?.basis?.limit]){
  if(typeof text!=='string')continue;
  const residual=text.replaceAll(period,'').replaceAll(String(proof.targetYear)+'년을 포함하는 기간','');
  // Calendar years, dates and bare four-digit year ranges. A range followed
  // by an amount unit is not a year range. This is an explicit writing
  // contract, not a general Korean temporal inference engine.
  if(/(?<!\d)\d{4}\s*년|(?<!\d)\d{4}\s*[-/.]\s*\d{1,2}(?!\d)/.test(residual)||
     /(?<!\d)\d{4}\s*[~〜～–—-]\s*\d{4}(?!\d)(?!\s*(?:원|만원|천원|억원))/.test(residual))
   return false;
 }
 return true;
}
// A fixed, source-owned reader comparison is deliberately narrower than
// free-form model prose. Only independently computed KST full-season pairs
// are eligible; a traditional category is not an observed job or trait.
function canonicalCareerReader(proof){
 if(proof?.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1')return null;
 const period=canonicalReaderPeriod(proof);
 const family=FAMILIES[proof.natalSubtype];
 const where={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'}[proof.natalPosition];
 const layer={'천간':'겉글자','지장간':'안쪽 글자'}[proof.natalLayer];
 if(!period||!where||!layer||!family||family!==FAMILIES[proof.decadeSubtype]||
    family!==proof.family||proof.natalSubtype===proof.decadeSubtype)return null;
 const question={
  '정관':'정해진 업무 범위와 승인 기준을 확인하는 문제',
  '편관':'예외적인 요구를 받았을 때 담당자와 책임 범위를 확인하는 문제',
  '정인':'설명이나 도움을 받아 필요한 내용을 배우는 문제',
  '편인':'처음 접한 자료를 자기 방식으로 이해하는 문제'};
 const scene={
  '정관:편관':'가령 정해진 담당 업무 외에 새 요청을 받는다면, 기존 역할에 따라 처리할 일과 별도의 책임 확인이 필요한 일을 구별하는 질문입니다.',
  '편관:정관':'가령 예상하지 못한 요청이 들어오면 어디까지 책임져야 하는지 확인하는 일과, 평소 업무에서 어떤 승인 기준을 지켜야 할지 확인하는 일은 다릅니다.',
  '정인:편인':'가령 처음 맡은 분야의 교육을 받는다면, 필요한 설명과 지원을 받을 수 있는지와 낯선 자료의 의미를 어떻게 이해할지는 서로 다른 질문입니다.',
  '편인:정인':'가령 낯선 자료의 이해가 막혔다면, 스스로 자료를 풀어 보는 것과 필요한 설명이나 도움을 어디에서 구할 수 있는지 묻는 것이 구별됩니다.'
 }[proof.natalSubtype+':'+proof.decadeSubtype];
 if(!scene)return null;
 const limit='어느 쪽이 더 강한지, 실제 이직이나 승진이 일어날지는 이 계산으로 알 수 없습니다.';
 const interpretation='출생 쪽에서는 '+question[proof.natalSubtype]+'를, 해당 기간 쪽에서는 '+question[proof.decadeSubtype]+'를 살피는 전통적인 분류입니다.';
 const text=where+'의 '+layer+'에서는 '+question[proof.natalSubtype]+'를 살핍니다. '+
  '해당 10년 주기('+period+')는 '+proof.targetYear+'년을 포함하는 기간으로, 사주에서 한 해의 시작으로 보는 입춘부터 다음 입춘 직전까지가 모두 들어갑니다. '+
  '이 기간의 겉글자에서는 '+question[proof.decadeSubtype]+'를 살핍니다. '+scene+' '+limit;
 return Object.freeze({label:family==='role'?'업무 기준과 예외 요청':'배움과 원리 이해',text,interpretation,limit});
}
// The chapter header must describe the mandatory anchor, not claim that
// an optional 10-year comparison was delivered or forecast employment.
function canonicalCareerChapterHeader(packet,chapter){
 if(!chapter?.anchor||
    (packet?.fortune?.source?.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'&&!chapter.topics?.teamwork?.sourceOwnedTeamworkHandover&&!chapter.topics?.growth?.sourceOwnedCareerGrowth))return null;
 const condition=chapter.anchor==='workstyle'?
  chapter.topics?.workstyle?.sourceOwnedInterpretiveThesis?.careerWorkstyleCondition:null;
 const grounded=condition?.kind==='verified-work-method-vs-output-condition-v1'&&
  condition.observedWorkPerformance===false&&condition.careerOutcomePredicted===false&&
  condition.traditionalPriorityAssessed===false&&
  [condition.firstFocus,condition.secondFocus].every(x=>typeof x==='string'&&x.trim());
 const titles=Object.freeze({
  '정인|식신':'기존 지침과 완성된 결과물',
  '정인|상관':'기존 지침과 새 작업 방법',
  '편인|식신':'낯선 작업 방법과 결과물 확인',
  '편인|상관':'낯선 방법과 변경 제안'
 });
 return Object.freeze({
  title:grounded?(titles[condition.categories?.join('|')]||'일을 배우는 과정과 결과'): '일에 관한 풀이와 한계',
  keyJudgment:grounded?
   '가령 새 작업을 검토한다면, ‘'+condition.firstFocus+'’와 ‘'+condition.secondFocus+'’는 구별해서 살펴볼 질문입니다.':
   '직업에 대해 출생 정보에서 계산된 전통적인 해석과 그 한계를 구분합니다.'
 });
}
module.exports={candidate,FAMILIES,canonicalReaderPeriod,readerPeriodMatches,canonicalCareerReader,canonicalCareerChapterHeader};
