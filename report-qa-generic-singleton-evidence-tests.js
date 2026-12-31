'use strict';
const A=require('node:assert/strict'),R=x=>require('./'+x),mock=R('qa-authored-generic-learning-full-rehearsal'),F=R('report-facts-node'),B=R('report-fact-bindings'),P=R('report-product-coverage'),L=R('report-source-ledger'),D=R('report-delivery-scope');
const versions=[
 ['1964-09-15','02:20',''],['1964-09-15','14:20',''],
 ['1976-02-15','02:20',''],['1976-02-15','14:20',''],
 ['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse'],
 ['1976-02-15','14:20','reverse-generic']
];
(async()=>{
 let actual=0,rawOnly=0,distinct=0;
 for(const [date,time,variant] of versions){
  const old=await mock.rehearse(date,time,variant),now=await mock.rehearseWithTruthfulSingletonEvidence(date,time,variant);
  const r=now.result.report,packet=F.build(now.input,2027),i=r.sections.findIndex(s=>s.id==='relationship'),sec=r.sections[i],idx=sec.bodyTopics.indexOf('closeness'),k=date.startsWith('1964')?0:1,ref=['natal.day.hidden.乙','natal.day.hidden.辛'][k],role=['편인','편재'][k];
  A.equal(old.result.status,'ready');A.equal(now.result.status,'ready');A.equal(now.actualProviderCalls,0);A.equal(r.meta.deliveryContract.saleApproved,false);
  A.deepEqual(now.input,old.input);A.equal(now.calls,old.calls);A.deepEqual(L.usedPaths(sec,'closeness'),[ref]);
  const ledger=B.build(packet),row=ledger.find(z=>z.id===ref);A.equal(row.tenGod,role);
  const req=now.requests.find(y=>y.p.task.chapters.relationship),priorReq=old.requests.find(y=>y.p.task.chapters.relationship);
  const topic=req.p.task.chapters.relationship.topics.closeness,proof=topic.sourceOwnedSingleReading;
  A.deepEqual(topic.allowedSourceRefs,[ref]);A.deepEqual(proof.sourcePlacements,[proof.source]);A.equal(proof.source.ref,ref);A.equal(proof.source.tenGod,role);A.equal(proof.uniqueSubtypeCount,1);A.equal(proof.missingCounterpartInferred,false);A.equal(proof.claimedRealWorldOutcome,false);A.equal(proof.traditionalPriorityAssessed,false);
  A.deepEqual(priorReq.p,req.p);A.deepEqual(priorReq.s,req.s);
  const raw=req.raw.chapters.relationship.paragraphs.closeness,previous=priorReq.raw.chapters.relationship.paragraphs.closeness;
  A.deepEqual(raw.basis.refs,[ref]);A(previous.basis.interpretation.includes('두 출처'));A(raw.basis.interpretation.includes('한 가지'));A(!raw.basis.interpretation.includes('두 출처'));
  const expected=structuredClone(priorReq.raw);expected.chapters.relationship.paragraphs.closeness.basis.interpretation=raw.basis.interpretation;expected.chapters.relationship.paragraphs.closeness.basis.condition=raw.basis.condition;
  A.deepEqual(req.raw,expected);rawOnly++;
  const oldReport=structuredClone(old.result.report);
  A(oldReport.sections[i].evidence[idx].includes('두 출처'));
  A.equal(sec.evidence[idx], 'closeness: '+ref+' (일지 '+row.stem+' '+role+') / 해석: '+raw.basis.interpretation+' / 조건: '+raw.basis.condition+' / 한계: '+raw.basis.limit);
  oldReport.sections[i].evidence[idx]=sec.evidence[idx];A.deepEqual(r,oldReport);
  A.deepEqual(now.result.qa,old.result.qa);A.deepEqual(now.result.coverage,old.result.coverage);
  A.deepEqual(D.clientContract({report:r,packet,coverage:now.result.coverage,qa:now.result.qa}),r.meta.deliveryContract);
  // Source position is genuinely separate; this is not proof of a new role,
  // paid value, relationship outcome, or an independently reviewed manuscript.
  A(!P.alreadyPublicDomainReadings(packet,{includeSourceRefs:true}).some(z=>z.sourceRefs.includes(ref)));
  const month=R('report-chart-contrast').build(packet)?.monthTenGodContext;A(![month?.monthStem?.sourceId,month?.monthMainHidden?.sourceId].includes(ref));
  A(!r.sections.slice(0,i).some(s=>s.bodyTopics.some(t=>L.usedPaths(s,t).includes(ref))));
  A(!r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.includes('relationship.closeness'));A.equal(r.meta.deliveryContract.valueDisclosure.independentPaidValueApproved,false);distinct++;
  if(process.argv.includes('--artifacts'))require('node:fs').writeFileSync('../singleton-evidence-1830-'+date+'-'+time.replace(':','')+(variant?'-'+variant:'')+'.json',JSON.stringify(now));
  actual++;
 }
 console.log(JSON.stringify({actual,rawOnly,distinct,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
