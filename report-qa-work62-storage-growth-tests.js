'use strict';
const assert=require('node:assert/strict'),f=require('./report-facts-node'),g=require('./report-analysis-guidance'),w=require('./report-generation-request'),wire=require('./report-wire'),pre=require('./report-provider-preflight'),schema=require('./report-schema.json'),compact=require('./report-paid-core-compact-transport');
const base={...require('./qa-authored-stress86-full-rehearsal').INPUT,birthDate:'1962-04-20',birthTime:'20:20',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'};
function setup(input,ids){const packet=f.build(input,2027),prompt={stage:'body',facts:packet,requestedSections:ids,...(ids[0]==='saju_core'?{paidWholeNatalContext:true,separateReaderQuestionFromCore:true}:{paidCompactDomainContext:true}),analysisGuidance:{...g.forRequest(ids,packet.person.mbti),editorialBlueprint:g.preflight(packet)}};const compiled=w.compile(prompt),strict=w.schema(prompt,wire.schemaFor(prompt,schema));assert.deepEqual(pre.inspect(prompt,compiled,strict),[]);return {packet,prompt,compiled,strict};}
const specs=[['money','risk','sourceOwnedStorageWealthReader'],['career','growth','sourceOwnedCareerGrowth']];let negatives=0;
for(const place of [{birthCountry:'KR',birthplace:'서울'},{birthCountry:undefined,birthplace:''}])for(const birthDate of ['1962-04-20','1962-04-10']){
 const input={...base,...place,birthDate};
 for(const [id,topic,key] of specs){
  const x=setup(input,[id]),t=x.compiled.task.chapters[id].topics[topic],proof=t[key];assert(proof,id+' exact actual pair');
  const props=x.strict.properties.chapters.properties[id].properties,slot=props.paragraphs.properties[topic],leaf=slot.anyOf?.find(s=>s.type==='object')||slot;
  assert.deepEqual(leaf.properties.text.enum,[proof.text]);assert.deepEqual(leaf.properties.basis.properties.refs.items.enum,proof.sourceRefs);
  const raw={chapters:{[id]:{title:props.title.enum[0],keyJudgment:props.keyJudgment.enum[0],paragraphs:{[topic]:{label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}}}}}};
  assert.doesNotThrow(()=>w.restoreEvidence(raw,x.prompt));const flipped=structuredClone(raw);flipped.chapters[id].paragraphs[topic].basis.refs.reverse();assert.doesNotThrow(()=>w.restoreEvidence(flipped,x.prompt));
  for(const mutation of [p=>p.text='조건을 확인하면 결과가 좋아집니다.',p=>p.text=p.text.replace('태어난 달','태어난 날').replace('태어난 시간','태어난 날'),p=>p.text+=id==='money'?' 돈이 반드시 늘고 재물 창고가 열립니다.':' 새 기술을 배우면 반드시 승진합니다.',p=>p.label='성공이 보장됩니다',p=>p.basis.interpretation='역방향의 계산입니다.',p=>p.basis.condition='실제 결과를 확인했습니다.',p=>p.basis.limit='성과가 보장됩니다.',p=>p.basis.refs.pop(),p=>p.basis.refs.push('person.mbti'),p=>p.basis.refs.push(p.basis.refs[0])]){const bad=structuredClone(raw);mutation(bad.chapters[id].paragraphs[topic]);assert.throws(()=>w.restoreEvidence(bad,x.prompt),id);negatives++;}
  for(const k of ['title','keyJudgment']){const bad=structuredClone(raw);bad.chapters[id][k]='성공이 보장됩니다';assert.throws(()=>w.restoreEvidence(bad,x.prompt));negatives++;}
  const omitted=structuredClone(raw);omitted.chapters[id].paragraphs[topic]=null;assert.doesNotThrow(()=>w.restoreEvidence(omitted,x.prompt));omitted.chapters[id].title='반드시 돈이 늘어납니다';assert.throws(()=>w.restoreEvidence(omitted,x.prompt));negatives++;
  const forged=structuredClone(x.compiled);delete forged.task.chapters[id].topics[topic][key];assert(pre.inspect(x.prompt,forged,x.strict).length>0);const badSchema=structuredClone(x.strict),s=badSchema.properties.chapters.properties[id].properties.paragraphs.properties[topic];(s.anyOf?.find(n=>n.type==='object')||s).properties.text.enum=['거짓 문장'];assert(pre.inspect(x.prompt,x.compiled,badSchema).length>0);
 }
 const c=setup(input,['saju_core']);const strength=c.compiled.task.chapters.saju_core.topics.strength;assert.equal(strength.sourceOwnedDayClashDeferral.ownedTopic,'money.risk');assert.equal(strength.calculatedOpening,null);assert.equal(strength.sourceOwnedDeferredMonthReader.basis.refs.length,2);assert(!strength.sourceOwnedDeferredMonthReader.basis.refs.includes('facts.natalBranchRelations'));assert(c.compiled.task.chapters.saju_core.wholeNatalContext.natalRelations.some(row=>row.type==='충'&&row.positions.includes('month')&&row.positions.includes('hour')));assert(compact.project(c.prompt,c.compiled,c.strict));
}
const noRisk=setup({...base,birthTime:'14:20'},['money','career']);assert(!noRisk.compiled.task.chapters.money.topics.risk.sourceOwnedStorageWealthReader);assert.equal(require('./report-paid-core-precharge-value').inspect({...base,birthTime:'14:20'}).eligible,false);
const x=setup({...base,readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'},['money','career']);assert(!x.compiled.task.chapters.career.topics.growth.sourceOwnedCareerGrowth);
(async()=>{
 const whole=await require('./qa-authored-work62-full-rehearsal').rehearse(),packet=f.build(whole.fixture,2027),final=require('./report-paid-final-choice-application');
 assert.deepEqual(final.inspect(whole.result.report,packet).errors,[]);
 for(const text of ['돈이 반드시 늘어납니다.','금전 손실이 반드시 발생합니다.','재물 창고가 열려 큰돈이 들어옵니다.','금전 손실이 발생합니다.','돈이 들어옵니다.']){
  const r=structuredClone(whole.result.report);r.finalJudgment.body.push(text);assert(final.inspect(r,packet).errors.includes('paid-final-storage-wealth-guaranteed-outcome'));
 }
 const safe=structuredClone(whole.result.report);safe.finalJudgment.body.push('재물 창고가 열린다고 보지 않습니다.');assert.deepEqual(final.inspect(safe,packet).errors,[]);assert(!require('./report-paid-money-storage-reader').guarantee(['반드시 돈을 관리합니다.','반드시 돈을 잃는다고 단정할 수 없습니다.']));
 const saved=structuredClone(whole.checkpoints.slice(0,3)),career=saved[2].sections.find(s=>s.id==='career'),i=career.bodyTopics.indexOf('growth');career.bodyTopics.splice(i,1);career.body.splice(i,1);career.bodyLabels.splice(i,1);career.evidence=career.evidence.filter(e=>!e.includes('[growth]')&&!e.includes('growth:'));
 let calls=0;await assert.rejects(()=>require('./report-server-contract').generate(whole.fixture,async()=>{calls++;throw Error('never')},()=>{},()=>{},saved,{paidWholeNatalContext:true,enforceBuyerRoute:true}),/PAID_CAREER_GROWTH_RESPONSE_REQUIRED/);assert.equal(calls,0);
 console.log('PASS actual storage and growth source-owned readers, '+negatives+' decoder mutations, final guarantees, resume, proof/schema drift, separate month recap, no API');
})().catch(e=>{console.error(e);process.exitCode=1});
