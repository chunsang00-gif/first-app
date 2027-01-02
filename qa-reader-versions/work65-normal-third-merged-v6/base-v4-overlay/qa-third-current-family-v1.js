'use strict';
// Coverage diagnostic only; no server path or receipt. Current structural and
// independent calculation integrity, not an archived packet/report identity.
const F=require('./report-facts-node'),I=require('./report-calculation-integrity'),eq=require('node:util').isDeepStrictEqual,plain=require('./qa-normal-backup83-current-family').plain;
const families=[
 {gender:'female',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',chart:{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'},active:'丁亥'},
 {gender:'male',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.',chart:{year:'戊申',month:'辛酉',day:'戊戌',hour:'丙辰'},active:'丁卯'},
 {gender:'male',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',chart:{year:'壬寅',month:'乙巳',day:'辛亥',hour:'己丑'},active:'辛亥'}
];
function valid(p){try{
 if(!plain(p)||p.status!=='ready'||!I.verify(p).pass||!eq(p,F.build(p.calculationInput,2027)))return false;
 const q=p.calculationInput;return q.birthCountry==='KR'&&q.calendar==='solar'&&q.unknownBirthTime===false&&p.person.mbti==='ISFP'&&p.facts.solarTermTiming.status==='resolved'&&p.facts.solarTermTiming.clockFrame==='modern-kst-jie-no-longitude-correction'&&p.targetYear.pillar==='丁未'&&p.targetYear.year===2027&&p.fortune.status==='complete'&&p.fortune.activeDecadeStatus==='full-season-contained'&&families.some(f=>q.gender===f.gender&&p.person.readerDecision===f.readerDecision&&eq(p.chart,f.chart)&&p.fortune.activeDecade.pillar===f.active);
 }catch{return false}}
module.exports=Object.freeze({valid});
