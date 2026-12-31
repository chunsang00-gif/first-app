'use strict';
// Versioned, source-owned QA method. No archive, real provider, commercial
// approval or empirical MBTI/Saju relationship asserted.
const eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),I=require('./report-calculation-integrity'),
 C=require('./report-reader-reflection-context'),B=require('./report-fact-bindings'),S=require('./report-seasonal-evidence');
const REFS=Object.freeze(['natal.month.hidden.戊','natal.month.stem','person.mbti']),VERSION='mbti-training-reflection-v1-dev';
function evidence(packet){
 if(!packet?.calculationInput||!I.verify(packet).pass)return null;
 const ctx=C.fromInput(packet.calculationInput);
 if(!ctx?.mbtiTraining||!eq(ctx,packet.person.readerReflection)||!eq(ctx,{kind:ctx.kind,mbtiTraining:ctx.mbtiTraining}))return null;
 const fresh=F.build(packet.calculationInput,2027);
 if(!eq(packet,fresh))return null;
 const ledger=Object.fromEntries(B.build(fresh).map(x=>[x.id,x])),a=ledger[REFS[0]],b=ledger[REFS[1]],type=packet.person.mbti;
 if(a?.stem!=='戊'||a.tenGod!=='정관'||b?.stem!=='辛'||b.tenGod!=='편인'||a.observedBehavior!==false||b.observedBehavior!==false||
  S.ELEMENTS[a.stem]!=='earth'||S.ELEMENTS[b.stem]!=='metal'||!S.HIDDEN[packet.chart.month[1]]?.includes('戊')||
  packet.chart.month[0]!=='辛'||packet.calculationInput.mbti!==type||!/^[EI][SN][TF][JP]$/.test(type))return null;
 // Conservative public ownership: never admit the same hidden source if it
 // owns free main-month meaning or an exact public year/hour exposure.
 if(packet.facts.structuralEvidence.monthCommand.mainHiddenStem==='戊')return null;
 const exposure=packet.facts.stemConnections.exposure.find(x=>x.hiddenId===REFS[0]&&x.position==='month'&&x.hiddenStem==='戊');
 if(!exposure||exposure.exactVisibleMatches?.some(x=>['year','hour'].includes(x.position)))return null;
 const {readerReflection,...unmarked}=fresh.calculationInput,publicPacket=F.build(unmarked,2027);
 if(!eq(publicPacket.chart,fresh.chart)||!eq(publicPacket.facts,fresh.facts)||!eq(publicPacket.targetYear,fresh.targetYear))return null;
 const publicRows=require('./report-product-coverage').alreadyPublicDomainReadings(publicPacket,{includeSourceRefs:true});
 if(publicRows.some(x=>x.sourceRefs.includes(REFS[0])))return null;
 return Object.freeze({version:VERSION,context:ctx.mbtiTraining,type,sourceRefs:REFS.slice(),
  sourceRoles:[a,b],publicRows:publicRows.map(x=>({id:x.id,sourceRefs:x.sourceRefs.slice()})),
  direction:'earth-supports-metal-traditional-only',observedBehavior:false,causalAttribution:false,independentPaidValueApproved:false,saleApproved:false});
}
function row(proof){return proof?.version===VERSION?require('./report-mbti-reflection-receipt-proof').row(proof.type,proof.context):null;}
module.exports={VERSION,REFS,evidence,row};
