'use strict';
// Transform only; identical mapping used by standalone V5 plan/graph wrapper.
// Caller must canonicalize the supplied base plan/graph beforehand.
const A=require('node:assert/strict'),F=require('./report-facts-node'),Famil=require('./qa-normal-backup83-current-family'),I=require('./qa-third-work65-relation-intake-v5'),M=require('./qa-third-work65-relation-source-v5'),h=Famil.h;
const ids=Object.freeze(Object.keys(M.specs)),prefix='reader_context.full35.';
function owner(g,old,mappings,z){const added=mappings.get(z.topicId);if(added)return {...z,sourcePlanBinding:added.binding,actualRunOwnershipVerified:false};const sl=g.slots.find(x=>x.id===z.topicId),ps=old.slots.find(x=>x.id===z.topicId);if(!sl||sl.selectedSourceKind!=='ordinary-eligible-only'||!ps||!z.refs.every(ref=>sl.ordinary.compileAllowedCandidateCitationRefs.includes(ref)))return null;return {...z,ordinaryTaskDigest:sl.ordinary.rawOrdinaryTaskDigest,actualRunOwnershipVerified:false}}
function candidates(p,ctx,old,g){try{
if(!Famil.plain(ctx)||!I.fit(p)||g.slots?.length!==35||I.relationKeys.some(k=>Object.hasOwn(ctx,k)&&!I.canonicalRelationDerived(k,ctx[k])))return new Map();
 const mappings=new Map();
 for(const id of ids){
  const d=M.specs[id],c=ctx[d.key];if(!c)continue;
  const r=M.row(p,id,c),prior=d.owners.map(z=>owner(g,old,mappings,z));if(!r||prior.some(x=>!x)||g.slots.find(s=>s.id===id)?.selectedSourceKind!=='missing-held')continue;
  const fields=['scope',...I.specs[d.key].keys],tq=fields.map(k=>({ref:prefix+d.key+'.'+k,digest:h(c[k]),sourceKind:'reader-self-report-only'})),descriptor={id,variant:'normal-work65-relation-v5/'+id,consumerQuestion:d.question,oldLiteralSatisfied:false,sourceType:'mixed-traditional-typed',requiredContext:d.key,sourceReuseDisclosed:true,ownerRule:'Fresh explicit occurrence data and exact current live source owner refs; no actual agreement, people, event, relationship outcome or publication authority.'};
  const source={refs:r.raw.basis.refs,typedRefs:tq.map(z=>z.ref),typedSourceEvidence:tq,context:structuredClone(c),typedContextBinding:h(c),contextIsDirectInput:true,prospectivePriorOwners:prior,sourceRowDigest:h(r.raw),sourceProofDigest:h(r.proof),actualObservation:false,sameGlyphNotPersonOrEvent:true,archiveAuthority:false};
  mappings.set(id,{id,state:'prospective-review-only',ordinary:null,descriptor,sourceEvidence:r.proof.sourceEvidence,typedSourceEvidence:tq,source,binding:h({packetBinding:h(p),descriptor,source})});
 }
return mappings;
}catch{return new Map()}}
function graphSlot(s){if(!s?.descriptor?.variant?.startsWith('normal-work65-relation-v5/'))return null;
  const d=s.source,refs=d.refs,key=s.descriptor.requiredContext,fields=['scope',...I.specs[key].keys];
  return{id:s.id,selectedSourceKind:'prospective-candidate',ordinary:null,prospective:{variant:s.descriptor.variant,internalCalculationRefs:refs,candidateVisibleCitationRefs:refs,internalOnlyCalculationRefs:[],internalSourceEvidence:s.sourceEvidence,visibleSourceEvidence:s.sourceEvidence,typedReaderInputPaths:fields.map(k=>({path:key+'.'+k,digest:h(d.context[k]),sourceKind:'explicit-consented-context',reportedByReader:true})),typedEvidenceRefs:d.typedRefs,typedSourceEvidence:d.typedSourceEvidence,inventoryProjection:null,sourcePlanBinding:s.binding,typedContextBinding:d.typedContextBinding,requiredExplicitContext:key,sourceOwnerObligations:{namedOwnerTasks:d.prospectivePriorOwners,requiredTopicOwners:[],ownerRule:s.descriptor.ownerRule,additionalExactMeaningAndUniqueOwnershipReviewRequired:true,actualRunOwnershipVerified:false,archiveAuthority:false},oldLiteralSatisfied:false,visibleCitationMeaningApproved:false,actualCitationVerified:false},holdReason:null,actualDeliveryVerified:false,actualCurrentRunOwnerVerified:false};
}
module.exports=Object.freeze({ids,candidates,graphSlot});
