'use strict';
// Compose exact current lane candidates for the SAME synthetic Work65 input.
// This is source-plan review only, never a count of separately delivered rows.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),B=require('./report-fact-bindings'),Plain=require('./qa-normal-backup83-current-family').plain,h=require('./qa-normal-backup83-current-family').h,Family=require('./qa-third-current-family-v1'),Base=require('./qa-third-work-prospective-v4'),H=require('./qa-work65-history-plan-graph-v5'),Money=require('./qa-third-work-money-prospective-v5'),Annual=require('./qa-third-work-annual-prospective-v5');
const kind='normal-work65-merged-source-graph-v6-review-only',invalid=()=>({status:'HOLD_INVALID_WORK65_MERGED_PLAN_GRAPH',slots:[]});
const keys=['annualMoneyPlan','annualRecordAction','annualRelationPlan','decisionHistory','relationHandoff','stressRequest','workSchedule'];
const sub=(ctx,ks)=>Object.fromEntries(Object.entries(ctx).filter(([k])=>ks.includes(k)));
function merge(input,ctx){try{
 if(!Plain(input)||!Plain(ctx)||Object.keys(ctx).some(k=>!keys.includes(k)))throw Error('MERGED_PLAN_CONTEXT');
 const p=F.build(input,2027);if(!Family.valid(p)||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'}))throw Error('MERGED_PLAN_FAMILY');
 const bc=sub(ctx,['workSchedule']),bp=Base.plan(input,bc),bg=Base.graph(input,bc,bp);A(bp.slots.length===35&&bg.slots.length===35&&bp.packetBinding===h(p)&&bg.planBinding===h(bp)&&bp.actualNormalProofAvailable===false&&bg.allOwnersUnverified===true);
 const map=new Map(),graphSlots=new Map(),atoms=B.build(p),baseIds=bp.slots.map(s=>s.id);
 function add(ps,gs){
  const id=ps.id,original=bg.slots.find(s=>s.id===id),pr=gs?.prospective,owner=ps.source?.prospectivePriorOwners;
  A(!map.has(id)&&original?.selectedSourceKind==='missing-held'&&Plain(ps)&&Plain(gs)&&gs.id===id&&gs.selectedSourceKind==='prospective-candidate'&&ps.state==='prospective-review-only'&&gs.actualDeliveryVerified===false&&gs.actualCurrentRunOwnerVerified===false&&ps.binding===h({packetBinding:h(p),descriptor:ps.descriptor,source:ps.source})&&pr.sourcePlanBinding===ps.binding&&eq(pr.candidateVisibleCitationRefs,ps.source.refs)&&eq(pr.visibleSourceEvidence,ps.sourceEvidence)&&eq(pr.sourceOwnerObligations.namedOwnerTasks,owner)&&owner.every(o=>o.actualRunOwnershipVerified===false)&&pr.sourceOwnerObligations.actualRunOwnershipVerified===false&&pr.sourceOwnerObligations.archiveAuthority===false&&ps.source.archiveAuthority===false,'MERGED_NEW_SLOT_BINDING');
  A(pr.candidateVisibleCitationRefs.every(ref=>{const v=atoms.find(a=>a.id===ref)??ref.split('.').reduce((x,k)=>x?.[k],p);return v!==undefined&&ps.sourceEvidence.some(e=>e.ref===ref&&e.digest===h(v))}),'MERGED_CALC_SOURCE_FRESH');
  if(pr.requiredExplicitContext){A(Object.hasOwn(ctx,pr.requiredExplicitContext)&&eq(ps.source.context,ctx[pr.requiredExplicitContext])&&pr.typedContextBinding===h(ctx[pr.requiredExplicitContext])&&pr.typedSourceEvidence.every(e=>{const k=e.ref.split('.').at(-1);return Object.hasOwn(ctx[pr.requiredExplicitContext],k)&&h(ctx[pr.requiredExplicitContext][k])===e.digest}),'MERGED_EXPLICIT_SOURCE_CURRENT');}
  else A(pr.typedReaderInputPaths.length===0&&pr.typedSourceEvidence.length===0,'MERGED_SOURCE_ONLY_TYPED_DRIFT');
  map.set(id,ps);graphSlots.set(id,gs);
 }
 const hp=H.candidate(p,ctx,bp,bg);if(hp)add(hp,H.graphSlot(hp));
 for(const s of Money.candidates(p,ctx,bg))add(s,Money.graphSlot(s));
 // Annual exact wrapper receives the verified canonical V4 snapshot restricted
 // to *the same* input and base context. No recursive expensive V4 rebuild.
 const snapshot=Object.freeze({plan:(i,c)=>{A(eq(i,input)&&eq(c,bc));return structuredClone(bp)},graph:(i,c,b)=>{A(eq(i,input)&&eq(c,bc)&&eq(b,bp));return structuredClone(bg)}});
 const ap=Annual.wrap(snapshot),aplan=ap.plan(input,bc),ag=ap.graph(input,bc,aplan);A(aplan.slots.length===35&&ag.slots.length===35);for(const s of aplan.slots){const bs=bp.slots.find(x=>x.id===s.id),g=ag.slots.find(x=>x.id===s.id),b=bg.slots.find(x=>x.id===s.id);if(eq(s,bs))A(eq(g,b),'MERGED_ANNUAL_BASE_DRIFT');else add(s,g);}
 // Composable lane modules preserve exact independently tested source/slot
 // construction, taking the same already verified ordinary base.
 for(const mod of ['./qa-third-work-stress-merge-adapter-v5','./qa-third-work65-relation-transform-v5']){const L=require(mod);const rows=L.candidates(p,ctx,bp,bg);for(const s of (rows instanceof Map?rows.values():rows))add(s,L.graphSlot(s));}
 const slots=bp.slots.map(s=>map.get(s.id)??s),gslots=bg.slots.map(s=>graphSlots.get(s.id)??s);
 const deps={...bp.prospectiveOwnerDependencyRequirements};for(const [id,s] of map){
  deps[id]=s.source.prospectivePriorOwners.map(o=>{const g=gslots.find(z=>z.id===o.topicId),ps=slots.find(z=>z.id===o.topicId);A(g&&ps&&g.selectedSourceKind!=='missing-held'&&o.topicId!==id,'MERGED_MISSING_OWNER');const refs=g.prospective?.candidateVisibleCitationRefs??g.ordinary?.compileAllowedCandidateCitationRefs??[];A((o.refs??[]).every(x=>refs.includes(x)),'MERGED_OWNER_REFS');if(o.sourcePlanBinding)A.equal(o.sourcePlanBinding,ps.binding);if(o.sourceBinding)A([ps.binding,h(ps.source)].includes(o.sourceBinding),'MERGED_OWNER_SOURCE_BINDING');if(o.ordinaryTaskDigest)A.equal(o.ordinaryTaskDigest,g.ordinary?.rawOrdinaryTaskDigest);return {topicId:o.topicId,prospective:g.selectedSourceKind==='prospective-candidate'};});
 }
 const upper=gslots.filter(s=>s.selectedSourceKind!=='missing-held').length;A(upper===bg.sourceReviewUpper+map.size&&upper<=35&&eq(slots.map(s=>s.id),baseIds)&&eq(gslots.map(s=>s.id),baseIds),'MERGED_EXACT_CATALOG');
 const plan={...bp,registryVersion:'normal-work65-merged-source-review-v6',slots,prospectiveCandidateCount:upper-bp.ordinarySourceEligibleUpper,rawUniqueSourceReviewUpper:upper,compatibleSourceReviewUpper:upper,missingUnsupported:bp.missingUnsupported.filter(s=>!map.has(s.id)),prospectiveOwnerDependencyRequirements:deps,additionalCandidateTopicIds:[...new Set([...bp.additionalCandidateTopicIds,...map.keys()])],full35PlanEligible:false,actualNormalProofAvailable:false,allOwnerObligationsUnverified:true,actualNormalReportCount:0};
 const graph={...bg,kind,slots:gslots,planBinding:h(plan),sourceReviewUpper:upper,conditionalShapeComplete:false,full35PlanEligible:false};
 // Cycle/ordering check independent of later current-run ledger.
 const visited=new Set(),pending=new Set();function visit(id){A(!pending.has(id),'MERGED_OWNER_CYCLE');if(visited.has(id))return;pending.add(id);const s=gslots.find(x=>x.id===id);for(const o of [...s.prospective?.sourceOwnerObligations?.namedOwnerTasks??[],...s.prospective?.sourceOwnerObligations?.requiredTopicOwners??[]])visit(o.topicId);pending.delete(id);visited.add(id);}for(const id of baseIds)visit(id);
 return {plan,graph};
 }catch(error){return {plan:invalid(),graph:invalid(),error:String(error.message||error)}}}
function plan(i,c){return merge(i,c).plan}
function graph(i,c,p){const x=merge(i,c);return Plain(p)&&eq(p,x.plan)?x.graph:invalid()}
function verifyPlan(i,c,p){return Plain(p)&&p.status==='HOLD_NO_AUTHENTICATED_NORMAL_RUN'&&eq(p,plan(i,c))}
function verifyGraph(i,c,p,g){return Plain(g)&&g.slots?.length===35&&eq(g,graph(i,c,p))}
module.exports=Object.freeze({plan,graph,verifyPlan,verifyGraph,merge,kind});
