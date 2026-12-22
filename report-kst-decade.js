'use strict';
// Offline deterministic sect-1 civil-clock adapter for the pinned
// lunar-javascript 1.7.7 algorithm. This is a calculation convention,
// not proof of predictions. Caller must verify supported clock/precision.
const {Solar,LunarUtil}=require('lunar-javascript');
const POLICY='kst-civil-sect1-full-ipchun-v1';
const local=s=>s.toYmdHms();
function bin(s){return s.getHour()===23?11:LunarUtil.getTimeZhiIndex(local(s).slice(11,16));}
function season(year,offset){
 if(!Number.isInteger(year)||year<1900||year>2099)throw Error('INVALID_TARGET_SEASON');
 function ipchun(y){
  const next=Solar.fromYmdHms(y,1,25,12,0,0).getLunar().getNextJie();
  if(next.getName()!=='立春'||next.getSolar().getYear()!==y)throw Error('UNVERIFIED_IPCHUN');
  return local(next.getSolar().nextHour(offset));
 }
 return {start:ipchun(year),end:ipchun(year+1)};
}
function select(rows,window){
 const candidates=rows.filter(r=>r.startLocal<=window.start&&r.endLocalExclusive>=window.end&&
  // Birth seconds are absent: conservatively reject matching boundary
  // minutes even where the nominal half-open seconds might fit.
  r.startLocal.slice(0,16)!==window.start.slice(0,16)&&
  r.endLocalExclusive.slice(0,16)!==window.end.slice(0,16));
 return {seasonStartLocal:window.start,seasonEndLocalExclusive:window.end,
  status:candidates.length===1?'full-season-contained':'unavailable_season_transition_or_no_single_period',
  active:candidates.length===1?candidates[0]:null};
}
function compute(solar,gender,offset,targetYear=2027){
 if(!['male','female'].includes(gender)||![0,1].includes(offset))throw Error('INVALID_CIVIL_DECADE_INPUT');
 const lunar=solar.nextHour(-offset).getLunar();
 const forward=(lunar.getYearGanIndexExact()%2===0)===(gender==='male');
 const prev=lunar.getPrevJie().getSolar().nextHour(offset),next=lunar.getNextJie().getSolar().nextHour(offset);
 if(!(local(prev)<=local(solar)&&local(solar)<local(next)))throw Error('UNVERIFIED_CIVIL_JIE_RANGE');
 const [from,to]=forward?[solar,next]:[prev,solar];
 let hourDiff=bin(to)-bin(from),dayDiff=to.subtract(from);
 if(hourDiff<0){hourDiff+=12;dayDiff--;}
 const monthDiff=Math.floor(hourDiff*10/30),months=dayDiff*4+monthDiff;
 const year=Math.floor(months/12),month=months-year*12,day=hourDiff*10-monthDiff*30,hour=0;
 if([year,month,day,hour].some(n=>!Number.isInteger(n)||n<0))throw Error('UNVERIFIED_CIVIL_DURATION');
 const start={year,month,day,hour};
 // Apply the duration in the ORIGINAL civil clock, not shifted date.
 const beginning=solar.nextYear(year).nextMonth(month).next(day).nextHour(hour);
 const monthIndex=LunarUtil.getJiaZiIndex(lunar.getMonthInGanZhiExact());
 if(monthIndex<0)throw Error('UNVERIFIED_CIVIL_MONTH_PILLAR');
 const rows=Array.from({length:11},(_,i)=>{
  const index=i+1,startDate=beginning.nextYear(10*i),endDate=beginning.nextYear(10*index);
  const startYear=startDate.getYear(),startAge=startYear-solar.getYear()+1;
  return {index,pillar:LunarUtil.JIA_ZI[(monthIndex+(forward?index:-index)+60)%60],
   startAge,endAge:startAge+9,startYear,endYear:startYear+9,
   startLocal:local(startDate),endLocalExclusive:local(endDate)};
 });
 return {policy:POLICY,forward,start,startLocal:local(beginning),rows,selection:select(rows,season(targetYear,offset))};
}
module.exports={POLICY,compute,season,select};
