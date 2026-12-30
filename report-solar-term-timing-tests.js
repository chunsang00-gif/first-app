'use strict';
const assert=require('node:assert/strict');
const {Solar}=require('lunar-javascript');
const term=require('./report-solar-term-timing');
const calendar=require('./calendar-provider-node');
const facts=require('./report-facts-node');
const integrity=require('./report-calculation-integrity');
function shift(clock,minutes){
 const [ymd,hms]=clock.split(' '),[y,m,d]=ymd.split('-').map(Number);
 const [h,mi,s]=hms.split(':').map(Number);
 const t=new Date(Date.UTC(y,m-1,d,h,mi,s)+minutes*60000);
 return {birthDate:t.toISOString().slice(0,10),birthTime:t.toISOString().slice(11,16)};
}
function input(dayTime){return {calendar:'solar',birthDate:dayTime.birthDate,
 birthTime:dayTime.birthTime,gender:'male',mbti:'ISFP'};}
const baseline=term.inspect(Solar.fromYmdHms(1990,5,15,10,30,0));
assert.equal(baseline.status,'resolved');
assert.equal(baseline.monthBranchFromJie,'巳');
assert.equal(baseline.governingHiddenStem,'unresolved');
assert.equal(baseline.governingDayAllocationRule,'not-selected');
assert(baseline.elapsedSecondsSinceJie>=0);
assert(baseline.remainingSecondsUntilNextJie>0);
assert(!Object.hasOwn(baseline,'calculatedStrength'));
const regular=calendar.calculate(input({birthDate:'1990-05-15',birthTime:'10:30'}));
assert.equal(regular.status,'complete');
assert.equal(regular.solarTermTiming.monthBranchFromJie,regular.chart.month[1]);

// Check real precision on BOTH sides of a solar-term change, not merely a
// hand-crafted month branch. The dynamic date comes from lunar-javascript.
const anchor=Solar.fromYmdHms(1990,1,31,12,0,0).getLunar().getNextJie();
assert(anchor&&anchor.getSolar());
const boundary=anchor.getSolar().toYmdHms();
assert.equal(term.BRANCH_BY_JIE[anchor.getName()],'寅','the tested term must be Start of Spring');
// Minutes and solar-term seconds are not the same precision: a birth in
// this same displayed HH:MM could fall on either side of the Jie instant.
const boundaryMinute=input({birthDate:boundary.slice(0,10),
 birthTime:boundary.slice(11,16)});
const minuteAmbiguity=calendar.calculate(boundaryMinute);
assert.equal(minuteAmbiguity.status,'blocked_birth_minute_solar_term_boundary',
 'cannot claim the right birth month from an unknown second in the same minute');
const before=shift(boundary,-2),after=shift(boundary,2);
const resultBefore=calendar.calculate(input(before));
const resultAfter=calendar.calculate(input(after));
assert.equal(resultBefore.status,'complete',JSON.stringify(resultBefore));
assert.equal(resultAfter.status,'complete',JSON.stringify(resultAfter));
assert.notEqual(resultBefore.chart.month,resultAfter.chart.month);
assert.notEqual(resultBefore.chart.year,resultAfter.chart.year,'year pillar should cross LiChun');
assert(resultBefore.solarTermTiming.remainingSecondsUntilNextJie>0);
assert(resultAfter.solarTermTiming.elapsedSecondsSinceJie>=0);
assert.equal(resultAfter.solarTermTiming.previousJie.name,anchor.getName());
assert.equal(resultAfter.solarTermTiming.monthBranchFromJie,'寅');

// Unknown clock time cannot silently choose the noon side of a Jie boundary.
const cutoffDate=boundary.slice(0,10);
const unknownBoundary=calendar.calculate({calendar:'solar',birthDate:cutoffDate,
 unknownBirthTime:true,gender:'male'});
assert.equal(unknownBoundary.status,'blocked_birth_time_solar_term_boundary',
 'an unknown clock time crossing LiChun must not choose a false natal year/month');
const unknownSafe=calendar.calculate({calendar:'solar',birthDate:'1990-05-15',
 unknownBirthTime:true,gender:'male'});
assert.equal(unknownSafe.status,'complete');
assert.equal(unknownSafe.chart.hour,null);
assert.equal(unknownSafe.solarTermTiming.status,'birth-clock-unknown');
assert.equal(unknownSafe.solarTermTiming.elapsedSecondsSinceJie,null);
assert.equal(unknownSafe.solarTermTiming.birthSolarLocal,null);

// 12 seasonal-entry transitions across a calendar cycle are checked against
// the same positional month pillar used by the paid interpretation engine.
for(const month of [1,2,3,4,5,6,7,8,9,10,11,12]){
 const solar=Solar.fromYmdHms(1999,month,15,12,0,0);
 const check=term.inspect(solar);
 assert.equal(calendar.calculate(input({birthDate:solar.toYmd(),
  birthTime:'12:00'})).chart.month[1],check.monthBranchFromJie,
  'the nearest preceding Jie must agree with the natal month pillar');
}
for(const birth of [
 {calendar:'lunar',birthDate:'1982-11-24',leapMonth:false,birthTime:'14:20',gender:'male',mbti:'ISFP'},
 {calendar:'solar',birthDate:'1990-05-15',birthTime:'10:30',gender:'male',mbti:'INTJ'},
 {calendar:'lunar',birthDate:'1995-05-12',birthTime:'14:20',gender:'female',mbti:'ISFP'},
 {calendar:'solar',birthDate:'2001-11-03',unknownBirthTime:true,gender:'male',mbti:'모름'}
]){
 const packet=facts.build(birth,2027);
 assert.equal(packet.status,'ready',birth.birthDate);
 assert(packet.facts.solarTermTiming);
 const seasonalQi=packet.facts.qiEvidence.governance;
 assert.equal(seasonalQi.activeHiddenStemId,null,
  'elapsed Jie time must not manufacture a governing hidden stem');
 assert.equal(seasonalQi.hiddenStemGoverningDaysRule,'not-selected');
 if(birth.unknownBirthTime){
  assert.equal(seasonalQi.preciseSolarTermElapsedTime,'birth-clock-unknown');
  assert.equal(seasonalQi.solarTermTimingEvidence,'birth-clock-unknown');
 }else{
  assert.equal(seasonalQi.preciseSolarTermElapsedTime.elapsedSeconds,
   packet.facts.solarTermTiming.elapsedSecondsSinceJie);
  assert.deepEqual(seasonalQi.preciseSolarTermElapsedTime.previousJie,
   packet.facts.solarTermTiming.previousJie);
  assert.equal(seasonalQi.solarTermTimingEvidence,'resolved');
 }
 assert.equal(integrity.verify(packet).pass,true,birth.birthDate);
 const damaged=structuredClone(packet);
 damaged.facts.solarTermTiming.monthBranchFromJie='invalid';
 assert(integrity.verify(damaged).errors.includes('incorrect-birth-solar-term-timing'));
 const changedQi=structuredClone(packet);
 changedQi.facts.qiEvidence.governance.activeHiddenStemId='natal.month.hidden.甲';
 assert(integrity.verify(changedQi).errors.includes('incorrect-positional-qi-evidence'));
}
// The real paid entry must reject a borderline timestamp before initiating
// a single model call, not merely mark a warning in an intermediate object.
(async()=>{
 const generate=require('./report-server-contract').generate;
 let modelCalls=0;
 for(const uncertain of [
  {...input({birthDate:cutoffDate,birthTime:'12:00'}),unknownBirthTime:true},
  boundaryMinute
 ]){
  const result=await generate(uncertain,async()=>{modelCalls++;throw Error('unexpected paid API')});
  assert.equal(result.status,'blocked');
 }
 assert.equal(modelCalls,0);
 console.log('PASS exact Jie boundary seconds, LiChun year/month flips, noon-substitution prevention and original-input provenance; no paid API');
})().catch(error=>{console.error(error);process.exitCode=1});

// Independent Korean minutes from KASI, not a boundary copied from the library.
// https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2026
const korean={calendar:'solar',birthDate:'2026-02-04',gender:'male',birthplace:'서울',mbti:'ISFP'};
for(const [birthTime,wantYear,wantMonth] of [['04:30','乙巳','己丑'],['05:15','丙午','庚寅']]){
 const entered={...korean,birthTime};
 const packet=facts.build(entered);
 const legacy=calendar.calculate({...entered,birthplace:'도쿄'});
 assert.equal(packet.chart.year,wantYear);
 assert.equal(packet.chart.month,wantMonth);
 assert.equal(packet.chart.day,legacy.chart.day);
 assert.equal(packet.chart.hour,legacy.chart.hour);
 assert.equal(packet.calculationPolicy.solarTermClock,'Asia/Seoul');
 assert.equal(integrity.verify(packet).pass,true);
 const lunar=Solar.fromYmdHms(2026,2,4,5,0,0).getLunar();
 const lunarDate=[lunar.getYear(),lunar.getMonth(),lunar.getDay()].map(x=>String(x).padStart(2,'0')).join('-');
 const lunarResult=calendar.calculate({...entered,calendar:'lunar',birthDate:lunarDate});
 assert.deepEqual(lunarResult.chart,packet.chart);
}
assert.equal(calendar.calculate({...korean,birthTime:'05:02'}).status,'blocked_birth_minute_solar_term_boundary');
assert.equal(calendar.calculate({...korean,unknownBirthTime:true}).status,'blocked_birth_time_solar_term_boundary');
assert.equal(calendar.fortune({...korean,birthTime:'04:30'}).status,'unavailable_at_corrected_kst_boundary');
assert.equal(calendar.calculate({...korean,birthTime:'04:30',birthplace:'도쿄'}).chart.year,'丙午');
assert.deepEqual(calendar.calculate({...korean,birthDate:'1988-02-04',birthTime:'04:30'}).chart,
 calendar.calculate({...korean,birthDate:'1988-02-04',birthTime:'04:30',birthplace:'도쿄'}).chart);
console.log('PASS KASI Korean Ipchun boundary: solar/lunar, missing precision, original day/hour and legacy fallback');

// Recognized Gyeonggi city aliases must select the same actual production
// clock as Seoul. Unsupported or ambiguous text must not infer a timezone.
const production=require('./production-pipeline-node');
const koreanCities=['서울','안성','안성시','평택','평택시','경기도 안성','경기도 안성시','경기도 평택','경기도 평택시','경기 평택시','경기도 수원','수원시','경기도평택시','경기도  안성시'];
const fallbackCities=['도쿄','미국 평택','평택 미국','충청남도 평택','경기도 서울','평택역','경기도','테스트도시','',undefined];
for(const [solarDate,lunarDate,cases] of [
 ['2026-02-04','2025-12-17',[['04:30','乙巳','己丑'],['05:02'],['05:15','丙午','庚寅']]],
 // KASI provisional calendar table: https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027
 ['2027-02-04','2026-12-28',[['10:45','丙午','辛丑'],['10:46'],['10:47','丁未','壬寅']]]
]){
 const sample={calendar:'solar',birthDate:solarDate,gender:'male',mbti:'ISFP'};
 for(const birthplace of koreanCities){
  for(const [birthTime,wantYear,wantMonth] of cases){
   const birth={...sample,birthTime,birthplace};
   const actual=production.calculate(birth);
   const lunar=production.calculate({...birth,calendar:'lunar',birthDate:lunarDate});
   const packet=facts.build(birth);
   if(!wantYear){
    assert.equal(actual.status,'blocked_birth_minute_solar_term_boundary',birthplace+' '+solarDate+' '+birthTime);
    assert.equal(lunar.status,actual.status);
    assert.equal(packet.status,'blocked');
   }else{
    assert.equal(actual.status,'complete',birthplace+' '+solarDate+' '+birthTime);
    assert.equal(actual.chart.year,wantYear,birthplace+' '+solarDate+' '+birthTime);
    assert.equal(actual.chart.month,wantMonth);
    assert.equal(actual.provenance.year.solarTermClock,'Asia/Seoul');
    assert.deepEqual(lunar.chart,actual.chart);
    assert.deepEqual(packet.chart,actual.chart);
    const legacy=production.calculate({...birth,birthplace:'도쿄'});
    assert.equal(actual.chart.day,legacy.chart.day);
    assert.equal(actual.chart.hour,legacy.chart.hour);
   }
  }
  assert.equal(production.calculate({...sample,birthplace,unknownBirthTime:true}).status,'blocked_birth_time_solar_term_boundary');
 }
 const legacy=production.calculate({...sample,birthTime:cases[0][0],birthplace:'도쿄'});
 for(const birthplace of fallbackCities){
  const actual=production.calculate({...sample,birthTime:cases[0][0],birthplace});
  assert.equal(actual.status,legacy.status);
  assert.deepEqual(actual.chart,legacy.chart);
  assert.equal(actual.provenance.year.solarTermClock,undefined);
 }
}
const before1989={calendar:'solar',birthDate:'1988-02-04',birthTime:'04:30',gender:'male',mbti:'ISFP'};
assert.deepEqual(calendar.calculate({...before1989,birthplace:'경기도 평택'}).chart,calendar.calculate({...before1989,birthplace:'도쿄'}).chart);
console.log('PASS Korean city aliases and exact solar boundaries for production + facts, solar/lunar; no model calls');

// Explicit modern Korea supports arbitrary domestic city spelling without
// changing the existing city-only API or claiming historical/overseas accuracy.
const explicitCountry={calendar:'solar',birthDate:'2026-02-04',birthTime:'04:30',
 birthplace:'청주',birthCountry:'KR',gender:'male',mbti:'ISFP'};
assert.equal(calendar.calculate(explicitCountry).chart.year,'乙巳');
assert.equal(calendar.calculate({...explicitCountry,birthTime:'05:02'}).status,'blocked_birth_minute_solar_term_boundary');
assert.equal(calendar.calculate({...explicitCountry,birthCountry:'OTHER'}).status,'blocked_birth_country_clock_unverified');
assert.equal(calendar.calculate({...explicitCountry,birthDate:'1988-02-04'}).status,'blocked_birth_country_clock_unverified');
assert.equal(calendar.calculate({...explicitCountry,birthCountry:'bogus'}).status,'blocked_birth_country_clock_unverified');
assert.equal(calendar.calculate({...explicitCountry,birthCountry:undefined}).chart.year,'丙午');

// Explicit Korea only: stable UTC+9 years after the 1961 transition and
// before 1987/88 DST, as established by historical law and IANA Asia/Seoul.
const historical={...explicitCountry,birthDate:'1982-02-04',birthTime:'12:44'};
const histBefore=calendar.calculate(historical);
assert.equal(histBefore.status,'complete');
assert.equal(histBefore.chart.year,'辛酉');
assert.equal(histBefore.chart.month,'辛丑');
assert.equal(histBefore.source.solarTermClock,'Asia/Seoul');
const histOld=calendar.calculate({...historical,birthCountry:undefined});
assert.equal(histOld.chart.year,'壬戌');
assert.equal(histBefore.chart.day,histOld.chart.day);
assert.equal(histBefore.chart.hour,histOld.chart.hour);
assert.equal(calendar.calculate({...historical,birthTime:'12:45'}).status,'blocked_birth_minute_solar_term_boundary');
assert.equal(calendar.calculate({...historical,birthTime:'12:46'}).chart.year,'壬戌');
assert.equal(calendar.calculate({...historical,unknownBirthTime:true}).status,'blocked_birth_time_solar_term_boundary');
for(const year of [1962,1970,1986,1989]){
 const d={...historical,birthDate:year+'-06-15'};
 assert.equal(calendar.calculate(d).source.solarTermClock,'Asia/Seoul');
}
for(const year of [1960,1961,1987,1988]){
 const d={...historical,birthDate:year+'-06-15'};
 assert.equal(calendar.calculate(d).status,'blocked_birth_country_clock_unverified');
 assert.equal(calendar.fortune(d).status,'unavailable_birth_country_clock_unverified');
}
// New historic KST support must not assert a decade start derived using
// the previous clock. The exact existing library can shift its start year.
const historicalFortune={...historical,birthDate:'1962-01-15',birthTime:'01:20'};
const historicResult=calendar.fortune(historicalFortune);
assert.equal(historicResult.status,'complete');
assert.equal(historicResult.startLocal,'1965-01-04 01:20:00');
assert.equal(historicResult.decades[0].pillar,'甲午');
assert.equal(calendar.calculate(historicalFortune).status,'complete');
assert.equal(calendar.fortune({...historicalFortune,birthCountry:undefined}).status,'complete');
const hLunar=require('lunar-javascript').Solar.fromYmd(1982,2,4).getLunar();
const lunarHistorical={...historical,calendar:'lunar',
 birthDate:[hLunar.getYear(),String(Math.abs(hLunar.getMonth())).padStart(2,'0'),String(hLunar.getDay()).padStart(2,'0')].join('-')};
assert.deepEqual(calendar.calculate(lunarHistorical).chart,histBefore.chart);
const lunarCrossYear={...historical,calendar:'lunar',birthDate:'1961-12-15'};
assert.equal(calendar.calculate(lunarCrossYear).source.solarTermClock,'Asia/Seoul',
 'the actual solar year, not the input lunar year, determines support');
const offer=require('./report-checkout-offer'),coverage=require('./report-product-coverage');
const oldOffer=offer.build({...historical,birthCountry:undefined});
assert.equal(oldOffer.inputFingerprint,'a6c5197802978380002d3aa465fc928f3085805eec30f04f2bc4bd982b0ea052');
assert.equal(oldOffer.digest,'7348e24d879afa9982a257296c863bcc6e46ffceb920bb6bc3d24cfe8905c01e');
// The old clock/input fingerprint remains exact. Current ordinary offer
// drops one unsupported comparison; reconstruct the two old count fields
// and verify the original frozen digest instead of losing that control.
const {digest:currentLegacyClockDigest,...oldClockContent}=oldOffer;
oldClockContent.candidateTopicUpperBound++;oldClockContent.additionalTopicCandidateUpperBound++;
assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(oldClockContent)).digest('hex'),
 'd078355930712f5cfed6f898578cb79e4ce89591a544264752eddc0cac3f09f4');
const corrected=offer.build(historical),estimate=coverage.calculate(historical).estimate;
assert.notEqual(corrected.inputFingerprint,oldOffer.inputFingerprint);
assert.equal(corrected.candidateTopicUpperBound,estimate.evidenceEligibleTopicUpperBound);
assert.deepEqual(corrected.plannedChapterIds,estimate.chapters.filter(c=>c.includedInPlan).map(c=>c.id));
assert.deepEqual(corrected,offer.build({...historical,birthplace:'서울'}));
console.log('PASS stable historical KST years and exact historical offer scope; legacy checkout fingerprint retained');

// A verified Korean solar-term clock does not yet verify the decade
// start method: the provider's raw clock can change the actual 2027 row.
// Formerly 1990-01-11 got 辛巳 and 1990-04-13 got 甲申 from the
// uncorrected civil/ephemeris mix. Do not pass an unverified row to prose.
for(const [birthDate,birthTime,gender,legacyPillar] of [
 ['1990-01-11','12:15','female','辛巳'],
 ['1990-04-13','00:15','male','甲申']
]){
 const d={calendar:'solar',birthDate,birthTime,gender,mbti:'ISFP'};
 for(const extra of [{birthplace:'서울',birthCountry:'KR'},{birthplace:'서울'},{birthplace:'청주',birthCountry:'KR'}]){
  const actual=facts.build({...d,...extra});
  assert.equal(actual.status,'ready');
  assert.equal(actual.calculationPolicy.solarTermClock,'Asia/Seoul');
  assert.equal(actual.fortune.status,'unavailable_kst_season_transition_or_no_single_period');
  assert.equal(actual.fortune.activeDecade,null);
  assert.deepEqual(actual.fortune.decades,[]);
 }
 const legacy=facts.build(d);
 assert.equal(legacy.fortune.activeDecade.pillar,legacyPillar);
}
const sameScope={calendar:'solar',birthDate:'2026-02-04',birthTime:'05:15',gender:'male',mbti:'ISFP',birthplace:'서울',birthCountry:'KR'};
const newScope=offer.build(sameScope);
assert.notEqual(newScope.inputFingerprint,'1342f92a28da12bc1be4c599cbdba320394da8b5910827d021c4b71a8643d2be',
 'old known-clock offer cannot silently change its source policy even when chapter count matches');
assert.notEqual(newScope.digest,'d6ba41325c7333349fb16d62d56496d29370783bd134fe8fc7d3e1eacf46563c');
assert.deepEqual(newScope,offer.build({...sameScope,birthCountry:undefined}));
assert.equal(newScope.candidateTopicUpperBound,coverage.calculate(sameScope).estimate.evidenceEligibleTopicUpperBound);
