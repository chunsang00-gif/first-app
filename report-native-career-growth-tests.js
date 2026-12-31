'use strict';
const A=require('node:assert/strict'),R=x=>require('./'+x),eq=require('node:util').isDeepStrictEqual;
const h=R('report-native-career-growth-reader'),W=R('report-generation-request'),F=R('report-facts-node'),G=R('report-analysis-guidance'),P=R('report-provider-preflight'),Wire=R('report-wire'),schema=R('report-schema.json'),fix=R('qa-authored-work62-full-rehearsal');
const setup=(input,ids)=>{const p=F.build(input,2027);return {stage:'body',facts:p,requestedSections:ids,paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(ids,p.person.mbti),editorialBlueprint:G.preflight(p)}}};
let pos=0,neg=0;
for(const birthDate of ['1962-04-10','1962-04-20'])for(const place of [{birthCountry:'KR',birthplace:'서울'},{birthCountry:undefined,birthplace:''}])for(const ids of [['career'],['money','career']]){
 const p=setup({...fix.INPUT,birthDate,...place},ids);A(h.qualify(p));const old=W.compile(p),legacy=old.task.chapters.career.topics.growth.sourceOwnedCareerGrowth;
 const q={...p,[h.FLAG]:true},c=W.compile(q),t=c.task.chapters.career.topics.growth,proof=t[h.KEY],s=W.schema(q,Wire.schemaFor(q,schema));
 A.deepEqual({...proof,kind:legacy.kind,text:legacy.text},legacy);A.deepEqual(t.sourceOwnedCareerGrowth,legacy);A.deepEqual(P.inspect(q,c,s),[]);
 const props=s.properties.chapters.properties.career.properties,leaf=props.paragraphs.properties.growth.anyOf.find(x=>x.type==='object');A.deepEqual(leaf.properties.text.enum,[h.TEXT]);A.deepEqual(leaf.properties.basis.properties.refs.items.enum,proof.sourceRefs);
 const para={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const raw={chapters:{career:{title:props.title.enum[0],keyJudgment:props.keyJudgment.enum[0],paragraphs:{growth:para}}}};
 if(ids.length===1){
  A.doesNotThrow(()=>W.restoreEvidence(raw,q));A.throws(()=>W.restoreEvidence(raw,p));
  const archive=structuredClone(raw),a=archive.chapters.career.paragraphs.growth;
  a.text=legacy.text;A.doesNotThrow(()=>W.restoreEvidence(archive,p));
  a.basis.refs.reverse();A.doesNotThrow(()=>W.restoreEvidence(archive,p));
  A.throws(()=>W.restoreEvidence(archive,q));
 }pos++;
 for(const mutate of [x=>x.text=legacy.text,x=>x.text=x.text.replace('기존 일을 유지한다면','새로운 기술을 배울 경우'),x=>x.text=x.text.split('\n\n').reverse().join('\n\n'),x=>x.text+=' 반드시 승진합니다.',x=>x.label+='!',x=>x.basis.refs.reverse(),x=>x.basis.refs.pop(),x=>x.basis.refs[0]='person.mbti',x=>x.basis.refs.push(x.basis.refs[0]),x=>x.basis.interpretation+='!',x=>x.basis.condition+='!',x=>x.basis.limit+='!']){
  if(ids.length===1){const bad=structuredClone(raw);mutate(bad.chapters.career.paragraphs.growth);A.throws(()=>W.restoreEvidence(bad,q));neg++;}
 }
 for(const mutate of [x=>delete x.task.chapters.career.topics.growth[h.KEY],x=>x.task.chapters.career.topics.growth[h.KEY].text='가짜',x=>x.task.chapters.career.topics.growth.sourceOwnedCareerGrowth.text='가짜',x=>x.source[proof.sourceRefs[0]].traditionalMeaning+='!',x=>x.source[proof.sourceRefs[1]].tenGod='정재']){
  const bad=structuredClone(c);mutate(bad);A(P.inspect(q,bad,s).length);neg++;
 }
 for(const v of [false,1,null]){A.throws(()=>W.compile({...q,[h.FLAG]:v}));neg++;}
 A(!h.qualify({...p,qaCoreReaderPreview:true}));A.throws(()=>W.compile({...q,qaCoreReaderPreview:true}));neg++;
}
for(const question of ['적금을 유지할지 대출을 상환할지 고민입니다.']){
 const p=setup({...fix.INPUT,readerDecision:question},['career']);
 A(!h.qualify(p));A.throws(()=>W.compile({...p,[h.FLAG]:true}));neg++;
}
(async()=>{
 // New generic route is proved by exact normal generation, not qualifier alone.
 const reversed=await fix.rehearseReversed(),rr=reversed.result.report,revCareer=rr.sections.find(x=>x.id==='career');
 A.equal(reversed.result.status,'ready');A.equal(reversed.actualModelCalls,0);A.equal(reversed.merchantCalls,0);
 A.equal(rr.meta.readerDecision,'새로운 기술을 배울지 기존 일을 유지할지 고민입니다.');
 A.equal(rr.meta.deliveryContract.actualChapterCount,7);A.equal(rr.meta.deliveryContract.actualTopicCount,13);
 A.equal(rr.meta.deliveryContract.saleApproved,false);A.deepEqual(reversed.result.qa.errors,[]);
 const revProof=reversed.requests.find(x=>x.growthLock).growthLock;
 A.equal(revProof.requiredBuyerRoute,true);A.deepEqual(revProof.sourceRefs,['natal.hour.hidden.丁','natal.year.hidden.丙']);
 A.deepEqual(R('report-source-ledger').usedPaths(revCareer,'growth'),revProof.sourceRefs);
 A.equal(revCareer.body[revCareer.bodyTopics.indexOf('growth')],revProof.text);
 const reverseFinal=rr.finalJudgment.body.join(' ');
 A(reverseFinal.startsWith('새로운 기술을 배울 경우에는 지도받을 수 있는 안전한 환경에서'));
 A(reverseFinal.indexOf('기존 일을 유지한다면')>reverseFinal.indexOf('새로운 기술을 배울 경우'));
 A.equal(rr.finalJudgment.closingQuestion,'실제로 배우려는 기술과 현재 맡은 업무, 지도받을 여건과 필요한 시간을 알아야 어느 쪽이 더 나은지 비교할 수 있습니다.');
 // Synthetic archived output from exact published 92cf024 (local 7c30806),
 // recorded through its normal mock transport with the legacy qualifier
 // turned off. Do not bypass the current mandatory buyer-route precharge.
 const old=require('./qa-native-career-growth-legacy-92cf.json'),cur=await fix.rehearse();
 A.equal(old.mockedProviderAttempts,7);A.equal(old.actualModelCalls,0);A.equal(old.merchantCalls,0);
 const prior=cur.requests.find(r=>r.priorGrowthLock).priorGrowthLock;
 const archivedCareer=old.result.report.sections.find(s=>s.id==='career');
 A.equal(archivedCareer.body[archivedCareer.bodyTopics.indexOf('growth')],prior.text);
 const O=structuredClone(old.result.report),C=structuredClone(cur.result.report),oc=O.sections.find(x=>x.id==='career'),cc=C.sections.find(x=>x.id==='career'),i=cc.bodyTopics.indexOf('growth');
 A.notEqual(cc.body[i],oc.body[i]);A.deepEqual(cc.evidence,oc.evidence);cc.body[i]=oc.body[i];
 A.deepEqual(O.finalJudgment.body,['기존 일을 유지할 경우에는 받은 설명과 실제 작업 기록을 함께 보세요. 같은 실수가 반복된다면 어디에서 막혔는지 찾는 데 도움이 됩니다. 새로운 기술을 배울 경우에는 시범을 따라 하는 것만으로 끝내지 마세요. 처음 보는 연습 문제도 왜 그렇게 푸는지 설명해 보고, 가르치는 사람에게 이해가 맞는지 확인받을 기회가 있는지 알아보세요. 이 풀이만으로 어느 선택이 나을지는 알 수 없습니다. 지금 일을 하면서 새 기술을 배우는 방법도 있습니다.']);A.equal(O.finalJudgment.closingQuestion,'실제로 어떤 업무를 하고 있고 어떤 기술을 새로 배우려는지, 배울 시간과 도움을 받을 수 있는지를 확인하면 두 선택을 더 구체적으로 비교할 수 있습니다.');
 A.deepEqual(C.finalJudgment.body,['이 사주에서는 설명을 듣고 배우는 일과 낯선 내용을 스스로 이해하는 일을 구별합니다. 어느 쪽이 더 강하다고 판단하지는 않습니다. 기존 일을 유지할 경우 받은 설명과 실제 작업 기록을 대조해 더 익힐 업무 절차를 찾을 수 있습니다. 새로운 기술을 배울 경우에는 처음 보는 예제를 직접 연습하고, 이해한 내용이 맞는지 물어볼 기회가 있는지 알아보세요.']);A.equal(C.finalJudgment.closingQuestion,'실제로 하는 일과 배우려는 기술, 배울 여건을 아직 모르므로 어느 선택이 더 나을지 이 풀이만으로 정할 수는 없습니다.');
 const packet=F.build(cur.fixture,2027),sum=R('report-native-work-stress-synthesis');
 const request=report=>({stage:'synthesis',includeFinal:true,includeCover:true,requestedSections:[],facts:packet,completedReport:report,factBindings:R('report-fact-bindings').build(packet)});
 const previous=sum.build(request(old.result.report)),present=sum.build(request(cur.result.report));
 A(previous&&present);A.deepEqual(previous.body,O.finalJudgment.body);A.equal(previous.closingQuestion,O.finalJudgment.closingQuestion);
 A.deepEqual(present.body,C.finalJudgment.body);A.equal(present.closingQuestion,C.finalJudgment.closingQuestion);
 A.deepEqual(previous,{...present,body:previous.body,closingQuestion:previous.closingQuestion});
 O.finalJudgment.body=['이 사주에서는 설명을 듣고 배우는 일과 낯선 내용을 스스로 이해하는 일을 구별합니다. 어느 쪽이 더 강하다고 판단하지는 않습니다. 기존 일을 유지할 경우 받은 설명과 실제 작업 기록을 대조해 더 익힐 업무 절차를 찾을 수 있습니다. 새로운 기술을 배울 경우에는 처음 보는 예제를 직접 연습하고, 이해한 내용이 맞는지 물어볼 기회가 있는지 알아보세요.'];O.finalJudgment.closingQuestion='실제로 하는 일과 배우려는 기술, 배울 여건을 아직 모르므로 어느 선택이 더 나을지 이 풀이만으로 정할 수는 없습니다.';
 A.deepEqual(C,O);A.deepEqual(cur.result.qa,old.result.qa);
 let count=0;for(let j=0;j<cur.checkpoints.length;j++){const a=structuredClone(old.checkpoints[j]),b=structuredClone(cur.checkpoints[j]);const ac=a.sections.find(s=>s.id==='career'),bc=b.sections.find(s=>s.id==='career');if(bc){bc.body[bc.bodyTopics.indexOf('growth')]=ac.body[ac.bodyTopics.indexOf('growth')];count++;}A.deepEqual(b,a);}A.equal(count,1);
 A.equal(cur.actualModelCalls,0);A.equal(cur.merchantCalls,0);A.equal(cur.result.status,'ready');A.deepEqual(cur.result.qa.warnings,[]);A.deepEqual(cur.result.report.finalJudgment,O.finalJudgment);
 const oldResume=old.checkpoints.slice(0,3);let calls=0;await A.rejects(()=>R('report-server-contract').generate(cur.fixture,async()=>{calls++;throw Error('never')},()=>{},()=>{},oldResume,{paidWholeNatalContext:true,enforceBuyerRoute:true}),/NATIVE_CAREER_GROWTH_ROW_DRIFT/);A.equal(calls,0);
 console.log('PASS',pos,'strict rows',neg,'negative scope/source/wire/schema', 'actual whole growth body, final body/closing, 1 checkpoint', 'exact QA/remaining summary/coverage, stale resume rejected no callback');
})().catch(e=>{console.error(e);process.exitCode=1});
