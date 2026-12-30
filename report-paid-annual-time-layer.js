'use strict';
// Source-owned proof and reader manuscript for the existing 2027 change
// topic. No additional paid topic or model-citable source expansion.
const eq=require('node:util').isDeepStrictEqual;
const facts=require('./report-facts-node');
const START='2027-02-04 10:46:18',END='2028-02-04 16:31:13';
const POLICY='kst-civil-sect1-full-ipchun-v1';
const REFS=Object.freeze(['annual.stem','facts.annualTenGods','fortune.activeDecade']);
function candidate(p){
 if(p?.status!=='ready'||p.calculationInput?.birthCountry!=='KR'||
    p.calculationInput.unknownBirthTime!==false||!p.chart?.hour||
    !['female','male'].includes(p.calculationInput.gender)||
    p.targetYear?.year!==2027||p.targetYear.pillar!=='丁未'||
    p.calculationPolicy?.solarTermClock!=='Asia/Seoul')return null;
 let q;
 try{q=facts.build(p.calculationInput,2027);}catch{return null;}
 if(q.status!=='ready'||!['calculationInput','person','chart','targetYear','calculationPolicy','fortune','facts'].every(k=>eq(q[k],p[k])))return null;
 const {source,decades,activeDecade:d,status,activeDecadeStatus}=q.fortune;
 if(status!=='complete'||source?.selectionPolicy!==POLICY||
    source.targetSeasonStartLocal!==START||source.targetSeasonEndLocalExclusive!==END||
    activeDecadeStatus!=='full-season-contained'||!d||!Array.isArray(decades))return null;
 const eligible=decades.filter(row=>typeof row.startLocal==='string'&&
    typeof row.endLocalExclusive==='string'&&row.startLocal<row.endLocalExclusive&&
    row.startLocal<=START&&row.endLocalExclusive>=END);
 if(eligible.length!==1||!eq(eligible[0],d))return null;
 const annual=q.facts.annualTenGods;
 if(annual?.stem!==q.targetYear.pillar[0]||annual.stemTenGod!=='편관')return null;
 const sameStem=d.pillar[0]===q.targetYear.pillar[0],sameBranch=d.pillar[1]===q.targetYear.pillar[1];
 // Neither partial match qualifies. This experiment deliberately covers
 // only the independently edited pressure/learning comparison, not all roles.
 if(sameStem!==sameBranch)return null;
 const same=sameStem&&sameBranch;
 if(d.stemTenGod!==(same?'편관':'정인'))return null;
 return Object.freeze({kind:'qa-verified-2027-time-layer-contrast-v1',chapter:'year_2027',topic:'change',
  sourceRefs:REFS,annualPillar:q.targetYear.pillar,annualGod:annual.stemTenGod,
  decadePillar:d.pillar,decadeGod:d.stemTenGod,seasonStart:START,seasonEndExclusive:END,
  decadeStartLocal:d.startLocal,decadeEndLocalExclusive:d.endLocalExclusive,
  selectionPolicy:POLICY,relationship:same?'same-pillar':'different-pillar',
  additionalPaidTopic:false,independentPaidValueApproved:false,noEventPrediction:true});
}
const date=s=>{const m=/^(\d{4})-(\d{2})-(\d{2}) /.exec(s);return `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일`;};
const dateTime=s=>{const [,h,m,sec]=/ (\d{2}):(\d{2}):(\d{2})$/.exec(s);return `${date(s)} ${Number(h)}시 ${Number(m)}분${Number(sec)?` ${Number(sec)}초`:''}`;};
function supplement(p){
 const proof=candidate(p);if(!proof)return null;
 const year=`사주에서 2027년은 ${date(proof.seasonStart)} 입춘부터 ${date(proof.seasonEndExclusive)} 입춘 직전까지를 말합니다.`;
 const long=`${dateTime(proof.decadeStartLocal)}부터 ${dateTime(proof.decadeEndLocalExclusive)} 직전까지 이어지는 긴 흐름`;
 const same=proof.relationship==='same-pillar';
 const label=same?'한 해와 긴 흐름에 겹치는 주제':'한 해의 주제와 긴 흐름의 차이';
 const text=same?
  `${year} ${long}과 그해의 흐름이 같은 두 글자로 이루어져 있습니다. 전통 사주에서는 두 기간 모두 뜻밖의 요구나 책임을 어떻게 감당하는지를 주제로 읽습니다. 같은 뜻이 두 기간에 겹친다고 해서 그 강도까지 알 수 있는 것은 아닙니다. 실제 어려움이나 새로운 책임이 생긴다고 확정할 수도 없습니다.`:
  `${year} ${long}에서는 배움과 도움을 주제로 읽지만, 2027년만 놓고 보면 뜻밖의 요구나 책임을 주제로 읽습니다. 전통 사주에서 두 기간에 표시된 글자와 뜻이 서로 다릅니다. 어느 때에 실제로 도움을 받거나 새로운 책임을 맡는다고 확정할 수는 없습니다.`;
 return Object.freeze({proof,label,text,reviewStatus:'independent-editorial-review-required'});
}
// This is a local server restoration policy, not a wider set of refs
// authorized in the provider's strict request schema.
function forTask(packet,task,source){
 if(task?.mode!=='use-primary'||!task.sourceOwnedAnnualIntegratedScope||
    task.annualWorkInYearRef||task.annualRepeatedDayDemandRef)return null;
 const reading=supplement(packet);
 if(!reading)return null;
 const proof=reading.proof,scope=task.sourceOwnedAnnualIntegratedScope;
 if(scope.annualGod!==proof.annualGod||scope.annualPillar!==proof.annualPillar||
    source['annual.stem']?.stem!==proof.annualPillar[0]||
    source['annual.stem']?.tenGod!==proof.annualGod||
    !eq(source['facts.annualTenGods'],packet.facts.annualTenGods)||
    !eq(source['fortune.activeDecade'],packet.fortune.activeDecade))
  throw Error('PAID_ANNUAL_TIME_LAYER_SOURCE_DRIFT');
 return reading;
}
module.exports={candidate,supplement,forTask};
