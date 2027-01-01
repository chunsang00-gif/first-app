'use strict';
const A=require('assert/strict'),eq=require('util').isDeepStrictEqual,hash=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),Proof=require('./qa-money-overlap-risk-proof'),B=require('./report-fact-bindings');
const runStates=new WeakMap(),coverageRecords=new WeakMap();
const BACK=require('./qa-backup83-risk-negative-source');
const FLAG='qaMoneySharedAllocationRiskLocalV1',KEY='sourceOwnedQaMoneySharedAllocationRisk',CH='money',REFS=Proof.REFS,records=new WeakMap();
function offline(){A(process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'QA_OVERLAP_RISK_LOCAL_OFFLINE_ONLY')}
function textRow(packet,c){const q=Proof.source(packet),ctx=Proof.context(c);if(!q||!ctx)return null;
 const status={yes:'함께 쓰기로 정한 몫과 별도로 쓸 수 있다고 생각한 몫에 같은 물품이 들어 있다고 답하셨습니다.',no:'함께 쓰기로 정한 몫과 별도로 쓸 수 있다고 생각한 몫에 같은 물품이 들어 있지 않다고 답하셨습니다.',unknown:'함께 쓰기로 정한 몫과 별도로 쓸 수 있다고 생각한 몫에 같은 물품이 들어 있는지 아직 확인하지 않았다고 답하셨습니다.'}[ctx.overlapConfirmed];
 const text='태어난 달의 겉글자는 여러 사람이 나눠 사용하는 몫을, 태어난 시간의 안쪽 글자는 밖에서 마련하는 자원을 뜻합니다. 전통 계산에서는 앞의 뜻이 뒤의 뜻에 제한을 두는 관계입니다. 이 관계만으로 실제로 돈을 잃거나 다른 사람이 가져갈 것이라고 판단할 수는 없습니다.\n\n예를 들어 외부에서 지원받은 행사 물품의 일부를 공동으로 사용하기로 이미 정해 두었다고 해 봅시다. 물품이 아직 내 손에 있더라도, 함께 쓰기로 한 몫까지 내가 따로 쓸 수 있는 물품에 넣으면 같은 것을 두 번 센 셈이 됩니다. 물품을 이미 마련했다는 사실과 그중 내가 따로 사용할 수 있는 몫은 서로 다른 사실입니다.\n\n'+status+' 이는 직접 입력한 내용이며, 사주로 실제 물품이나 손실을 확인한 것은 아닙니다.';
 return {kind:FLAG,sourceRefs:REFS.slice(),label:'공동 몫과 따로 사용할 몫',text,interpretation:'월간 戊 겁재가 시지 안쪽 癸 편재를 극하는 전통 오행 방향을 확인했습니다. 여러 사람이 나눠 쓸 몫과 밖에서 마련하는 자원을 구별하는 질문으로 연결합니다.',condition:'이미 공동으로 쓰기로 정한 외부 자원에 별도로 사용 가능한 몫을 분류한 경우이며, 같은 물품을 두 몫에 넣었는지는 직접 입력한 상태입니다. 사주로 실제 자원의 배정이나 중복 여부를 확인하지 않습니다.',limit:'癸는 알려진 겉글자에 드러나지 않습니다. 두 글자의 계산 방향만으로 실제 재물 손실, 탈취, 재산 증감, 실제 강약이나 전통 격국을 판단하지 않으며 금융 선택을 권하지 않습니다.',sourceBinding:q.binding,developmentOnly:true,saleApproved:false}}
function marker(p){if(!(FLAG in Object(p))){const m=require('./qa-career-growth-assessment-local').getCompositeMarker(p);return m?.risk?{...m,row:m.risk.row,ctx:m.risk.ctx,companionRisk:true}:null;}let e=records.get(p);A(process.env.NODE_ENV==='test'&&Object.hasOwn(p,FLAG)&&p[FLAG]===true&&e?.shared.open&&(!e.owner||runStates.get(e.owner)?.open||e.compositeOpen?.())&&e.hash===hash(p),'QA_OVERLAP_RISK_LOCAL_MARKER_UNVERIFIED');return e}
function prepare(p){let e=marker(p);if(!e||e.companionRisk)return p;const orig=G.preflight(p.facts)[CH],old=orig.topicTasks.risk,actual=p.analysisGuidance.editorialBlueprint[CH];A(old.mode==='state-limits'&&old.allowedSourceRefs.length===0);const next={...orig,topicTasks:{...orig.topicTasks,risk:{...old,mode:'use-primary',evidencePresent:true,negativeEvidence:false,allowedSourceRefs:(e.backup?BACK.REFS:REFS).slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:e.row.limit,primaryEvidencePath:e.backup?'facts.natalClashes':'facts.stemConnections'}},activeTopicKeys:[...orig.activeTopicKeys,'risk']};A(eq(actual,orig)||eq(actual,next),'QA_OVERLAP_RISK_LOCAL_PLAN_DRIFT');if(eq(actual,next))return p;let v={...p,analysisGuidance:{...p.analysisGuidance,editorialBlueprint:{...p.analysisGuidance.editorialBlueprint,[CH]:next}}};records.set(v,{...e,hash:hash(v)});return v}
function row(p,src){let e=marker(p);if(!e)return null;let r=e.backup?BACK.row(p.facts,e.ctx):textRow(p.facts,e.ctx);A(eq(r,e.row),'QA_OVERLAP_RISK_LOCAL_CONTEXT_DRIFT');if(src){let b=B.build(p.facts);A((e.backup?BACK.REFS:REFS).every(ref=>eq(src[ref],ref==='facts.natalClashes'?p.facts.facts.natalClashes:b.find(x=>x.id===ref))),'QA_OVERLAP_RISK_LOCAL_SOURCE_DRIFT')}return r}
function experiment(packet,archive,ctx,mutate){offline();let q=Proof.compare(packet,archive,ctx),r=textRow(packet,ctx);A(q&&r,'QA_OVERLAP_RISK_LOCAL_SOURCE_REQUIRED');
 // Actual validated old-group prompt and response are local comparator only.
 const oldGroup=archive.requests.find(r=>eq(r.prompt?.requestedSections,['money','career']));A(oldGroup&&eq(oldGroup.prompt.facts,packet));
 const p={...structuredClone(oldGroup.prompt),[FLAG]:true},e={shared:{open:true},ctx:structuredClone(ctx),row:r,hash:hash(p)};records.set(p,e);
 try{const W=require('./report-generation-request'),Wire=require('./report-wire'),D=require('./report-response-decoder'),P=require('./report-provider-preflight');let c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);let s=W.schema(p,Wire.schemaFor(p,require('./report-schema.json'))),preflight=P.inspect(p,c,s);A.deepEqual(preflight,[]);
 let raw=structuredClone(oldGroup.raw);A.equal(raw.chapters.money.paragraphs.risk,null);raw.chapters.money.paragraphs.risk={label:r.label,text:r.text,basis:{refs:r.sourceRefs.slice(),interpretation:r.interpretation,condition:r.condition,limit:r.limit}};
 if(mutate)mutate(raw);let decoded=D.decode(raw,p);
 // The standalone experiment may add only the exact new risk row. Neither an
 // accepted older body nor a chapter heading may be changed by the caller.
 const oldRaw=structuredClone(raw);oldRaw.chapters.money.paragraphs.risk=null;
 A(eq(oldRaw,oldGroup.raw),'QA_OVERLAP_RISK_LOCAL_PRIOR_RAW_DRIFT');
 const previous=archive.checkpoints.find(x=>eq(x.ids,['money','career']));
 const priorDecoded=structuredClone(decoded.sections),money=priorDecoded.find(s=>s.id==='money'),i=money?.bodyTopics?.indexOf('risk');
 A(i>=0&&money.bodyTopics.lastIndexOf('risk')===i&&previous,'QA_OVERLAP_RISK_LOCAL_PRIOR_DECODE_DRIFT');
 for(const key of ['body','bodyTopics','bodyLabels','evidence'])money[key].splice(i,1);
 A(eq(priorDecoded,previous.sections),'QA_OVERLAP_RISK_LOCAL_PRIOR_DECODE_DRIFT');
 return {row:r,compiled:c,schema:s,preflight,decoded,raw,developmentOnly:true,sameRunOwnershipClaimed:false,authenticatedPaidReceipt:false,saleApproved:false}}
 finally{e.shared.open=false;records.delete(p)}}
module.exports={FLAG,KEY,CH,marker,prepare,row,experiment,textRow};

function buildAdmitted(s){const p=structuredClone(s.plan),orig=p[CH],old=orig.topicTasks.risk,r=textRow(s.packet,s.context);A(old.mode==='state-limits'&&old.allowedSourceRefs.length===0&&r);p[CH]={...orig,topicTasks:{...orig.topicTasks,risk:{...old,mode:'use-primary',evidencePresent:true,negativeEvidence:false,allowedSourceRefs:REFS.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:r.limit,primaryEvidencePath:'facts.stemConnections'}},activeTopicKeys:[...orig.activeTopicKeys,'risk']};return p}
function markedGroupIndex(groups){return groups.findIndex(ids=>eq(ids,['money','career']))}
Object.assign(module.exports,require('./report-annual-offline-run-engine').createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,CH,REFS,lastGroup:['money','career'],contextRow:textRow,prepare,authorizeMark:q=>!!Proof.source(q.facts),registerMarker:(p,m)=>records.set(p,{...m,shared:{open:true}}),getMarker:p=>records.get(p),errorPrefix:'QA_OVERLAP_RISK_',verifyOwnership:Proof.verifyPriorRows,verifyFinalOwnership:Proof.verifyFinalRows,buildAdmitted,topicKey:'risk',canonicalOrder:true,markedGroupIndex}));
// Later ordinary batches must not recompile the early marked risk using
// the legacy storage-clash rule. Reuse original ordinary plan plus only
// the actually accepted source-owned risk row, with exact prior ownership.
function reusedBeforeRisk(s,token,ids,blueprint,prior,packet){
 const v=runStates.get(s);A(v?.open&&v.token===token&&eq(packet,s.packet),'QA_OVERLAP_RISK_REUSE_SCOPE');
 const L=require('./report-source-ledger'),oldPlan=s.plan;
 if(v.batches.length<=markedGroupIndex(s.groups)){A(eq(blueprint,oldPlan),'QA_OVERLAP_RISK_REUSE_PLAN');return L.reusedBefore(ids,oldPlan,prior,packet)}
 A(eq(blueprint,buildAdmitted(s)),'QA_OVERLAP_RISK_REUSE_PLAN');
 const accepted=v.batches.flatMap(x=>x.sections),expected=accepted.map(x=>({id:x.id,keyJudgment:x.keyJudgment,bodyLabels:x.bodyLabels,bodyTopics:x.bodyTopics,topicConclusions:x.body.slice(),evidence:x.evidence.slice()}));
 A(eq(prior,expected)&&Proof.verifyFinalRows(packet,accepted,textRow(packet,s.context)),'QA_OVERLAP_RISK_REUSE_OWNERSHIP');
 const existing=L.reusedBefore(ids,oldPlan,prior,packet),W=require('./report-generation-request'),compiled=W.compile({stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{editorialBlueprint:oldPlan}});
 const needed=new Set(ids.flatMap(id=>Object.entries(compiled.task.chapters[id].topics).flatMap(([t,x])=>[...W.allowedRefs(compiled,x,id,t)])));
 const m=accepted.find(x=>x.id==='money'),i=m.bodyTopics.indexOf('risk');
 return [...existing,...REFS.filter(ref=>needed.has(ref)).map(path=>({path,chapter:'money',topic:'risk',previousConclusion:L.priorConclusion(m,i)}))];
}
module.exports.reusedBeforeRisk=reusedBeforeRisk;

function installCompositeMarker(p,cap){const m=require('./report-annual-offline-run-engine').consumeComposite(cap,p,FLAG);records.set(p,m)}
Object.assign(module.exports,{installCompositeMarker,getCompositeMarker:p=>{const m=records.get(p);return m&&Object.freeze({owner:m.owner,owned:m.owned})}});

module.exports.compositePlan=(packet,plan,context)=>buildAdmitted({packet,plan,context});

function backupPlan(p,b){const r=BACK.row(p,BACK.CTX),orig=b[CH],old=orig.topicTasks.risk;A(r&&old.mode==='state-limits'&&!old.allowedSourceRefs.length);return {...b,[CH]:{...orig,topicTasks:{...orig.topicTasks,risk:{...old,mode:'use-primary',evidencePresent:true,negativeEvidence:false,allowedSourceRefs:BACK.REFS.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:r.limit,primaryEvidencePath:'facts.natalClashes'}},activeTopicKeys:[...orig.activeTopicKeys,'risk']}}}
function installBackupMarker(p,cap){offline();const m=require('./report-annual-offline-run-engine').consumeComposite(cap,p,FLAG),f=BACK.before(p.facts,m.priorSections,m.ctx);A(m.owner&&m.owned&&m.hash===hash(p)&&f&&eq(f,m.row)&&m.compositeOpen(),'BACK83_RISK_RUN_CAP');records.set(p,{...m,backup:true,row:f.row,hash:hash(p)})}
function backupMarker(p){const m=marker(p);return m?.backup&&m.owner?m:null}
function backupOrdinary(p){const m=backupMarker(p);A(m?.compositeOpen()&&!m.oldSections);const q={...p};delete q[FLAG];return q}
function backupBind(p,raw){const m=backupMarker(p),q=backupOrdinary(p);A(raw.chapters.money.paragraphs.risk===null);const old=require('./report-response-decoder').decode(raw,q).sections;A(eq(old.map(s=>[s.id,s.bodyTopics]),[['money',['earning','spending']],['career',['workstyle']]]));m.oldSections=structuredClone(old);m.oldRaw=structuredClone(raw)}
function backupRaw(p,raw){const m=backupMarker(p),r=row(p);A(m?.oldSections&&eq(raw,m.oldRaw));const v=structuredClone(raw);v.chapters.money.paragraphs.risk={label:r.label,text:r.text,basis:{refs:r.sourceRefs,interpretation:r.interpretation,condition:r.condition,limit:r.limit}};return v}
function assertBackupReDecode(p,ss){const m=backupMarker(p),s=ss[0];A(eq(ss.map(BACK.strip),m.oldSections)&&s.body[2]===m.row.text&&s.bodyLabels[2]===m.row.label&&eq(require('./report-source-ledger').usedPaths(s,'risk'),BACK.REFS),'BACK83_RISK_BASELINE_DRIFT')}
Object.assign(module.exports,{BACK,backupPlan,installBackupMarker,backupMarker,backupOrdinary,backupBind,backupRaw,assertBackupReDecode});
