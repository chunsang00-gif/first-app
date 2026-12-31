'use strict';
// Isolated local compiler/decoder experiment ONLY. The previously delivered
// paragraph is a comparator, not same-run authority or paid receipt.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,crypto=require('node:crypto');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),D=require('./report-paid-annual-decade-day-context'),R=require('./report-branch-relations'),V=require('./qa-annual-relation-graph'),P=require('./report-paid-core-precharge-value');
const runStates=new WeakMap(),coverageRecords=new WeakMap();
const FLAG='qaAnnualRelationshipConditionsLocalV1',KEY='sourceOwnedQaAnnualRelationshipConditions',CH='year_2027_relationship',REFS=['facts.targetYearBranchContext.annualContext.day','fortune.activeDecade'],records=new WeakMap();
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function offline(){A(process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'QA_RELATION_LOCAL_OFFLINE_ONLY')}
function context(c){if(!c||Object.getPrototypeOf(c)!==Object.prototype)return null;
 const keys=['kind','sameRecord','internalPurpose','publicSummaryPurpose','safety','willingness','compatibility'];
 if(Reflect.ownKeys(c).length!==keys.length)return null;for(let k of keys){let d=Object.getOwnPropertyDescriptor(c,k);if(!d?.enumerable||!Object.hasOwn(d,'value')||typeof d.value!=='string')return null;}
 if(c.kind!=='annual-relation-shared-record-v1'||c.sameRecord!=='same-record-confirmed'||c.internalPurpose!=='separate-voluntary-internal-record-purpose-reported'||c.publicSummaryPurpose!=='separate-voluntary-public-summary-purpose-reported'||c.safety!=='confirmed'||c.willingness!=='confirmed'||!['not-checked','compatible-reported','shared-restriction-reported'].includes(c.compatibility))return null;
 return structuredClone(c);
}
function proof(p){try{const q=F.build(p.calculationInput,2027),d=D.candidate(p),v=V.proof(p,'relationship');
 if(!eq(p,q)||!d||!v||!P.inspect(p.calculationInput).eligible||!eq(d.sourceRefs,REFS))return null;
 const a=p.facts.targetYearBranchContext.annualContext.day,b=p.fortune.activeDecade,period=b.pillar[1];
 if(a.dayBranch!=='午'||a.annualBranch!=='未'||period!=='子'||!eq(R.pairRelations(a.annualBranch,period),['해'])||!eq(R.pairRelations(a.dayBranch,a.annualBranch),['육합'])||!eq(R.pairRelations(a.dayBranch,period),['충']))return null;
 const canon={kind:'annual-relationship-third-edge-source-v1',sourceRefs:REFS.slice(),oldAtoms:[['day.午','annual.未','육합'],['day.午','period.子','충']],newAtom:['annual.未','period.子','해'],annual:p.targetYear.pillar,period:b,chart:p.chart,additionalSourceRefCount:0,actualHarmPredicted:false,actualConsentVerified:false,efficacyAssessed:false,saleApproved:false};return {...canon,binding:hash({packet:p,canon})};
 }catch{return null}}
function contextRow(p,c){let q=proof(p),x=context(c);if(!q||!x)return null;
 const interpretation='검증된 출생일 午와 2027년 未의 육합, 출생일 午와 대운 子의 충 외에 2027년 未와 대운 子 사이의 해 관계가 추가로 표에 표시됩니다. 세 번째 관계의 위치쌍은 출생일과 연결된 앞의 두 위치쌍과 서로 다릅니다. 실제 해로움, 관계의 우열이나 작용을 확정할 수 없습니다.';
 const condition='검증된 기간 '+q.period.startLocal+'부터 '+q.period.endLocalExclusive+' 직전까지 2027년 입춘 범위를 포함합니다. 같은 기록에 대한 서로 별개의 두 자발적 사용 목적과 조건의 확인 상태는 본인이 입력한 정보이며 사주로 확인한 동의가 아닙니다.';
 const status={'not-checked':'두 목적에 붙은 조건이 함께 적용될 수 있는지는 아직 확인하지 않았다고 알려 주셨습니다.','compatible-reported':'두 목적의 조건을 함께 적용할 수 있다고 확인했다고 알려 주셨습니다.','shared-restriction-reported':'두 목적에 공통으로 적용되는 제한이 있다고 확인했다고 알려 주셨습니다.'}[x.compatibility];
 const text='앞에서는 태어난 날이 올해와 긴 기간에 각각 어떤 관계를 이루는지 살폈습니다. 이 사주에서는 올해와 그 긴 기간의 글자 사이에도 앞의 짝이나 맞섬과 다른 별도 관계가 표시됩니다. 각각의 관계를 확인하는 일과 그 관계들을 함께 살피는 일은 구별됩니다. 어느 관계가 더 강한지, 실제로 갈등이 생기는지는 판단하지 않습니다.\n\n예를 들어 모임 기록을 내부용으로 남기는 데 동의하고, 별도로 공개할 요약문을 만드는 데에도 동의했다고 해 봅시다. 두 목적에 모두 동의했더라도 내부 기록 중 어떤 내용까지 공개용 요약문에 담을 수 있는지는 각 약속에 붙은 조건을 함께 살펴야 알 수 있습니다. '+status+' 실제 어떤 내용에 동의했는지, 공개할 권한이 있는지는 이 풀이로 알 수 없습니다.';
 return {kind:FLAG,sourceRefs:REFS.slice(),label:'두 약속의 조건을 함께 지킬 수 있을까?',text,interpretation,condition,limit:'관계의 실제 피해나 갈등·성패·우열·효능, 실제 타인의 동의나 공개 권한을 판단하지 않습니다. 특정 정보 공유를 권장하지 않습니다.',proof:q,developmentOnly:true,saleApproved:false}
}
function marker(p){if(!(FLAG in Object(p)))return null;let e=records.get(p);A(process.env.NODE_ENV==='test'&&Object.hasOwn(p,FLAG)&&p[FLAG]===true&&e?.shared.open&&(!e.owner||runStates.get(e.owner)?.open)&&e.hash===hash(p),'QA_RELATION_LOCAL_MARKER_UNVERIFIED');return e;}
function prepare(p){let e=marker(p);if(!e)return p;let orig=G.preflight(p.facts)[CH],old=orig.topicTasks.action,actual=p.analysisGuidance.editorialBlueprint[CH];A(old.mode==='state-limits'&&old.allowedSourceRefs.length===0);
 const next={...orig,topicTasks:{...orig.topicTasks,action:{...old,mode:'use-primary',evidencePresent:true,allowedSourceRefs:REFS.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:e.row.limit,annualDomainLimit:e.row.limit}},activeTopicKeys:[...orig.activeTopicKeys,'action']};
 A(eq(actual,orig)||eq(actual,next),'QA_RELATION_LOCAL_PLAN_DRIFT');if(eq(actual,next))return p;
 let v={...p,analysisGuidance:{...p.analysisGuidance,editorialBlueprint:{...p.analysisGuidance.editorialBlueprint,[CH]:next}}};records.set(v,{...e,hash:hash(v)});return v;}
function row(p,src){let e=marker(p);if(!e)return null;let r=contextRow(p.facts,e.ctx);A(eq(r,e.row),'QA_RELATION_LOCAL_CONTEXT_DRIFT');if(src)A(eq(src[REFS[0]],p.facts.facts.targetYearBranchContext.annualContext.day)&&eq(src[REFS[1]],p.facts.fortune.activeDecade),'QA_RELATION_LOCAL_SOURCE_DRIFT');return r;}
function experiment(prompt,raw,ctx,mutate){offline();A(eq(prompt.facts,F.build(prompt.facts.calculationInput,2027))&&eq(prompt.requestedSections,[CH])&&prompt.stage==='body','QA_RELATION_LOCAL_SCOPE');let r=contextRow(prompt.facts,ctx);A(r,'QA_RELATION_LOCAL_SOURCE_REQUIRED');let p={...structuredClone(prompt),[FLAG]:true},e={shared:{open:true},ctx:structuredClone(ctx),row:r,hash:hash(p)};records.set(p,e);
try{const W=require('./report-generation-request'),Wire=require('./report-wire'),D=require('./report-response-decoder'),P=require('./report-provider-preflight');let c=W.compile(p);require('./report-instruction-audit').assertTransport(p,c);let s=W.schema(p,Wire.schemaFor(p,require('./report-schema.json'))),preflight=P.inspect(p,c,s);A.deepEqual(preflight,[]);let q=structuredClone(raw);q.chapters[CH].paragraphs.action={label:r.label,text:r.text,basis:{refs:r.sourceRefs.slice(),interpretation:r.interpretation,condition:r.condition,limit:r.limit}};if(mutate)mutate(q);let decoded=D.decode(q,p);return {row:r,compiled:c,schema:s,preflight,decoded,raw:q,developmentOnly:true,sameRunOwnershipClaimed:false,authenticatedPaidReceipt:false,saleApproved:false}}
finally{e.shared.open=false;records.delete(p);}}
module.exports={FLAG,KEY,CH,marker,prepare,row,experiment,contextRow,proof,context};

Object.assign(module.exports,require('./report-annual-offline-run-engine').createAnnualOfflineRunEngine({runStates,coverageRecords,FLAG,CH,REFS,lastGroup:[CH],contextRow,prepare,authorizeMark:q=>!!D.candidate(q.facts),registerMarker:(p,m)=>records.set(p,{...m,shared:{open:true}}),getMarker:p=>records.get(p),errorPrefix:'QA_RELATION_'}));
