'use strict';
// Current source-bound reader editing, not a new source, topic, or paid
// authority. Native 35 raw rows stay exact. All edited text is guarded by
// the actual current decoder's exact old body/label/basis/source/typed data.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,M=require('./report-full35-normal-third-work-assembly-v1'),Q=require('./report-quality-node'),Reader=require('./report-reader-policy'),Spec=require('./work65-editorial-revision-v7.json');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function projection(s,cp){try{
 const v=Spec[cp.topicId];if(!v)return null;const {checkpointDigest,...rec}=cp;
 if(h(rec)!==checkpointDigest||h(cp.row)!==cp.rawDigest||!cp.actualCurrentRunOwnerVerified||!cp.meta.actualCurrentRunOwnerVerified||cp.row.label!==v.oldLabel||cp.row.text!==v.oldText||h(cp.row.basis)!==v.basisDigest||h(cp.meta.sourceEvidence)!==v.sourceEvidenceDigest||h(cp.meta.typedEvidence)!==v.typedEvidenceDigest||cp.meta.baseOnly!==v.baseOnly||v.additionalPaidValueApproved!==false||Reader.errors([v.newLabel,v.newText]).length)return null;
 const gs=s.graph.slots.find(r=>r.id===cp.topicId),ps=s.plan.slots.find(r=>r.id===cp.topicId);
 if(!gs||!ps||cp.meta.acceptedGraphSlotDigest!==h(gs)||cp.meta.acceptedPlanSlotBinding!==(ps.binding??null)||cp.meta.acceptedPlanSourceDigest!==(ps.source?h(ps.source):null))return null;
 const row={...cp.row,label:v.newLabel,text:v.newText};
 const receipt={kind:'normal-third-work-editorial-projection-v7',topicId:cp.topicId,reviewDigest:s.reviewDigest,sourceVersion:s.sourceVersion,packetBinding:h(s.packet),planBinding:s.planBinding,graphBinding:s.graphBinding,contextBinding:s.contextBinding,occurrenceBinding:s.occurrenceBinding,ownerCheckpointDigest:cp.checkpointDigest,ownerRawDigest:cp.rawDigest,ownerBasisDigest:h(cp.row.basis),ownerSourceEvidenceDigest:h(cp.meta.sourceEvidence),ownerTypedEvidenceDigest:h(cp.meta.typedEvidence),originalTextDigest:h(cp.row.text),readerTextDigest:h(row.text),readerRowDigest:h(row),revisionSpecDigest:h(v),baseOnly:cp.meta.baseOnly,additionalSourceRefs:[],additionalTopicCount:0,independentPaidValueApproved:false,developmentOnly:true};
 return {row,receipt:{...receipt,projectionReceiptDigest:h(receipt)}};
 }catch{return null}}
function compile(s,rows,verify){A(verify(rows),'EDITORIAL_V7_LIVE_LEDGER_REQUIRED');const base=M.compile(s,rows,verify),report=structuredClone(base.report),projections=[];
 for(const cp of rows){if(!Object.hasOwn(Spec,cp.topicId))continue;const p=projection(s,cp);A(p,'EDITORIAL_V7_EXACT_CURRENT_ROW_DRIFT '+cp.topicId);const [ch,t]=cp.topicId.split('.'),sec=report.sections.find(x=>x.id===ch),i=sec.bodyTopics.indexOf(t);A(sec.body[i]===cp.row.text&&sec.bodyLabels[i]===cp.row.label);sec.body[i]=p.row.text;sec.bodyLabels[i]=p.row.label;projections.push(p);}
 A.equal(projections.length,Object.keys(Spec).length);A.equal(new Set(report.sections.flatMap(s=>s.body)).size,35);report.meta.deliveryContract.editorialProjectionDigests=projections.map(p=>p.receipt.projectionReceiptDigest);
 return {kind:'normal-third-work-full35-editorial-development-v7',packetBinding:h(s.packet),rowBindings:base.rowBindings,synopsisOwnerDigests:base.synopsisOwnerDigests,editorialProjections:projections,report};
}
function decode(s,rows,verify,task,raw){A(eq(task,compile(s,rows,verify))&&eq(raw,task.report),'EDITORIAL_V7_CANONICAL_DRIFT');const report=structuredClone(raw),qa=Q.validate(report,s.packet),fact=Q.verifyEvidenceAgainstFacts(report,s.packet),edited=new Map(task.editorialProjections.map(p=>[p.receipt.topicId,p.row]));A.deepEqual(report.sections.flatMap(s=>s.body),rows.map(r=>edited.get(r.topicId)?.text??r.row.text));A.deepEqual(report.sections.flatMap(s=>s.bodyLabels),rows.map(r=>edited.get(r.topicId)?.label??r.row.label));return {report,qa,fact,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,synopsisOwnerDigests:task.synopsisOwnerDigests,editorialProjections:task.editorialProjections,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};}
module.exports=Object.freeze({compile,decode,projection});
