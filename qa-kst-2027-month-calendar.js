'use strict';
// QA-only source feasibility. Exact pinned civil-clock arithmetic, not
// an independent physical ephemeris, reader interpretation, or paid scope.
const {Solar}=require('lunar-javascript');
const {season}=require('./report-kst-decade');
const KIND='qa-kst-2027-jie-month-calendar-v1';
function unavailable(reason){return {status:'unavailable',kind:KIND,calendarOnly:true,reason,periods:[]};}
function parse(localTime,precision){
 if(typeof localTime!=='string'||!['minute','second'].includes(precision))return null;
 if(!(precision==='minute'?/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/:/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/).test(localTime))return null;
 const full=precision==='minute'?localTime+':00':localTime;
 const epoch=Date.parse(full.replace(' ','T')+'Z');
 if(!Number.isFinite(epoch)||new Date(epoch).toISOString().slice(0,19).replace('T',' ')!==full)return null;
 return epoch;
}
function solarAt(epoch){
 const d=new Date(epoch);
 return Solar.fromYmdHms(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds());
}
function verifyBirth(packet){
 const input=packet?.calculationInput;
 if(packet?.status!=='ready'||packet.targetYear?.year!==2027||input?.birthCountry!=='KR'||
    input.unknownBirthTime||!packet.chart?.hour||!/^\d{2}:\d{2}$/.test(input.birthTime||'')||
    packet.calculationPolicy?.solarTermClock!=='Asia/Seoul')return false;
 try{
  const actual=require('./calendar-provider-node').calculate(input);
  return actual.status==='complete'&&actual.source?.solarTermClock==='Asia/Seoul'&&
   actual.source?.version==='1.7.7'&&require('./report-calculation-integrity').verify(packet).pass;
 }catch{return false;}
}
function build(packet){
 if(require('lunar-javascript/package.json').version!=='1.7.7')return unavailable('unpinned-library');
 if(!verifyBirth(packet))return unavailable('unverified-kst-birth');
 try{
  const window=season(2027,1),periods=[];
  let startLocal=window.start;
  for(let index=1;index<=12;index++){
   const start=parse(startLocal,'second'),startSolar=solarAt(start).nextHour(-1);
   // Advance one second in civil clock so getNextJie cannot return
   // the same entry when queried at the exact boundary.
   const inside=solarAt(start+1000).nextHour(-1).getLunar();
   const pillar=inside.getMonthInGanZhiExact();
   const next=inside.getNextJie().getSolar().nextHour(1);
   const endLocalExclusive=next.toYmdHms(),end=parse(endLocalExclusive,'second');
   if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||
      !/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(pillar)||
      startSolar.getLunar().getMonthInGanZhiExact()!==pillar||
      solarAt(end-1000).nextHour(-1).getLunar().getMonthInGanZhiExact()!==pillar||
      solarAt(start-1000).nextHour(-1).getLunar().getMonthInGanZhiExact()===pillar||
      solarAt(end).nextHour(-1).getLunar().getMonthInGanZhiExact()===pillar)
    return unavailable('calendar-boundary-unverified');
   periods.push({index,pillar,startLocal,endLocalExclusive});
   startLocal=endLocalExclusive;
  }
  if(startLocal!==window.end||new Set(periods.map(p=>p.pillar)).size!==12)return unavailable('calendar-season-unverified');
  return {status:'ready',kind:KIND,calendarOnly:true,clock:'Asia/Seoul',libraryVersion:'1.7.7',seasonStartLocal:window.start,seasonEndLocalExclusive:window.end,periods};
 }catch{return unavailable('calendar-calculation-unverified');}
}
function locate(packet,{localTime,precision}={}){
 const epoch=parse(localTime,precision);
 if(epoch===null)return unavailable('invalid-local-time');
 const result=build(packet);
 if(result.status!=='ready')return result;
 if(precision==='minute'){
  const boundaries=[...result.periods.map(p=>p.startLocal),result.seasonEndLocalExclusive];
  // Reject any minute containing an exact Jie boundary, even if
  // a given library revision puts that boundary at :00.
  if(boundaries.some(b=>b.slice(0,16)===localTime))return unavailable('minute-straddles-jie');
 }
 const period=result.periods.find(p=>parse(p.startLocal,'second')<=epoch&&epoch<parse(p.endLocalExclusive,'second'));
 return period?{status:'ready',kind:KIND,calendarOnly:true,period}:unavailable('outside-2027-season');
}
module.exports={build,locate};
