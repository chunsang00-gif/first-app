'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,Q=require('./report-quality-node'),Base=require('./report-full35-normal-assembly-v15-workstyle'),P=require('./qa-normal-anchor-live-annual-projection-v16'),Derived=require('./report-normal-annual-temporal-derived-facts-v16');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function compile(s,rows,verify,verifyWorkstyleProjection){
 A(verify(rows),'ANCHOR_ANNUAL_CURRENT_LEDGER');
 const base=Base.compile(s.packet,rows,verify,verifyWorkstyleProjection),task=P.compile(s,rows,verify);A(task,'ANCHOR_ANNUAL_SOURCE_COMPILE_HOLD');
 const p=P.decode(s,rows,verify,task,structuredClone(task.row));A(p,'ANCHOR_ANNUAL_SOURCE_DECODE_HOLD');
 const report=structuredClone(base.report),sec=report.sections.find(x=>x.id==='year_2027'),i=sec.bodyTopics.indexOf('change');A(i>=0);
 sec.body[i]=p.row.text;sec.bodyLabels[i]=p.row.label;sec.evidence[i]=P.evidence(p.row);
 report.meta.deliveryContract.readerProjectionDigests=[p.receipt.projectionReceiptDigest];
 return {kind:'normal-full35-development-assembly-v16-annual',packetBinding:h(s.packet),rowBindings:base.rowBindings,readerProjections:[p],report};
}
function decode(s,rows,verify,verifyWorkstyleProjection,task,raw){A(eq(task,compile(s,rows,verify,verifyWorkstyleProjection))&&eq(raw,task.report),'ANCHOR_ANNUAL_CANONICAL_DRIFT');
 const report=structuredClone(raw),qa=Q.validate(report,s.packet),oldFact=Q.verifyEvidenceAgainstFacts(report,s.packet),derivedFact=Derived.verify(s,rows,verify,task.readerProjections[0],report),fact={errors:[...oldFact.errors,...derivedFact.errors],warnings:[...oldFact.warnings,...derivedFact.warnings]};
 A.equal(derivedFact.verifiedDerivedSourceCount,1,'ANCHOR_ANNUAL_DERIVED_FACT_HOLD');
 A(eq(report.sections.flatMap(x=>x.body),rows.map(r=>r.topicId===P.id?task.readerProjections[0].row.text:r.row.text)),'ANCHOR_ANNUAL_BODY_DRIFT');
 return {report,qa,fact,derivedFact,readerProjections:task.readerProjections,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};
}
module.exports=Object.freeze({compile,decode});
