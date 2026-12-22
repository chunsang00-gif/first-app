'use strict';
// Keyless deterministic comparison with the pinned author's sect-1 algorithm.
const assert=require('node:assert/strict');
const {Solar}=require('lunar-javascript');
const calc=require('./report-kst-decade');
const civil=(date,time)=>Solar.fromYmdHms(...date.split('-').map(Number),...time.split(':').map(Number),0);
const cases=[
 ['1990-01-11','12:15','female',[8,0,0,0],'1998-01-11 12:15:00',null],
 ['1990-04-13','00:15','male',[7,8,20,0],'1998-01-02 00:15:00',null],
 ['1990-04-13','23:15','male',[7,5,0,0],'1997-09-13 23:15:00',null],
 ['1990-05-07','01:15','male',[10,1,0,0],'2000-06-07 01:15:00','甲申'],
 ['1994-09-05','01:15','female',[9,3,20,0],'2003-12-25 01:15:00','己巳'],
 ['1962-01-15','01:20','male',[2,11,20,0],'1965-01-04 01:20:00','甲午']
];
for(const [date,time,gender,start,dateTime,active] of cases){
 const result=calc.compute(civil(date,time),gender,1,2027);
 assert.deepEqual(Object.values(result.start),start,date);
 assert.equal(result.startLocal,dateTime);
 assert.equal(result.selection.active?.pillar||null,active,date);
 assert.equal(result.rows.length,11);
 assert.equal(result.selection.seasonStartLocal,'2027-02-04 10:46:18');
 assert.equal(result.selection.seasonEndLocalExclusive,'2028-02-04 16:31:13');
 for(let i=1;i<result.rows.length;i++)assert.equal(result.rows[i-1].endLocalExclusive,result.rows[i].startLocal);
}
// Original 1900–2100 civil date handling, no inferred longitude or DST.
let count=0;
for(const year of [1962,1982,1986,1989,1990,1994,1996,2000,2024])
 for(let month=1;month<=12;month++)
 for(const day of [1,15,28])
 for(const hour of [0,1,12,22,23])
 for(const gender of ['male','female']){
  const s=Solar.fromYmdHms(year,month,day,hour,15,0);
  const reference=s.getLunar().getEightChar().getYun(gender==='male'?1:0,1);
  const actual=calc.compute(s,gender,0,2027);
  assert.deepEqual(Object.values(actual.start),[reference.getStartYear(),reference.getStartMonth(),reference.getStartDay(),reference.getStartHour()]);
  assert.equal(actual.forward,reference.isForward());
  assert.equal(actual.startLocal,reference.getStartSolar().toYmdHms());
  assert.deepEqual(actual.rows.map(({startLocal,endLocalExclusive,...r})=>r),reference.getDaYun(12).slice(1).map(r=>({
   index:r.getIndex(),pillar:r.getGanZhi(),startAge:r.getStartAge(),endAge:r.getEndAge(),startYear:r.getStartYear(),endYear:r.getEndYear()
  })));
  count++;
 }
assert.equal(count,3240);
// Leap day, civil midnight and 23h convention match the pinned algorithm.
for(const [date,time] of [['2000-02-29','23:59'],['2024-12-31','00:00'],['1990-01-01','00:15'],['2024-01-31','22:59'],['2024-02-29','01:00']]){
 const s=civil(date,time),r=s.getLunar().getEightChar().getYun(1,1);
 assert.equal(calc.compute(s,'male',0,2027).startLocal,r.getStartSolar().toYmdHms());
}
const season={start:'2027-02-04 10:46:18',end:'2028-02-04 16:31:13'};
const covering={index:1,startLocal:'2026-01-01 00:00:00',endLocalExclusive:'2036-01-01 00:00:00'};
assert.equal(calc.select([covering],season).active,covering);
assert.equal(calc.select([{...covering,startLocal:'2027-02-04 10:46:00'}],season).active,null);
assert.equal(calc.select([{...covering,endLocalExclusive:'2028-02-04 16:31:00'}],season).active,null);
assert.equal(calc.select([covering,{...covering,index:2}],season).active,null);
assert.equal(calc.select([{...covering,startLocal:'2027-04-01 00:00:00'}],season).active,null);
console.log('PASS offline KST civil sect-1: 3240 baseline comparisons, six corrected fixtures, seasonal ambiguity and civil boundaries; no provider calls');

// Real production path may expose only a row covering the whole selected
// seasonal year. Forged self-consistent rows must fail exact recalculation.
const facts=require('./report-facts-node'),integrity=require('./report-calculation-integrity');
const base={calendar:'solar',birthDate:'1962-01-15',birthTime:'01:20',gender:'male',
 mbti:'ISFP',birthplace:'천안',birthCountry:'KR'};
const stable=facts.build(base);
assert.equal(stable.fortune.activeDecade?.pillar,'甲午');
assert.equal(stable.fortune.activeDecade.startLocal,'2025-01-04 01:20:00');
assert.equal(stable.fortune.activeDecade.endLocalExclusive,'2035-01-04 01:20:00');
assert.equal(stable.fortune.decades.length,1);
assert.equal(stable.fortune.source.selectionPolicy,calc.POLICY);
assert.deepEqual(integrity.verify(stable).errors,[]);
const forged=structuredClone(stable);
forged.fortune.decades[0].startLocal='2025-01-05 01:20:00';
forged.fortune.activeDecade.startLocal='2025-01-05 01:20:00';
assert(integrity.verify(forged).errors.includes('incorrect-kst-decade-calculation'));
const ambiguous=facts.build({...base,birthDate:'1990-01-11',birthTime:'12:15',gender:'female'});
assert.equal(ambiguous.fortune.activeDecade,null);
assert.equal(ambiguous.fortune.decades.length,0);
assert.equal(ambiguous.fortune.status,'unavailable_kst_season_transition_or_no_single_period');
assert.deepEqual(integrity.verify(ambiguous).errors,[]);
assert.equal(require('./report-paid-career-decade-reading').candidate(ambiguous),null);
const otherSeason=facts.build({...base,birthDate:'1990-01-11',birthTime:'12:15',gender:'female'},2026);
assert.equal(otherSeason.fortune.activeDecade?.pillar,'庚辰');
assert.deepEqual(integrity.verify(otherSeason).errors,[]);
console.log('PASS integrated exact-period KST facts and tamper rejection');
const careerInput={...base,birthDate:'1962-05-15'};
const careerPacket=facts.build(careerInput),career=require('./report-paid-career-decade-reading');
const proof=career.candidate(careerPacket);
assert.equal(proof.decadePillar,'辛亥');
assert.equal(proof.decadeStartLocal,'2019-11-15 01:20:00');
assert.equal(proof.decadeEndLocalExclusive,'2029-11-15 01:20:00');
assert.match(proof.computedCondition,/2019-11-15 01:20부터 2029-11-15 01:20 직전/);
assert.deepEqual(integrity.verify(careerPacket).errors,[]);
const alteredCareer=structuredClone(careerPacket);
alteredCareer.fortune.decades[0].startLocal='2027-09-01 00:00:00';
alteredCareer.fortune.activeDecade.startLocal='2027-09-01 00:00:00';
assert.throws(()=>career.candidate(alteredCareer),/FULL_SEASON_MISMATCH/);
assert(integrity.verify(alteredCareer).errors.includes('incorrect-kst-decade-calculation'));
