'use strict';
// Development-only separately decoded reader projection. Never mutates the old
// source-native checkpoint, its refs, or downstream owner obligations.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),Intake=require('./qa-normal-distinct-intake-v3'),Planner=require('./qa-normal-distinct-plan-graph-v5'),X=require('./qa-normal-distinct-earning-addon-v1'),Family=require('./qa-normal-backup83-current-family');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),id='money.earning',canonicalState=new WeakMap();
function compile(s,rows,verify){
 try{
 if(typeof verify!=='function'||!verify(rows)||rows.length!==35||!Family.valid(s.packet)||!eq(s.packet,F.build(s.input,2027)))return null;
 if(h(s.context)!==s.contextBinding||h(s.plan)!==s.planBinding||h(s.graph)!==s.graphBinding)return null;
 const rebuildKey=h({input:s.input,packet:s.packet,derivedContexts:s.derivedContexts,contextBinding:s.contextBinding,planBinding:s.planBinding,graphBinding:s.graphBinding,occurrenceBinding:s.occurrenceBinding});
 if(canonicalState.get(s)!==rebuildKey){const intake=Intake.build(s.input,{kind:'qa-occurrence-intake-v12-all-six',groups:s.context.groups,sharedCareer:null});
 if(!intake.derivedContexts||!eq(intake.derivedContexts,s.derivedContexts)||h(intake.occurrenceBindings)!==s.occurrenceBinding||!Planner.verifyPlan(s.input,s.derivedContexts,s.plan)||!Planner.verifyGraph(s.input,s.derivedContexts,s.plan,s.graph))return null;canonicalState.set(s,rebuildKey);}
 const cp=rows.find(r=>r.topicId===id),gs=s.graph.slots.find(x=>x.id===id),ps=s.plan.slots.find(x=>x.id===id);
 if(!cp||!gs||!ps||cp.actualCurrentRunOwnerVerified!==true||cp.meta.actualCurrentRunOwnerVerified!==true||cp.meta.adapter!=='native-current-source-owned-row-v2'||cp.meta.baseOnly!==true||cp.meta.acceptedGraphSlotDigest!==h(gs)||cp.meta.acceptedPlanSourceDigest!==(ps.source?h(ps.source):null)||cp.meta.acceptedPlanSlotBinding!==(ps.binding??null)||cp.meta.typedEvidence.length||cp.row.basis.typedRefs.length||cp.rawDigest!==h(cp.row))return null;
 const {checkpointDigest,...other}=cp;if(checkpointDigest!==h(other))return null;
 const {typedRefs,...basis}=cp.row.basis,raw={label:cp.row.label,text:cp.row.text,basis};
 const native=X.canonical(s.packet,gs),sourceTask=X.compile(s.packet,gs,raw);
 if(!native||!sourceTask||!eq(native.raw,raw)||cp.meta.currentNativeTaskDigest!==native.taskDigest||cp.meta.nativeSchemaDigest!==native.schemaDigest||!eq(cp.meta.sourceEvidence,gs.ordinary.sourceEvidence.filter(x=>raw.basis.refs.includes(x.ref)))||cp.meta.nativeOwnerDigest!==native.nativeOwnerDigest||cp.meta.currentNativeOwnerDigest!==native.currentNativeOwnerDigest||cp.meta.nativeCompiledDigest!==native.compiledDigest||cp.meta.ordinaryTaskDigest!==native.ordinaryTaskDigest||!eq(cp.meta.readerProjection,native.priorReaderProjection)||cp.meta.actualNativePreflightPassed!==true)return null;
 return {kind:'normal-distinct-reader-source-projection-v10',topicId:id,reviewDigest:s.reviewDigest,packetBinding:h(s.packet),contextBinding:s.contextBinding,occurrenceBinding:s.occurrenceBinding,planBinding:s.planBinding,graphBinding:s.graphBinding,sourceVersion:s.sourceVersion,ownerCheckpointDigest:checkpointDigest,oldNativeOwnerDigest:cp.meta.nativeOwnerDigest,oldCurrentNativeOwnerDigest:cp.meta.currentNativeOwnerDigest,oldOwnerEvidenceDigest:h(cp.row.basis),oldOwnerTaskDigest:cp.taskDigest,oldOwnerSchemaDigest:cp.schemaDigest,graphSlotDigest:h(gs),planSlotDigest:h(ps),sourceTask};
 }catch{return null}
}
function decode(s,rows,verify,task,raw){
 try{
 if(!Family.plain(task)||!Family.plain(raw)||task.reviewDigest!==s.reviewDigest||task.planBinding!==s.planBinding||task.graphBinding!==s.graphBinding||task.contextBinding!==s.contextBinding||!eq(task.sourceTask?.row,raw))return null;const earlyCp=rows.find(r=>r.topicId===id);if(!earlyCp||task.ownerCheckpointDigest!==earlyCp.checkpointDigest||task.oldNativeOwnerDigest!==earlyCp.meta.nativeOwnerDigest||task.sourceTask.receipt?.additionalPaidValueApproved!==false||task.sourceTask.graphSlotBinding!==task.graphSlotDigest)return null;
 const c=compile(s,rows,verify);if(!c||!eq(c,task))return null;
 const cp=rows.find(r=>r.topicId===id),{typedRefs,...basis}=cp.row.basis,old={label:cp.row.label,text:cp.row.text,basis},gs=s.graph.slots.find(x=>x.id===id),d=X.decode(s.packet,gs,old,task.sourceTask,raw);
 if(!d||!eq(d.row,task.sourceTask.row)||!d.sourceOnly||d.actualCurrentRunAuthority)return null;
 const receipt={kind:'normal-distinct-reader-source-projection-receipt-v10',topicId:id,reviewDigest:s.reviewDigest,packetBinding:h(s.packet),planBinding:s.planBinding,graphBinding:s.graphBinding,contextBinding:s.contextBinding,occurrenceBinding:s.occurrenceBinding,sourceVersion:s.sourceVersion,ownerCheckpointDigest:cp.checkpointDigest,oldNativeOwnerDigest:cp.meta.nativeOwnerDigest,oldCurrentNativeOwnerDigest:cp.meta.currentNativeOwnerDigest,oldOwnerEvidenceDigest:h(cp.row.basis),projectionTaskDigest:h(task),projectionRowDigest:h(d.row),sourceTaskReceipt:task.sourceTask.receipt,baseOnly:true,developmentOnly:true};
 return {row:d.row,receipt:{...receipt,projectionReceiptDigest:h(receipt)}};
 }catch{return null}
}
module.exports=Object.freeze({compile,decode});
