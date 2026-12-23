'use strict';
const assert=require('node:assert/strict');
const {build,locate}=require('./qa-kst-2027-month-calendar');
const facts=require('./report-facts-node');
const {INPUT}=require('./qa-authored-money00-full-rehearsal');
const packet=facts.build(INPUT,2027);
const starts=[
 ['2027-02-04 10:46:18','壬寅'],['2027-03-06 04:39:33','癸卯'],
 ['2027-04-05 09:17:31','甲辰'],['2027-05-06 02:25:12','乙巳'],
 ['2027-06-06 06:25:48','丙午'],['2027-07-07 16:37:03','丁未'],
 ['2027-08-08 02:26:46','戊申'],['2027-09-08 05:28:28','己酉'],
 ['2027-10-08 21:17:06','庚戌'],['2027-11-08 00:38:35','辛亥'],
 ['2027-12-07 17:37:41','壬子'],['2028-01-06 04:54:39','癸丑'],
 ['2028-02-04 16:31:13',null]
];
function shift(s,sec){return new Date(Date.parse(s.replace(' ','T')+'Z')+sec*1000).toISOString().slice(0,19).replace('T',' ');}
const r=build(packet);assert.equal(r.status,'ready');assert.equal(r.calendarOnly,true);assert.equal(r.periods.length,12);
for(let i=0;i<12;i++){
 const [start,pillar]=starts[i],end=starts[i+1][0];
 assert.deepEqual(r.periods[i],{index:i+1,pillar,startLocal:start,endLocalExclusive:end});
 assert.equal(locate(packet,{localTime:start,precision:'second'}).period.pillar,pillar);
 assert.equal(locate(packet,{localTime:shift(end,-1),precision:'second'}).period.pillar,pillar);
 assert.equal(locate(packet,{localTime:shift(start,-1),precision:'second'}).period?.pillar,i?starts[i-1][1]:undefined);
 assert.equal(locate(packet,{localTime:end,precision:'second'}).period?.pillar,starts[i+1][1]||undefined);
 assert.equal(locate(packet,{localTime:start.slice(0,16),precision:'minute'}).reason,'minute-straddles-jie');
 assert.equal(locate(packet,{localTime:shift(end,-60).slice(0,16),precision:'minute'}).period.pillar,pillar);
}
assert.equal(locate(packet,{localTime:starts[12][0].slice(0,16),precision:'minute'}).reason,'minute-straddles-jie');
for(const v of [
 facts.build({...INPUT,birthCountry:undefined},2027),
 facts.build({...INPUT,birthCountry:'US'},2027),
 facts.build({...INPUT,unknownBirthTime:true,birthTime:''},2027),
 facts.build(INPUT,2028),
 {...packet,calculationPolicy:{...packet.calculationPolicy,solarTermClock:null}},
 {...packet,calculationInput:{...packet.calculationInput,birthDate:'1999-05-15'}},
 {...packet,chart:{...packet.chart,day:'甲子'}},
])assert.equal(build(v).status,'unavailable');
for(const localTime of ['2027-02-30 12:00:00','2027-03-01 12:60:00','2027-02-04T10:46:18Z','2027-02-04 24:00:00'])
 assert.equal(locate(packet,{localTime,precision:'second'}).status,'unavailable');
assert.equal(locate(packet,{localTime:'2027-02-04 10:46',precision:'second'}).status,'unavailable');
console.log('PASS 12 exact KST Jie month periods, 13 boundaries, precision and verified birth input; no calls');
