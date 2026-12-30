'use strict';
// Eight actual keyless ordinary report pairs; isolate only new source authoring
// scopes, retaining current synthesis/recap and other normal native readers.
const assert=require('node:assert/strict');
const pair=require('./report-native-relationship-pair'),expression=require('./report-native-relationship-expression'),domain=require('./report-native-annual-domain-reader'),general=require('./report-native-annual-reader');
const targets=[['relationship','closeness'],['relationship','expression'],['year_2027','change'],['year_2027_money','change'],['year_2027_career','change']];
const original={pair:pair.qualify,expression:expression.qualify,domain:domain.qualify,general:general.qualify};
function baseline(on){
 pair.qualify=on?()=>false:original.pair;
 expression.qualify=on?()=>false:original.expression;
 domain.qualify=on?()=>false:original.domain;
 general.qualify=on?(p)=>p.requestedSections?.length===2?false:original.general(p):original.general;
}
function apply(before,after){
 const altered=[];
 for(const [id,topic] of targets){
  const a=before.sections.find(s=>s.id===id),b=after.sections.find(s=>s.id===id),i=a?.bodyTopics?.indexOf(topic)??-1;
  if(i<0||a.body[i]===b?.body[i])continue;
  assert.equal(i,b.bodyTopics.indexOf(topic));
  for(const field of ['body','bodyLabels'])a[field][i]=b[field][i];
  const ix=a.evidence.findIndex(e=>e.startsWith(topic+': ')),iy=b.evidence.findIndex(e=>e.startsWith(topic+': '));assert(ix>=0&&iy>=0);
  a.evidence[ix]=b.evidence[iy];altered.push(id+'.'+topic);
 }
 return altered;
}
// Native annual headers are coupled to the exact current annual body
// proof. The historical baseline deliberately disables that proof. Pin
// both old and new literal heads and independently rebuild their sources.
const annualHeaders={
 'money00-full':{'year_2027_money':['2027년 금전에서 살펴볼 조건','출생 때의 반복 비용 관리에 관한 질문과 2027년의 외부 자원 활용에 관한 질문을 구별합니다.','2027년 금전에서 살펴볼 조건','매달 나갈 돈을 남기는 문제와 필요한 돈을 밖에서 마련하는 문제는 별개입니다.']},
 'money90-full':{'year_2027_career':['2027년 직업에서 살펴볼 조건','출생 때의 예상 밖의 업무 요청에 관한 질문과 2027년의 정해진 역할과 규칙에 관한 질문을 구별합니다.','2027년 직업에서 살펴볼 조건','뜻밖의 요청을 처리하는 일과 이미 맡은 업무의 절차를 지키는 일은 별개입니다.']},
 'money94entp-full':{
 'year_2027':['2027년의 결과물 질문','해당 연도의 분류는 실제 성과를 의미하지 않습니다.','2027년에 다시 나온 주제: 일의 마무리','태어난 때의 풀이에도 같은 의미가 나옵니다.'],
 'year_2027_money':['2027년 금전에서 살펴볼 조건','출생 때의 방법 변경 제안에 관한 질문과 2027년의 결과물 완성에 관한 질문을 구별합니다.','2027년 금전에서 살펴볼 조건','방법을 바꿔 보자는 제안만으로 실제 결과물을 완성한 것은 아닙니다.']},
 'stress86-full':{'year_2027_career':['2027년 직업에서 살펴볼 조건','출생 때의 정해진 역할과 규칙에 관한 질문과 2027년의 예상 밖의 업무 요청에 관한 질문을 구별합니다.','2027년 직업에서 살펴볼 조건','평소 맡은 일과 갑자기 들어온 부탁은 처리할 때 살필 내용이 다릅니다.']},
 'work62-full':{'year_2027_career':['2027년 직업에서 살펴볼 조건','출생 때의 자료를 스스로 이해하기에 관한 질문과 2027년의 설명을 받아 배우기에 관한 질문을 구별합니다.','2027년 직업에서 살펴볼 조건','낯선 자료를 혼자 읽는 일과 필요한 도움을 어디서 받을지 살피는 일은 별개입니다.']}
};
function applyHeaders(before,after,headers){
 for(const [id,words] of Object.entries(headers)){
  const old=before.sections.find(s=>s.id===id),current=after.sections.find(s=>s.id===id);
  if(!current){assert(!old);continue;}
  assert(old);assert.deepEqual([old.title,old.keyJudgment],words.slice(0,2));assert.deepEqual([current.title,current.keyJudgment],words.slice(2));
  old.title=words[2];old.keyJudgment=words[3];
 }
}
function verifyHeaders(b,headers){
 const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),H=require('./report-native-annual-header');
 const packet=F.build(b.fixture||b.input,2027),plan=G.preflight(packet);
 for(const [id,words] of Object.entries(headers)){
  const batch=b.checkpoints.find(c=>c.sections.some(s=>s.id===id)),ids=batch.ids;
  const req={stage:'body',facts:packet,requestedSections:ids,...(ids.includes('year_2027')?{paidAnnualNatalRepeat:true}:{}),
   ...(ids.includes('year_2027')&&b.result.coverage.omitted.some(x=>x.reason==='annual-work-comparison-in-year')?{annualWorkInYearRef:require('./report-paid-annual-reading').workComparisonInYear(plan)}:{}),
   analysisGuidance:{...G.forRequest(ids,packet.person?.mbti),editorialBlueprint:Object.fromEntries(ids.map(x=>[x,plan[x]]))}};
  if(domain.qualify(req))req.paidNativeAnnualDomainReader=true;
  if(general.qualify(req))req.paidNativeAnnualChangeReader=true;
  const compiled=W.compile(req),chapter=compiled.task.chapters[id],proof=H.build(req,chapter,compiled.source,id);
  assert(proof);assert.deepEqual(chapter.sourceOwnedNativeAnnualHeader,proof);
  assert.deepEqual([proof.title,proof.keyJudgment],words.slice(2));assert.equal(proof.additionalPaidTopic,false);
  assert.equal(proof.actualOutcomeObserved,false);assert.equal(proof.predictedOutcome,false);
  if(id!=='year_2027')assert.deepEqual([proof.priorHeader.title,proof.priorHeader.keyJudgment],words.slice(0,2));else assert.equal(proof.priorHeader,null);
  H.assertSection(req,compiled,batch.sections,id);
 }
}
function compare(a,b,name){
 assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready');
 const expectedQa=structuredClone(a.result.qa);
 if(name==='money94entp-full'&&expectedQa.warnings.length){
  assert.deepEqual(expectedQa.warnings,['cross-chapter motif review (logic-and-proof): saju_core / mbti_contradiction / career / year_2027_money']);
  assert.deepEqual(b.result.qa.warnings,[]);expectedQa.warnings=[];
 }
 if(name==='stress86-full'){
  // Current annual reader now avoids the old repeated duty interpretation
  // even with the preserved historical stress writer.
  assert.deepEqual(expectedQa.warnings,['cross-chapter motif review (responsibility-and-rules): saju_core / career / stress / year_2027_career']);
  assert.deepEqual(b.result.qa.warnings,[]);expectedQa.warnings=[];
 }
 if(name==='work62-full'){
  assert.deepEqual(expectedQa.warnings,['cross-chapter motif review (logic-and-proof): money / career / year_2027 / year_2027_career']);
  assert.deepEqual(b.result.qa.warnings,[]);expectedQa.warnings=[];
 }
 assert.deepEqual(expectedQa,b.result.qa);assert.deepEqual(a.result.coverage,b.result.coverage);
 const expected=structuredClone(a.result.report),changed=apply(expected,b.result.report),headers=annualHeaders[name]||{};
 if(Object.keys(headers).length)verifyHeaders(b,headers);applyHeaders(expected,b.result.report,headers);
 if(name==='money94entp-full'){
  // The independently verified ENTP strength/watchout recap depends on
  // the newly exact delivered day pair. It must be absent in the old
  // pair baseline. No other synthesis field or report content may change.
  const old=a.requests.find(q=>q.stage==='synthesis').nativeKstSynthesis;
  const current=b.requests.find(q=>q.stage==='synthesis').nativeKstSynthesis;
  assert(old&&current);assert.equal(old.recap,undefined);assert(current.recap);
  assert(changed.includes('relationship.closeness'));
  const packet=require('./report-facts-node').build(b.fixture,2027);
  // The coherent relationship header is only available when the exact
  // ordinary pair AND expression proof coexist; preserve old generic header.
  const G=require('./report-analysis-guidance'),W=require('./report-generation-request'),H=require('./report-native-relationship-pair');
  const q={stage:'body',facts:packet,requestedSections:['relationship'],paidNativeRelationshipPairReader:true,paidNativeRelationshipExpressionReader:true,analysisGuidance:{...G.forRequest(['relationship'],packet.person.mbti),editorialBlueprint:G.preflight(packet)}},compiled=W.compile(q);
  const header=H.effectiveHeader(q,compiled.task.chapters.relationship,compiled.source),priorHead={title:'가까운 관계에서 살펴볼 조건',keyJudgment:'출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.'};
  assert.deepEqual(header,{title:'함께 정한 약속과 서로 전할 말',keyJudgment:'함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다.'});
  const oldSection=expected.sections.find(s=>s.id==='relationship'),newSection=b.result.report.sections.find(s=>s.id==='relationship');
  for(const k of ['title','keyJudgment']){assert.equal(oldSection[k],priorHead[k]);assert.equal(newSection[k],header[k]);oldSection[k]=header[k];}
  const proofPrompt={stage:'synthesis',includeFinal:true,includeCover:true,requestedSections:[],facts:packet,
   completedReport:b.result.report,factBindings:require('./report-fact-bindings').build(packet)};
  const canonical=require('./report-native-buyer-recap').build(proofPrompt,current);
  assert.deepEqual(current.recap,canonical);
  assert.deepEqual(canonical.careerSourceRefs,['natal.month.hidden.壬','natal.year.hidden.丁']);
  assert.deepEqual(canonical.relationshipSourceRefs,['natal.day.hidden.戊','natal.day.hidden.庚']);
  assert.equal(canonical.additionalPaidTopic,false);assert.equal(canonical.independentPaidValueApproved,false);assert.equal(canonical.observedPersonality,false);assert.equal(canonical.saleApproved,false);
  const literal={strengths:['일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다.'],
   watchouts:['함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요.']};
  for(const field of ['strengths','watchouts']){
   assert.deepEqual(canonical[field],literal[field]);assert.deepEqual(b.result.report.finalJudgment[field],literal[field]);
   assert.notDeepEqual(expected.finalJudgment[field],literal[field]);expected.finalJudgment[field]=structuredClone(literal[field]);
  }
 }else assert.deepEqual(a.result.report.finalJudgment,b.result.report.finalJudgment);
 assert.deepEqual(expected,b.result.report);
 const cps=structuredClone(a.checkpoints);for(let i=0;i<cps.length;i++){apply(cps[i],b.checkpoints[i]);applyHeaders(cps[i],b.checkpoints[i],headers);}
 if(name==='money94entp-full'){
  const old=cps.flatMap(x=>x.sections).find(s=>s.id==='relationship'),current=b.checkpoints.flatMap(x=>x.sections).find(s=>s.id==='relationship'),head=b.result.report.sections.find(s=>s.id==='relationship');
  assert.equal(old.title,'가까운 관계에서 살펴볼 조건');assert.equal(old.keyJudgment,'출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.');
  for(const k of ['title','keyJudgment']){assert.equal(current[k],head[k]);old[k]=head[k];}
 }
 assert.deepEqual(cps,b.checkpoints);
 assert.deepEqual(expected.finalJudgment,b.result.report.finalJudgment);assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);
 return changed;
}
async function main(){
 const names=['money-full','money00-full','money64-full','money90-full','money94entp-full','pressure-full','stress86-full','work62-full'];
 const rows=[];
 try{
  for(const name of names){
   const m=require('./qa-authored-'+name+'-rehearsal'),v=name==='money-full'?'all-dimensions':'authored';
   const stress=require('./report-native-stress-reader'),stressQualify=stress.qualify;
   let a,b;
   // Historical pair/annual comparisons predate native stress. Preserve that
   // exact private scope on both arms, not a hybrid old annual/new stress.
   if(name==='stress86-full')stress.qualify=()=>false;
   try{baseline(true);a=await m.rehearse(v);baseline(false);b=await m.rehearse(v);}
   finally{stress.qualify=stressQualify;baseline(false);}
   if(name==='stress86-full'){
    assert.equal(a.requests[1].stressFlag,undefined);assert.equal(b.requests[1].stressFlag,undefined);
    const current=await m.rehearse(v),packet=require('./report-facts-node').build(m.INPUT,2027),wire=current.requests[1];
    assert.equal(current.result.status,'ready');assert.equal(current.actualModelCalls+current.merchantCalls,0);assert.equal(current.saleApproved,false);
    assert.equal(wire.stressFlag,true);verifyHeaders(current,annualHeaders[name]);
    const expected=structuredClone(b.result.report),cp=structuredClone(b.checkpoints),old=expected.sections.find(s=>s.id==='stress'),now=current.result.report.sections.find(s=>s.id==='stress');
    for(const topic of ['trigger','response']){
     const proof=wire.stressLocks[topic],q={stage:'body',facts:packet,requestedSections:['mbti_contradiction','stress'],[stress.FLAG]:true},i=old.bodyTopics.indexOf(topic);
     assert.deepEqual(stress.build(q,topic,wire.nativeStressTasks[topic],wire.stressSource),proof);
     assert.notEqual(old.body[i],now.body[i]);assert.equal(now.body[i],proof.text);old.body[i]=proof.text;
     cp.flatMap(b=>b.sections).find(s=>s.id==='stress').body[i]=proof.text;
    }
    const W=require('./report-generation-request'),G=require('./report-analysis-guidance'),req={stage:'body',facts:packet,requestedSections:['mbti_contradiction','stress'],[stress.FLAG]:true,analysisGuidance:{...G.forRequest(['mbti_contradiction','stress'],packet.person.mbti),editorialBlueprint:G.preflight(packet)}},compiled=W.compile(req);
    const header=stress.effectiveHeader(req,compiled.task.chapters.stress,compiled.source),oldHeader={title:'기존 약속과 새 요청을 구별하는 기준',keyJudgment:'이미 맡은 책임과 새로 생긴 요구는 따로 살필 조건입니다.'};
    assert.deepEqual(header,{title:'이미 맡은 일과 뒤늦은 부탁',keyJudgment:'이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다.'});
    const saved=cp.flatMap(b=>b.sections).find(s=>s.id==='stress');
    for(const k of ['title','keyJudgment']){assert.equal(old[k],oldHeader[k]);assert.equal(saved[k],oldHeader[k]);assert.equal(now[k],header[k]);old[k]=header[k];saved[k]=header[k];}
    const priorClosing='부담이 늘어난 때의 상황과 지금 맡아야 할 일을 구별해 보면 어느 선택을 검토할지에 필요한 실제 조건을 더 알 수 있습니다.',newClosing='실제 스트레스의 원인과 건강 상태를 알지 못하므로 이 사주만으로 어느 쪽을 선택해야 할지 정할 수는 없습니다.';
    const synthesis={stage:'synthesis',includeFinal:true,includeCover:true,requestedSections:[],facts:packet,completedReport:current.result.report,factBindings:require('./report-fact-bindings').build(packet)};
    assert.equal(require('./report-native-work-stress-synthesis').build(synthesis).closingQuestion,newClosing);
    assert.equal(expected.finalJudgment.closingQuestion,priorClosing);assert.equal(current.result.report.finalJudgment.closingQuestion,newClosing);const oldSummaryBody=['이번 풀이에서는 처음 맡은 책임과 뒤늦게 더해진 요구를 구별했습니다. 부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요. 무엇을 해야 할지 잘 몰라 부담스럽다면 아래 두 가지를 생각해 볼 수 있습니다. 잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요. 무리해서 결론을 내리기보다 나중에 다시 확인할 수 있는지도 생각해 보세요. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요. 받은 답을 원래 설명과 비교해도 이해되지 않는다면 그 부분을 남겨 두세요. 실제 건강 상태나 스트레스 원인을 알 수 없으므로 이 풀이만으로 쉬어야 할지 계속해야 할지 정할 수는 없습니다.'],newSummaryBody=['이번 풀이에서는 처음부터 맡기로 한 일과 새로 들어온 부탁을 구별합니다. 또 혼자 이해하는 일과 다른 사람의 설명을 듣는 일도 별개입니다. 잠시 휴식을 취할 경우 나중에 확인할 내용을 적어 두고 결론을 미룰 수 있습니다. 계속할 경우 지금 필요한 설명을 물어볼 수 있는지 확인해 보세요.'];
    assert.deepEqual(expected.finalJudgment.body,oldSummaryBody);
    assert.deepEqual(require('./report-native-work-stress-synthesis').build(synthesis).body,newSummaryBody);
    assert.deepEqual(current.result.report.finalJudgment.body,newSummaryBody);expected.finalJudgment.body=newSummaryBody;
    expected.finalJudgment.closingQuestion=newClosing;
    assert.deepEqual(expected,current.result.report);assert.deepEqual(cp,current.checkpoints);
    assert.deepEqual(b.result.qa.warnings,[]);
    assert.deepEqual(current.result.qa,b.result.qa);assert.deepEqual(current.result.coverage,b.result.coverage);
   }
   assert.equal(a.actualModelCalls+b.actualModelCalls,0);assert.equal(a.merchantCalls+b.merchantCalls,0);
   const changed=compare(a,b,name);
   assert.deepEqual(changed,{
    'money-full':[], 'money00-full':['year_2027.change','year_2027_money.change'],
    'money64-full':['relationship.closeness'], 'money90-full':['year_2027_career.change'],
    'money94entp-full':['relationship.closeness','relationship.expression','year_2027.change','year_2027_money.change'],
    'pressure-full':[], 'stress86-full':['year_2027_career.change'], 'work62-full':['year_2027_career.change']
   }[name]);
   rows.push({name,changed,warnings:b.result.qa.warnings});
  }
  const controls=[];
  for(const kst of [false,true])for(const reverse of [false,true]){
   const h=require('./qa-normal-domain-kst-rehearsal');
   baseline(true);const a=await h.run(reverse,kst);baseline(false);const b=await h.run(reverse,kst);
   assert.equal(a.network+b.network,0);const changed=compare(a,b);assert.deepEqual(changed,[]);
   const resumed=await h.run(reverse,kst,false,b.checkpoints.slice(0,4));assert.deepEqual(resumed.result,b.result);assert.equal(resumed.network,0);
   controls.push({kst,reverse,changed});
  }
  console.log(JSON.stringify({rows,controls,actualModelCalls:0,saleApproved:false}));
 }finally{baseline(false);}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
