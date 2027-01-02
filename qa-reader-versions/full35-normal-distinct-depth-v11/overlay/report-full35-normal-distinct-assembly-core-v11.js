'use strict';
// Entire manuscript compiled only from live current rows. Supplementary
// projection is an explicitly separate source task, no owner or schema change.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,B=require('./report-fact-bindings'),Q=require('./report-quality-node'),M=require('./report-full35-normal-distinct-assembly-v5'),P=require('./qa-normal-distinct-core-addon-v2');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function compile(s,rows,verify){
 const base=M.compile(s.packet,rows,verify),cp=rows.find(r=>r.topicId===P.id);
 A(verify(rows),'DISTINCT_CORE_LIVE_LEDGER_REQUIRED');
 const task=P.compile(s,cp);A(task,'DISTINCT_CORE_SUPPLEMENT_GRAPH_REQUIRED');
 const projected=P.decode(s,cp,task,structuredClone(task.row));A(projected,'DISTINCT_CORE_SUPPLEMENT_DECODE_REQUIRED');
 const report=structuredClone(base.report),sec=report.sections.find(x=>x.id==='saju_core'),i=sec.bodyTopics.indexOf('strength');A(i>=0);
 const r=projected.row,atoms=B.build(s.packet);const refs=r.basis.refs.map(id=>{const a=atoms.find(x=>x.id===id);A(a||id.startsWith('facts.'));return a?.position?id+' ('+a.position+' '+a.stem+' '+a.tenGod+')':id}).join('; ');
 sec.bodyLabels[i]=r.label;sec.body[i]=r.text;sec.evidence[i]='strength: '+refs+' / 해석: '+r.basis.interpretation+' / 조건: '+r.basis.condition+' / 한계: '+r.basis.limit;
 const receipt={kind:'normal-distinct-core-live-projection-receipt-v11',sourceVersion:s.sourceVersion,reviewDigest:s.reviewDigest,packetBinding:h(s.packet),contextBinding:s.contextBinding,occurrenceBinding:s.occurrenceBinding,planBinding:s.planBinding,graphBinding:s.graphBinding,ownerCheckpointDigest:cp.checkpointDigest,ownerTaskDigest:cp.taskDigest,ownerSchemaDigest:cp.schemaDigest,ownerRawDigest:cp.rawDigest,ownerBasisDigest:h(cp.row.basis),projectionTaskDigest:h(task),projectionRowDigest:h(r),sourceReceipt:projected.receipt,baseOnly:true,additionalTopicCount:0,developmentOnly:true,independentPaidValueApproved:false};
 const readerProjection={row:r,receipt:{...receipt,projectionReceiptDigest:h(receipt)}};
 report.meta.deliveryContract.readerProjectionDigests=[readerProjection.receipt.projectionReceiptDigest];
 return {kind:'normal-distinct-full35-development-assembly-core-v11',packetBinding:h(s.packet),rowBindings:base.rowBindings,readerProjection,report};
}
function decode(s,rows,verify,task,raw){
 A(eq(task,compile(s,rows,verify))&&eq(raw,task.report),'NORMAL_REPORT_WITH_CORE_PROJECTION_CANONICAL_DRIFT');
 const report=structuredClone(raw),qa=Q.validate(report,s.packet),fact=Q.verifyEvidenceAgainstFacts(report,s.packet);
 A(eq(report.sections.flatMap(x=>x.body),rows.map(r=>r.topicId===P.id?task.readerProjection.row.text:r.row.text)),'NORMAL_REPORT_CORE_PROJECTED_BODY_DRIFT');
 return {report,qa,fact,readerProjection:task.readerProjection,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};
}
module.exports=Object.freeze({compile,decode});
