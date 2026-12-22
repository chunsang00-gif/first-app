/* Server-side deterministic calendar provider v0.9.
 * lunar-javascript 1.7.7, MIT. Explicit Y/M/D/H/M construction avoids JS Date timezone ambiguity.
 * App convention: EightChar sect=2 => late Zi hour day pillar remains on civil day.
 */
const {Solar,Lunar}=require('lunar-javascript');
const solarTerms=require('./report-solar-term-timing');
// Legacy recognized city clocks remain unchanged; explicit KR also supports
// stable historical UTC+9 years (1962–1986). 1961 transition and 1987/88
// summer-clock years are deliberately not inferred.
// lunar-javascript's term ephemeris adds 1/3 day (UTC+8); KST is UTC+9.
const modernKorea=/^(?:대한민국|한국|서울(?:특별시)?|부산(?:광역시)?|대구(?:광역시)?|인천(?:광역시)?|광주(?:광역시)?|대전(?:광역시)?|울산(?:광역시)?|세종(?:특별자치시)?|(?:(?:경기(?:도)?)[ \t]*)?(?:수원|안성|평택)시?|제주(?:시|특별자치도)?)$/;
function stableKoreanClockYear(year){return year>=1989||(year>=1962&&year<=1986);}
function termClockOffset(input,solar){
 const year=solar.getYear();
 return (input.birthCountry==='KR'&&stableKoreanClockYear(year))||
  (input.birthCountry===undefined&&year>=1989&&modernKorea.test(String(input.birthplace??'').trim()))?1:0;
}
const eight=solar=>{const ec=solar.getLunar().getEightChar();ec.setSect(2);return ec;};
function termChart(solar,offset){return eight(offset?solar.nextHour(-offset):solar);}

function parts(date,time='12:00'){
 if(typeof date!=='string'||!/^(\d{4})-(\d{2})-(\d{2})$/.test(date))throw Error('invalid birth date format');
 if(typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('invalid birth time format');
 const [y,m,d]=date.split('-').map(Number),[h,mi]=time.split(':').map(Number);
 if(y<1900||y>2100||m<1||m>12||d<1||d>31)throw Error('birth date out of supported range');
 return {y,m,d,h,mi};
}
function makeSolar(input){
 if(!['solar','lunar'].includes(input.calendar))throw Error('invalid calendar');
 const p=parts(input.birthDate,input.birthTime||'12:00');
 if(input.calendar==='lunar'){
  if(p.d>30)throw Error('invalid lunar day');
  const lunar=Lunar.fromYmdHms(p.y,input.leapMonth?-p.m:p.m,p.d,p.h,p.mi,0);
  if(lunar.getYear()!==p.y||Math.abs(lunar.getMonth())!==p.m||lunar.getDay()!==p.d)throw Error('invalid lunar date');
  return lunar.getSolar();
 }
 const maxDay=new Date(Date.UTC(p.y,p.m,0)).getUTCDate();
 if(p.d>maxDay)throw Error('invalid solar date');
 return Solar.fromYmdHms(p.y,p.m,p.d,p.h,p.mi,0);
}
function unsupportedCountry(input,solar){return input.birthCountry!==undefined&&(input.birthCountry!=='KR'||!stableKoreanClockYear(solar.getYear()));}
function calculate(input){
 const solar=makeSolar(input),lunar=solar.getLunar(),local=eight(solar);
 if(unsupportedCountry(input,solar))
  return {status:'blocked_birth_country_clock_unverified',
   reason:'해외 출생 또는 1961년까지·1987~1988년 국내 출생의 절기 시각은 아직 검증되지 않았어요.',
   solarDate:solar.toYmd(),lunarDate:lunar.toString()};
 const offset=termClockOffset(input,solar),ec=termChart(solar,offset);
 const chart={year:ec.getYear(),month:ec.getMonth(),day:local.getDay(),
  hour:input.unknownBirthTime?null:local.getTime()};
 let timing=solarTerms.inspect(solar,offset);
 if(!input.unknownBirthTime){
  // Input has only HH:MM precision, while a Jie boundary has seconds.
  // Never choose a natal month on a minute whose unknown seconds can
  // straddle the exact boundary.
  const birthMinute=solar.toYmdHms().slice(0,16);
  if([timing.previousJie.localClock,timing.nextJie.localClock]
    .some(clock=>clock.slice(0,16)===birthMinute))
   return {status:'blocked_birth_minute_solar_term_boundary',
    reason:'Birth minute overlaps the exact Jie boundary second',
    solarDate:solar.toYmd(),lunarDate:lunar.toString(),
    requestedBirthMinute:birthMinute};
 }
 if(input.unknownBirthTime){
  // A noon-substituted birth time cannot silently choose a side of 立春 or
  // another Jie boundary. In particular, the birth year/month can change.
  const range=solarTerms.exactDateRange(solar.getYear(),solar.getMonth(),solar.getDay());
  const begin=termChart(range.beginning,offset),end=termChart(range.ending,offset);
  if(begin.getYear()!==end.getYear()||begin.getMonth()!==end.getMonth()||
     eight(range.beginning).getDay()!==eight(range.ending).getDay())
   return {status:'blocked_birth_time_solar_term_boundary',
    reason:'Birth clock time is required on a calendar pillar boundary date',
    solarDate:solar.toYmd(),lunarDate:lunar.toString(),
    boundaryClockUnknown:true};
  timing={...solarTerms.inspect(range.beginning,offset),status:'birth-clock-unknown',
   birthSolarLocal:null,elapsedSecondsSinceJie:null,
   remainingSecondsUntilNextJie:null,
   note:'출생 시각 미상으로 절입 경과 초는 확정하지 않음. 당일 출생 시각 전체 범위에서 연·월·일주가 같은지만 검증함'};
 }
 if(chart.month[1]!==timing.monthBranchFromJie)
  return {status:'blocked_month_jie_mismatch',
   reason:'Calendar month pillar and solar term branch disagree',
   solarDate:solar.toYmd(),lunarDate:lunar.toString()};
 return {status:'complete',
  source:{library:'lunar-javascript',version:'1.7.7',license:'MIT',
   construction:'explicit-ymdhms',eightCharSect:2,
   ...(offset?{solarTermClock:'Asia/Seoul',dayAndHourClock:'entered-civil-time'}:{})},
  solarDate:solar.toYmd(),lunarDate:lunar.toString(),chart,solarTermTiming:timing};
}
function fortune(input,targetYear=2027){if(input.unknownBirthTime)return {status:'unavailable_without_birth_time'};const solar=makeSolar(input);if(unsupportedCountry(input,solar))return {status:'unavailable_birth_country_clock_unverified'};const ec=eight(solar),offset=termClockOffset(input,solar);if(offset){const seasonal=termChart(solar,offset);if(ec.getYear()!==seasonal.getYear()||ec.getMonth()!==seasonal.getMonth())return {status:'unavailable_at_corrected_kst_boundary'};
 // Use verified civil-clock sect-1 calculation, not the raw ephemeris
 // mix. Only one row fully containing the target seasonal interval is
 // eligible as a reader-facing source. All other rows remain diagnostic.
 const kst=require('./report-kst-decade').compute(solar,input.gender,offset,targetYear);
 const source={method:'lunar-javascript sect-1 civil-clock adaptation',sect:1,
  rule:'3 days = 1 year convention',selectionPolicy:kst.policy,
  targetSeasonStartLocal:kst.selection.seasonStartLocal,
  targetSeasonEndLocalExclusive:kst.selection.seasonEndLocalExclusive};
 if(!kst.selection.active)return {status:'unavailable_kst_season_transition_or_no_single_period',
  source,activeDecadeStatus:kst.selection.status};
 return {status:'complete',forward:kst.forward,start:kst.start,startLocal:kst.startLocal,
  source,activeDecadeStatus:kst.selection.status,decades:[kst.selection.active]};
 }const yun=ec.getYun(input.gender==='male'?1:0,1);return {status:'complete',forward:yun.isForward(),decades:yun.getDaYun(12).map(d=>({index:d.getIndex(),pillar:d.getGanZhi(),startAge:d.getStartAge(),endAge:d.getEndAge(),startYear:d.getStartYear(),endYear:d.getEndYear()})).filter(d=>d.index>0&&d.pillar),start:{year:yun.getStartYear(),month:yun.getStartMonth(),day:yun.getStartDay(),hour:yun.getStartHour()},source:{method:'lunar-javascript EightChar.getYun',sect:1,rule:'3 days = 1 year convention'}}}
module.exports={calculate,fortune};