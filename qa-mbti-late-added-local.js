'use strict';
// Independent local source/answer contract. Not attached to report generator or entitlement.
const eq=require('node:util').isDeepStrictEqual,H=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const r=x=>require('./'+x),F=r('report-facts-node'),B=r('report-fact-bindings'),E=r('report-paid-interpretive-bridge'),L=r('report-source-ledger'),Q=r('report-quality-node'),G=r('report-analysis-guidance'),O=r('report-native-mbti-difference-omission');
const KIND='qa-mbti-late-added-requirement-v1',REFS=Object.freeze(['natal.month.hidden.戊','natal.month.stem','person.mbti']);
const exact=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>{let d=Object.getOwnPropertyDescriptor(o,k);return d?.enumerable&&Object.hasOwn(d,'value')});
function context(x){
 if(!exact(x,['kind','commonTask','commonTiming','first','second'])||x.kind!==KIND||x.commonTask!=='same-task' || x.commonTiming!=='same-time-allowance')return null;
 const valid=y=>exact(y,['addedRequirement','understanding'])&&['clear','unclear','unknown'].includes(y.addedRequirement)&&['own','help','unknown'].includes(y.understanding);
 if(!valid(x.first)||!valid(x.second))return null;
 return structuredClone(x);
}
function source(p){try{
 if(!p?.calculationInput||p.status!=='ready'||!r('report-calculation-integrity').verify(p).pass||!eq(p,F.build(p.calculationInput,2027))||p.targetYear?.year!==2027||p.calculationInput.birthCountry!=='KR'||p.calculationInput.mbti!==p.person.mbti||p.person.mbti!=='ISFP')return null;
 const all=Object.fromEntries(B.build(p).map(b=>[b.id,b])),a=all[REFS[0]],b=all[REFS[1]],edge=E.exactElementRelation(a,b),x=p.facts.stemConnections.exposure.find(z=>z.hiddenId===REFS[0]);
 if(!eq([a.position,a.layer,a.stem,a.tenGod,a.observedBehavior],['월지','지장간','戊','편관',false])||!eq([b.position,b.layer,b.stem,b.tenGod,b.observedBehavior],['월간','천간','庚','편인',false])||edge.elementalDirection!=='resource'||edge.relativeStrength!=='not-assessed'||edge.realizedEffect!==false||edge.predictedIncomeOrBehavior!==false||x?.position!=='month'||x.layer!=='residual'||x.exactExposure!==false||p.facts.structuralEvidence.monthCommand.mainHiddenStem!=='庚'||p.facts.stemConnections.finalStrengthVerdict!=='not-assessed')return null;
 if(O.ordinaryPlan(p,G.preflight(p)).mbti_contradiction.topicTasks.difference.mode!=='state-limits'||r('report-product-coverage').alreadyPublicDomainReadings(p,{includeSourceRefs:true}).some(z=>z.sourceRefs?.includes(REFS[0])))return null;
 return {kind:KIND,refs:REFS.slice(),roles:[a,b],edge,exposure:x,packetDigest:H(p),traditionalOnly:true,observedBehavior:false,strengthAssessed:false,prediction:false};
 }catch{return null;}
}
function compare(p,sections){try{
 if(!source(p)||!Array.isArray(sections)||!sections.length||Q.verifyEvidenceAgainstFacts({sections},p).errors.length)return null;
 const rows=sections.flatMap(s=>s.bodyTopics.map((t,i)=>({id:s.id+'.'+t,refs:L.usedPaths(s,t),textSha:H(s.body[i]),evidenceSha:H(s.evidence[i])})));
 if(rows.some(z=>!z.refs.length||z.refs.includes(REFS[0])||z.id==='mbti_contradiction.difference')||new Set(rows.map(z=>z.id)).size!==rows.length)return null;
 if(!rows.some(z=>z.id.startsWith('mbti_contradiction.'))||!rows.some(z=>z.id.startsWith('career.')))return null;
 return {kind:'local-comparator-not-same-run-authority',rows,sourceUnowned:true,sectionsSha:H(sections)};
 }catch{return null;}
}
function textRow(p,x){const s=source(p),c=context(x);if(!s||!c)return null;
 const requirement={clear:'뒤늦게 추가된 요구가 무엇인지 분명히 알고 있었다고',unclear:'뒤늦게 추가된 요구가 무엇인지 명확하지 않았다고',unknown:'뒤늦게 추가된 요구가 무엇인지 알았는지는 기억나지 않는다고'};
 const understanding={own:'함께 받은 설명 자료는 스스로 이해했다고',help:'함께 받은 설명 자료를 이해하는 데 추가 설명이 필요했다고',unknown:'함께 받은 설명 자료를 어떻게 이해했는지는 기억나지 않는다고'};
 const sentence=(x,i)=>i+' 번째에는 '+requirement[x.addedRequirement]+' 하셨고, '+understanding[x.understanding]+' 하셨습니다.';
 const unknown=[c.first,c.second].some(x=>Object.values(x).includes('unknown'));
 const a=c.first.addedRequirement===c.second.addedRequirement,b=c.first.understanding===c.second.understanding;
 const conclusion=unknown?'기억나지 않는 부분이 있어 두 경험이 각각 어떻게 달랐는지는 비교하기 어렵습니다.':a&&b?'두 경험에서 요구 내용을 알고 있던 정도와 이해한 방식이 같았다고 답하셨습니다.':a?'요구 내용을 알고 있던 정도는 같았고 이해한 방식은 달랐다고 답하셨습니다.':b?'이해한 방식은 같았고 요구 내용을 알고 있던 정도가 달랐다고 답하셨습니다.':'요구 내용을 알고 있던 정도와 이해한 방식이 모두 달랐다고 답하셨습니다. 어느 한 가지 차이만 따로 떼어 볼 수는 없습니다.';
 return {label:'뒤늦게 추가된 요구와 이해한 방식',text:'태어난 달의 안쪽에는 뜻밖의 요구에 대응하는 뜻, 겉에는 낯선 내용을 스스로 이해하는 뜻이 있습니다. 전통 계산에서는 안쪽 글자가 겉글자를 뒷받침하는 방향입니다. 둘 중 하나가 더 강하다거나 실제로 어떤 결과를 낸다는 뜻은 아닙니다. 같은 일을 같은 시간 안에 하는 동안 새로운 요구를 받았을 때, 무엇을 더 해야 하는지 확인하는 일과 함께 받은 설명 자료를 이해하는 일은 구별됩니다. 입력하신 ISFP의 P가 뜻하는 일정 조정 선호와, 새 요구가 얼마나 분명했는지·그 자료를 어떻게 이해했는지는 서로 다른 질문입니다.\n\n'+sentence(c.first,'첫')+' '+sentence(c.second,'두')+'\n\n'+conclusion+' 이는 기억하신 경험을 비교한 것이며 사주나 MBTI가 원인이었는지, 실제 학습 능력이 어떤지는 판단할 수 없습니다.',basis:{refs:REFS.slice(),interpretation:'출생월 안쪽 잔여 戊 편관에서 월간 庚 편인으로 오행이 생하는 방향입니다. 대응과 독자적 이해의 전통 상징을 함께 살피며 실제 효과나 강약을 판단하지 않습니다. ISFP의 P는 별도 입력 선호입니다.',condition:'동일 과제와 동일 시간 여유에서 뒤늦게 추가된 요구의 명확성과 함께 받은 설명 자료의 이해 방식에 관한 두 경험을 직접 답한 경우만 비교합니다. 각각의 상태를 따로 유지합니다.',limit:'사주·MBTI에 따른 실제 행동, 능력, 인과, 결과 또는 두 경험의 우열을 판단할 수 없습니다.'}};
}
const runs=new WeakMap();
function begin(p,x,sections,token){if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k))||typeof token!=='symbol')throw Error('LOCAL_ONLY');
 const row=textRow(p,x),prior=compare(p,sections);if(!row||!prior)throw Error('LOCAL_SOURCE_OR_CONTEXT');const handle=Object.freeze({});runs.set(handle,{token,packet:structuredClone(p),context:context(x),sections:structuredClone(sections),row,prior,closed:false});return handle;}
function decode(run,token,raw){const x=runs.get(run);if(!x||x.closed||x.token!==token||!eq(textRow(x.packet,x.context),x.row)||!eq(compare(x.packet,x.sections),x.prior)||!eq(raw,x.row))throw Error('LOCAL_ROW_DRIFT');x.closed=true;return {row:structuredClone(x.row),source:source(x.packet),prior:x.prior,developmentOnly:true,sameRunOwnershipClaimed:false,authenticatedPaidReceipt:false,saleApproved:false};}
module.exports={KIND,REFS,source,context,compare,textRow,begin,decode};

// Strict private compiler bridge. Archived comparator never grants delivery
// or same-run authority. This local method only returns strict decoded body.
const A=require('node:assert/strict'),FLAG='paidNativeMbtiReflectionOffline',ID='mbti_contradiction',marks=new WeakMap();
function offline(){A(process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'ALT_MBTI_OFFLINE_ONLY');}
function buildMarked(q){const e=marks.get(q);if(!e)return null;offline();
 A(e.open&&(!e.compositeOpen||e.compositeOpen())&&H(q)===e.digest&&Object.hasOwn(q,FLAG)&&q[FLAG]===true&&q.stage==='body'&&eq(q.requestedSections,[ID]),'ALT_MBTI_MARKER');
 const fresh=textRow(q.facts,e.ctx);A(fresh&&eq(fresh,e.row),'ALT_MBTI_SOURCE_CONTEXT');
 return {kind:'offline-native-mbti-reflection-v1',sourceVersion:KIND+'-local-dev',sourceRefs:REFS.slice(),row:fresh,header:structuredClone(e.header),additionalPaidTopic:false,saleApproved:false,normalRouteProven:false};
}
function experiment(packet,ctx,archive,mutate,mutatePreflight){
 offline();const row=textRow(packet,ctx);A(row&&compare(packet,archive.sections),'ALT_MBTI_COMPARATOR');
 A(eq(archive.meta.chart,packet.chart)&&archive.meta.targetYear===2027,'ALT_MBTI_COMPARATOR_CHART');
 const W=r('report-generation-request'),T=r('report-wire'),D=r('report-response-decoder'),audit=r('report-instruction-audit'),pre=r('report-provider-preflight'),schema0=r('report-schema.json'),auth=r('qa-annual-relation-normal-author');
 const ordinary={stage:'body',facts:packet,requestedSections:[ID],analysisGuidance:{...G.forRequest([ID],packet.person.mbti),editorialBlueprint:{[ID]:O.ordinaryPlan(packet,G.preflight(packet))[ID]}},paidNativeMbtiDimensions:true,paidNativeMbtiDifferenceOmission:true,paidNativeMbtiComparisonReader:true};
 const compiledOrdinary=W.compile(ordinary),schemaOrdinary=W.schema(ordinary,T.schemaFor(ordinary,schema0)),rawOld=auth.response(compiledOrdinary,schemaOrdinary);
 const old=D.decode(rawOld,ordinary).sections[0];
 A(eq(old,archive.sections.find(s=>s.id===ID)),'ALT_MBTI_OLD_ROW_DRIFT');
 const header=r('report-native-mbti-header').effective(ordinary,compiledOrdinary.task.chapters[ID],compiledOrdinary.source);A(header);
 const q={...ordinary,analysisGuidance:{...ordinary.analysisGuidance,editorialBlueprint:{[ID]:G.preflight(packet)[ID]}},[FLAG]:true};delete q.paidNativeMbtiDifferenceOmission;
 const e={open:true,digest:H(q),row:structuredClone(row),ctx:context(ctx),header:structuredClone(header)};marks.set(q,e);
 try{const compiled=W.compile(q),schema=W.schema(q,T.schemaFor(q,schema0));audit.assertTransport(q,compiled);if(mutatePreflight){mutatePreflight(compiled,schema);return pre.inspect(q,compiled,schema);}
 const errors=pre.inspect(q,compiled,schema);A.deepEqual(errors,[]);
 const raw=auth.response(compiled,schema);A.deepEqual(raw.chapters[ID].paragraphs.difference,row);if(mutate)mutate(raw);
 const decoded=D.decode(raw,q).sections[0],i=decoded.bodyTopics.indexOf('difference');A(i>=0&&decoded.body[i]===row.text&&decoded.bodyLabels[i]===row.label);A.deepEqual(L.usedPaths(decoded,'difference'),REFS);
 const stripped=structuredClone(decoded);for(const k of ['bodyTopics','body','bodyLabels','evidence'])stripped[k].splice(i,1);A.deepEqual(stripped,old);
 return {row,old,decoded,compiled,schema,raw,errors,developmentOnly:true,sameRunOwnershipClaimed:false,paid:false,saleApproved:false};
 }finally{e.open=false;marks.delete(q);}
}
module.exports={...module.exports,FLAG,ID,buildMarked,experiment};

function prepare(q){
 const e=marks.get(q);if(!e)return q;buildMarked(q);
 const orig=O.ordinaryPlan(q.facts,G.preflight(q.facts))[ID],next=G.preflight(q.facts)[ID],actual=q.analysisGuidance?.editorialBlueprint?.[ID];
 if(!Object.hasOwn(q,'paidNativeMbtiDifferenceOmission')){A(eq(actual,next),'ALT_MBTI_ADMITTED_PLAN');return q;}
 A(q.paidNativeMbtiDifferenceOmission===true&&eq(actual,orig),'ALT_MBTI_ORIGINAL_PLAN');
 const v={...q,analysisGuidance:{...q.analysisGuidance,editorialBlueprint:{...q.analysisGuidance.editorialBlueprint,[ID]:next}}};delete v.paidNativeMbtiDifferenceOmission;
 marks.set(v,{...e,digest:H(v)});return v;
}
function ordinaryPrompt(q){
 const e=marks.get(q);A(e?.owner&&e.compositeOpen?.()&&Object.hasOwn(q,'paidNativeMbtiDifferenceOmission')&&q.paidNativeMbtiDifferenceOmission===true,'ALT_MBTI_ORIGINAL_PRIVATE');buildMarked(q);const v={...q};delete v[FLAG];return v;
}
function installCompositeMarker(q,cap){offline();const m=r('report-annual-offline-run-engine').consumeComposite(cap,q,FLAG),ordinary={...q};delete ordinary[FLAG];
 const W=r('report-generation-request'),c=W.compile(ordinary),h=r('report-native-mbti-header').effective(ordinary,c.task.chapters[ID],c.source);A(h&&eq(m.row,textRow(q.facts,m.ctx)),'ALT_MBTI_COMPOSITE_HEADER');marks.set(q,{...m,open:true,digest:H(q),header:structuredClone(h)});}
function expectedEvidence(row){return 'difference: natal.month.hidden.戊 (월지 戊 편관); natal.month.stem (월간 庚 편인); person.mbti / 해석: '+row.basis.interpretation+' / 조건: '+row.basis.condition+' / 한계: '+row.basis.limit;}
function verifyRow(packet,sec,row,header=null){const i=sec?.bodyTopics?.indexOf('difference')??-1;return i>=0&&source(packet)&&sec.body[i]===row.text&&sec.bodyLabels[i]===row.label&&eq(L.usedPaths(sec,'difference'),REFS)&&sec.evidence[i]===expectedEvidence(row)&&(!header||(sec.title===header.title&&sec.keyJudgment===header.keyJudgment));}
function stripDifference(sec){const v=structuredClone(sec),i=v.bodyTopics.indexOf('difference');A(i>=0);for(const k of ['bodyTopics','bodyLabels','body','evidence'])v[k].splice(i,1);return v;}
function exactNewRow(q,secs){const x=buildMarked(q);if(!x)return false;A(verifyRow(q.facts,secs.find(s=>s.id===ID),x.row,x.header),'ALT_MBTI_FINAL_ROW');return true;}
Object.assign(module.exports,{prepare,ordinaryPrompt,installCompositeMarker,getCompositeMarker:q=>{const m=marks.get(q);return m&&Object.freeze({owner:m.owner,owned:m.owned})},verifyRow,stripDifference,exactNewRow});
