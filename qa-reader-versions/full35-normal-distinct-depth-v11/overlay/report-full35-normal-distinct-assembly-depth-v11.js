'use strict';
// Combine two independently guarded source supplements with the live native
// rows. No source-owner refs, original native graph, or receipt authority change.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,Q=require('./report-quality-node'),M=require('./report-full35-normal-distinct-assembly-v5'),E=require('./report-full35-normal-distinct-assembly-v10'),S=require('./report-full35-normal-distinct-assembly-core-v11');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const targets=['saju_core.strength','money.earning'];
function compile(s,rows,verify){
 A(verify(rows),'DEPTH_COMBINED_LIVE_LEDGER');
 const base=M.compile(s.packet,rows,verify),core=S.compile(s,rows,verify),earning=E.compile(s,rows,verify);
 A(eq(base.rowBindings,core.rowBindings)&&eq(base.rowBindings,earning.rowBindings),'DEPTH_COMBINED_LEDGER_MISMATCH');
 const report=structuredClone(base.report),projections=[core.readerProjection,earning.readerProjection];
 for(const [idx,p] of projections.entries()){
  const topic=targets[idx],[chapter,t]=topic.split('.'),src=(idx===0?core:earning).report.sections.find(x=>x.id===chapter),dst=report.sections.find(x=>x.id===chapter),i=dst.bodyTopics.indexOf(t);
  A(i>=0&&p.row.text===src.body[i]&&p.row.label===src.bodyLabels[i]&&p.receipt.baseOnly===true&&p.receipt.developmentOnly===true&&p.receipt.projectionReceiptDigest,'DEPTH_COMBINED_SOURCE_PROJECTION');
  dst.body[i]=src.body[i];dst.bodyLabels[i]=src.bodyLabels[i];dst.evidence[i]=src.evidence[i];
 }
 report.meta.deliveryContract.readerProjectionDigests=projections.map(p=>p.receipt.projectionReceiptDigest);
 return {kind:'normal-distinct-full35-development-assembly-depth-v11',packetBinding:h(s.packet),rowBindings:base.rowBindings,readerProjections:projections,report};
}
function decode(s,rows,verify,task,raw){
 A(eq(task,compile(s,rows,verify))&&eq(raw,task.report),'DEPTH_COMBINED_CANONICAL_DRIFT');
 const report=structuredClone(raw),qa=Q.validate(report,s.packet),fact=Q.verifyEvidenceAgainstFacts(report,s.packet);
 const projected=new Map(targets.map((id,i)=>[id,task.readerProjections[i].row.text]));
 A(eq(report.sections.flatMap(x=>x.body),rows.map(r=>projected.get(r.topicId)??r.row.text)),'DEPTH_COMBINED_BODY_DRIFT');
 return {report,qa,fact,readerProjections:task.readerProjections,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};
}
module.exports=Object.freeze({compile,decode});
