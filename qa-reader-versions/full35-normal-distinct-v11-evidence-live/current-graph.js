'use strict';
// Isolated developer reader bridge. The pinned V11 contract remains unchanged.
// Reconstruct exact canonical request only after the current server-owner
// generation; require all receipt/review/graph bindings and use pinned source.
const path=require('node:path'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,root=process.env.NORMAL_RUNTIME,load=x=>require(path.join(root,x));
const F=load('report-facts-node'),I=load('qa-normal-distinct-intake-v3'),Base=load('qa-normal-occurrence-intake-v5'),Dated=load('qa-normal-distinct-intake-v2'),P=load('qa-normal-distinct-plan-graph-v5'),Core=load('qa-normal-distinct-core-addon-v2'),N=load('report-full35-normal-distinct-contract-depth-v11');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const inputKeys=['calendar','birthDate','birthTime','unknownBirthTime','birthCountry','birthplace','gender','mbti','readerDecision'], defs={datedHistory:Dated.keys,integratedMoney:Base.definitions.integratedMoney.answerKeys,recordAction:I.keys};
function currentGraph(request,review,result){
 try{
  if(process.env.NODE_ENV!=='test'||result.code!=='NORMAL_FULL35_DRAFT_INDEPENDENT_REVIEW_REQUIRED'||result.status!=='HOLD'||result.reviewDigest!==review.reviewDigest||request.reviewId!==review.reviewId||request.reviewDigest!==review.reviewDigest||review.sourceVersion!==N.sourceVersion||review.code!=='CONDITIONAL_35_ONLY'||result.saleApproved!==false||result.reserveAllowed!==false)return null;
  const input=Object.fromEntries(inputKeys.map(k=>[k,request.input[k]])),groups={};
  for(const [k,keys] of Object.entries(defs)){const x=request.context.groups[k];groups[k]={occurrenceId:x.occurrenceId,scopeChoice:x.scopeChoice,answers:Object.fromEntries(keys.map(a=>[a,x.answers[a]]))}}
  const context={kind:request.context.kind,intakeId:request.context.intakeId,groups},packet=F.build(input,2027),intake=I.build(input,{kind:'qa-occurrence-intake-v12-all-six',groups,sharedCareer:null}),derivedContexts=intake.derivedContexts,plan=P.plan(input,derivedContexts),graph=P.graph(input,derivedContexts,plan);
  const state={input,packet,context,plan,graph,derivedContexts,planBinding:h(plan),graphBinding:h(graph),contextBinding:h(context),occurrenceBinding:h(intake.occurrenceBindings),reviewDigest:review.reviewDigest,sourceVersion:review.sourceVersion};
  if(h(input)!==review.inputBinding||h(packet)!==review.packetBinding||['planBinding','graphBinding','contextBinding','occurrenceBinding'].some(k=>state[k]!==review[k]))return null;
  const cp=result.developmentCheckpointRows.find(z=>z.topicId==='saju_core.strength'),p=result.normalDevelopmentAssembly.readerProjections[0],extension=Core.source(state,cp);
  if(!extension||h(extension)!==p.receipt.sourceReceipt.supplementGraphDigest||!eq(extension.sourceEvidence,p.receipt.sourceReceipt.currentNewSourceEvidence)||extension.baseNativeCheckpointDigest!==cp.checkpointDigest||p.receipt.ownerCheckpointDigest!==cp.checkpointDigest)return null;
  return extension;
 }catch{return null}
}
module.exports={currentGraph};
