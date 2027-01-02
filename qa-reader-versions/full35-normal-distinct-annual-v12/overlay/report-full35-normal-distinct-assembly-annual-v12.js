'use strict';
// V11 projections remain exact. Annual temporal evidence is separately compiled
// and strict decoded from current source; original native owner row untouched.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,Q=require('./report-quality-node'),Base=require('./report-full35-normal-distinct-assembly-depth-v11'),P=require('./qa-normal-distinct-live-annual-projection-v12'),Derived=require('./report-normal-annual-temporal-derived-facts-v12');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const targets=['saju_core.strength','money.earning',P.id];
function compile(s,rows,verify){
 A(verify(rows),'ANNUAL_COMBINED_CURRENT_LEDGER');
 const base=Base.compile(s,rows,verify),task=P.compile(s,rows,verify);A(task,'ANNUAL_TEMPORAL_CURRENT_SOURCE_COMPILE_HOLD');
 const p=P.decode(s,rows,verify,task,structuredClone(task.row));A(p,'ANNUAL_TEMPORAL_CURRENT_SOURCE_DECODE_HOLD');
 const report=structuredClone(base.report),sec=report.sections.find(x=>x.id==='year_2027'),i=sec.bodyTopics.indexOf('change');A(i>=0);sec.body[i]=p.row.text;sec.bodyLabels[i]=p.row.label;sec.evidence[i]=P.evidence(p.row);
 report.meta.deliveryContract.readerProjectionDigests.push(p.receipt.projectionReceiptDigest);
 return {kind:'normal-distinct-full35-development-assembly-annual-v12',packetBinding:h(s.packet),rowBindings:base.rowBindings,readerProjections:[...base.readerProjections,p],report};
}
function decode(s,rows,verify,task,raw){A(eq(task,compile(s,rows,verify))&&eq(raw,task.report),'ANNUAL_COMBINED_CANONICAL_DRIFT');
 const report=structuredClone(raw),qa=Q.validate(report,s.packet),oldFact=Q.verifyEvidenceAgainstFacts(report,s.packet),derivedFact=Derived.verify(s,rows,verify,task.readerProjections[2],report);
 const fact={errors:[...oldFact.errors,...derivedFact.errors],warnings:[...oldFact.warnings,...derivedFact.warnings]};
 A.equal(derivedFact.verifiedDerivedSourceCount,1,'ANNUAL_COMBINED_DERIVED_FACT_HOLD');
 const projected=new Map(targets.map((id,i)=>[id,task.readerProjections[i].row.text]));A(eq(report.sections.flatMap(x=>x.body),rows.map(r=>projected.get(r.topicId)??r.row.text)),'ANNUAL_COMBINED_BODY_DRIFT');
 return {report,qa,fact,derivedFact,readerProjections:task.readerProjections,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};
}
module.exports=Object.freeze({compile,decode});
