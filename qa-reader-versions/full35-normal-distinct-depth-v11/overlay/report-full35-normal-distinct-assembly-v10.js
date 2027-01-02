'use strict';
// Whole current-run manuscript, with one independently compiled/decoded source
// projection; original 35 checkpoints remain exact native or typed owners.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,B=require('./report-fact-bindings'),Q=require('./report-quality-node'),M=require('./report-full35-normal-distinct-assembly-v5'),P=require('./qa-normal-distinct-live-earning-projection-v10');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function compile(s,rows,verify){
 const base=M.compile(s.packet,rows,verify);
 const task=P.compile(s,rows,verify);A(task,'DISTINCT_EARNING_PROJECTION_CURRENT_CANON_REQUIRED');
 const projected=P.decode(s,rows,verify,task,structuredClone(task.sourceTask.row));A(projected,'DISTINCT_EARNING_PROJECTION_STRICT_DECODE_REQUIRED');
 const report=structuredClone(base.report),sec=report.sections.find(x=>x.id==='money'),i=sec.bodyTopics.indexOf('earning');A(i>=0);
 const r=projected.row,atoms=B.build(s.packet);const refs=r.basis.refs.map(id=>{const a=atoms.find(x=>x.id===id);A(a);return a.position?id+' ('+a.position+' '+a.stem+' '+a.tenGod+')':id}).join('; ');
 sec.bodyLabels[i]=r.label;sec.body[i]=r.text;sec.evidence[i]='earning: '+refs+' / 해석: '+r.basis.interpretation+' / 조건: '+r.basis.condition+' / 한계: '+r.basis.limit;
 report.meta.deliveryContract.readerProjectionDigests=[projected.receipt.projectionReceiptDigest];
 return {kind:'normal-distinct-full35-development-assembly-v10',packetBinding:h(s.packet),rowBindings:base.rowBindings,readerProjection:projected,report};
}
function decode(s,rows,verify,task,raw){
 A(eq(task,compile(s,rows,verify))&&eq(raw,task.report),'NORMAL_REPORT_WITH_PROJECTION_CANONICAL_DRIFT');
 const report=structuredClone(raw),qa=Q.validate(report,s.packet),fact=Q.verifyEvidenceAgainstFacts(report,s.packet);
 A(eq(report.sections.flatMap(x=>x.body),rows.map(r=>r.topicId==='money.earning'?task.readerProjection.row.text:r.row.text)),'NORMAL_REPORT_PROJECTED_BODY_DRIFT');
 return {report,qa,fact,readerProjection:task.readerProjection,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};
}
module.exports=Object.freeze({compile,decode});
