'use strict';
const A=require('assert/strict'),eq=require('util').isDeepStrictEqual,hash=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),Proof=require('./qa-decision-evidence-stage-proof'),B=require('./report-fact-bindings');
const HEADER=Object.freeze({title:'두 방식에서 확인한 사실',keyJudgment:'두 방식에서 확인한 사실이 다르면 어느 쪽이 앞선다고 볼 수 없습니다.',mood:'reflective'});
const SOURCE_ONLY_KIND='decision-source-only-evidence-stage-v1';
function isSourceOnlyContext(c){if(!c||require('util').types.isProxy(c)||Object.getPrototypeOf(c)!==Object.prototype||!eq(Reflect.ownKeys(c),['kind']))return false;const d=Object.getOwnPropertyDescriptor(c,'kind');return !!d?.enumerable&&Object.hasOwn(d,'value')&&d.value===SOURCE_ONLY_KIND;}
const runStates=new WeakMap(),coverageRecords=new WeakMap();
const FLAG='qaDecisionEvidenceStageLocalV1',KEY='sourceOwnedQaDecisionEvidenceStage',CH='decision',REFS=['natal.month.hidden.壬','natal.year.hidden.丁','natal.year.hidden.戊'],records=new WeakMap();
function offline(){A(process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'QA_DECISION_STAGE_LOCAL_OFFLINE_ONLY')}
// Explicit same-task, same-known-criterion hypothetical scope. No free text or buyer reassignment.
function typed(c){if(!c||Object.getPrototypeOf(c)!==Object.prototype||Reflect.ownKeys(c).length!==4)return null;const d=Object.getOwnPropertyDescriptors(c);if(!['kind','optionA','optionB','comparisonScope'].every(k=>d[k]?.enumerable&&Object.hasOwn(d[k],'value')))return null;if(c.comparisonScope!=='hypothetical-same-recurring-output-same-known-criterion-v1')return null;return Proof.context({kind:c.kind,optionA:c.optionA,optionB:c.optionB})}
function textRow(packet,c){
 const q=Proof.source(packet),ctx=typed(c);if(!q||!ctx)return null;
 const by=new Map(B.build(packet).map(x=>[x.id,x])),atoms=q.sourceRefs.map(ref=>by.get(ref)),[work,shared,wealth]=atoms,where={연지:'태어난 해',월지:'태어난 달',일지:'태어난 날',시지:'태어난 시간'}[shared.position];
 A(where&&atoms.every(x=>x?.layer==='지장간'),'QA_DECISION_STAGE_POSITION');
 const describe=(name,x)=>name+'의 '+(x.resultMeetsKnownCriterion==='yes'?'결과가 기준에 맞았다고 답하셨습니다.':'결과가 기준에 맞았는지는 아직 알 수 없다고 답하셨습니다.')+' '+name+'의 '+(x.repeatResourcesReady==='yes'?'반복할 여건은 마련됐다고 답하셨습니다.':'반복할 여건이 마련됐는지는 아직 알 수 없다고 답하셨습니다.');
 const text='이 보고서의 직업과 금전 풀이에서는 '+where+'의 같은 안쪽 글자가 쓰였습니다. 직업 풀이에서는 배운 지침이 결과물을 만드는 방식에 기준을 두는 관계였고, 금전 풀이에서는 결과물을 내놓는 뜻이 다음 일을 이어 갈 자원과 비용을 관리하는 뜻을 뒷받침하는 관계였습니다. 완성된 결과가 기준에 맞는지와 그 일을 다시 할 여건이 마련됐는지는 서로 다른 질문입니다. 어느 쪽이 더 중요하거나 실제로 이득이 된다고 판단한 것은 아닙니다.\n\n예를 들어 매달 모임 안내문을 만드는 두 방식을 비교한다고 해 봅시다. 한 방식은 시험본이 필요한 내용과 가독성 기준을 충족했지만 다음 달에도 같은 도구와 시간을 확보할 수 있는지는 모를 수 있습니다. 다른 방식은 매달 쓸 도구와 시간이 준비됐지만 시험본이 같은 기준을 만족할지는 아직 모를 수 있습니다. 두 방식에서 확인된 사실이 서로 다르므로 이 상태만으로 같은 정도로 검증됐다거나 어느 쪽이 앞선다고 볼 수는 없습니다.\n\n'+describe('첫 번째 방식',ctx.optionA)+' '+describe('두 번째 방식',ctx.optionB)+' 이는 직접 입력한 내용이며, 사주로 선택 결과를 확인한 것이 아닙니다.';
 return {kind:FLAG,sourceRefs:q.sourceRefs.slice(),label:'결과 확인과 반복할 여건 확인',text,interpretation:'같은 '+shared.position+' 안쪽 '+shared.stem+' 식신을 기존 직업과 금전 풀이가 함께 인용합니다. '+work.position+' 안쪽 '+work.stem+' 정인이 '+shared.position+' '+shared.stem+'에 제한을 두는 방향과 '+shared.position+' '+shared.stem+' 식신이 '+wealth.position+' 안쪽 '+wealth.stem+' 정재를 생하는 방향은 서로 다른 전통 관계입니다. 결과가 알려진 기준에 맞는지와 반복할 여건이 있는지는 다른 확인 대상입니다.',condition:'같은 정기 결과물과 같은 알려진 기준을 전제로 한 가상의 두 방식에서, 한쪽 결과만 확인되었다는 입력과 다른 쪽 반복 여건만 확인되었다는 입력을 비교합니다. 아직 알 수 없음과 충족되지 않음은 다릅니다. 실제 고객 고민에 대한 답을 대체하지 않습니다.',limit:'사주로 실제 결과나 여건, 선택의 우열 또는 성과를 확인하지 않았습니다. 두 글자의 강약이나 실제 작용, 독립된 새 출처나 결제 승인은 판단하지 않습니다.',sourceBinding:q.binding,developmentOnly:true,saleApproved:false};
}
// The old comparison was explicitly hypothetical, not a real user event.
// A distinct private mode can show both comparison conditions without asking
// readers to simulate their own answers. No factual outcome or priority inferred.
function sourceOnlyRow(packet,c){
 const q=Proof.source(packet);if(!q||!isSourceOnlyContext(c))return null;
 const by=new Map(B.build(packet).map(x=>[x.id,x])),[work,shared,wealth]=q.sourceRefs.map(ref=>by.get(ref)),where={연지:'태어난 해',월지:'태어난 달',일지:'태어난 날',시지:'태어난 시간'}[shared.position];
 A(where&&[work,shared,wealth].every(x=>x?.layer==='지장간'),'QA_DECISION_SOURCE_ONLY_POSITION');
 const text='이 보고서의 직업과 금전 풀이에서는 '+where+'의 같은 안쪽 글자가 쓰였습니다. 직업 풀이에서는 배운 지침이 결과물을 만드는 방식에 기준을 두는 관계였고, 금전 풀이에서는 결과물을 내놓는 뜻이 다음 일을 이어 갈 자원과 비용을 관리하는 뜻을 뒷받침하는 관계였습니다. 완성된 결과가 기준에 맞는지와 그 일을 다시 할 여건이 마련됐는지는 서로 다른 질문입니다.\n\n매주 창고에 붙일 재고표를 만드는 두 방식을 비교한다고 가정해 봅시다. 한 방식은 시험 출력한 재고표의 품목 번호와 수량이 기준으로 삼은 재고 기록과 모두 일치했지만 다음 주에도 같은 기기와 시간을 확보할 수 있는지는 아직 확인하지 못한 경우입니다. 다른 방식은 다음 주에 쓸 기기와 시간이 마련됐지만 시험 출력한 표가 같은 기준을 충족하는지는 아직 확인하지 못한 경우입니다. 두 방식에서 확인한 항목이 다르므로 같은 수준으로 검증됐다고 보기는 어렵습니다.\n\n첫 방식에서는 반복할 여건이, 둘째 방식에서는 결과가 기준에 맞는지가 남은 확인 대상입니다. 두 경우는 실제로 확인한 답을 옮긴 것이 아니라 비교를 돕기 위한 가상 예시입니다.';
 return {kind:FLAG,sourceRefs:q.sourceRefs.slice(),label:'한 번 확인한 결과와 반복할 여건',text,interpretation:'같은 '+shared.position+' 안쪽 '+shared.stem+' 식신을 기존 직업과 금전 풀이가 함께 인용합니다. '+work.position+' 안쪽 '+work.stem+' 정인이 '+shared.position+' '+shared.stem+'에 제한을 두는 방향과 '+shared.position+' '+shared.stem+' 식신이 '+wealth.position+' 안쪽 '+wealth.stem+' 정재를 생하는 방향은 서로 다른 전통 관계입니다. 결과가 알려진 기준에 맞는지와 반복할 여건이 있는지는 다른 확인 대상입니다.',condition:'같은 정기 결과물과 같은 알려진 기준을 전제로 한 가상의 두 방식에서 한 방식의 결과가 기준에 맞는 경우와 다른 방식의 반복 여건이 마련된 경우를 비교합니다. 확인하지 않은 항목을 실패로 보지 않습니다. 실제 고객 답변이나 선택 결과는 입력받지 않았습니다.',limit:'기존 직업과 금전 풀이에서 확인한 출처의 관계를 활용했습니다. 실제 결과, 여건, 성과, 선택의 우열, 전통 관계의 강약이나 실제 작용, 독립된 새 출처 및 결제 승인은 판단하지 않습니다.',sourceBinding:q.binding,developmentOnly:true,typedContextRequired:false,actualStatusInferred:false,actualSelectionInferred:false,independentPaidValueApproved:false,saleApproved:false};
}
// Strict paired statuses, available only to the private composite grant.
function compositeTextRow(packet,c){if(isSourceOnlyContext(c))return sourceOnlyRow(packet,c);const r=textRow(packet,c),ctx=typed(c);if(!r||!ctx)return null;
 const split=r.text.lastIndexOf('\n\n');A(split>=0);
 const sentence=(name,x)=>name+' 방식은 '+(x.resultMeetsKnownCriterion==='yes'?'결과가 기준에 맞았지만 반복할 여건은 아직 모른다고 답하셨습니다.':'반복할 여건이 마련됐지만 결과가 기준에 맞았는지는 아직 모른다고 답하셨습니다.');
 return {...r,text:r.text.slice(0,split)+'\n\n'+sentence('첫 번째',ctx.optionA)+' '+sentence('두 번째',ctx.optionB)+' 이는 직접 입력한 내용이며, 사주로 선택 결과를 확인한 것이 아닙니다.'};
}
function compound(c){if(!c||require('node:util').types.isProxy(c)||Object.getPrototypeOf(c)!==Object.prototype||Reflect.ownKeys(c).length!==3)return false;const d=Object.getOwnPropertyDescriptors(c);return ['kind','decision','history'].every(k=>d[k]?.enumerable&&Object.hasOwn(d[k],'value'))&&['decision-atomic-history-v3','decision-atomic-compact-reflection-v4'].includes(d.kind.value)}
function compactCompound(c){return compound(c)&&c.kind==='decision-atomic-compact-reflection-v4'}
function historyRow(packet,c){return compactCompound(c)?require('./qa-decision-followthrough-compact-v2-proof').row(packet,c.history):require('./qa-decision-followthrough-history-proof').row(packet,c.history)}
function historyAdmitted(r,c){return compactCompound(c)?r?.provenance.reflectionComplete===true&&r.provenance.historyComplete===false:r?.provenance.historyComplete===true}

function ctxDecision(c){return compound(c)?c.decision:c;}
function historyForPrompt(p){const e=marker(p);if(!e||!e.compositeOpen?.()||!compound(e.ctx))return null;const r=historyRow(p.facts,e.ctx);A(historyAdmitted(r,e.ctx),'QA_DECISION_HISTORY_PRIVATE_SOURCE');return r;}
function historyPlan(p,trade,row){return row?{...trade,mode:'use-primary',primaryEvidencePath:row.basis.refs[0],evidencePresent:true,negativeEvidence:false,allowedSourceRefs:row.basis.refs.slice(),verifiedFallbackPaths:[],requiredSourceKinds:[],interpretationBoundary:row.basis.limit}:{...trade,mode:'state-limits',evidencePresent:false,allowedSourceRefs:[],requiredSourceKinds:[],verifiedFallbackPaths:[]};}
function marker(p){if(!(FLAG in Object(p)))return null;let e=records.get(p);A(process.env.NODE_ENV==='test'&&Object.hasOwn(p,FLAG)&&p[FLAG]===true&&e?.shared.open&&(!e.owner||runStates.get(e.owner)?.open||e.compositeOpen?.())&&e.hash===hash(p),'QA_DECISION_STAGE_LOCAL_MARKER_UNVERIFIED');return e;}
function prepare(p){let e=marker(p);if(!e)return p;let orig=G.preflight(p.facts)[CH],old=orig.topicTasks.approach,trade=orig.topicTasks.followthrough,actual=p.analysisGuidance.editorialBlueprint[CH];A(old.mode==='use-primary'&&(trade.mode==='use-primary'||(trade.mode==='state-limits'&&trade.evidencePresent===false&&!(trade.allowedSourceRefs||[]).length)));
 const history=historyForPrompt(p); const next={...orig,topicTasks:{...orig.topicTasks,approach:{...old,mode:'use-primary',evidencePresent:true,allowedSourceRefs:e.row.sourceRefs.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:e.row.limit},followthrough:historyPlan(p.facts,trade,history)},activeTopicKeys:history?['approach','followthrough']:['approach']};
 A(eq(actual,orig)||eq(actual,next),'QA_DECISION_STAGE_LOCAL_PLAN_DRIFT');if(eq(actual,next))return p;let v={...p,analysisGuidance:{...p.analysisGuidance,editorialBlueprint:{...p.analysisGuidance.editorialBlueprint,[CH]:next}}};records.set(v,{...e,hash:hash(v)});return v;}
function row(p,src){let e=marker(p);if(!e)return null;let r=e.compositeOpen?.()?compositeTextRow(p.facts,ctxDecision(e.ctx)):textRow(p.facts,e.ctx);A(eq(r,e.row),'QA_DECISION_STAGE_LOCAL_CONTEXT_DRIFT');if(src){let b=B.build(p.facts);A(r.sourceRefs.every(ref=>eq(src[ref],b.find(x=>x.id===ref))),'QA_DECISION_STAGE_LOCAL_SOURCE_DRIFT')}return r;}
function experiment(packet,archive,ctx,mutate){
 offline();const q=Proof.compare(packet,archive,typed(ctx)),r=textRow(packet,ctx);A(q&&r,'QA_DECISION_STAGE_LOCAL_SOURCE_REQUIRED');
 const p={stage:'body',facts:packet,requestedSections:[CH],analysisGuidance:{...G.forRequest([CH],packet.person.mbti),editorialBlueprint:{[CH]:G.preflight(packet)[CH]}},[FLAG]:true};
 const e={shared:{open:true},ctx:structuredClone(ctx),row:r,hash:hash(p)};records.set(p,e);
 try{const W=require('./report-generation-request'),Wire=require('./report-wire'),D=require('./report-response-decoder'),P=require('./report-provider-preflight');let c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);let s=W.schema(p,Wire.schemaFor(p,require('./report-schema.json'))),preflight=P.inspect(p,c,s);A.deepEqual(preflight,[]);
 let raw={chapters:{[CH]:{...HEADER,paragraphs:{approach:{label:r.label,text:r.text,basis:{refs:r.sourceRefs.slice(),interpretation:r.interpretation,condition:r.condition,limit:r.limit}},followthrough:null}}},cover:null,finalJudgment:null};
 if(mutate)mutate(raw);let decoded=D.decode(raw,p);return {row:r,compiled:c,schema:s,preflight,decoded,raw,developmentOnly:true,sameRunOwnershipClaimed:false,authenticatedPaidReceipt:false,saleApproved:false}}
 finally{e.shared.open=false;records.delete(p);}
}
module.exports={FLAG,KEY,CH,HEADER,marker,prepare,row,experiment,textRow,compositeTextRow};

function extendPlan(c,groups,plan,packet){A(!c.plannedIds.includes(CH)&&c.omitted.some(x=>x.id===CH));let ids=c.plannedIds.slice(),i=ids.indexOf('money');A(i>=0);ids.splice(i,0,CH);return {coverage:{...c,plannedIds:ids,groups:[...c.groups,[CH]],omitted:c.omitted.filter(x=>x.id!==CH)},groups:[...groups,[CH]]};}
function buildAdmitted(s){const p=structuredClone(s.plan),orig=p[CH],r=(isSourceOnlyContext(ctxDecision(s.context))?sourceOnlyRow:textRow)(s.packet,ctxDecision(s.context)),history=compound(s.context)?historyRow(s.packet,s.context):null;A(orig.topicTasks.approach.mode==='use-primary'&&['use-primary','state-limits'].includes(orig.topicTasks.followthrough.mode)&&r&&(!compound(s.context)||historyAdmitted(history,s.context)));p[CH]={...orig,topicTasks:{...orig.topicTasks,approach:{...orig.topicTasks.approach,mode:'use-primary',evidencePresent:true,allowedSourceRefs:r.sourceRefs.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:r.limit},followthrough:historyPlan(s.packet,orig.topicTasks.followthrough,history)},activeTopicKeys:history?['approach','followthrough']:['approach']};return p;}
Object.assign(module.exports,require('./report-annual-offline-run-engine').createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,CH,REFS,lastGroup:[CH],contextRow:(packet,c)=>{const r=textRow(packet,c);return r&&eq(r.sourceRefs,REFS)?r:null},prepare,authorizeMark:q=>!!Proof.source(q.facts),registerMarker:(p,m)=>records.set(p,{...m,shared:{open:true}}),getMarker:p=>records.get(p),errorPrefix:'QA_DECISION_STAGE_',extendPlan,verifyOwnership:Proof.verifyPriorRows,buildAdmitted,topicKey:'approach',canonicalOrder:true}));


const synthesisRecords=new WeakMap();
function authorizeSynthesis(s,token,p){
 const v=runStates.get(s);A(v?.open&&v.token===token&&v.authorized?.object===p&&eq(v.authorized.snapshot,p)&&p.stage==='synthesis','QA_DECISION_STAGE_SYNTHESIS_AUTH');
 const sections=p.completedReport?.sections,all=v.batches.flatMap(b=>b.sections),ss=sections?.find(x=>x.id===CH),r=textRow(s.packet,s.context);
 A(eq(p.facts,s.packet)&&v.batches.length===s.groups.length&&eq(sections,s.coverage.plannedIds.map(id=>all.find(x=>x.id===id)))&&Proof.verifyPriorRows(s.packet,all.filter(x=>x.id!==CH))&&Proof.exactRow(s.packet,ss,'approach',r)&&eq(ss.bodyTopics,['approach']),'QA_DECISION_STAGE_SYNTHESIS_SOURCE');
 synthesisRecords.set(p,{owner:s,hash:hash(p)});
}
function synthesisDecisionExcluded(p){const m=synthesisRecords.get(p);if(!m)return false;A((runStates.get(m.owner)?.open||m.compositeOpen?.())&&m.hash===hash(p),'QA_DECISION_STAGE_SYNTHESIS_DRIFT');return true;}
Object.assign(module.exports,{authorizeSynthesis,synthesisDecisionExcluded});

function installCompositeMarker(p,cap){const m=require('./report-annual-offline-run-engine').consumeComposite(cap,p,FLAG);records.set(p,m)}
function installCompositeSynthesis(p,cap){const m=require('./report-annual-offline-run-engine').consumeComposite(cap,p,'qa-composite-synthesis');synthesisRecords.set(p,m)}
function rawCompositeLocal(p){const e=marker(p),r=row(p),h=historyForPrompt(p);A(e?.compositeOpen?.()&&r,'QA_DECISION_STAGE_COMPOSITE_LOCAL');return {chapters:{decision:{...HEADER,paragraphs:{approach:{label:r.label,text:r.text,basis:{refs:r.sourceRefs.slice(),interpretation:r.interpretation,condition:r.condition,limit:r.limit}},followthrough:h?{label:h.label,text:h.text,basis:{refs:h.basis.refs.slice(),interpretation:h.basis.interpretation,condition:h.basis.condition,limit:h.basis.limit}}:null}}},cover:null,finalJudgment:null}}
Object.assign(module.exports,{SOURCE_ONLY_KIND,isSourceOnlyContext,sourceOnlyRow,installCompositeSynthesis,rawCompositeLocal,historyForPrompt,ctxDecision});
Object.assign(module.exports,{installCompositeMarker,getCompositeMarker:p=>{const m=records.get(p);return m&&Object.freeze({owner:m.owner,owned:m.owned})}});

module.exports.compositePlan=(packet,plan,context)=>buildAdmitted({packet,plan,context});

function earningSynthesisProjection(p){const m=synthesisRecords.get(p);if(!m||!require('./qa-money95-composite-run').earningContext(m.owner.context))return null;A(synthesisDecisionExcluded(p),'QA_EARNING_ADDITIVE_SYNTHESIS_OWNER');const H=require('./qa-money-earning-additive-local'),ss=p.completedReport?.sections;A(H.verifyDelivered(p.facts,ss),'QA_EARNING_ADDITIVE_SYNTHESIS_SOURCE');const projected=H.project(p.facts,ss);A(projected);return projected;}
module.exports.earningSynthesisProjection=earningSynthesisProjection;
