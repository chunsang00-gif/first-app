'use strict';
// Offline future generation ordering proof. No server/checkout/model wiring.
const path=require('path'),eq=require('util').isDeepStrictEqual,crypto=require('crypto');
const r=f=>require(path.join(__dirname,f));
const F=r('report-facts-node'),I=r('report-calculation-integrity'),G=r('report-analysis-guidance'),O=r('report-native-mbti-difference-omission'),S=r('report-chapter-selection'),B=r('report-paid-batch-plan'),C=r('report-reader-reflection-context'),Q=r('report-quality-node'),L=r('report-source-ledger'),D=r('report-delivery-scope'),CK=r('report-checkpoint-identity'),Gate=r('report-batch-evidence-gate');
const REF=['natal.month.hidden.戊','natal.month.stem','person.mbti'],ID='mbti_contradiction';
const H=x=>crypto.createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
function plan(packet){
 if(!packet?.calculationInput||!I.verify(packet).pass)throw Error('PACKET_INVALID');
 const ctx=C.fromInput(packet.calculationInput);if(!eq(ctx,packet.person.readerReflection))throw Error('CONTEXT_DRIFT');
 const bp=O.ordinaryPlan(packet,G.preflight(packet)),coverage=S.select(B.chapterGroups,bp,{mode:'adaptive-v1',readerQuestion:packet.person.readerDecision,mbti:packet.person.mbti});
 if(!coverage.canGenerate)throw Error('COVERAGE_UNAVAILABLE');if(/^[EI][SN][TF][JP]$/.test(packet.person.mbti)&&coverage.plannedIds.includes(ID))coverage.nativeMbtiDifferenceOmission=true;
 const old=B.plan(coverage.groups,packet.person.readerDecision);
 if(!ctx)return {mode:'ordinary',groups:old,coverage,blueprint:bp,g1Packet:packet,additionalPaidTopicCount:0};
 if(!ctx.mbtiTraining)return {mode:'hold-other-marked-scope',groups:old,coverage,additionalPaidTopicCount:0};
 const src=r('report-mbti-reflection-source').evidence(packet);
 // Never split/merge a different existing group or raise the seven-call cap.
 const found=old.findIndex(g=>eq(g,[ID]));
 if(!src||found<1||!eq(old[0],['saju_core'])||old.length+1>B.MAX_PAID_CALLS||!eq(ctx,{kind:ctx.kind,mbtiTraining:ctx.mbtiTraining}))
  return {mode:'hold-marked-scope',reason:'verified-source-or-isolated-mbti-group-unavailable',groups:old,coverage,additionalPaidTopicCount:0};
 const groups=old.filter((_,i)=>i!==found).concat([[ID]]);
 // Rebuild source-equivalent G1 packet without private reflection input.
 const {readerReflection,...unmarked}=packet.calculationInput,g1Packet=F.build(unmarked,2027);
 if(!I.verify(g1Packet).pass||!eq(g1Packet.chart,packet.chart)||!eq(g1Packet.facts,packet.facts)||!eq(g1Packet.targetYear,packet.targetYear))throw Error('G1_SOURCE_DRIFT');
 if(!eq(new Set(groups.flat()),new Set(old.flat()))||groups.length!==old.length||!eq(groups[0],old[0]))throw Error('GROUP_DRIFT');
 return {mode:'marked-mbti-last-draft',groups,coverage,blueprint:bp,g1Packet,sourceRefs:REF.slice(),additionalPaidTopicCount:0,
  newMarkerIdentity:H({kind:'mbti-last-source-plan-v1-dev',base:CK.requestFingerprint(packet.calculationInput),groups,plannedIds:coverage.plannedIds,sourceVersion:src.version})};
}
function acceptedBeforeMbti(packet,p,batches){
 if(p?.mode!=='marked-mbti-last-draft'||!eq(plan(packet),p)||!Array.isArray(batches)||batches.length!==p.groups.length-1)throw Error('PRIOR_BODY_INCOMPLETE');
 const all=[];let count=0;
 for(const [i,b] of batches.entries()){
  if(!eq(b?.ids,p.groups[i])||!eq(b.sections?.map(s=>s.id),b.ids)||b.completedSections!==count+b.ids.length||!Gate.check(b.sections,p.blueprint).pass||Q.verifyEvidenceAgainstFacts({sections:b.sections},packet).errors.length)throw Error('PRIOR_BODY_SCOPE_DRIFT');
  count+=b.ids.length;all.push(...b.sections);
 }
 const ledger=all.flatMap(s=>s.bodyTopics.map((t,i)=>({topic:s.id+'.'+t,refs:L.usedPaths(s,t),bodySha:H(s.body[i]),evidenceSha:H(s.evidence[i])})));
 if(ledger.some(x=>!x.refs.length||x.refs.includes(REF[0])||REF.slice(0,2).every(id=>x.refs.includes(id))))throw Error('REFLECTION_SOURCE_ALREADY_OWNED');
 return {kind:'draft-validated-prior-ownership',sourceRefs:REF.slice(),priorBodyDigests:batches.map(H),ledger,sourcePairUnclaimed:true,semanticNoveltyApproved:false,additionalPaidTopicCount:0};
}
// Draft-only local final canonical assembly. Newly delivered difference
// is explicitly not accepted by current production omission receipt.
function canonical(p,batches){
 if(!Array.isArray(batches)||batches.length!==p.groups.length)throw Error('INCOMPLETE');
 const rows=batches.flatMap((b,i)=>{if(!eq(b.ids,p.groups[i])||!eq(b.sections?.map(s=>s.id),b.ids))throw Error('GROUP_ORDER');return b.sections;});
 if(rows.length!==p.coverage.plannedIds.length||new Set(rows.map(s=>s.id)).size!==rows.length)throw Error('DUPLICATE_OR_MISSING');
 return p.coverage.plannedIds.map(id=>{const s=rows.find(x=>x.id===id);if(!s)throw Error('MISSING');return s;});
}
// Marked dev resume intentionally unsupported until independently verified
// same-job versioned checkpoint recovery. No archive/old report accepted.
function admittedBlueprint(packet,p){
 if(p?.mode!=='marked-mbti-last-draft'||!eq(plan(packet),p))throw Error('PLAN_DRIFT');
 const ordinary=structuredClone(p.blueprint),base=G.preflight(packet),chapter=ordinary[ID],original=base[ID];
 if(chapter.topicTasks.difference.mode!=='state-limits'||chapter.activeTopicKeys.includes('difference')||
    original.topicTasks.difference.mode!=='use-primary'||!original.activeTopicKeys.includes('difference'))throw Error('DIFFERENCE_DELTA_DRIFT');
 chapter.topicTasks.difference=structuredClone(original.topicTasks.difference);
 chapter.activeTopicKeys=original.activeTopicKeys.slice();
 // Rebuilding only difference must yield the existing canonical marked
 // base blueprint. Any other changed task/chapter rejects admission.
 if(!eq(ordinary,base))throw Error('EXTRA_SCOPE_DELTA');
 return ordinary;
}
module.exports={plan,acceptedBeforeMbti,canonical,admittedBlueprint,H};
