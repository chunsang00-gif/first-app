'use strict';
// Presentation-only verification. This is not offer, payment or calculation
// integrity authorization. Archived generic headers retain their prior path.
(function(root){
 const copy=typeof module==='object'&&module.exports?require('./report-native-mbti-reader-copy'):root.REPORT_NATIVE_MBTI_READER_COPY;
 const ID='mbti_contradiction', stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
 const roles=Object.freeze(['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인']);
 const order=Object.freeze(['agreement','information','judgment','energy','planning']);
 const exactArray=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((x,i)=>Object.hasOwn(a,i)&&a[i]===x);
 function chartRole(day,month){
  if(typeof day!=='string'||day.length!==1||typeof month!=='string'||month.length!==1)return null;
  const d=stems.indexOf(day),m=stems.indexOf(month);
  if(d<0||m<0)return null;
  return roles[((Math.floor(m/2)-Math.floor(d/2)+5)%5)*2+(d%2!==m%2?1:0)];
 }
 function pillar(v){return typeof v==='string'&&v.length===2&&stems.includes(v[0])&&branches.includes(v[1])&&stems.indexOf(v[0])%2===branches.indexOf(v[1])%2;}
 function verified(section,report){
  try{
   const type=report?.meta?.mbti,chart=report?.meta?.chart;
   if(typeof type!=='string'||!/^[EI][SN][TF][JP]$/.test(type)||report?.meta?.targetYear!==2027||section?.id!==ID||
      !chart||typeof chart!=='object'||Array.isArray(chart)||!['year','month','day'].every(k=>Object.hasOwn(chart,k)&&pillar(chart[k]))||
      Reflect.ownKeys(chart).some(k=>!['year','month','day','hour'].includes(k))||
      Object.hasOwn(chart,'hour')&&!pillar(chart.hour))return false;
   const monthStem=chart.month[0],role=chartRole(chart.day[0],monthStem);
   const header=copy?.headerFor(type,role),fixed=copy?.comparisonFor(type,role);
   if(!header||!fixed||section.title!==header.title||section.keyJudgment!==header.keyJudgment)return false;
   const topics=section.bodyTopics,keys=['bodyTopics','bodyLabels','body','evidence'];
   if(!Array.isArray(topics)||topics[0]!=='agreement'||!keys.every(k=>Array.isArray(section[k])&&section[k].length===topics.length&&
      new Set(section[k]).size===topics.length&&Array.from(section[k]).every(v=>typeof v==='string'&&v.trim()))||
      !topics.every((t,i)=>order.includes(t)&&(i===0||order.indexOf(t)>order.indexOf(topics[i-1])))||
      !section.evidence.every((v,i)=>v.startsWith(topics[i]+': ')))return false;
   const expected='agreement: person.mbti; natal.month.stem (월간 '+monthStem+' '+role+') / 해석: '+fixed.interpretation+' / 조건: '+fixed.condition+' / 한계: '+fixed.limit;
   if(section.bodyLabels[0]!==fixed.label||section.body[0]!==fixed.text||section.evidence[0]!==expected)return false;
   const delivery=report.meta.deliveryContract,chapters=delivery?.chapters;
   if(!Array.isArray(report.sections)||report.sections.filter(x=>x.id===ID).length!==1||report.sections.find(x=>x.id===ID)!==section||
      !Array.isArray(chapters)||chapters.filter(x=>x.id===ID).length!==1)return false;
   const ch=chapters.find(x=>x.id===ID),disc=delivery?.valueDisclosure;
   return delivery.kind==='verified-adaptive-delivery-v1'&&delivery.saleApproved===false&&ch.anchorTopic==='agreement'&&
      exactArray(ch.allowedTopicIds,order)&&exactArray(ch.deliveredTopicIds,topics)&&disc?.independentPaidValueApproved===false&&
      exactArray(disc.frameworkComparisonTopicIds,[ID+'.agreement'])&&disc.topicCount===delivery.actualTopicCount&&
      report.sections.every(x=>Array.isArray(x?.bodyTopics))&&delivery.actualTopicCount===report.sections.reduce((a,x)=>a+x.bodyTopics.length,0);
  }catch{return false;}
 }
 const api=Object.freeze({verified,chartRole});
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.REPORT_NATIVE_MBTI_HEADER_VIEW=api;
})(typeof window==='object'?window:globalThis);
