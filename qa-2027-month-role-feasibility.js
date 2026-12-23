'use strict';
// QA only. A seasonal stem is a computed traditional-symbol reference,
// NOT an event, action recommendation, new report item, or paid value.
const {LunarUtil}=require('lunar-javascript');
const calendar=require('./qa-kst-2027-month-calendar');
const integrity=require('./report-calculation-integrity');
const bindings=require('./report-fact-bindings');
const annual=require('./report-paid-annual-reading');
const names={'比肩':'비견','劫财':'겁재','食神':'식신','伤官':'상관','偏财':'편재','正财':'정재','七杀':'편관','正官':'정관','偏印':'편인','正印':'정인'};
const stems='甲乙丙丁戊己庚辛壬癸';
const families={money:{wealth:['편재','정재'],output:['식신','상관']},career:{authority:['편관','정관'],learning:['편인','정인']}};
const eq=require('node:util').isDeepStrictEqual;
const limitations={qaOnly:true,additionalPaidTopic:false,independentPaidValueApproved:false,noEventPrediction:true,noActionRecommendation:true,modelCalls:0};
function role(day,other){
 const i=stems.indexOf(day),j=stems.indexOf(other);
 if(i<0||j<0)throw Error('INVALID_ROLE_STEM');
 const relation=(Math.floor(j/2)-Math.floor(i/2)+5)%5,samePolarity=i%2===j%2;
 const independent=[['비견','겁재'],['식신','상관'],['편재','정재'],['편관','정관'],['편인','정인']][relation][samePolarity?0:1];
 if(independent!==names[LunarUtil.SHI_SHEN[day+other]])throw Error('MONTH_ROLE_TABLE_DIVERGED');
 return independent;
}
function family(domain,value){
 return Object.keys(families[domain]).find(k=>families[domain][k].includes(value))||null;
}
function stableDecade(p,periods){
 const f=p.fortune,d=f?.activeDecade,s=f?.source;
 const start=periods[0].startLocal,end=periods.at(-1).endLocalExclusive;
 if(f?.status!=='complete'||f.activeDecadeStatus!=='full-season-contained'||!d||s?.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'||
    s.targetSeasonStartLocal!==start||s.targetSeasonEndLocalExclusive!==end)return null;
 const eligible=(f.decades||[]).filter(x=>typeof x.startLocal==='string'&&typeof x.endLocalExclusive==='string'&&x.startLocal<=start&&x.endLocalExclusive>=end&&
  x.startLocal.slice(0,16)!==start.slice(0,16)&&x.endLocalExclusive.slice(0,16)!==end.slice(0,16));
 return eligible.length===1&&eq(eligible[0],d)&&role(p.chart.day[0],d.pillar[0])===d.stemTenGod?d:null;
}
function inspect(packet){
 const blocked=reason=>({status:'unavailable',reason,...limitations});
 let c;
 try{
  if(!integrity.verify(packet).pass)return blocked('calculation-integrity');
  c=calendar.build(packet);
  if(c.status!=='ready')return blocked(c.reason||'unverified-calendar');
  // Integrity rederives the facts from the original birth input. Verify the
  // complete decade as well, since a forged decade cannot justify coverage.
  const q=require('./report-facts-node').build(packet.calculationInput,2027);
  if(!['chart','fortune','calculationPolicy','targetYear'].every(k=>eq(q[k],packet[k])))return blocked('rederived-packet-diverged');
 }catch{return blocked('calculation-unverified');}
 const day=packet.chart.day[0],rows=bindings.build(packet),periods=c.periods;
 const monthlyRoles=periods.map(p=>{
  const stem=p.pillar[0],tenGod=role(day,stem);
  const existingSourceIds=rows.filter(r=>r.stem===stem&&(r.tenGod===tenGod||r.id==='natal.day.stem')).map(r=>r.id);
  return {...p,stem,tenGod,existingSourceIds,novelRelativeToNatalAnnual:existingSourceIds.length===0};
 });
 const adjacentComparisons=[];
 for(let i=1;i<monthlyRoles.length;i++){
  const prev=monthlyRoles[i-1],cur=monthlyRoles[i];
  for(const domain of Object.keys(families)){
   const f=family(domain,prev.tenGod);
   if(f&&f===family(domain,cur.tenGod)&&prev.tenGod!==cur.tenGod)
    adjacentComparisons.push({fromIndex:prev.index,toIndex:cur.index,domain,family:f,fromRole:prev.tenGod,toRole:cur.tenGod,novel:prev.novelRelativeToNatalAnnual||cur.novelRelativeToNatalAnnual});
  }
 }
 const d=stableDecade(packet,periods);
 const domains={};
 for(const domain of Object.keys(families)){
  const proof=domain==='money'?annual.verifiedMoneyReading(packet):annual.verifiedCareerReading(packet);
  const annualRole=proof?.annualSource.tenGod||null,decadeRole=d?.stemTenGod||null;
  const novelSameDomainMonthIndices=monthlyRoles.filter(x=>x.novelRelativeToNatalAnnual&&family(domain,x.tenGod)).map(x=>x.index);
  const novelBeyondDecadeMonthIndices=monthlyRoles.filter(x=>x.novelRelativeToNatalAnnual&&family(domain,x.tenGod)&&x.tenGod!==decadeRole).map(x=>x.index);
  const sameFamilyOppositeDecade=Boolean(annualRole&&decadeRole&&annualRole!==decadeRole&&family(domain,annualRole)===family(domain,decadeRole));
  // To evaluate the historical annual-action requirement, the comparison
  // must have an existing annual reader plus full-season, same-family
  // opposite decade subtype. Even a positive is only further QA material.
  domains[domain]={annualEligible:Boolean(proof),annualRole,stableFullSeasonDecade:Boolean(d),decadeRole,sameFamilyOppositeDecade,novelSameDomainMonthIndices,novelBeyondDecadeMonthIndices,
   strictFeasible:Boolean(proof&&d&&sameFamilyOppositeDecade&&novelBeyondDecadeMonthIndices.length)};
 }
 return {status:'ready',monthlyRoles,adjacentComparisons,domains,...limitations};
}
module.exports={inspect,role};
