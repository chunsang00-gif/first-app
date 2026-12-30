'use strict';
const assert=require('node:assert/strict');
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire');
const helper=require('./report-native-domain-readers'),decoder=require('./report-response-decoder');
const {edit}=require('./report-paid-concrete-readings');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',birthTime:'02:20'};
const cases=[['money','1990-02-15'],['career','1986-02-25']];
let negatives=0;
for(const [id,birthDate] of cases){
 const facts=F.build({...base,birthDate},2027),spec=helper.specs[id],topic=spec.topic;
 const previous={stage:'body',facts,requestedSections:[id],analysisGuidance:{...G.forRequest([id],facts.person.mbti),editorialBlueprint:G.preflight(facts)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 assert(helper.qualify(previous,id));
 const prompt={...previous,[spec.flag]:true},compiled=W.compile(prompt),task=compiled.task.chapters[id].topics[topic],proof=helper.build(facts,task,compiled.source,id);
 assert.deepEqual(task[spec.key],proof);
 const strict=W.schema(prompt,wire.schemaFor(prompt,require('./report-schema.json')));
 const props=strict.properties.chapters.properties[id].properties;
 const paragraphs=Object.fromEntries(Object.keys(props.paragraphs.properties).map(k=>[k,null]));
 paragraphs[topic]={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const raw={chapters:{[id]:{title:props.title.enum?.[0]||'돈의 흐름',keyJudgment:props.keyJudgment.enum?.[0]||'수입을 만드는 조건',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const section=decoder.decode(raw,prompt).sections[0];
 const roles=new Map(require('./report-fact-bindings').build(facts).map(r=>[r.id,r.tenGod]));
 // Both actual rows match legacy concrete overrides. With no protected
 // contract they still receive the prior exact legacy behavior.
 const historical=structuredClone(section);assert.deepEqual(edit(historical,roles),[topic]);assert.notEqual(historical.body[0],section.body[0]);
 const verified=structuredClone(section);assert.deepEqual(edit(verified,roles,prompt),[]);assert.deepEqual(verified,section);
 for(const mutate of [
  s=>s.body[0]+=' 다른 문장',
  s=>s.bodyLabels[0]+=' 다른 제목',
  s=>s.evidence[0]+=' 다른 근거',
  s=>s.evidence.push(s.evidence[0])
 ]){
  const bad=structuredClone(section);mutate(bad);assert.throws(()=>edit(bad,roles,prompt),/NATIVE_DOMAIN_CONCRETE_ROW_DRIFT/);negatives++;
 }
}
(async()=>{
 let reads=0,calls=0;
 const poison=new Proxy({},{get(){reads++;throw Error('input access denied')}});
 for(const key of ['paidNativeEarningReader','paidNativeWorkstyleReader'])for(const options of [
  {[key]:false},{[key]:undefined},Object.create({[key]:true}),Object.defineProperty({},key,{get(){throw Error('getter must not run')}})
 ]){
  await assert.rejects(require('./report-server-contract').generate(poison,()=>{calls++},()=>{calls++},()=>{calls++},poison,options),/NATIVE_DOMAIN_WRITER_NOT_GENERATION_OPTION/);negatives++;
 }
 assert.equal(reads,0);assert.equal(calls,0);
 const generate=require('./report-server-contract').generate;
 const {run}=require('./qa-normal-spending-summary-rehearsal');
 const opts={paidWholeNatalContext:true,enforceBuyerRoute:true};
 let actualOrdinaryReports=0,resumed=0;
 for(const reverse of [false,true]){
  const report=await run(reverse,'both');assert.equal(report.result.status,'ready');actualOrdinaryReports++;
  const fresh=await run(reverse,'both',report.checkpoints);
  assert.equal(fresh.requests.length,1);assert.deepEqual(fresh.result,report.result);resumed++;
  for(const [id,topic] of [['money','earning'],['money','spending'],['career','workstyle']]){
   const row=report.checkpoints.flatMap(b=>b.sections).find(s=>s.id===id);
   assert(row.bodyTopics.includes(topic)); // actual current full fixture
   for(const mutate of [
    (s,i)=>s.body[i]+=' 다른 문장',
    (s,i)=>s.bodyLabels[i]+=' 다른 제목',
    s=>{const i=s.evidence.findIndex(x=>x.startsWith(topic+': '));s.evidence[i]+=' 다른 한계';},
    s=>s.evidence.push(s.evidence.find(x=>x.startsWith(topic+': ')))
   ]){
    const cp=structuredClone(report.checkpoints),s=cp.flatMap(b=>b.sections).find(s=>s.id===id);
    mutate(s,s.bodyTopics.indexOf(topic));let unexpected=0;
    // Current exact workstyle header proof checks its anchor row before
    // the older native-domain row guard. Preserve rejection at that
    // earlier exact gate; money rows retain their original guard.
    const expectedError=id==='career'&&topic==='workstyle'?/NATIVE_CAREER_HEADER_CHECKPOINT_DRIFT|QA resume factual mismatch/:/NATIVE_DOMAIN_CHECKPOINT_ROW_DRIFT|QA resume factual mismatch/;
    await assert.rejects(generate(report.input,()=>{unexpected++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),expectedError);
    assert.equal(unexpected,0);negatives++;
   }
   // Even a malicious local callback after the strict response decoder
   // cannot pass a modified native label to the next paid batch.
   let called=0,checkpoints=0;
   await assert.rejects(generate(report.input,async q=>{
    const original=report.requests[called++],result=structuredClone(original.decoded);
    const s=result.sections?.find(x=>x.id===id);
    if(s&&s.bodyTopics.includes(topic))s.bodyLabels[s.bodyTopics.indexOf(topic)]+=' 다른 제목';
    return result;
   },()=>{},()=>{checkpoints++},[],opts),id==='career'&&topic==='workstyle'?/NATIVE_CAREER_HEADER_CHECKPOINT_DRIFT/:/NATIVE_DOMAIN_CHECKPOINT_ROW_DRIFT/);
   assert(called<report.requests.length);assert.equal(checkpoints,called-1);negatives++;
  }
 }
 console.log(JSON.stringify({status:'PASS',actualLegacyOverrideCases:cases.length,actualOrdinaryReports,resumed,negative:negatives,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
