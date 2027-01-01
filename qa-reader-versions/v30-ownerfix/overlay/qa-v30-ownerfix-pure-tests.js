'use strict';const A=require('assert/strict'),H=require('./qa-money95-composite-run'),F=require('./report-facts-node'),TW=require('./qa-career-teamwork-dependency-local'),GR=require('./qa-career-growth-assessment-local'),Author=require('./qa-money-overlap-risk-normal-author'),{ctx}=require('../v30-original-regression/run-v30-all-five35'),a=require('../v30-original-regression/actual-v30-all-five35.json'),p=F.build(Author.INPUT,2027);
// Use exact pure projected source rows from current composite. Only ordinary data is passed, no live run/coverage object.
const source=a.result.report.sections,cleanForTw=structuredClone(source).map(s=>s.id==='relationship'?require('./qa-relationship-coordination-local').stripCoordination(s):s);
const pureTw=TW.verifyDelivered(p,cleanForTw,ctx.careerTeamworkDependency);
A(pureTw,'expected pure teamwork source verification');A.equal(pureTw.actualSameRunOwnershipVerified,false,'PURE TEAMWORK MUST NOT CLAIM LIVE OWNER');
const cleanForGr=cleanForTw.map(s=>s.id==='career'?TW.stripTeamwork(s):s),pureGr=GR.verifyDelivered(p,cleanForGr,ctx.careerGrowthAssessment);
A(pureGr,'expected pure growth source verification');A.equal(pureGr.actualSameRunOwnershipVerified,false,'PURE GROWTH MUST NOT CLAIM LIVE OWNER');
const coverage=structuredClone(a.result.coverage);A.equal(H.twTypedCoverageProof(coverage,p,a.result.report),null);A.equal(H.grTypedCoverageProof(coverage,p,a.result.report),null);
console.log(JSON.stringify({status:'PASS',pureTeamworkFalse:true,pureGrowthFalse:true,copiedLiveCoverageDenied:true}));
