'use strict';
const A=require('node:assert/strict'),R=x=>require('./'+x),F=R('report-facts-node'),G=R('report-analysis-guidance'),W=R('report-generation-request'),P=R('report-provider-preflight'),D=R('report-response-decoder'),wire=R('report-wire'),schema=R('report-schema.json'),H=R('report-native-career-growth-reader'),{generate}=R('report-server-contract'),L=R('report-source-ledger'),B=R('report-fact-bindings'),S=R('report-paid-native-buyer-synthesis');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true};
const skillFirst=text=>text.includes('새로운 기술을 배')&&text.indexOf('새로운 기술을 배')<text.indexOf('기존 일을 유지');
(async()=>{
 let actual=0,negative=0,sourceNegative=0,summaryNegative=0,resume=0;
 const reports=[await R('qa-authored-work62-full-rehearsal').rehearseReversed(),await R('qa-authored-generic-learning-full-rehearsal').rehearse('1976-02-15','14:20','reverse-generic')];
 for(const [i,x] of reports.entries()){
  const input=x.input??x.fixture,r=x.result.report,packet=F.build(input,2027),refs=i?['natal.month.hidden.甲','natal.year.hidden.乙']:['natal.hour.hidden.丁','natal.year.hidden.丙'],career=r.sections.find(s=>s.id==='career'),idx=career.bodyTopics.indexOf('growth'),text=career.body[idx];
  A.equal(x.result.status,'ready');A.equal(x.actualProviderCalls??x.actualModelCalls,0);A.equal(r.meta.deliveryContract.saleApproved,false);
  A.equal(r.meta.deliveryContract.actualChapterCount,i?6:7);A.equal(r.meta.deliveryContract.actualTopicCount,i?8:13);
  A(H.reverseGenericQuestion(packet));A.deepEqual(L.usedPaths(career,'growth'),refs);A.deepEqual(refs.map(ref=>B.build(packet).find(z=>z.id===ref).tenGod),['정인','편인']);
  A(skillFirst(text));A(text.includes('안전한 환경'));A.equal(career.bodyLabels[idx],'설명을 받아 배우기와 스스로 이해하기');A(skillFirst(r.finalJudgment.body[0]));A(r.finalJudgment.body[0].includes('안전한 환경'));A(r.finalJudgment.closingQuestion.indexOf('배우려는 기술')<r.finalJudgment.closingQuestion.indexOf('현재 맡은 업무'));
  A.deepEqual(R('report-delivery-scope').clientContract({report:r,packet,coverage:x.result.coverage,qa:x.result.qa}),r.meta.deliveryContract);
  let cursor=0;
  await A.rejects(generate(input,p=>{
   const c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema));A.deepEqual(P.inspect(p,c,s),[]);
   if(p.stage==='synthesis'){
    const proof=c.task.sourceOwnedBuyerSynthesis;A(proof.reverseGenericWorkSummary);A.deepEqual(proof.sourceRefs,refs);A.deepEqual(proof.body,r.finalJudgment.body);A.equal(proof.observedCustomerChoice,false);
    const raw={chapters:{},cover:r.cover,finalJudgment:r.finalJudgment};A.deepEqual(D.decode(raw,p).finalJudgment,r.finalJudgment);
    for(const f of [v=>v.finalJudgment.body[0]='기존 일을 유지할 경우 실제 작업 기록을 보세요. 새로운 기술을 배울 경우에는 안전하게 연습하세요.',v=>v.finalJudgment.routines=[{trigger:'가정',action:'행동',reason:'이유'}],v=>v.finalJudgment.closingQuestion='실제로 성공할 수 있습니다.']){const bad=structuredClone(raw);f(bad);A.throws(()=>D.decode(bad,p));summaryNegative++}
    for(const f of [v=>v.completedReport.sections.find(s=>s.id==='career').body[idx]+=' 추가',v=>v.completedReport.sections.find(s=>s.id==='career').evidence[idx]=v.completedReport.sections.find(s=>s.id==='career').evidence[idx].replace('정인','편인')]){const bad=structuredClone(p);f(bad);A.equal(S.qualify(Object.fromEntries(Object.entries(bad).filter(([k])=>k!==S.MARK))),false);summaryNegative++}
    throw Error('EXPECTED_SYNTHESIS');
   }
   const batch=x.checkpoints[cursor++];A.deepEqual(batch.ids,p.requestedSections);
   if(p.requestedSections.includes('career')){
    const proof=c.task.chapters.career.topics.growth[H.KEY];A.deepEqual(proof.sourceRefs,refs);A(skillFirst(proof.text));A(skillFirst(proof.condition));A(proof.requiredBuyerRoute);A.equal(proof.observedLearningOutcome,false);
    const slot=s.properties.chapters.properties.career.properties.paragraphs.properties.growth;A.equal(slot.type,'object');
    const raw=x.requests.find(y=>y.p?.task.chapters.career)?.raw;
    if(raw){A.deepEqual(D.decode(raw,p).sections,batch.sections);
    for(const f of [v=>{const q=v.chapters.career.paragraphs.growth;const a=q.text.split('\n\n');q.text=[a[0],a[2],a[1],a[3]].join('\n\n')},v=>v.chapters.career.paragraphs.growth.basis.refs.reverse(),v=>v.chapters.career.paragraphs.growth.basis.condition+=' 위 조건을 추가합니다.']){const bad=structuredClone(raw);f(bad);A.throws(()=>D.decode(bad,p));negative++}}
    for(const f of [v=>v.source[refs[0]].tenGod='편인',v=>v.task.chapters.career.topics.growth[H.KEY].sourceRefs.reverse(),v=>delete v.source[refs[1]]]){const bad=structuredClone(c);f(bad);let errors;try{errors=P.inspect(p,bad,s)}catch{errors=['refused']}A(errors.length);sourceNegative++}
   }
   return {sections:structuredClone(batch.sections)};
  },()=>{},()=>{},[],opts),/EXPECTED_SYNTHESIS/);actual++;
  let calls=0;await A.rejects(generate(input,p=>{calls++;A.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},x.checkpoints,opts),/EXPECTED_SYNTHESIS/);A.equal(calls,1);resume++;
 }
 for(const [date,time] of [['1964-09-15','02:20'],['1976-02-15','14:20']]){
  const x=await R('qa-authored-generic-learning-full-rehearsal').rehearse(date,time),r=x.result.report,s=r.sections.find(s=>s.id==='career'),text=s.body[s.bodyTopics.indexOf('growth')];A(!skillFirst(text));A(!skillFirst(r.finalJudgment.body[0]));
  const input=x.input,packet=F.build(input,2027);A(!H.reverseGenericQuestion(packet));
 }
 console.log(JSON.stringify({actual,negative,sourceNegative,summaryNegative,resume,forwardControls:2,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
