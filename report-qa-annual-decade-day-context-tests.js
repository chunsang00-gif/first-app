'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const proofFor=require('./report-paid-annual-decade-day-context').candidate;
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const preflight=require('./report-provider-preflight');
const decoder=require('./report-response-decoder');
const reading=require('./report-paid-annual-reading');
const ledger=require('./report-source-ledger');
const schema=require('./report-schema.json');
const ID='year_2027_relationship', DAY='facts.targetYearBranchContext.annualContext.day', PERIOD='fortune.activeDecade';
const INPUT={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1994-09-05',birthTime:'20:20',
 gender:'male',mbti:'ISFP'};
const packet=input=>facts.build(input,2027);
function prompt(input){
 const p=packet(input);
 return {stage:'body',facts:p,requestedSections:[ID],
  analysisGuidance:{...guidance.forRequest([ID],p.person.mbti),editorialBlueprint:guidance.preflight(p)},
  rules:{sectionGoals:require('./report-prompt').sectionGoals}};
}
function compile(p){
 const compiled=writer.compile(p),strict=writer.schema(p,wire.schemaFor(p,schema));
 if(p.analysisGuidance.editorialBlueprint[ID].hasGroundedTopic)assert.deepEqual(preflight.inspect(p,compiled,strict),[]);
 const chapter=compiled.task.chapters[ID];
 return {compiled,strict,topic:chapter.topics.change,props:strict.properties.chapters.properties[ID].properties.paragraphs.properties};
}
function raw(fixed,refs){
 return {chapters:{[ID]:{title:fixed.title,keyJudgment:fixed.keyJudgment,mood:'reflective',
  paragraphs:{change:{label:fixed.label,text:fixed.text,basis:{refs,interpretation:fixed.interpretation,
   condition:fixed.condition,limit:fixed.limit}},action:null}}},cover:null,finalJudgment:null};
}
(async()=>{
 const p=prompt(INPUT),{compiled,topic,props}=compile(p),proof=proofFor(p.facts);
 assert(proof);assert.deepEqual(proof,topic.sourceOwnedAnnualDecadeComparison);
 assert.equal(proof.additionalPaidTopic,false);assert.equal(proof.independentPaidValueApproved,false);
 assert.equal(proof.decadeStartLocal,'2025-06-25 20:20:00');assert.equal(proof.decadeEndLocalExclusive,'2035-06-25 20:20:00');
 assert.deepEqual(proof.sourceRefs,[DAY,PERIOD]);assert.deepEqual(topic.citableFacts.map(row=>row.id),proof.sourceRefs);
 assert.deepEqual(props.change.properties.basis.properties.refs.items.enum,proof.sourceRefs);
 assert.deepEqual(Object.keys(props),['change','action']);assert.equal(props.action.type,'null');
 assert.deepEqual(p.analysisGuidance.editorialBlueprint[ID].topicTasks.change.allowedSourceRefs,[DAY],
  'existing product scope stays unchanged; writer has a verified comparison inside that topic');
 const fixed=reading.canonicalRelationshipReader(topic.sourceOwnedAnnualRelationship,proof);
 assert(fixed.text.includes('2025-06-25 20:20:00부터 2035-06-25 20:20:00 직전까지'));
 assert(fixed.text.includes('서로 짝을 이룹니다')&&fixed.text.includes('서로 마주 보는 배치'));
 assert(fixed.text.includes('한쪽이 지우거나 이긴다고 판단하지 않습니다'));
 assert.deepEqual(props.change.properties.text.enum,[fixed.text]);
 for(const refs of [[DAY,PERIOD],[PERIOD,DAY]]){
  const decoded=decoder.decode(raw(fixed,refs),p);
  assert.deepEqual(decoded.sections[0].body,[fixed.text]);
  assert.deepEqual(ledger.usedPaths(decoded.sections[0],'change'),refs);
  assert.deepEqual(require('./report-quality-node').verifyEvidenceAgainstFacts(decoded,p.facts),{errors:[],warnings:[]});
 }
 for(const refs of [[DAY],[PERIOD],[DAY,DAY],[DAY,PERIOD,'facts.annualTenGods']])
  assert.throws(()=>decoder.decode(raw(fixed,refs),p));
 for(const text of [
  fixed.text.replace('2035-06-25','2034-06-25'),
  fixed.text.replace('2025-06-25','2026-06-25'),
  fixed.text.replace('직전까지','포함하여'),
  fixed.text.replace('서로 마주 보는 배치','서로 짝을 이루는 배치'),
  fixed.text.replace('쥐로','토끼로'),
  fixed.text+' 2027년에 결혼합니다.',
  reading.canonicalRelationshipReader(topic.sourceOwnedAnnualRelationship).text
 ])assert.throws(()=>decoder.decode(raw({...fixed,text},proof.sourceRefs),p));
 // The exact normal server request is intercepted before any network. The
 // strict real wire must allow both refs, express the comparison without
 // the earlier single-source instruction, and preserve existing scope.
 const oldFetch=global.fetch,oldKey=process.env.OPENAI_API_KEY,oldModel=process.env.REPORT_MODEL;
 let intercepted=0;
 process.env.OPENAI_API_KEY='offline-test-only';process.env.REPORT_MODEL='gpt-6-luna';
 global.fetch=async(_url,opts)=>{
  intercepted++;
  const request=JSON.parse(opts.body);
  const task=JSON.parse(request.input[1].content).task.chapters[ID];
  assert.deepEqual(task.topics.change.citableFacts.map(x=>x.id),proof.sourceRefs);
  assert.deepEqual(request.text.format.schema.properties.chapters.properties[ID].properties.paragraphs.properties.change.properties.basis.properties.refs.items.enum,proof.sourceRefs);
  assert(request.input[0].content.includes('독립 검증한 fortune.activeDecade'));
  assert(!request.input[0].content.includes('targetYearBranchContext.annualContext.day만 사용한다.'));
  return {ok:true,json:async()=>({status:'completed',output_text:JSON.stringify(raw(fixed,proof.sourceRefs))})};
 };
 try{const actual=await require('./server').callOpenAI(p);assert.deepEqual(actual.sections[0].body,[fixed.text]);assert.equal(intercepted,1);}
 finally{global.fetch=oldFetch;if(oldKey===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=oldKey;if(oldModel===undefined)delete process.env.REPORT_MODEL;else process.env.REPORT_MODEL=oldModel;}
 const negatives=[
  {birthTime:'02:20'},{birthTime:'08:20'},{birthTime:'14:20'},
  {birthDate:'1990-08-21',birthTime:'08:20'},{birthDate:'1964-10-24',birthTime:'08:20'},
  {birthDate:'1974-01-05',birthTime:'08:20'},{birthDate:'1990-05-07',birthTime:'08:20'},
  {birthTime:'12:00',unknownBirthTime:true},{birthCountry:undefined,birthplace:undefined},
  {birthCountry:undefined},{gender:'female'},{birthDate:'1980-02-15',birthTime:'08:20'}
 ];
 for(const patch of negatives){
  const q=prompt({...INPUT,...patch});assert.equal(proofFor(q.facts),null);
  const {topic:t,props:s}=compile(q);
  assert.equal(t.sourceOwnedAnnualDecadeComparison,undefined);
  if(t.sourceOwnedAnnualRelationship){
   const single=reading.canonicalRelationshipReader(t.sourceOwnedAnnualRelationship);
   assert.deepEqual(s.change.properties.basis.properties.refs.items.enum,[DAY]);
   assert.deepEqual(decoder.decode(raw(single,[DAY]),q).sections[0].body,[single.text]);
   assert.throws(()=>decoder.decode(raw(single,[DAY,PERIOD]),q));
  }
 }
 for(const mutate of [
  q=>{q.fortune.activeDecade=null},
  q=>{q.fortune.decades.push(structuredClone(q.fortune.activeDecade))},
  q=>{q.fortune.activeDecade.startLocal='2026-01-01 00:00:00';q.fortune.decades[0].startLocal=q.fortune.activeDecade.startLocal},
  q=>{q.fortune.source.targetSeasonEndLocalExclusive='2028-02-04 16:31:12'},
  q=>{q.facts.targetYearBranchContext.annualContext.day.primaryEvidence[0].type='충'},
  q=>{q.chart.day='甲子'}
 ]){const q=structuredClone(p.facts);mutate(q);assert.equal(proofFor(q),null);}
 console.log('PASS exact 2027 annual/long-period relationship comparison, actual normal provider wire intercepted, 12 real excluded profiles and 6 forged packets, no paid calls or new topic');
})().catch(e=>{console.error(e);process.exitCode=1});
