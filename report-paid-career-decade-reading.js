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
module.exports={candidate,FAMILIES,canonicalReaderPeriod,readerPeriodMatches};
