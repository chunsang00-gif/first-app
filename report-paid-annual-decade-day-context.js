'use strict';
// Conservative source-only proof for the existing annual relationship
// paragraph. Comparing two time layers is not a new paid topic, a
// precedence rule, a real relationship event, or customer value approval.
const eq=require('node:util').isDeepStrictEqual;
const REF='facts.targetYearBranchContext.annualContext.day';
const PERIOD='fortune.activeDecade';
function candidate(p){
 if(p?.status!=='ready'||p.calculationInput?.birthCountry!=='KR'||
    p.calculationInput.unknownBirthTime||!p.chart?.hour||p.chart.day?.[1]!=='午'||
    p.targetYear?.year!==2027||p.targetYear.pillar!=='丁未'||
    p.calculationPolicy?.solarTermClock!=='Asia/Seoul')return null;
 let q;try{q=require('./report-facts-node').build(p.calculationInput,2027);}catch{return null;}
 if(q.status!=='ready'||!['chart','targetYear','fortune','calculationPolicy'].every(k=>eq(q[k],p[k]))||
    !['targetYearBranchContext','natalBranchRelations','targetYearBranchRelations'].every(k=>eq(q.facts[k],p.facts?.[k])))return null;
 const {source,decades,activeDecade:d,status,activeDecadeStatus}=q.fortune;
 if(status!=='complete'||source?.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'||
    activeDecadeStatus!=='full-season-contained'||!d||!Array.isArray(decades))return null;
 const from=source.targetSeasonStartLocal,to=source.targetSeasonEndLocalExclusive;
 if(from!=='2027-02-04 10:46:18'||to!=='2028-02-04 16:31:13')return null;
 const eligible=decades.filter(row=>typeof row.startLocal==='string'&&typeof row.endLocalExclusive==='string'&&
  row.startLocal<row.endLocalExclusive&&row.startLocal<=from&&row.endLocalExclusive>=to);
 if(eligible.length!==1||!eq(eligible[0],d))return null;
 const a=q.facts.targetYearBranchContext.annualContext.day;
 if(a.hasCompetingClaims||!a.eligibleForLimitedDescription||a.otherRelationsTouchingDay.length||
    a.directPairs.length!==1||a.primaryEvidence.length!==1||!eq(a.primaryEvidence[0],a.directPairs[0])||
    a.directPairs[0].type!=='육합'||a.directPairs[0].between!=='day'||a.directPairs[0].branches!=='午未')return null;
 const dB=d.pillar[1];
 if(dB==='未'||Object.values(q.chart).some(v=>v&&v[1]===dB))return null;
 const rel=require('./report-branch-relations'),decade=rel.annual(q.chart,d.pillar);
 const n=q.facts.natalBranchRelations,y=q.facts.targetYearBranchRelations;
 if(n.groups.length||y.groups.length||decade.groups.length||
    n.pairs.some(x=>x.positions.includes('day'))||decade.pairs.length!==1)return null;
 const dp=decade.pairs[0];if(dp.between!=='day'||dp.type!=='충'||dp.branches!=='午子')return null;
 return Object.freeze({kind:'verified-annual-decade-day-comparison-v1',
  sourceRefs:[REF,PERIOD],targetYear:2027,dayBranch:q.chart.day[1],
  annualPillar:q.targetYear.pillar,annualDayPair:a.directPairs[0],decadePillar:d.pillar,
  decadeStartLocal:d.startLocal,decadeEndLocalExclusive:d.endLocalExclusive,decadeDayPair:dp,
  seasonStart:from,seasonEndExclusive:to,selectionPolicy:source.selectionPolicy,
  additionalPaidTopic:false,independentPaidValueApproved:false,priority:'unresolved',noEventPrediction:true});
}
module.exports={candidate};
