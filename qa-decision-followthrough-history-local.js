'use strict';
// Private canonical app compiler/strict decoder path for factual reader history.
// Not a normal delivery, natal evidence, provider request, or paid-topic claim.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,P=require('./qa-decision-followthrough-history-proof'),G=require('./report-analysis-guidance');
const FLAG='qaDecisionFollowthroughHistoryLocalV1',KEY='sourceOwnedQaDecisionFollowthroughHistory',CONTEXT_FIELD='readerFollowthroughHistory',records=new WeakMap();
const HEADER=Object.freeze({title:'지난 결정의 목적과 방법',keyJudgment:'두 시점에 직접 입력한 목적, 조건과 방법의 상태를 별개로 살핍니다.',mood:'reflective'});
function offline(){A.equal(process.env.NODE_ENV,'test');A(!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'FOLLOWTHROUGH_CANONICAL_OFFLINE_ONLY');}
function marker(p){if(!(FLAG in Object(p)))return null;offline();const r=records.get(p);A(r?.shared.open&&Object.hasOwn(p,FLAG)&&p[FLAG]===true&&eq(r.snapshot,p)&&p.stage==='body'&&eq(p.requestedSections,['decision']),'FOLLOWTHROUGH_CANONICAL_MARKER_UNVERIFIED');A(eq(P.row(p.facts,r.context),r.row)&&r.row.provenance.historyComplete,'FOLLOWTHROUGH_CANONICAL_CONTEXT_DRIFT');return r}
function dataLedger(row){const c=row.provenance.inputContext;return Object.fromEntries(row.basis.refs.map(id=>{const value=id.slice('reader_context.followthrough.'.length).split('.').reduce((v,k)=>v[k],c);A(value!==undefined);return [id,{id,kind:'reader-self-report-only',value,calculated:false,actualBehaviorVerified:false,traditionalInference:false,independentPaidValueApproved:false}]}));}
function ledger(p){const r=marker(p);return r?dataLedger(r.row):null;}
function row(p){return marker(p)?.row??null}
function prepare(p){const r=marker(p);if(!r)return p;
 const o=G.preflight(p.facts).decision,f=o.topicTasks.followthrough,a=o.topicTasks.approach;
 A(f.mode==='state-limits'&&f.evidencePresent===false&&!(f.allowedSourceRefs||[]).length);
 const next={...o,anchorTopic:'followthrough',activeTopicKeys:['followthrough'],topicTasks:{approach:{...a,mode:'state-limits',evidencePresent:false,allowedSourceRefs:[],verifiedFallbackPaths:[],requiredSourceKinds:[]},followthrough:{...f,mode:'use-primary',primaryEvidencePath:'reader_context.followthrough.activity',evidencePresent:true,negativeEvidence:false,allowedSourceRefs:r.row.basis.refs.slice(),verifiedFallbackPaths:[],requiredSourceKinds:[],interpretationBoundary:r.row.basis.limit}}};
 const actual=p.analysisGuidance.editorialBlueprint.decision;
 A(eq(actual,o)||eq(actual,next),'FOLLOWTHROUGH_CANONICAL_PLAN_DRIFT');if(eq(actual,next))return p;
 const fixed={...p,analysisGuidance:{...p.analysisGuidance,mbtiReference:null,comparisonContract:null,editorialBlueprint:{decision:next}}};
 records.set(fixed,{...r,snapshot:structuredClone(fixed)});return fixed;
}
function taskRow(p,payload){const r=row(p);if(!r)return null;const l=ledger(p),ch=payload.task.chapters.decision,t=ch?.topics?.followthrough;
 A(ch.anchor==='followthrough'&&ch.topics.approach.mode==='state-limits'&&t?.mode==='use-primary'&&eq(t.allowedSourceRefs,r.basis.refs)&&eq(Object.keys(payload.source),r.basis.refs)&&eq(payload.source,l)&&!ch.readerDecisionContext,'FOLLOWTHROUGH_CANONICAL_TASK_DRIFT');
 t.citableFacts=r.basis.refs.map(id=>l[id]);t[KEY]=r;t.mbtiFocus=null;
 A(payload.task.mbti===null&&payload.task.comparisonContract===null,'FOLLOWTHROUGH_CANONICAL_NO_CHART_MBTI');
 return payload;
}
function mixedRow(p){return require('./qa-decision-evidence-stage-local').historyForPrompt(p);}
function mixedLedger(p){const r=mixedRow(p);return r?dataLedger(r):null}
function mixedTaskRow(p,payload){const r=mixedRow(p);if(!r)return payload;const l=mixedLedger(p),ch=payload.task.chapters.decision,t=ch?.topics?.followthrough;
 A(ch.anchor==='approach'&&ch.topics.approach.mode==='use-primary'&&t?.mode==='use-primary'&&eq(t.allowedSourceRefs,r.basis.refs)&&eq(Object.fromEntries(Object.entries(payload.source).filter(([id])=>id.startsWith('reader_context.followthrough.'))),l)&&!ch.readerDecisionContext,'FOLLOWTHROUGH_MIXED_TASK_DRIFT');t.citableFacts=r.basis.refs.map(id=>l[id]);t[KEY]=r;t.mbtiFocus=null;return payload;
}
function lockSchema(p,result){const r=row(p),mixed=mixedRow(p),selected=r||mixed;if(!selected)return result;const h=result.properties.chapters.properties.decision.properties,q=h.paragraphs.properties,slot=q.followthrough,leaf=mixed?slot.anyOf?.find(x=>x.type==='object')||slot:slot,props=leaf.properties,b=props.basis.properties;
 A((mixed||q.approach.type==='null')&&leaf.type==='object'&&!leaf.anyOf,'FOLLOWTHROUGH_CANONICAL_REQUIRED_SLOT');if(mixed)q.followthrough=leaf;
 if(!mixed)for(const k of ['title','keyJudgment','mood'])h[k].enum=[HEADER[k]];
 for(const k of ['label','text'])props[k].enum=[selected[k]];
 for(const k of ['interpretation','condition','limit'])b[k].enum=[selected.basis[k]];
 b.refs.items.enum=selected.basis.refs.slice();b.refs.minItems=selected.basis.refs.length;b.refs.maxItems=selected.basis.refs.length;
 b.refs.description='직접 입력한 과거 기록의 출처 ID에만 한정합니다. 계산·출생·MBTI 근거가 아닙니다.';
 return result;
}
function raw(p){const r=row(p);A(r);return {chapters:{decision:{...HEADER,paragraphs:{approach:null,followthrough:{label:r.label,text:r.text,basis:{refs:r.basis.refs.slice(),interpretation:r.basis.interpretation,condition:r.basis.condition,limit:r.basis.limit}}}}},cover:null,finalJudgment:null};}
function assertRaw(p,value){if(row(p))A(eq(value,raw(p)),'FOLLOWTHROUGH_CANONICAL_RESPONSE_DRIFT');}
function preflight(p,payload,schema){try{
 const r=row(p);if(!r)return ['followthrough-history-scope-unverified'];
 p=prepare(p);const W=require('./report-generation-request'),T=require('./report-wire'),canonical=W.compile(p),canonicalSchema=W.schema(p,T.schemaFor(p,require('./report-schema.json')));
 if(!eq(payload,canonical)||!eq(schema,canonicalSchema)||!eq(canonical.task.chapters.decision.topics.followthrough[KEY],r)||!eq(canonical.source,ledger(p)))return ['followthrough-history-task-schema-source-drift'];
 return [];
 }catch{return ['followthrough-history-scope-unverified'];}}
function unmarkedForgery(payload){return Object.keys(payload?.source||{}).some(k=>k.startsWith('reader_context.followthrough.'))||Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&Object.hasOwn(t,KEY)));}
function experiment(packet,c,mutate){offline();const x=P.row(packet,c);A(x?.provenance.historyComplete,'FOLLOWTHROUGH_CANONICAL_COMPLETE_HISTORY_REQUIRED');
 const original={stage:'body',facts:structuredClone(packet),requestedSections:['decision'],analysisGuidance:{...G.forRequest(['decision'],packet.person.mbti),editorialBlueprint:{decision:G.preflight(packet).decision}},editorialTask:'직접 입력한 과거 두 시점의 사실 기록만 정리합니다. 사주 또는 성격 유형으로 선택이나 원인을 추정하지 않습니다.',[FLAG]:true};
 const entry={shared:{open:true},context:P.context(c),row:x,snapshot:structuredClone(original)};records.set(original,entry);
 let p=prepare(original);
 try{const W=require('./report-generation-request'),T=require('./report-wire'),D=require('./report-response-decoder'),F=require('./report-provider-preflight'),payload=W.compile(p),schema=W.schema(p,T.schemaFor(p,require('./report-schema.json')));require('./report-instruction-audit').assertTransport(p,payload);A.deepEqual(F.inspect(p,payload,schema),[]);
 const value=raw(p);if(mutate)mutate({raw:value,prompt:p,payload,schema});
 A.deepEqual(F.inspect(p,payload,schema),[],'FOLLOWTHROUGH_CANONICAL_PREFLIGHT_REJECTED');const decoded=D.decode(value,p);
 A.deepEqual(decoded.sections.map(s=>[s.id,s.bodyTopics]),[['decision',['followthrough']]]);A.equal(decoded.sections[0].body[0],x.text);
 A.deepEqual(decoded.sections[0].evidence,[ 'followthrough: '+x.basis.refs.join('; ')+' / 해석: '+x.basis.interpretation+' / 조건: '+x.basis.condition+' / 한계: '+x.basis.limit]);
 return {kind:'offline-followthrough-canonical-local-v1',row:x,payload,schema,raw:value,decoded,preflight:[],sameRunOwnershipClaimed:false,verifiedDelivery:false,full35AdmittedTopicCount:0,additionalPaidTopicCount:0,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,provider:0,merchant:0};
 }finally{entry.shared.open=false;records.delete(original);records.delete(p);}}
module.exports={FLAG,KEY,CONTEXT_FIELD,HEADER,marker,row,ledger,prepare,taskRow,mixedRow,mixedLedger,mixedTaskRow,lockSchema,assertRaw,preflight,unmarkedForgery,experiment};
