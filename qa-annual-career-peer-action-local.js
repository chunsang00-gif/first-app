'use strict';
// Development-only exact source proof, not a customer receipt or paid topic.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),G=require('./report-analysis-guidance'),B=require('./report-fact-bindings'),P=require('./report-paid-core-precharge-value');
const FLAG='qaAnnualCareerPeerExceptionLocalV1',KEY='sourceOwnedQaAnnualCareerPeerException',CH='year_2027_career',REFS=['annual.stem','fortune.activeDecade','natal.hour.stem'],KIND='annual-career-peer-exception-v1',records=new WeakMap(),runStates=new WeakMap(),coverageRecords=new WeakMap();
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
function offline(){A(process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'QA_CAREER_PEER_LOCAL_OFFLINE');}
function context(c){if(!c||Object.getPrototypeOf(c)!==Object.prototype||Reflect.ownKeys(c).length!==2)return null;
 for(const k of ['kind','interpretation']){const d=Object.getOwnPropertyDescriptor(c,k);if(!d?.enumerable||!Object.hasOwn(d,'value')||typeof d.value!=='string')return null;}
 if(c.kind!==KIND||!['not-checked','same-reported','different-reported'].includes(c.interpretation))return null;
 return structuredClone(c);
}
function proof(p){try{
 if(!eq(p,F.build(p.calculationInput,2027))||p.status!=='ready'||p.chart.day[0]!=='辛'||p.targetYear.pillar[0]!=='丁'||p.facts.annualTenGods.stemTenGod!=='편관'||!P.inspect(p.calculationInput).eligible)return null;
 const d=p.fortune.activeDecade,s=p.fortune.source;
 if(p.fortune.activeDecadeStatus!=='full-season-contained'||s.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'||s.targetSeasonStartLocal!=='2027-02-04 10:46:18'||s.targetSeasonEndLocalExclusive!=='2028-02-04 16:31:13'||d?.pillar[0]!=='辛'||d.stemTenGod!=='비견')return null;
 if(!eq(p.fortune.decades.filter(x=>x.startLocal<=s.targetSeasonStartLocal&&x.endLocalExclusive>=s.targetSeasonEndLocalExclusive),[d]))return null;
 if(!eq(['year','month','day','hour'].filter(k=>['戊','己'].includes(p.chart[k][0])),['hour'])||p.chart.hour[0]!=='己')return null;
 const b=B.build(p),a=b.find(x=>x.id===REFS[0]),h=b.find(x=>x.id===REFS[2]),g=G.preflight(p),old=g[CH];
 if(a.stem!=='丁'||a.tenGod!=='편관'||h.stem!=='己'||h.tenGod!=='편인'||a.observedBehavior!==false||h.observedBehavior!==false||old.topicTasks.change.mode==='state-limits'||old.topicTasks.action.mode!=='state-limits'||old.topicTasks.change.allowedSourceRefs.includes(REFS[1]))return null;
 const plan=require('./report-chapter-selection').select(require('./report-paid-batch-plan').chapterGroups,g,{mode:'adaptive-v1',readerQuestion:p.person.readerDecision,mbti:p.person.mbti}),groups=require('./report-paid-batch-plan').plan(plan.groups,p.person.readerDecision),career=groups.find(x=>x.includes('career'));
 if(!career||!eq(groups.at(-1),[CH])||!require('./report-native-career-growth-reader').qualify({stage:'body',facts:p,requestedSections:career,paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(career,p.person.mbti),editorialBlueprint:g}}))return null;
 const canon={kind:'annual-career-unexpected-peer-three-edge-v1',chart:p.chart,sourceRefs:REFS.slice(),annual:{stem:a.stem,role:a.tenGod},period:d,hour:{stem:h.stem,role:h.tenGod},edges:['annual-controls-decade','annual-produces-hour','hour-produces-decade'],source:'https://zh.wikisource.org/zh/%E6%BB%B4%E5%A4%A9%E9%AB%93',sourceChapters:['歲運論','通隔論'],actualEfficacyAssessed:false,strengthAssessed:false,prediction:false,saleApproved:false};
 return {...canon,binding:hash({packet:p,canon})};
}catch{return null}}
function contextRow(p,c){const q=proof(p),x=context(c);if(!q||!x)return null;
 const current={'not-checked':'','same-reported':'같은 뜻으로 읽었다고 확인한 상태라는 것은 직접 알려 주신 내용입니다.','different-reported':'서로 다르게 읽었다고 확인한 상태라는 것은 직접 알려 주신 내용입니다.'}[x.interpretation];
 const interpretation='2027년 丁의 편관은 예상 밖의 요구, 검증된 기간 辛의 비견은 동등한 역할이며 丁이 辛을 극합니다. 시간 己의 편인은 독자적 이해를 읽는 뜻입니다. 丁이 己를 생하고 己가 辛을 생하는 두 계산 관계도 확인되지만 실제 조정 효과를 판단하지 않습니다.';
 const condition='검증된 기간 '+q.period.startLocal+'부터 '+q.period.endLocalExclusive+' 직전까지가 2027년 입춘 범위를 포함합니다. 예외 규정을 같은 뜻으로 읽었는지의 확인 상태는 입력된 사실이며 사주로 계산한 사건이 아닙니다.';
 const text='전통 사주에서 올해의 뜻밖의 요구는 현재의 긴 기간에 해당하는 동등한 역할의 뜻을 제한하는 관계로 읽습니다. 올해의 글자가 태어난 시간의 이해에 관한 글자를 뒷받침하고, 그 글자가 다시 동등한 역할의 뜻을 뒷받침하는 관계도 계산됩니다. 실제로 두 사람이 의견을 맞추거나 문제가 해결된다는 뜻은 아닙니다.\n\n같은 확인 권한을 가진 두 사람이 이미 정해진 예외 규정을 한 건에 적용한다고 가정해 봅시다. 한 사람은 해당 규정에 포함된 경우라고 보고, 다른 사람은 규정에서 다루지 않은 경우라고 볼 수도 있습니다. 누가 그 일을 맡을지는 이미 정해져 있어도, 두 사람이 그 규정을 같은 뜻으로 읽었는지는 별개의 문제입니다. 서로 적용한 문구와 그 문구에 해당한다고 본 조건을 비교해 볼 수 있습니다.'+(current?' '+current:'');
 return {kind:FLAG,sourceRefs:REFS.slice(),label:'같은 예외 규정을 다르게 읽을 때',text,interpretation,condition,limit:'실제 업무 성과나 동료 관계와 조정 효과, 개인의 이해 능력이나 역할의 우열을 판단하지 않습니다.',proof:q,developmentOnly:true,saleApproved:false};
}
function marker(p){if(!(FLAG in Object(p)))return null;const e=records.get(p);offline();A(Object.hasOwn(p,FLAG)&&p[FLAG]===true&&e?.shared.open&&(!e.owner||runStates.get(e.owner)?.open)&&e.hash===hash(p),'QA_CAREER_PEER_LOCAL_MARKER');return e;}
function prepare(p){const e=marker(p);if(!e)return p;const orig=G.preflight(p.facts)[CH],old=orig.topicTasks.action,actual=p.analysisGuidance.editorialBlueprint[CH];A(old.mode==='state-limits'&&!old.allowedSourceRefs.length);
 const next={...orig,topicTasks:{...orig.topicTasks,action:{...old,mode:'use-primary',evidencePresent:true,allowedSourceRefs:REFS.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:e.row.limit,annualDomainLimit:e.row.limit}},activeTopicKeys:[...orig.activeTopicKeys,'action']};
 A(eq(actual,orig)||eq(actual,next),'QA_CAREER_PEER_LOCAL_PLAN');if(eq(actual,next))return p;
 const v={...p,analysisGuidance:{...p.analysisGuidance,editorialBlueprint:{...p.analysisGuidance.editorialBlueprint,[CH]:next}}};records.set(v,{...e,hash:hash(v)});return v;
}
function row(p,source){const e=marker(p);if(!e)return null;const fresh=contextRow(p.facts,e.ctx);A(eq(fresh,e.row),'QA_CAREER_PEER_LOCAL_ROW');if(source){const b=B.build(p.facts);A(eq(source[REFS[0]],b.find(x=>x.id===REFS[0]))&&eq(source[REFS[1]],p.facts.fortune.activeDecade)&&eq(source[REFS[2]],b.find(x=>x.id===REFS[2])),'QA_CAREER_PEER_LOCAL_SOURCE_DRIFT');}return fresh;}
function experiment(prompt,raw,ctx,mutate){offline();A(eq(prompt.facts,F.build(prompt.facts.calculationInput,2027))&&eq(prompt.requestedSections,[CH])&&prompt.stage==='body'&&prompt.paidNativeAnnualDomainReader===true,'QA_CAREER_PEER_LOCAL_SCOPE');const r=contextRow(prompt.facts,ctx);A(r,'QA_CAREER_PEER_LOCAL_SOURCE_REQUIRED');
 const p={...structuredClone(prompt),[FLAG]:true},e={shared:{open:true},ctx:structuredClone(ctx),row:r,hash:hash(p)};records.set(p,e);
 try{const W=require('./report-generation-request'),T=require('./report-wire'),D=require('./report-response-decoder'),compiled=W.compile(p),schema=W.schema(p,T.schemaFor(p,require('./report-schema.json')));require('./report-instruction-audit').assertTransport(p,compiled);const preflight=require('./report-provider-preflight').inspect(p,compiled,schema);A.deepEqual(preflight,[]);
 const v=structuredClone(raw);v.chapters[CH].paragraphs.action={label:r.label,text:r.text,basis:{refs:r.sourceRefs.slice(),interpretation:r.interpretation,condition:r.condition,limit:r.limit}};if(mutate)mutate(v);
 return {row:r,compiled,schema,preflight,raw:v,decoded:D.decode(v,p)};
 }finally{e.shared.open=false;}}
module.exports={FLAG,KEY,CH,REFS,KIND,contextRow,proof,prepare,row,experiment};

Object.assign(module.exports,require('./report-annual-offline-run-engine').createAnnualOfflineRunEngine({
 runStates,coverageRecords,FLAG,CH,REFS,lastGroup:[CH],contextRow,prepare,
 authorizeMark:q=>q.paidNativeAnnualDomainReader===true,
 registerMarker:(p,m)=>records.set(p,{...m,shared:{open:true}}),getMarker:p=>records.get(p),errorPrefix:'QA_CAREER_PEER_',
 // The ordinary reader already applies an exact source-owned legacy
 // concrete reader for this one relation pair. Verify the transition
 // independently from freshly decoded data; never accept caller output.
 approvedTransition(packet,prompt,sections){
  if(!eq(prompt.requestedSections,['relationship']))return sections;
  A(eq(sections.map(s=>s.id),['relationship']),'QA_CAREER_PEER_ADAPTER_SCOPE');
  const s=sections[0],roles=new Map(B.build(packet).map(x=>[x.id,x.tenGod]));
  const paths=require('./report-source-ledger').usedPaths(s,'closeness');
  if(!eq(paths,['natal.day.hidden.壬','natal.day.hidden.甲'])||roles.get(paths[0])!=='상관'||roles.get(paths[1])!=='정재')return sections;
  const before=structuredClone(s);const changed=require('./report-paid-concrete-readings').edit(s,roles,prompt.paidNativeRelationshipPairReader===true?prompt:null);
  A(eq(changed,['closeness'])&&eq(s.evidence,before.evidence)&&eq(s.bodyTopics,before.bodyTopics)&&eq(s.bodyLabels,before.bodyLabels)&&eq(s.body.slice(1),before.body.slice(1)),'QA_CAREER_PEER_ADAPTER_DRIFT');
  return sections;
 },
 assertOwnership(s,used){
  A(used.some(x=>x.id==='career.growth'&&x.refs.includes('natal.hour.stem')),'QA_CAREER_PEER_PRIOR_GROWTH');
  for(const pair of [[REFS[0],REFS[1]],[REFS[0],REFS[2]],[REFS[1],REFS[2]]])A(!used.some(x=>pair.every(r=>x.refs.includes(r))),'QA_CAREER_PEER_PRIOR_PAIR');
 }
}));
