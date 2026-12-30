'use strict';
// Independent keyless acceptance and negative controls for the full rehearsal.
const assert=require('node:assert/strict');
const clone=structuredClone;
const W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json');
const G=require('./report-analysis-guidance');
const preflight=require('./report-provider-preflight'),H=require('./report-career-workstyle-reader-v2');
const legacy=require('./qa-authored-money-full-rehearsal');
const P=require('./report-career-workstyle-reader-v2-tests');
const MODE='workstyle-reader-v2', marker='qaWorkstyleReaderPreview';
const expected=[['saju_core'],['mbti_contradiction'],['money','career'],['relationship'],['year_2027']];
const json=x=>JSON.stringify(x);
const career=report=>report.sections.find(s=>s.id==='career');
function combined(input,active=true){
 const p=P.promptFor(input,false);p.requestedSections=['money','career'];
 p.analysisGuidance={...G.forRequest(p.requestedSections,p.facts.person.mbti),editorialBlueprint:G.preflight(p.facts)};
 if(active)p[marker]=MODE;return p;
}
function assertRejected(f){assert.throws(f);}
async function main(){
 assert.equal(process.env.NODE_ENV,'test');
 const full=require('./qa-career-workstyle-v2-full-rehearsal');
 const secondary=await full.compare('authored');
 assert.equal(json(secondary.baseline.result.report),json(secondary.intercepted.result.report));
 for(const r of [secondary.baseline,secondary.candidate]){
  assert.equal(r.result.status,'ready');assert.equal(r.result.report.sections.reduce((n,s)=>n+s.bodyTopics.length,0),12);
  assert.equal(r.mockCallbacks,6);assert.equal(r.checkpoints.length,5);assert.equal(r.networkAttempts,0);
 }
 const {baseline,candidate,intercepted}=await full.compare('all-dimensions');
 const old=baseline.result.report,next=candidate.result.report;
 assert.equal(json(old),json(intercepted.result.report),'unmarked direct and intercepted baseline differ');
 for(const r of [baseline,candidate]){
  assert.equal(r.result.status,'ready');assert.equal(r.mockCallbacks,6);
  assert.equal(r.networkAttempts,0);assert.equal(r.actualModelCalls,0);
  assert.equal(r.merchantCalls,0);assert.equal(r.saleApproved,false);
  assert.equal(r.providerGenerated,false);assert.equal(r.checkpoints.length,5);
  assert.deepEqual(r.checkpoints.map(c=>c.ids),expected);
  assert.deepEqual(r.requests.map(c=>[c.stage,c.chapters]),[...expected.map(ids=>['body',ids]),['synthesis',[]]]);
  assert.deepEqual(r.requests.map(c=>c.marked),[false,false,r===candidate,false,false,false]);
  assert.deepEqual(r.checkpoints.map(c=>c.completedSections),[1,2,4,5,6]);
  assert.equal(r.result.report.sections.length,6);
  assert.equal(r.result.report.sections.reduce((n,s)=>n+s.bodyTopics.length,0),14);
 }
 const p=combined(legacy.INPUT),compiled=W.compile(p),task=compiled.task.chapters.career.topics.workstyle,proof=task.qaWorkstyleReaderV2;
 assert(proof);
 const a=career(old),b=career(next),i=a.bodyTopics.indexOf('workstyle');
 assert(i>=0);assert.equal(b.bodyTopics.indexOf('workstyle'),i);
 assert.equal(b.body[i],proof.text);assert.equal(b.bodyLabels[i],proof.label);
 assert.notEqual(a.body[i],b.body[i]);
 assert.deepEqual(require('./report-source-ledger').usedPaths(b,'workstyle'),proof.sourceRefs);
 const restored=clone(next);
 for(const k of ['body','bodyLabels','evidence'])career(restored)[k][i]=a[k][i];
 assert.equal(json(restored),json(old),'full result differed beyond exact workstyle row');
 assert.equal(json(next.meta.deliveryContract),json(old.meta.deliveryContract));
 const checkpoints=clone(candidate.checkpoints);
 for(const k of ['body','bodyLabels','evidence'])checkpoints[2].sections.find(s=>s.id==='career')[k][i]=baseline.checkpoints[2].sections.find(s=>s.id==='career')[k][i];
 assert.equal(json(checkpoints),json(baseline.checkpoints),'checkpoint changed beyond exact row');
 let negative=0;
 for(const o of [undefined,{},[],{version:MODE},{version:MODE,resumeBatches:null},{version:MODE,resumeBatches:[],unknown:true},{version:'unknown',resumeBatches:[]},{version:MODE,resumeBatches:[{ids:['career'],sections:[]}]},{version:'legacy',resumeBatches:[{ids:['career'],sections:[]}]}]){
  await assert.rejects(()=>full.rehearse(o));negative++;
 }
 for(const [key,value] of [['NODE_ENV','production'],['RENDER','true'],['OPENAI_API_KEY','synthetic-do-not-use'],['REPORT_MODEL_URL','https://invalid.example'],['REPORT_MODEL_KEY','synthetic-do-not-use'],['REPORT_MODEL','synthetic-do-not-use']]){
  const oldValue=process.env[key];
  try{process.env[key]=value;await assert.rejects(()=>full.rehearse({version:MODE,resumeBatches:[]}));negative++;}
  finally{if(oldValue===undefined)delete process.env[key];else process.env[key]=oldValue;}
 }
 for(const ids of [['career','money'],['money','career','relationship'],['money','career','career'],['money'],[]]){
  const bad=clone(p);bad.requestedSections=ids;assertRejected(()=>W.compile(bad));negative++;
 }
 for(const mutate of [x=>x[marker]=false,x=>x[marker]='unknown',x=>x.stage='synthesis',x=>x.facts.chart.day='甲子']){
  const bad=clone(p);mutate(bad);assertRejected(()=>W.compile(bad));negative++;
 }
 const strict=W.schema(p,wire.schemaFor(p,schema));
 assert.deepEqual(preflight.inspect(p,compiled,strict),[]);
 const raw=legacy.responseFor(compiled,strict,'all-dimensions'),row=raw.chapters.career.paragraphs.workstyle;
 row.basis.refs=[...proof.sourceRefs];
 assert.deepEqual([row.label,row.text,row.basis.interpretation,row.basis.condition,row.basis.limit],[proof.label,proof.text,proof.interpretation,proof.condition,proof.limit]);
 assert.doesNotThrow(()=>W.restoreEvidence(clone(raw),p));
 for(const mutate of [x=>x.label+='?',x=>x.text+='?',x=>x.basis.interpretation+='?',x=>x.basis.condition+='?',x=>x.basis.limit+='?',x=>x.basis.refs.reverse(),x=>x.basis.refs.push('person.mbti'),x=>x.basis.refs.pop()]){
  const bad=clone(raw);mutate(bad.chapters.career.paragraphs.workstyle);assertRejected(()=>W.restoreEvidence(bad,p));negative++;
 }
 const forged=clone(compiled.source);forged[proof.sourceRefs[0]].tenGod='비견';
 assert.throws(()=>H.build(p.facts,task,forged));negative++;
 const pressure=combined(require('./qa-authored-pressure-full-rehearsal').INPUT);
 const pt=W.compile(pressure).task.chapters.career.topics.workstyle;
 assert(pt.sourceOwnedInterpretiveThesis.exactStemBridge);assert.equal(pt.qaWorkstyleReaderV2,undefined);
 assert.equal(W.compile(combined(legacy.INPUT,false)).task.chapters.career.topics.workstyle.qaWorkstyleReaderV2,undefined);
 console.log(JSON.stringify({status:'pass',fullReports:4,authoredTopicCount:12,exactLegacyByteEquality:true,exactRowOnly:true,checkpointRowOnly:true,chapterCount:6,topicCount:14,negative,actualProviderCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
