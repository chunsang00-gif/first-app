'use strict';
const assert=require('node:assert/strict'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode;
const old=require('./qa-authored-money-full-rehearsal'),adapter=require('./report-native-fixed-reader');
const readers={career:['teamwork','sourceOwnedTeamworkHandover',require('./report-career-teamwork-reader-v2')],relationship:['closeness','sourceOwnedClosenessTriad',require('./report-relationship-closeness-reader-v2')]};
function prompt(id,input){
 const packet=F.build(input,2027),ids=[id];
 return {stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:G.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
}
let positives=0,negatives=0;
for(const readerDecision of ['적금을 유지할지 대출을 상환할지 고민입니다.','대출을 상환할지 적금을 유지할지 고민입니다.'])for(const id of Object.keys(readers)){
 const [topic,key,reader]=readers[id],request=prompt(id,{...old.INPUT,readerDecision});
 const compiled=W.compile(request),strict=W.schema(request,wire.schemaFor(request,schema));
 assert.deepEqual(preflight.inspect(request,compiled,strict),[]);
 const task=compiled.task.chapters[id].topics[topic];assert(task[key]);
 const proof=reader.build(request.facts,task,compiled.source);assert(proof);
 const legacy=decode(old.responseFor(compiled,strict,'all-dimensions'),request);
 const before=structuredClone(legacy),requestBefore=structuredClone(request);
 const {result,changed}=adapter.adapt(request,legacy),s=result.sections[0],i=s.bodyTopics.indexOf(topic),ei=s.evidence.findIndex(e=>e.startsWith(topic+': '));
 assert.deepEqual(changed,[id+'.'+topic]);assert.deepEqual(legacy,before);assert.deepEqual(request,requestBefore);
 assert.equal(s.body[i],proof.text);assert.equal(s.bodyLabels[i],proof.label);
 const e=before.sections[0].evidence[ei],prefix=e.slice(0,e.indexOf(' / 해석: '));
 assert.equal(s.evidence[ei],prefix+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit);
 const expected=structuredClone(before);for(const field of ['body','bodyLabels'])expected.sections[0][field][i]=s[field][i];expected.sections[0].evidence[ei]=s.evidence[ei];assert.deepEqual(result,expected);
 assert.deepEqual(adapter.adapt(request,result),{result,changed:[]});
 positives++;
 for(const edit of [x=>x.title+='변조',x=>x.keyJudgment+='변조',x=>x.body[i]+='변조',x=>x.bodyLabels[i]+='변조',x=>x.evidence[ei]+='변조',x=>x.evidence[ei]=x.evidence[ei].replace('natal.','annual.'),x=>x.evidence.push(x.evidence[ei]),x=>x.evidence[ei]=x.evidence[ei].replace(prefix,prefix.split('; ').reverse().join('; ')),x=>x.evidence[ei]=x.evidence[ei].replace(' / 조건: ', ' / 조작: ')]){
  const bad=structuredClone(before);edit(bad.sections[0]);const saved=structuredClone(bad);assert.throws(()=>adapter.adapt(request,bad),/NATIVE_FIXED_/);assert.deepEqual(bad,saved);negatives++;
 }
 for(const edit of [x=>x.facts.calculationInput.birthDate='1994-10-16',x=>x.facts.chart.year='甲子',x=>x.facts.facts.tenGods.year.stem='偏財',x=>x.facts.targetYear.year=2028]){
  const bad=structuredClone(request);edit(bad);assert.throws(()=>adapter.adapt(bad,before));negatives++;
 }
 assert.throws(()=>adapter.adapt(Object.create(request),before),/NATIVE_FIXED_/);negatives++;
 for(const edit of [x=>x.qaTeamworkReaderPreview=undefined,x=>x.qaRelationshipClosenessReaderPreview=false,x=>x.stage='synthesis',x=>x.requestedSections=[]]){
  const bad=structuredClone(request);edit(bad);assert.throws(()=>adapter.adapt(bad,before),/NATIVE_FIXED_/);negatives++;
 }
}
console.log(JSON.stringify({status:'pass',positives,negatives,noProviderCalls:0}));
