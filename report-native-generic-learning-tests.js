'use strict';
const A=require('node:assert/strict'),R=x=>require('./'+x),F=R('report-facts-node'),G=R('report-analysis-guidance'),W=R('report-generation-request'),P=R('report-provider-preflight'),D=R('report-response-decoder'),wire=R('report-wire'),schema=R('report-schema.json'),C=R('report-checkout-offer'),H=R('report-native-career-growth-reader'),{generate}=R('report-server-contract'),L=R('report-source-ledger'),B=R('report-fact-bindings');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true},base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'};
(async()=>{let actual=0,negative=0,sourceNegative=0,resume=0,omittedTemporal=0;
for(const [birthDate,birthTime,variant] of [['1964-09-15','02:20',''],['1964-09-15','14:20',''],['1976-02-15','02:20',''],['1976-02-15','14:20',''],['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse']]){
 const input={...base,birthDate,birthTime,...(variant?{readerDecision:variant==='reverse'?'새로운 기술을 배울지 기존 일을 유지할지 고민입니다.':base.readerDecision,decisionContext:{currentWork:'출하 전 품질 검수',targetSkill:'지게차 실습'}}:{})},x=await R('qa-authored-generic-learning-full-rehearsal').rehearse(birthDate,birthTime,variant),r=x.result.report,packet=F.build(input,2027),proofRefs=birthDate.startsWith('1964')?['natal.year.stem','natal.year.hidden.乙']:['natal.month.hidden.甲','natal.year.hidden.乙'],career=r.sections.find(s=>s.id==='career'),offer=C.build(input);
 A.deepEqual(x.input,input);A.equal(x.result.status,'ready');A.deepEqual(x.result.qa.errors,[]);A.deepEqual(x.result.qa.warnings,[]);A.equal(x.actualProviderCalls,0);A.equal(r.meta.deliveryContract.actualTopicCount,8);A.deepEqual(career.bodyTopics,['workstyle','growth']);A.deepEqual(L.usedPaths(career,'growth'),proofRefs);A.deepEqual(R('report-delivery-scope').clientContract({report:r,packet,coverage:x.result.coverage,qa:x.result.qa}),r.meta.deliveryContract);A.equal(offer.candidateTopicUpperBound,r.meta.deliveryContract.evidenceEligibleTopicUpperBound);
 const roles=proofRefs.map(ref=>B.build(packet).find(z=>z.id===ref).tenGod);A.deepEqual(roles,['정인','편인']);
 A(!R('report-product-coverage').alreadyPublicDomainReadings(packet,{includeSourceRefs:true}).some(z=>proofRefs.every(ref=>z.sourceRefs.includes(ref))));const month=R('report-chart-contrast').build(packet).monthTenGodContext;A(!proofRefs.every(ref=>[month?.monthStem?.sourceId,month?.monthMainHidden?.sourceId].includes(ref)));A(!proofRefs.every(ref=>L.usedPaths(career,'workstyle').includes(ref)));
 A(!r.sections.some(s=>s.id==='year_2027_career'));
 const temporal=R('report-paid-career-decade-reading').candidate(packet),receipt=r.meta.deliveryContract.chapters.find(s=>s.id==='career');
 if(birthDate.startsWith('1976')){A.deepEqual([temporal.natalSubtype,temporal.decadeSubtype],roles);A(receipt.allowedTopicIds.includes('change'));A(!receipt.deliveredTopicIds.includes('change'));const req=x.requests.find(z=>z.p.task.chapters.career);A.equal(req.raw.chapters.career.paragraphs.change,null);omittedTemporal++}
 else A.equal(temporal,null);
 const growth=career.body[career.bodyTopics.indexOf('growth')];
 if(variant){A(growth.includes('출하 전 품질 검수')&&growth.includes('지게차 실습')&&growth.includes('안전한 환경'));const text=r.finalJudgment.body.join(' ');A(text.includes('지도자의 감독 아래 안전하게'));A.equal(text.indexOf('출하 전 품질 검수')<text.indexOf('지게차 실습'),variant!=='reverse');A(!text.includes('이 10년 풀이'));}else{A(r.cover.description.includes('2027년'));A(!r.cover.description.includes('10년'));}
 let cursor=0,calls=0;
 await A.rejects(generate(input,p=>{
  if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS');const batch=x.checkpoints[cursor++];A.deepEqual(batch.ids,p.requestedSections);
  if(p.requestedSections.includes('career')){
   const c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),task=c.task.chapters.career.topics.growth,proof=task[H.KEY];A(proof.requiredBuyerRoute);A.deepEqual(proof.sourceRefs,proofRefs);A.equal(proof.additionalPaidTopic,false);A.equal(proof.independentPaidValueApproved,false);A.deepEqual(P.inspect(p,c,s),[]);const raw=x.requests.find(y=>y.p.task.chapters?.career).raw;A.deepEqual(D.decode(raw,p).sections,batch.sections);A.equal(s.properties.chapters.properties.career.properties.paragraphs.properties.growth.type,'object');
   for(const edit of [q=>q.chapters.career.paragraphs.growth=null,q=>q.chapters.career.paragraphs.growth.text='잘 배우고 반드시 성공합니다.',q=>q.chapters.career.paragraphs.growth.basis.refs.reverse(),q=>q.chapters.career.paragraphs.growth.basis.refs.pop(),q=>q.chapters.career.paragraphs.growth.basis.condition+=' 다른 조건']){const bad=structuredClone(raw);edit(bad);A.throws(()=>D.decode(bad,p));negative++;}
   for(const edit of [q=>q.source[proofRefs[0]].stem='变',q=>delete q.source[proofRefs[1]],q=>q.task.chapters.career.topics.growth[H.KEY].sourceRefs.reverse(),q=>delete q.task.chapters.career.topics.growth[H.KEY]]){
    const bad=structuredClone(c);edit(bad);let denied;try{denied=P.inspect(p,bad,s)}catch{denied=['throws-denial']}A(denied.length);sourceNegative++;
   }
  }
  return {sections:structuredClone(batch.sections)};
 },()=>{},()=>{},[],opts),/EXPECTED_SYNTHESIS/);actual++;
 await A.rejects(generate(input,p=>{calls++;A.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},x.checkpoints,opts),/EXPECTED_SYNTHESIS/);A.equal(calls,1);resume++;
 console.log(birthDate,birthTime,proofRefs.join('/'),r.meta.deliveryContract.actualTopicCount,r.meta.deliveryContract.evidenceEligibleTopicUpperBound);
}
const precharge=R('report-paid-core-precharge-value');
 const legacyBase={calendar:'solar',gender:'male',mbti:'ISFP',readerDecision:base.readerDecision};
 for(const [birthDate,birthTime,eligible] of [['1982-10-15','02:20',false],['1964-09-15','02:20',false],['1976-02-15','14:20',false],['1964-05-10','02:20',true],['1994-02-15','08:20',true]]){
 const verdict=precharge.inspect({...legacyBase,birthDate,birthTime});A.equal(verdict.eligible,eligible);A.equal(verdict.reason,eligible?'verified-hour-addition-awaits-human-review':'buyer-work-skill-comparison-route-unavailable');
 }
 const old=R('report-qa-buyer-growth-required-tests'),crypto=require('node:crypto');
 const expected=['9847d4107b51ea425f5dee03b5c557a56ef98e2e3579fcf819b803d8c18e1685','de68db20350834e0088237aed7315588da9b523cc23f669415dac591e984ffbc','f473ff37cd279385a57dae0c0921b1c02fce7b759d70bc15af80fcc84dd3310d','263fa4cb6d014b4bac2925b4de006727ac1b89ce08d0cde11afa9ce6446757f0'];let original=0;
 for(const reverse of [false,true])for(const context of [false,true]){const x=await old.rehearse(reverse,context);A.equal(x.result.status,'ready');A.equal(crypto.createHash('sha256').update(JSON.stringify(x.result.report)).digest('hex'),expected[original++]);}
 console.log(JSON.stringify({actual,original,legacyControls:5,negative,sourceNegative,resume,omittedTemporal,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
