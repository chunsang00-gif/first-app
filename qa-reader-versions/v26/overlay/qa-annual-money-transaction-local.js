'use strict';
// Isolated offline research proof. Never imported into ordinary delivery or
// exposed as public input. Retained report compares meaning only; it is not
// evidence of current-run source ownership.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,C=require('node:crypto');
const F=require('./report-facts-node'),I=require('./report-calculation-integrity'),
 G=require('./report-analysis-guidance'),B=require('./report-fact-bindings'),
 E=require('./report-paid-interpretive-bridge'),L=require('./report-source-ledger');
const KIND='annual-money-transaction-revision-v1', TOPIC='year_2027_money.change',
 FLAG=Symbol('private-annual-money-transaction'), records=new WeakMap();
const REFS=Object.freeze(['annual.stem','natal.hour.hidden.辛','natal.year.hidden.壬']);
const TYPED=Object.freeze(['reader_context.annualMoneyTransaction.sameDeliverable','reader_context.annualMoneyTransaction.includedInOriginalAmount','reader_context.annualMoneyTransaction.separateAmountAndSettlementSpecified']);
const START='2027-02-04 10:46:18', END='2028-02-04 16:31:13';
const ARCHIVE='485d731e36877b60b5ff2ea0510146f2ab837b029aac52ab6d5ed0b19b980cdb';
const REPORT='fe08e67e0b338fcc1a9b930382effce7940b31d14c18582c2e66262f3ee93d4b';
// Exact archived comparator's input binding, not a runtime/profile admission rule.
const COMPARATOR_INPUT='135119dff0ceaa372351efdcd53f9ba3f939a32c354248af026e3571a902cbf1';
const SOURCE_ONLY_KIND='qa-annual-money-source-only-revision-v1';
function isSourceOnlyContext(x){return plain(x,['kind'])&&x.kind===SOURCE_ONLY_KIND;}
const statuses=new Set(['yes','no','unknown']);
const hash=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function plain(x,keys){return !!x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return d?.enumerable&&Object.hasOwn(d,'value');});}
function context(x){if(isSourceOnlyContext(x))return {kind:SOURCE_ONLY_KIND};if(!plain(x,['kind','optIn','sameDeliverable','includedInOriginalAmount','separateAmountAndSettlementSpecified'])||x.kind!==KIND||x.optIn!==true||x.sameDeliverable!==true||!statuses.has(x.includedInOriginalAmount)||!statuses.has(x.separateAmountAndSettlementSpecified))return null;return {kind:KIND,optIn:true,sameDeliverable:true,includedInOriginalAmount:x.includedInOriginalAmount,separateAmountAndSettlementSpecified:x.separateAmountAndSettlementSpecified};}
function offline(){A.equal(process.env.NODE_ENV,'test');A(!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k)),'ANNUAL_MONEY_TRANSACTION_OFFLINE_ONLY');}
function graph(p){try{
 if(p?.status!=='ready'||p.calculationInput?.calendar!=='solar'||p.calculationInput.birthCountry!=='KR'||p.targetYear?.year!==2027||p.targetYear.pillar!=='丁未'||!eq(p,F.build(p.calculationInput,2027))||!I.verify(p).pass)return null;
 const f=p.fortune,d=f.activeDecade,s=f.source;
 if(f.status!=='complete'||f.activeDecadeStatus!=='full-season-contained'||s.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'||s.targetSeasonStartLocal!==START||s.targetSeasonEndLocalExclusive!==END||!d||!eq(f.decades.filter(x=>x.startLocal<=START&&x.endLocalExclusive>=END),[d]))return null;
 const bindings=B.build(p), [a,h,y]=REFS.map(id=>bindings.find(z=>z.id===id));
 if(!a||!h||!y||a.stem!=='丁'||a.tenGod!=='편인'||h.stem!=='辛'||h.tenGod!=='식신'||h.layer!=='지장간'||h.position!=='시지'||y.stem!=='壬'||y.tenGod!=='정재'||y.layer!=='지장간'||y.position!=='연지'||[a,h,y].some(z=>z.observedBehavior!==false||z.interpretationScope!=='traditional-symbol-only'))return null;
 const visible=p.facts.structuralEvidence.visibleStems;if(visible.some(z=>z.stem===h.stem||z.stem===y.stem))return null;
 const edges=[[a,h],[h,y],[y,a]].map(pair=>E.exactElementRelation(...pair));
 if(!eq(edges.map(e=>e.elementalDirection),['control-on-day','resource','control-on-day'])||edges.some(e=>e.relativeStrength!=='not-assessed'||e.realizedEffect!==false||e.predictedIncomeOrBehavior!==false))return null;
 const m=G.preflight(p).year_2027_money;
 if(m.hasGroundedTopic!==false||m.anchorTopic!==null||m.activeTopicKeys.length||['change','action'].some(t=>m.topicTasks[t].mode!=='state-limits'||m.topicTasks[t].evidencePresent!==false||m.topicTasks[t].allowedSourceRefs.length))return null;
 return {annual:a,hourHidden:h,yearHidden:y,edges,hiddenHourXinExposed:false,hiddenYearRenExposed:false,season:{startLocal:START,endLocalExclusive:END,selectionPolicy:s.selectionPolicy},activeDecade:structuredClone(d),historicalMethod:{source:'子平真詮 〈論食神〉',url:'https://www.donglishuzhai.net/chapter/3750.html',scope:'conditional symbolic element interactions only; outcome discussion requires whole pattern/conditions including exposed wealth, not assessed here'},ordinaryMoneyOmitted:true,relativeStrengthAssessed:false,wholePatternAssessed:false,reliefEstablished:false,actualOutcomePredicted:false};
 }catch{return null}}
function priorComparator(p,archive){try{
 if(hash(p.calculationInput)!==COMPARATOR_INPUT||p.fortune?.activeDecade?.pillar!=='乙亥'||p.fortune.activeDecade.startLocal!=='2019-04-06 02:20:00'||p.fortune.activeDecade.endLocalExclusive!=='2029-04-06 02:20:00'||hash(archive)!==ARCHIVE||archive.result?.status!=='ready'||archive.result.saleApproved!==false||archive.result.authenticatedPaidReceipt!==false||archive.result.independentPaidValueApproved!==false)return null;
 const r=archive.result.report;if(hash(r)!==REPORT||!eq(r.meta.chart,p.chart)||r.meta.targetYear!==2027||r.meta.readerDecision!==p.person.readerDecision||r.meta.deliveryContract.actualTopicCount!==20||r.meta.deliveryContract.actualChapterCount!==9||r.meta.deliveryContract.developmentOnly!==true)return null;
 const rows=r.sections.flatMap(s=>s.bodyTopics.map((t,i)=>({topic:s.id+'.'+t,refs:L.usedPaths(s,t),bodySha:hash(s.body[i]),labelSha:hash(s.bodyLabels[i])})));
 if(rows.length!==20||new Set(rows.map(x=>x.topic)).size!==20||rows.some(r=>r.topic.startsWith('year_2027_money.')))return null;
 const by=t=>rows.find(z=>z.topic===t),pairs=[[REFS[0],REFS[1]],[REFS[1],REFS[2]],[REFS[2],REFS[0]]];
 const owners=pairs.map(([a,b])=>rows.filter(z=>z.refs.includes(a)&&z.refs.includes(b)).map(z=>z.topic));
 if(!eq(by('money.earning')?.refs,REFS.slice(1))||!eq(by('decision.approach')?.refs,['natal.month.hidden.丙',...REFS.slice(1)])||!eq(by('year_2027_career.change')?.refs,['annual.stem','natal.month.hidden.丙'])||!eq(owners,[[],['decision.approach','money.earning'],[]]))return null;
 return {reportSha:REPORT,actualTopics:20,pairOwners:owners,priorNatalPairAlreadyInterpreted:true,priorAnnualPairsOwned:false,comparisonOnly:true,exactArchivedInputBinding:COMPARATOR_INPUT,sameRunAuthority:false,rows};
 }catch{return null}}
function proof(p,archive,raw){try{
 const c=context(raw),g=graph(p),prior=priorComparator(p,archive);
 if(!c||isSourceOnlyContext(c)||!g||!prior||require('./report-paid-reader-question-domain').chosenDomain(p.person.readerDecision)!=='money')return null;
 return {kind:'local-annual-money-transaction-proof-v1',topic:TOPIC,traditional:g,priorComparison:prior,inputContext:c,sourceRefs:REFS.slice(),typedRefs:TYPED.slice(),inputComplete:c.includedInOriginalAmount!=='unknown'&&c.separateAmountAndSettlementSpecified!=='unknown',traditionalIndependentPaidValueApproved:false,selfReportOnlyStatus:true,actualTransactionVerified:false,actualPaymentPredicted:false,buyerQuestionReplacement:false,binding:hash({packet:p,priorReport:REPORT,context:c,kind:KIND}),developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,full35AdmittedTopicCount:0,additionalPaidTopicCount:0,saleApproved:false};
 }catch{return null}}
function row(p,archive,raw){return rowFromProof(proof(p,archive,raw));}
function rowFromProof(q){if(!q)return null;
 const c=q.inputContext,one={yes:'처음 정한 금액에 수정분이 포함된다고 적으셨습니다.',no:'처음 정한 금액에 수정분이 포함되지 않는다고 적으셨습니다.',unknown:'처음 정한 금액에 수정분이 포함되는지는 아직 모른다고 적으셨습니다.'}[c.includedInOriginalAmount];
 const two={yes:'별도 수정 금액과 정산 조건이 함께 명시되어 있다고 적으셨습니다.',no:'별도 수정 금액과 정산 조건이 함께 명시되지는 않았다고 적으셨습니다. 어느 항목이 빠졌는지는 이 답변으로 알 수 없습니다.',unknown:'별도 수정 금액과 정산 조건이 함께 명시되었는지는 아직 모른다고 적으셨습니다.'}[c.separateAmountAndSettlementSpecified];
 return {topic:TOPIC,title:'2027년 금액과 수정 범위',keyJudgment:'처음 정한 금액에 포함되는 수정분과 별도로 정산할 조건은 다른 질문입니다.',label:'수정에 대응하는 금액과 정산 조건',text:[
 '2027년의 겉글자는 낯선 내용을 이해하는 뜻과 관련됩니다. 전통 관계표에서는 이 글자가 태어난 시간 안쪽의 결과물을 만들어 내는 뜻에 제한을 두는 방향입니다. 그 결과물을 만드는 뜻과 태어난 해 안쪽의 꾸준히 관리하는 자원이라는 뜻이 이어지는 방향은 앞의 금전과 결정 풀이에서도 살펴봤습니다. 올해에는 태어난 해의 꾸준히 관리하는 자원이라는 뜻이 2027년 겉글자에 제한을 두는 방향도 계산됩니다. 세 관계의 실제 작용이나 어느 쪽이 강한지는 판정하지 않았습니다.',
 '예를 들어 안내 그림 한 장을 만들기로 했을 때, 같은 결과물을 수정하는 일에서 처음 정한 금액에 수정분이 포함되는지와 수정분을 별도 금액으로 정산하기로 했는지는 각각 어떻게 적혀 있을까요? 여기서는 수정의 품질이나 작업을 더 맡을 책임이 아니라, 대가가 어떤 범위의 결과물에 대응하는지를 살펴봅니다. 두 조건 중 하나를 알아도 다른 조건은 자동으로 정해지지 않습니다.',
 one+' '+two+' 이 두 답변은 직접 입력한 내용이며 사주로 거래 조건을 알아낸 것이 아닙니다. 실제 입금, 지출, 수익이나 손해 및 어느 조건이 유리한지는 판단하지 않습니다.'
 ].join('\n\n'),basis:{kind:'traditional-symbol-plus-explicit-self-report',refs:q.sourceRefs.slice(),typedRefs:q.typedRefs.slice(),interpretation:'2027년 丁 편인이 natal.hour.hidden.辛 식신을 극하고, 辛 식신은 natal.year.hidden.壬 정재를 생하며, 壬 정재가 2027년 丁 편인을 극하는 방향을 각각 확인합니다. 기존 금전 및 결정 풀이의 natal 辛→壬 관계를 독립 새 근거로 다시 세지 않습니다. 세 방향으로부터 실제 거래 조건을 추정하지 않습니다.',condition:'KST 2027년 입춘 '+START+'부터 '+END+' 직전까지가 계산된 '+q.traditional.activeDecade.startLocal+'부터 '+q.traditional.activeDecade.endLocalExclusive+' 직전까지의 대운에 포함됩니다. 두 숨은 글자는 출생 사주 겉글자에 드러나지 않으며 전통 문헌의 격국·투간·강약을 근거로 한 결과 해석은 적용하지 않습니다. 같은 결과물에 대한 금액 관련 두 확인 상태는 직접 선택한 별도의 입력입니다.',limit:'전통 계산의 위치·방향만 확인했습니다. 실제 변경·수정·합의·입금, 금전 결과, 손실·이득, 완성도, 누가 책임을 맡을지, 격·강약·해소 여부나 추천은 판단하지 않습니다. 미확인과 미명시는 다르며 어느 응답도 다른 응답을 결정하지 않습니다.'},provenance:q};
}
function decodeLocal(prompt,raw){offline();const e=records.get(prompt);A(e?.open&&prompt[FLAG]===e.token&&Object.isFrozen(prompt),'ANNUAL_MONEY_TRANSACTION_PRIVATE_PROMPT');const fresh=row(e.p,e.archive,e.c);A(eq(fresh,e.expected)&&eq(raw,fresh),'ANNUAL_MONEY_TRANSACTION_ROW_DRIFT');e.open=false;return structuredClone(fresh);}
function experiment(packet,archive,c,mutate){offline();const expected=row(packet,archive,c);A(expected,'ANNUAL_MONEY_TRANSACTION_SOURCE_REQUIRED');const token=Symbol(),prompt=Object.freeze({kind:'private-annual-money-transaction-local',[FLAG]:token}),e={open:true,token,p:structuredClone(packet),archive:structuredClone(archive),c:context(c),expected:structuredClone(expected)};records.set(prompt,e);try{const raw=structuredClone(expected);if(mutate)mutate(raw);return {kind:'local-annual-money-transaction-candidate-v1',row:decodeLocal(prompt,raw),localStrictDecode:true,sameRunOwnershipClaimed:false,verifiedDelivery:false,full35AdmittedTopicCount:0,additionalPaidTopicCount:0,provider:0,merchant:0,saleApproved:false};}finally{e.open=false;records.delete(prompt);}}
module.exports={KIND,REFS,TYPED,context,graph,priorComparator,proof,row,decodeLocal,experiment};

// This distinct private local capability is intentionally NOT a full runner.
// It only proves exact compiled task/schema/raw/decoder. No generation API.
const MARK='qaAnnualMoneyTransactionLocalV1',KEY='sourceOwnedQaAnnualMoneyTransaction',CH='year_2027_money', canonicalRecords=new WeakMap();
function flat(p,archive,c){return flatRow(row(p,archive,c));}
function flatRow(r){if(!r?.provenance.inputComplete)return null;return {kind:MARK,title:r.title,keyJudgment:r.keyJudgment,mood:'reflective',label:r.label,text:r.text,sourceRefs:r.basis.refs.slice(),typedRefs:r.basis.typedRefs.slice(),interpretation:r.basis.interpretation,condition:r.basis.condition,limit:r.basis.limit,proof:r.provenance,developmentOnly:true,verifiedDelivery:false,saleApproved:false};}
function canonicalMarker(p){if(!(MARK in Object(p)))return null;offline();const e=canonicalRecords.get(p);A(e?.shared.open&&(!e.compositeOpen||e.compositeOpen())&&Object.hasOwn(p,MARK)&&p[MARK]===true&&e.digest===hash(p)&&eq(p.requestedSections,[CH])&&p.stage==='body'&&!('paidNativeAnnualDomainReader' in p),'ANNUAL_MONEY_TRANSACTION_CANONICAL_MARKER');return e;}
function plan(p,r){const o=G.preflight(p)[CH];A(o.hasGroundedTopic===false&&o.anchorTopic===null&&['change','action'].every(k=>o.topicTasks[k].mode==='state-limits'&&!o.topicTasks[k].allowedSourceRefs.length),'ANNUAL_MONEY_TRANSACTION_ORDINARY_SCOPE');return {...o,requiredMode:'use-primary',evidencePresent:true,anchorTopic:'change',activeTopicKeys:['change'],hasGroundedTopic:true,topicTasks:{...o.topicTasks,change:{...o.topicTasks.change,question:'2027년 전통 관계와 같은 결과물에 대한 수정 금액·정산 조건을 구별',primaryEvidencePath:'facts.annualTenGods',mode:'use-primary',evidencePresent:true,allowedSourceRefs:REFS.slice(),requiredSourceKinds:[],verifiedFallbackPaths:[],interpretationBoundary:r.limit,annualDomainLimit:r.limit}}};}
function prepare(p){const e=canonicalMarker(p);if(!e)return p;const o=G.preflight(p.facts)[CH],n=plan(p.facts,e.fixed),actual=p.analysisGuidance.editorialBlueprint[CH];A(eq(actual,o)||eq(actual,n),'ANNUAL_MONEY_TRANSACTION_CANONICAL_PLAN');if(eq(actual,n))return p;const q={...p,analysisGuidance:{...p.analysisGuidance,editorialBlueprint:{...p.analysisGuidance.editorialBlueprint,[CH]:n}}};canonicalRecords.set(q,{...e,digest:hash(q)});return q;}
function markedRow(p,src){const e=canonicalMarker(p);if(!e)return null;const r=e.owner?currentFlat(p.facts,e.ctx):flat(p.facts,e.archive,e.ctx);A(r&&eq(r,e.fixed),'ANNUAL_MONEY_TRANSACTION_CANONICAL_ROW');if(src){const b=B.build(p.facts);A(REFS.every(id=>eq(src[id],b.find(x=>x.id===id))),'ANNUAL_MONEY_TRANSACTION_CANONICAL_SOURCE');}return r;}
function canonicalExperiment(p,archive,c,mutate,mutatePreflight){offline();const fixed=flat(p,archive,c);A(fixed,'ANNUAL_MONEY_TRANSACTION_COMPLETE_CONTEXT_REQUIRED');let q={stage:'body',facts:structuredClone(p),requestedSections:[CH],analysisGuidance:{...G.forRequest([CH],p.person.mbti),editorialBlueprint:{[CH]:G.preflight(p)[CH]}},[MARK]:true};const e={shared:{open:true},ctx:context(c),archive:structuredClone(archive),fixed,digest:hash(q)};canonicalRecords.set(q,e);q=prepare(q);
 try{const W=require('./report-generation-request'),T=require('./report-wire'),D=require('./report-response-decoder'),compiled=W.compile(q),schema=W.schema(q,T.schemaFor(q,require('./report-schema.json')));require('./report-instruction-audit').assertTransport(q,compiled);const preflight=require('./report-provider-preflight').inspect(q,compiled,schema);A.deepEqual(preflight,[]);if(mutatePreflight){const cc=structuredClone(compiled),ss=structuredClone(schema);mutatePreflight(cc,ss);A(require('./report-provider-preflight').inspect(q,cc,ss).length>0,'ANNUAL_MONEY_TRANSACTION_PREFLIGHT_NEGATIVE_ACCEPTED');return {negative:true};}
 const raw={chapters:{[CH]:{title:fixed.title,keyJudgment:fixed.keyJudgment,mood:fixed.mood,paragraphs:{change:{label:fixed.label,text:fixed.text,basis:{refs:fixed.sourceRefs.slice(),interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit}},action:null}}},cover:null,finalJudgment:null};if(mutate)mutate(raw);
 const decoded=D.decode(raw,q);A.deepEqual(decoded.sections[0].bodyTopics,['change']);A.equal(decoded.sections[0].body[0],fixed.text);A.equal(decoded.sections[0].bodyLabels[0],fixed.label);A.deepEqual(L.usedPaths(decoded.sections[0],'change'),REFS);return {kind:'private-annual-money-transaction-canonical-v1',row:fixed,compiled,schema,preflight,raw,decoded,developmentOnly:true,actualCanonicalDecoder:true,sameRunOwnershipClaimed:false,verifiedDelivery:false,full35AdmittedTopicCount:0,additionalPaidTopicCount:0,provider:0,merchant:0,saleApproved:false};}
 finally{e.shared.open=false;canonicalRecords.delete(q);}
}
Object.assign(module.exports,{MARK,KEY,CH,prepare,markedRow,canonicalExperiment});

// Current-run extension: the graph and typed context are recomputed locally.
// The previous comparator archive is not passed into this path. Current-run
// owner verification and exact accepted-body digest are required by the engine
// before it mints the single-use capability consumed below.
function sourceOnlyFlat(p,c,g=graph(p)){
 if(!isSourceOnlyContext(c)||!g||require('./report-paid-reader-question-domain').chosenDomain(p.person.readerDecision)!=='money')return null;
 return {kind:MARK,title:'2027년 금액과 수정 범위',keyJudgment:'처음 정한 금액에 포함되는 수정분과 별도로 정산할 조건은 다른 질문입니다.',mood:'reflective',label:'수정에 대응하는 금액과 정산 조건',text:[
 '같은 안내 그림의 글자를 고쳐 달라는 요청을 받았다고 가정해 봅시다. 이미 정해 둔 제작비에 이런 수정이 포함되는 경우와, 그 범위를 넘는 수정에 별도 금액과 지급 날짜를 합의하는 경우는 다릅니다. 수정 작업을 맡았다는 말만으로 추가 대가가 정해진 것은 아닙니다.',
 '2027년 겉글자는 낯선 내용을 이해하는 뜻, 태어난 시각 안쪽 글자는 결과물을 만드는 뜻, 태어난 해 안쪽 글자는 꾸준히 관리하는 자원의 뜻으로 풀이합니다. 전통 계산에서는 올해 글자가 결과물을 만드는 글자에 제한을 두고, 결과물 글자는 자원 글자를 뒷받침하며, 자원 글자는 다시 올해 글자에 제한을 두는 방향입니다. 결과물과 자원이 이어지는 방향은 앞의 결정과 금전 풀이에서 이미 살폈습니다. 두 안쪽 글자는 출생표의 겉글자에는 나타나지 않습니다.',
 '여기서는 새 일을 맡아 얻는 수입이 아니라, 같은 결과물을 수정할 때 대가가 어디까지 대응하는지를 구별했습니다. 세 방향은 거래 조건이 아니라 전통 분류 사이의 연결입니다. 실제 수정 범위와 별도 지급 여부는 당사자가 합의한 내용을 확인할 문제입니다.'
 ].join('\n\n'),sourceRefs:REFS.slice(),typedRefs:[],interpretation:'2027년 겉글자 丁에서 태어난 시각 안쪽 辛으로 제한하는 방향, 辛에서 태어난 해 안쪽 壬으로 뒷받침하는 방향, 壬에서 丁으로 제한하는 방향이 계산됩니다. 기존 금전 및 결정 풀이의 辛→壬 관계를 독립 새 근거로 다시 세지 않습니다. 세 방향으로부터 실제 거래 조건을 추정하지 않습니다.',condition:'2027년 2월 4일 10:46:18부터 2028년 2월 4일 16:31:13 직전까지가 계산된 '+g.activeDecade.startLocal+'부터 '+g.activeDecade.endLocalExclusive+' 직전까지의 기간에 포함됩니다. 두 안쪽 글자는 출생표 겉글자에 없으며 같은 결과물 수정에 대한 가상의 비교입니다. 실제 거래 조건을 입력받지 않았습니다.',limit:'전통 계산의 위치와 방향만 확인했습니다. 실제 변경, 합의, 입금, 손익, 실제 작용 또는 어느 조건이 유리한지는 판단하지 않습니다.',proof:{kind:'run-owned-annual-money-source-only-revision-v1',binding:hash({packet:p,context:c,kind:SOURCE_ONLY_KIND}),traditional:g,inputContext:{kind:SOURCE_ONLY_KIND},typedContextRequired:false,actualTransactionVerified:false,actualPaymentPredicted:false,buyerQuestionReplacement:false},developmentOnly:true,verifiedDelivery:false,saleApproved:false};
}
function currentFlat(p,raw){
 const c=context(raw),g=graph(p);if(isSourceOnlyContext(c))return sourceOnlyFlat(p,c,g);if(!c||!g||require('./report-paid-reader-question-domain').chosenDomain(p.person.readerDecision)!=='money')return null;
 const row=rowFromProof({kind:'run-owned-annual-money-transaction-proof-v1',topic:TOPIC,traditional:g,inputContext:c,sourceRefs:REFS.slice(),typedRefs:TYPED.slice(),inputComplete:c.includedInOriginalAmount!=='unknown'&&c.separateAmountAndSettlementSpecified!=='unknown',binding:hash({packet:p,context:c,kind:KIND}),developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,full35AdmittedTopicCount:0,additionalPaidTopicCount:0,saleApproved:false,traditionalIndependentPaidValueApproved:false,selfReportOnlyStatus:true,actualTransactionVerified:false,actualPaymentPredicted:false,buyerQuestionReplacement:false});
 // Exact editor-reviewed source-specific clarification of the negative input.
 // Preserve the historical local proof; apply only to current-run typed scope.
 if(c.separateAmountAndSettlementSpecified==='no')row.text=row.text.replace('별도 수정 금액과 정산 조건이 함께 명시되지는 않았다고 적으셨습니다. 어느 항목이 빠졌는지는 이 답변으로 알 수 없습니다.','별도 수정 금액과 정산 조건을 모두 명시한 것은 아니라고 답하셨습니다. 한 조건만 적었는지 둘 다 적지 않았는지는 이 질문에서 구분하지 않습니다.');
 return flatRow(row);
}
function installCompositeMarker(p,cap){offline();const g=require('./report-annual-offline-run-engine').consumeComposite(cap,p,MARK),fixed=currentFlat(p.facts,g.ctx);
 A(g.owner&&g.owned&&g.hash===hash(p)&&eq(fixed,g.row)&&!!fixed,'ANNUAL_MONEY_TRANSACTION_COMPOSITE_MARKER');
 canonicalRecords.set(p,{...g,ctx:context(g.ctx),fixed,digest:hash(p)});
}
function getCompositeMarker(p){const e=canonicalMarker(p);return e?.owner?e:null}
function compositePlan(p,original,c){const fixed=currentFlat(p,c);A(fixed,'ANNUAL_MONEY_TRANSACTION_RUN_SOURCE');return {...original,[CH]:plan(p,fixed)}}
function rawLocal(p){const r=markedRow(p);A(r,'ANNUAL_MONEY_TRANSACTION_MARKER_REQUIRED');return {chapters:{[CH]:{title:r.title,keyJudgment:r.keyJudgment,mood:r.mood,paragraphs:{change:{label:r.label,text:r.text,basis:{refs:r.sourceRefs.slice(),interpretation:r.interpretation,condition:r.condition,limit:r.limit}},action:null}}},cover:null,finalJudgment:null}}
function verifyDelivered(p,s,c){const r=currentFlat(p,c);if(!r||!s||!eq(s.bodyTopics,['change'])||!eq(s.body,[r.text])||!eq(s.bodyLabels,[r.label])||!['title','keyJudgment','mood'].every(k=>s[k]===r[k])||!eq(L.usedPaths(s,'change'),REFS))return false;
 const bindings=B.build(p);const texts=REFS.map(id=>{const b=bindings.find(x=>x.id===id);return b});
 // Exact response decode produces the canonical evidence strings including
 // source labels. Verify all text fields in addition to the ordered refs.
 const evidence=s.evidence;if(!Array.isArray(evidence)||evidence.length!==1)return false;
 return evidence[0]==='change: '+texts.map(b=>b.position?b.id+' ('+b.position+' '+b.stem+' '+b.tenGod+')':b.id).join('; ')+' / 해석: '+r.interpretation+' / 조건: '+r.condition+' / 한계: '+r.limit;
}
Object.assign(module.exports,{SOURCE_ONLY_KIND,isSourceOnlyContext,sourceOnlyFlat,FLAG:MARK,currentFlat,installCompositeMarker,getCompositeMarker,compositePlan,rawLocal,verifyDelivered});
